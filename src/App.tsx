import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { AppHeader } from './components/AppHeader';
import { AuthModal } from './components/AuthModal';
import { AccountView } from './components/AccountView';
import { RoadmapView } from './components/RoadmapView';
import { VocabView } from './components/VocabView';
import { DialogueView } from './components/DialogueView';
import { GrammarView } from './components/GrammarView';
import { QuizView } from './components/QuizView';
import { SpeakingView } from './components/SpeakingView';
import { Snowfall } from './components/Snowfall';
import { Moon, Snowflake, Sun } from 'lucide-react';
import { auth, testFirestoreConnection } from './lib/firebase';
import {
  adjustGlobalUserVocabCount,
  appendStudyHistory,
  createCustomVocab,
  loadCloudProgress,
  loadCustomVocab,
  loadPublicUserVocabCount,
  loadStudyHistory,
  mergeLearningProgress,
  removeCustomVocab,
  removeStudyHistoryEntry,
  saveCloudProgress,
  updateCustomVocabMastered,
} from './lib/firestoreSync';
import { VOCAB_LIST } from './data/vocab';
import { DIALOGUE_LESSONS } from './data/dialogues';
import { SPEAKING_PROMPTS } from './data/speaking';
import {
  XP_PER_DIALOGUE_DONE,
  XP_PER_MASTERED_WORD,
  XP_PER_SPEAKING_PASS,
  applyStudyXp,
  createInitialProgress,
  syncDailyState,
} from './utils/learning';
import type {
  AppTab,
  CustomVocabItem,
  HistoryEntryType,
  HskLevel,
  LearningProgress,
  StudyHistoryItem,
} from './types';

const STORAGE_KEY = 'twinzhongwen_hsk_progress_v1';
const SNOW_PREF_KEY = 'twinzhongwen_snow_enabled_v1';
const THEME_PREF_KEY = 'twinzhongwen_theme_v1';

function loadSnowPref(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = window.localStorage.getItem(SNOW_PREF_KEY);
    return raw === null ? true : raw === '1';
  } catch {
    return true;
  }
}

function loadThemePref(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage.getItem(THEME_PREF_KEY);
    if (raw === 'dark') return true;
    if (raw === 'light') return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch {
    return false;
  }
}

function loadInitialProgress(): LearningProgress {
  if (typeof window === 'undefined') return createInitialProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<LearningProgress>;
    const base = createInitialProgress();
    return syncDailyState({
      ...base,
      ...parsed,
      masteredIds: Array.isArray(parsed.masteredIds) ? parsed.masteredIds : [],
      completedDialogues: Array.isArray(parsed.completedDialogues)
        ? parsed.completedDialogues
        : [],
      completedGrammar: Array.isArray(parsed.completedGrammar)
        ? parsed.completedGrammar
        : [],
      speakingBestScores:
        parsed.speakingBestScores && typeof parsed.speakingBestScores === 'object'
          ? parsed.speakingBestScores
          : {},
      quizBestScores:
        parsed.quizBestScores && typeof parsed.quizBestScores === 'object'
          ? parsed.quizBestScores
          : {},
    });
  } catch {
    return createInitialProgress();
  }
}

