import {
  Timestamp,
  collection,
  collectionGroup,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { OperationType, db, handleFirestoreError } from './firebase';
import type {
  AdminLearnerSummary,
  CustomVocabItem,
  HistoryEntryType,
  HskLevel,
  LearningProgress,
  StudyHistoryItem,
} from '../types';

function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`;
}

function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

function sanitizeLevel(level: number): HskLevel {
  const n = Math.round(level);
  if (n < 1) return 1;
  if (n > 6) return 6;
  return n as HskLevel;
}

function toMs(value: unknown): number {
  if (value instanceof Timestamp) return value.toMillis();
  return Date.now();
}

function serializeQuizScores(scores: Record<number, number>): Record<string, number> {
  const out: Record<string, number> = {};
  for (const level of [1, 2, 3, 4, 5, 6]) {
    if (typeof scores[level] === 'number' && Number.isFinite(scores[level])) {
      out[String(level)] = Math.max(0, Math.min(100, Math.round(scores[level])));
    }
  }
  return out;
}

function serializeSpeakingScores(scores: Record<string, number>): Record<string, number> {
  const out: Record<string, number> = {};
  const entries = Object.entries(scores).slice(0, 100);
  for (const [k, v] of entries) {
    if (typeof v === 'number' && Number.isFinite(v)) {
      out[k.slice(0, 40)] = Math.max(0, Math.min(100, Math.round(v)));
    }
  }
  return out;
}

function parseNumberMap(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== 'object') return {};
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof v === 'number' && Number.isFinite(v)) {
      out[k] = v;
    }
  }
  return out;
}

export async function loadCloudProgress(uid: string): Promise<Partial<LearningProgress> | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    const quizMapRaw = parseNumberMap(data.quizBestScores);
    const quizBestScores: Record<number, number> = {};
    for (const [k, v] of Object.entries(quizMapRaw)) {
      const num = Number(k);
      if (num >= 1 && num <= 6) quizBestScores[num] = v;
    }

    return {
      xp: typeof data.xp === 'number' ? data.xp : 0,
      dailyXp: typeof data.dailyXp === 'number' ? data.dailyXp : 0,
      dailyGoal: typeof data.dailyGoal === 'number' ? data.dailyGoal : 20,
      streak: typeof data.streak === 'number' ? data.streak : 1,
      lastStudyDate: typeof data.lastStudyDate === 'string' ? data.lastStudyDate : undefined,
      lastLevel: typeof data.lastLevel === 'number' ? sanitizeLevel(data.lastLevel) : 1,
      lastTab: typeof data.lastTab === 'string' ? (data.lastTab as LearningProgress['lastTab']) : 'roadmap',
      masteredIds: Array.isArray(data.masteredIds) ? data.masteredIds.slice(0, 1000) : [],
      completedDialogues: Array.isArray(data.completedDialogues)
        ? data.completedDialogues.slice(0, 60)
        : [],
      completedGrammar: Array.isArray(data.completedGrammar)
        ? data.completedGrammar.slice(0, 60)
        : [],
      quizBestScores,
      speakingBestScores: parseNumberMap(data.speakingBestScores),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCloudProgress(
  user: User,
  progress: LearningProgress,
): Promise<void> {
  const path = `users/${user.uid}`;
  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    const displayName = clampString(
      user.displayName || user.email?.split('@')[0] || 'Học viên',
      80,
    );
    const email = clampString(user.email || '', 160);
    const baseFields = {
      displayName: displayName || 'Học viên',
      xp: Math.max(0, Math.min(10000000, Math.round(progress.xp))),
      dailyXp: Math.max(0, Math.min(100000, Math.round(progress.dailyXp))),
      dailyGoal: Math.max(5, Math.min(500, Math.round(progress.dailyGoal))),
      streak: Math.max(1, Math.min(10000, Math.round(progress.streak))),
      lastStudyDate: /^\d{4}-\d{2}-\d{2}$/.test(progress.lastStudyDate)
        ? progress.lastStudyDate
        : new Date().toISOString().slice(0, 10),
      lastLevel: sanitizeLevel(progress.lastLevel),
      lastTab: progress.lastTab,
      masteredIds: progress.masteredIds.slice(0, 1000),
      completedDialogues: progress.completedDialogues.slice(0, 60),
      completedGrammar: progress.completedGrammar.slice(0, 60),
      quizBestScores: serializeQuizScores(progress.quizBestScores),
      speakingBestScores: serializeSpeakingScores(progress.speakingBestScores),
      updatedAt: serverTimestamp(),
    };

    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        email,
        ...baseFields,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, baseFields);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadCustomVocab(uid: string): Promise<CustomVocabItem[]> {
  const path = `users/${uid}/customVocab`;
  try {
    const q = query(
      collection(db, 'users', uid, 'customVocab'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(100),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: String(data.ownerId ?? uid),
        hanzi: String(data.hanzi ?? ''),
        pinyin: String(data.pinyin ?? ''),
        meaning: String(data.meaning ?? ''),
        hanViet: String(data.hanViet ?? ''),
        level: sanitizeLevel(Number(data.level ?? 1)),
        note: String(data.note ?? ''),
        mastered: Boolean(data.mastered),
        createdAtMs: toMs(data.createdAt),
        updatedAtMs: toMs(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCustomVocab(
  uid: string,
  input: {
    hanzi: string;
    pinyin: string;
    meaning: string;
    hanViet: string;
    level: HskLevel;
    note: string;
  },
): Promise<CustomVocabItem> {
  const wordId = makeSafeId('w');
  const path = `users/${uid}/customVocab/${wordId}`;
  const payload = {
    ownerId: uid,
    hanzi: clampString(input.hanzi, 40),
    pinyin: clampString(input.pinyin, 80),
    meaning: clampString(input.meaning, 160),
    hanViet: clampString(input.hanViet, 80),
    level: sanitizeLevel(input.level),
    note: clampString(input.note, 240),
    mastered: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'users', uid, 'customVocab', wordId), payload);
    const now = Date.now();
    return {
      id: wordId,
      ownerId: uid,
      hanzi: payload.hanzi,
      pinyin: payload.pinyin,
      meaning: payload.meaning,
      hanViet: payload.hanViet,
      level: payload.level,
      note: payload.note,
      mastered: false,
      createdAtMs: now,
      updatedAtMs: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCustomVocabMastered(
  uid: string,
  wordId: string,
  mastered: boolean,
): Promise<void> {
  const path = `users/${uid}/customVocab/${wordId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'customVocab', wordId), {
      mastered,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeCustomVocab(uid: string, wordId: string): Promise<void> {
  const path = `users/${uid}/customVocab/${wordId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'customVocab', wordId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadStudyHistory(uid: string): Promise<StudyHistoryItem[]> {
  const path = `users/${uid}/studyHistory`;
  try {
    const q = query(
      collection(db, 'users', uid, 'studyHistory'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: String(data.ownerId ?? uid),
        type: (data.type ?? 'vocab') as HistoryEntryType,
        title: String(data.title ?? ''),
        detail: String(data.detail ?? ''),
        xpEarned: typeof data.xpEarned === 'number' ? data.xpEarned : 0,
        score: typeof data.score === 'number' ? data.score : undefined,
        level: sanitizeLevel(Number(data.level ?? 1)),
        createdAtMs: toMs(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function appendStudyHistory(
  uid: string,
  entry: {
    type: HistoryEntryType;
    title: string;
    detail: string;
    xpEarned: number;
    score?: number;
    level: HskLevel;
  },
): Promise<StudyHistoryItem> {
  const entryId = makeSafeId('h');
  const path = `users/${uid}/studyHistory/${entryId}`;
  const docData: Record<string, unknown> = {
    ownerId: uid,
    type: entry.type,
    title: clampString(entry.title, 120),
    detail: clampString(entry.detail, 200),
    xpEarned: Math.max(0, Math.min(500, Math.round(entry.xpEarned))),
    level: sanitizeLevel(entry.level),
    createdAt: serverTimestamp(),
  };
  if (typeof entry.score === 'number' && Number.isFinite(entry.score)) {
    docData.score = Math.max(0, Math.min(100, Math.round(entry.score)));
  }

  try {
    await setDoc(doc(db, 'users', uid, 'studyHistory', entryId), docData);
    return {
      id: entryId,
      ownerId: uid,
      type: entry.type,
      title: String(docData.title),
      detail: String(docData.detail),
      xpEarned: Number(docData.xpEarned),
      score: typeof docData.score === 'number' ? docData.score : undefined,
      level: sanitizeLevel(entry.level),
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeStudyHistoryEntry(
  uid: string,
  entryId: string,
): Promise<void> {
  const path = `users/${uid}/studyHistory/${entryId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'studyHistory', entryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function mergeLearningProgress(
  local: LearningProgress,
  cloud: Partial<LearningProgress>,
): LearningProgress {
  const masteredIds = Array.from(
    new Set([...(local.masteredIds ?? []), ...(cloud.masteredIds ?? [])]),
  ).slice(0, 1000);
  const completedDialogues = Array.from(
    new Set([...(local.completedDialogues ?? []), ...(cloud.completedDialogues ?? [])]),
  ).slice(0, 60);
  const completedGrammar = Array.from(
    new Set([...(local.completedGrammar ?? []), ...(cloud.completedGrammar ?? [])]),
  ).slice(0, 60);

  const quizBestScores: Record<number, number> = { ...(local.quizBestScores ?? {}) };
  for (const [k, v] of Object.entries(cloud.quizBestScores ?? {})) {
    const level = Number(k);
    quizBestScores[level] = Math.max(quizBestScores[level] ?? 0, v);
  }

  const speakingBestScores: Record<string, number> = {
    ...(local.speakingBestScores ?? {}),
  };
  for (const [k, v] of Object.entries(cloud.speakingBestScores ?? {})) {
    speakingBestScores[k] = Math.max(speakingBestScores[k] ?? 0, v);
  }

  return {
    ...local,
    ...cloud,
    xp: Math.max(local.xp, cloud.xp ?? 0),
    dailyXp: Math.max(local.dailyXp, cloud.dailyXp ?? 0),
    streak: Math.max(local.streak, cloud.streak ?? 1),
    masteredIds,
    completedDialogues,
    completedGrammar,
    quizBestScores,
    speakingBestScores,
  };
}

export async function loadPublicUserVocabCount(): Promise<number | null> {
  try {
    const snap = await getDoc(doc(db, 'stats', 'public'));
    if (!snap.exists()) return null;
    const raw = snap.data().totalUserVocab;
    return typeof raw === 'number' && Number.isFinite(raw) && raw >= 0
      ? Math.round(raw)
      : null;
  } catch {
    return null;
  }
}

export async function adjustGlobalUserVocabCount(delta: 1 | -1): Promise<number | null> {
  try {
    const ref = doc(db, 'stats', 'public');
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      if (delta === 1) {
        await setDoc(ref, {
          totalUserVocab: 1,
          updatedAt: serverTimestamp(),
        });
        return 1;
      }
      return 0;
    }
    const current = Number(snap.data().totalUserVocab ?? 0);
    const next = Math.max(0, Math.min(1000000, current + delta));
    await updateDoc(ref, {
      totalUserVocab: next,
      updatedAt: serverTimestamp(),
    });
    return next;
  } catch {
    // Non-blocking: personal vocab write already succeeded
    return null;
  }
}

export async function syncGlobalUserVocabCount(exactCount: number): Promise<void> {
  const safeCount = Math.max(0, Math.min(1000000, Math.round(exactCount)));
  const path = 'stats/public';
  try {
    await setDoc(doc(db, 'stats', 'public'), {
      totalUserVocab: safeCount,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadAdminOverview(): Promise<{
  learners: AdminLearnerSummary[];
  totalUserVocab: number;
}> {
  const path = 'users';
  try {
    const [usersSnap, vocabCountSnap] = await Promise.all([
      getDocs(query(collection(db, 'users'), limit(100))),
      getCountFromServer(collectionGroup(db, 'customVocab')),
    ]);

    const learners: AdminLearnerSummary[] = usersSnap.docs.map((d) => {
      const data = d.data();
      const mastered = Array.isArray(data.masteredIds) ? data.masteredIds.length : 0;
      return {
        uid: d.id,
        displayName: String(data.displayName ?? 'Học viên'),
        email: String(data.email ?? ''),
        xp: typeof data.xp === 'number' ? data.xp : 0,
        streak: typeof data.streak === 'number' ? data.streak : 1,
        masteredCount: mastered,
        lastLevel: sanitizeLevel(Number(data.lastLevel ?? 1)),
        lastStudyDate: typeof data.lastStudyDate === 'string' ? data.lastStudyDate : '',
      };
    });

    learners.sort((a, b) => b.xp - a.xp);

    return {
      learners,
      totalUserVocab: vocabCountSnap.data().count,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