export function App() {
  const [progress, setProgress] = useState<LearningProgress>(loadInitialProgress);
  const [activeTab, setActiveTab] = useState<AppTab>('roadmap');
  const [activeLevel, setActiveLevel] = useState<HskLevel>(() => progress.lastLevel || 1);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');

  const [customVocab, setCustomVocab] = useState<CustomVocabItem[]>([]);
  const [history, setHistory] = useState<StudyHistoryItem[]>([]);
  const [globalUserVocabCount, setGlobalUserVocabCount] = useState<number | null>(null);
  const [snowEnabled, setSnowEnabled] = useState<boolean>(loadSnowPref);
  const [darkMode, setDarkMode] = useState<boolean>(loadThemePref);

  useEffect(() => {
    try {
      window.localStorage.setItem(SNOW_PREF_KEY, snowEnabled ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  }, [snowEnabled]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      window.localStorage.setItem(THEME_PREF_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  const progressRef = useRef(progress);
  progressRef.current = progress;
  const saveTimerRef = useRef<number | null>(null);
  const hydratedUidRef = useRef<string | null>(null);

  useEffect(() => {
    void testFirestoreConnection();
    void loadPublicUserVocabCount().then((count) => {
      if (count !== null) setGlobalUserVocabCount(count);
    });
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage quota errors
    }
  }, [progress]);

  // Auth listener & initial cloud hydration
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        hydratedUidRef.current = null;
        setCustomVocab([]);
        setHistory([]);
        return;
      }

      if (!nextUser.emailVerified) {
        return;
      }

      setSyncing(true);
      try {
        const [cloudProg, cloudVocab, cloudHistory] = await Promise.all([
          loadCloudProgress(nextUser.uid),
          loadCustomVocab(nextUser.uid),
          loadStudyHistory(nextUser.uid),
        ]);

        const merged = cloudProg
          ? mergeLearningProgress(progressRef.current, cloudProg)
          : progressRef.current;

        setProgress(merged);
        setCustomVocab(cloudVocab);
        setHistory(cloudHistory);
        hydratedUidRef.current = nextUser.uid;

        await saveCloudProgress(nextUser, merged);
      } catch (err) {
        console.error('Cloud sync failed:', err);
      } finally {
        setSyncing(false);
      }
    });

    return () => {
      unsubscribe();
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, []);

  // Debounced cloud write when authenticated user modifies progress
  useEffect(() => {
    if (!user || !user.emailVerified || hydratedUidRef.current !== user.uid) return;
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      setSyncing(true);
      void saveCloudProgress(user, progressRef.current)
        .catch((err) => console.error('Failed to sync progress:', err))
        .finally(() => setSyncing(false));
    }, 1200);
  }, [progress, user]);

  const logHistory = useCallback(
    (entry: {
      type: HistoryEntryType;
      title: string;
      detail: string;
      xpEarned: number;
      score?: number;
      level: HskLevel;
    }) => {
      if (!user || !user.emailVerified) return;
      void appendStudyHistory(user.uid, entry)
        .then((saved) => setHistory((prev) => [saved, ...prev].slice(0, 50)))
        .catch((err) => console.error('Failed to record study history:', err));
    },
    [user],
  );

  const navigate = (tab: AppTab, level?: HskLevel) => {
    const nextLevel = level ?? activeLevel;
    setActiveLevel(nextLevel);
    setActiveTab(tab);
    setProgress((prev) => ({
      ...prev,
      lastLevel: nextLevel,
      lastTab: tab,
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAuth = (mode: 'login' | 'register' = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const handleToggleMastered = (id: string) => {
    const word = VOCAB_LIST.find((w) => w.id === id);
    const alreadyExists = progress.masteredIds.includes(id);

    setProgress((prev) => {
      const exists = prev.masteredIds.includes(id);
      if (exists) {
        return {
          ...prev,
          masteredIds: prev.masteredIds.filter((item) => item !== id),
        };
      }
      const next = applyStudyXp(prev, XP_PER_MASTERED_WORD);
      return {
        ...next,
        masteredIds: [...next.masteredIds, id],
      };
    });

    if (!alreadyExists && word) {
      logHistory({
        type: 'vocab',
        title: `Đã thuộc từ ${word.hanzi}`,
        detail: `${word.pinyin} — ${word.meaning}`,
        xpEarned: XP_PER_MASTERED_WORD,
        level: word.level,
      });
    }
  };

  const handleCompleteDialogue = (id: string) => {
    const lesson = DIALOGUE_LESSONS.find((l) => l.id === id);
    const alreadyDone = progress.completedDialogues.includes(id);

    setProgress((prev) => {
      if (prev.completedDialogues.includes(id)) return prev;
      const next = applyStudyXp(prev, XP_PER_DIALOGUE_DONE);
      return {
        ...next,
        completedDialogues: [...next.completedDialogues, id],
      };
    });

    if (!alreadyDone && lesson) {
      logHistory({
        type: 'dialogue',
        title: `Hoàn thành bài khoá: ${lesson.title}`,
        detail: lesson.context,
        xpEarned: XP_PER_DIALOGUE_DONE,
        level: lesson.level,
      });
    }
  };

  const handleToggleGrammar = (id: string) => {
    setProgress((prev) => {
      const exists = prev.completedGrammar.includes(id);
      if (exists) {
        return {
          ...prev,
          completedGrammar: prev.completedGrammar.filter((item) => item !== id),
        };
      }
      return {
        ...prev,
        completedGrammar: [...prev.completedGrammar, id],
      };
    });
  };

  const handleFinishQuiz = (level: HskLevel, percent: number, earnedXp: number) => {
    setProgress((prev) => {
      const withXp = earnedXp > 0 ? applyStudyXp(prev, earnedXp) : prev;
      const prevBest = prev.quizBestScores[level] ?? 0;
      return {
        ...withXp,
        quizBestScores: {
          ...withXp.quizBestScores,
          [level]: Math.max(prevBest, percent),
        },
      };
    });

    logHistory({
      type: 'quiz',
      title: `Kiểm tra HSK ${level}`,
      detail: percent >= 80 ? 'Đạt chuẩn qua cấp' : 'Cần ôn thêm để đạt 80%',
      xpEarned: earnedXp,
      score: percent,
      level,
    });
  };

  const handleRecordSpeakingScore = (promptId: string, score: number) => {
    const prompt = SPEAKING_PROMPTS.find((s) => s.id === promptId);
    const prevBest = progress.speakingBestScores[promptId] ?? 0;
    const passedFirstTime = prevBest < 70 && score >= 70;

    setProgress((prev) => {
      const currentBest = prev.speakingBestScores[promptId] ?? 0;
      const base =
        currentBest < 70 && score >= 70
          ? applyStudyXp(prev, XP_PER_SPEAKING_PASS)
          : prev;
      return {
        ...base,
        speakingBestScores: {
          ...base.speakingBestScores,
          [promptId]: Math.max(currentBest, score),
        },
      };
    });

    if (prompt) {
      logHistory({
        type: 'speaking',
        title: `Luyện nói: ${prompt.hanzi}`,
        detail: prompt.pinyin,
        xpEarned: passedFirstTime ? XP_PER_SPEAKING_PASS : 0,
        score,
        level: prompt.level,
      });
    }
  };

  const handleAddCustomVocab = async (input: {
    hanzi: string;
    pinyin: string;
    meaning: string;
    hanViet: string;
    level: HskLevel;
    note: string;
  }) => {
    if (!user || !user.emailVerified) {
      throw new Error('Cần xác minh email để lưu từ vựng lên đám mây.');
    }
    const created = await createCustomVocab(user.uid, input);
    setCustomVocab((prev) => [created, ...prev]);
    void adjustGlobalUserVocabCount(1).then((next) => {
      if (next !== null) setGlobalUserVocabCount(next);
      else setGlobalUserVocabCount((prev) => (prev ?? customVocab.length) + 1);
    });
    logHistory({
      type: 'custom_vocab',
      title: `Thêm từ mới: ${created.hanzi}`,
      detail: `${created.pinyin} — ${created.meaning}`,
      xpEarned: 0,
      level: created.level,
    });
  };

  const handleToggleCustomMastered = async (item: CustomVocabItem) => {
    if (!user || !user.emailVerified) return;
    const nextVal = !item.mastered;
    setCustomVocab((prev) =>
      prev.map((w) => (w.id === item.id ? { ...w, mastered: nextVal } : w)),
    );
    try {
      await updateCustomVocabMastered(user.uid, item.id, nextVal);
    } catch {
      setCustomVocab((prev) =>
        prev.map((w) => (w.id === item.id ? { ...w, mastered: item.mastered } : w)),
      );
    }
  };

  const handleDeleteCustomVocab = async (wordId: string) => {
    if (!user || !user.emailVerified) return;
    const backup = customVocab;
    setCustomVocab((prev) => prev.filter((w) => w.id !== wordId));
    try {
      await removeCustomVocab(user.uid, wordId);
      void adjustGlobalUserVocabCount(-1).then((next) => {
        if (next !== null) setGlobalUserVocabCount(next);
        else setGlobalUserVocabCount((prev) => Math.max(0, (prev ?? 1) - 1));
      });
    } catch {
      setCustomVocab(backup);
    }
  };

  const handleDeleteHistoryEntry = async (entryId: string) => {
    if (!user || !user.emailVerified) return;
    const backup = history;
    setHistory((prev) => prev.filter((h) => h.id !== entryId));
    try {
      await removeStudyHistoryEntry(user.uid, entryId);
    } catch {
      setHistory(backup);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    if (activeTab === 'account') {
      setActiveTab('roadmap');
    }
  };

  return (
    <div className="relative min-h-screen text-[#142620]">
      <Snowfall enabled={snowEnabled} />
      <div className="relative z-20">
        <AppHeader
          activeTab={activeTab}
          user={user}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((prev) => !prev)}
          onNavigate={(tab) => navigate(tab)}
          onOpenAuth={() => openAuth('login')}
        />

        <main className="mx-auto max-w-6xl px-4 pb-12 pt-8 sm:px-6 lg:px-8 lg:pt-10">
        {activeTab === 'roadmap' && (
          <RoadmapView
            progress={progress}
            userVocabCount={Math.max(globalUserVocabCount ?? 0, customVocab.length)}
            onOpenModule={(level, tab) => navigate(tab, level)}
            onStartSpeaking={() => navigate('speaking', activeLevel)}
          />
        )}

        {activeTab === 'vocab' && (
          <VocabView
            level={activeLevel}
            progress={progress}
            userVocabCount={Math.max(globalUserVocabCount ?? 0, customVocab.length)}
            onToggleMastered={handleToggleMastered}
            onSelectLevel={(lvl) => navigate('vocab', lvl)}
            onSelectTab={(tab) => navigate(tab, activeLevel)}
            onBackToRoadmap={() => navigate('roadmap')}
          />
        )}

        {activeTab === 'dialogue' && (
          <DialogueView
            level={activeLevel}
            progress={progress}
            onCompleteDialogue={handleCompleteDialogue}
            onSelectLevel={(lvl) => navigate('dialogue', lvl)}
            onSelectTab={(tab) => navigate(tab, activeLevel)}
            onBackToRoadmap={() => navigate('roadmap')}
          />
        )}

        {activeTab === 'grammar' && (
          <GrammarView
            level={activeLevel}
            progress={progress}
            onToggleGrammar={handleToggleGrammar}
            onSelectLevel={(lvl) => navigate('grammar', lvl)}
            onSelectTab={(tab) => navigate(tab, activeLevel)}
            onBackToRoadmap={() => navigate('roadmap')}
          />
        )}

        {activeTab === 'quiz' && (
          <QuizView
            level={activeLevel}
            progress={progress}
            onFinishQuiz={handleFinishQuiz}
            onSelectLevel={(lvl) => navigate('quiz', lvl)}
            onSelectTab={(tab) => navigate(tab, activeLevel)}
            onBackToRoadmap={() => navigate('roadmap')}
          />
        )}

        {activeTab === 'speaking' && (
          <SpeakingView
            level={activeLevel}
            progress={progress}
            onRecordScore={handleRecordSpeakingScore}
            onSelectLevel={(lvl) => navigate('speaking', lvl)}
            onSelectTab={(tab) => navigate(tab, activeLevel)}
            onBackToRoadmap={() => navigate('roadmap')}
          />
        )}

        {activeTab === 'account' && (
          <AccountView
            user={user}
            authReady={authReady}
            syncing={syncing}
            progress={progress}
            customVocab={customVocab}
            history={history}
            userVocabCount={Math.max(globalUserVocabCount ?? 0, customVocab.length)}
            onGlobalVocabCountSynced={(count) => setGlobalUserVocabCount(count)}
            onOpenAuth={openAuth}
            onSignOut={() => void handleSignOut()}
            onAddCustomVocab={handleAddCustomVocab}
            onToggleCustomMastered={handleToggleCustomMastered}
            onDeleteCustomVocab={handleDeleteCustomVocab}
            onDeleteHistoryEntry={handleDeleteHistoryEntry}
          />
        )}
      </main>

      <AuthModal
        open={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={() => setActiveTab('account')}
      />

      <footer className="relative z-20 border-t border-[#DCE4E0] bg-white/80 pb-[calc(5.25rem+env(safe-area-inset-bottom,0px))] pt-6 backdrop-blur-sm md:pb-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 text-xs text-[#4D635B] sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="space-y-1">
            <p className="font-semibold text-[#142620]">
              © 2026 TwinZhongwen · Tác giả: Ngô Duy Thắng
            </p>
            <p>
              Chương trình tự học tiếng Trung theo lộ trình HSK 3.0 (cấp 1–6) · Phiên bản Giáng sinh
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <p className="hidden lg:block">
              Giọng đọc và chấm phát âm chạy ngay trên trình duyệt.
            </p>
            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#CFDAD4] bg-white px-3.5 py-1.5 font-medium text-[#142620] transition-colors hover:bg-[#EFF4F1] active:scale-[0.98]"
            >
              {darkMode ? (
                <Sun className="h-3.5 w-3.5 text-[#F4C96B]" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-[#142620]" />
              )}
              <span>Giao diện: {darkMode ? 'Tối' : 'Sáng'}</span>
            </button>
            <button
              type="button"
              onClick={() => setSnowEnabled((prev) => !prev)}
              className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#CFDAD4] bg-white px-3.5 py-1.5 font-medium text-[#142620] transition-colors hover:bg-[#EFF4F1] active:scale-[0.98]"
            >
              <Snowflake className="h-3.5 w-3.5 text-[#1B5E3F]" />
              <span>Tuyết rơi: {snowEnabled ? 'Bật' : 'Tắt'}</span>
            </button>
          </div>
        </div>
      </footer>
      </div>
    </div>
  );
}

export default App;
