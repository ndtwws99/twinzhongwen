import type {
  CharMatchResult,
  HskLevel,
  LearningProgress,
  PronunciationScore,
  QuizQuestion,
  QuizQuestionType,
  VocabItem,
} from '../types';

export const DEFAULT_DAILY_GOAL = 20;
export const XP_PER_MASTERED_WORD = 2;
export const XP_PER_QUIZ_CORRECT = 5;
export const XP_PER_DIALOGUE_DONE = 8;
export const XP_PER_SPEAKING_PASS = 6;
export const VOCAB_CHUNK_SIZE = 25;

export function getTodayKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createInitialProgress(today = getTodayKey()): LearningProgress {
  return {
    masteredIds: [],
    completedDialogues: [],
    completedGrammar: [],
    speakingBestScores: {},
    quizBestScores: {},
    xp: 0,
    dailyXp: 0,
    dailyGoal: DEFAULT_DAILY_GOAL,
    streak: 1,
    lastStudyDate: today,
    lastLevel: 1,
    lastTab: 'roadmap',
  };
}

function getDayDifference(prevDateKey: string, nextDateKey: string): number {
  const prev = new Date(`${prevDateKey}T00:00:00Z`).getTime();
  const next = new Date(`${nextDateKey}T00:00:00Z`).getTime();
  if (Number.isNaN(prev) || Number.isNaN(next)) return 0;
  return Math.round((next - prev) / (1000 * 60 * 60 * 24));
}

export function applyStudyXp(
  progress: LearningProgress,
  amount: number,
  today = getTodayKey(),
): LearningProgress {
  const safeAmount = Math.max(0, Math.round(amount));
  const diff = getDayDifference(progress.lastStudyDate, today);

  let nextStreak = progress.streak;
  let nextDailyXp = progress.dailyXp;

  if (diff === 1) {
    nextStreak = progress.streak + 1;
    nextDailyXp = safeAmount;
  } else if (diff > 1) {
    nextStreak = 1;
    nextDailyXp = safeAmount;
  } else {
    nextDailyXp = progress.dailyXp + safeAmount;
  }

  return {
    ...progress,
    xp: progress.xp + safeAmount,
    dailyXp: nextDailyXp,
    streak: Math.max(1, nextStreak),
    lastStudyDate: diff >= 0 ? today : progress.lastStudyDate,
  };
}

export function syncDailyState(
  progress: LearningProgress,
  today = getTodayKey(),
): LearningProgress {
  const diff = getDayDifference(progress.lastStudyDate, today);
  if (diff <= 0) return progress;
  return {
    ...progress,
    dailyXp: 0,
    streak: diff === 1 ? progress.streak : 1,
  };
}

export function calculateDailyPercent(progress: LearningProgress): number {
  if (progress.dailyGoal <= 0) return 100;
  return Math.min(100, Math.round((progress.dailyXp / progress.dailyGoal) * 100));
}

export function normalizeQuery(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function filterVocabulary(
  items: VocabItem[],
  options: {
    level?: HskLevel;
    search?: string;
    status?: 'all' | 'unmastered' | 'mastered';
    masteredIds: Set<string>;
  },
): VocabItem[] {
  const normalizedSearch = normalizeQuery(options.search ?? '');
  const rawSearch = (options.search ?? '').trim().toLowerCase();

  return items.filter((item) => {
    if (options.level && item.level !== options.level) return false;

    const isMastered = options.masteredIds.has(item.id);
    if (options.status === 'mastered' && !isMastered) return false;
    if (options.status === 'unmastered' && isMastered) return false;

    if (!rawSearch) return true;

    const hanziMatch = item.hanzi.includes(rawSearch);
    const pinyinMatch =
      item.pinyin.toLowerCase().includes(rawSearch) ||
      normalizeQuery(item.pinyin).includes(normalizedSearch);
    const meaningMatch =
      item.meaning.toLowerCase().includes(rawSearch) ||
      normalizeQuery(item.meaning).includes(normalizedSearch);
    const hanVietMatch = item.hanViet
      ? normalizeQuery(item.hanViet).includes(normalizedSearch)
      : false;

    return hanziMatch || pinyinMatch || meaningMatch || hanVietMatch;
  });
}

export function chunkVocabulary<T>(items: T[], size = VOCAB_CHUNK_SIZE): T[][] {
  if (size <= 0) return [items];
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

export function stripChinesePunctuation(text: string): string {
  return text.replace(/[\s，。！？；：、“”‘’（）()《》【】—…,.!?;:'"\-·]/g, '');
}

export function scorePronunciation(target: string, spoken: string): PronunciationScore {
  const cleanTarget = stripChinesePunctuation(target);
  const cleanSpoken = stripChinesePunctuation(spoken);

  if (!cleanTarget) {
    return {
      score: 0,
      matchedCount: 0,
      totalChars: 0,
      chars: [],
      extraChars: [],
      feedback: 'Chưa có câu mẫu để đối chiếu.',
      levelLabel: 'Thử lại',
    };
  }

  const targetChars = Array.from(cleanTarget);
  const spokenChars = Array.from(cleanSpoken);

  if (spokenChars.length === 0) {
    return {
      score: 0,
      matchedCount: 0,
      totalChars: targetChars.length,
      chars: targetChars.map((char) => ({ char, matched: false, status: 'missing' })),
      extraChars: [],
      feedback: 'Chưa ghi nhận được giọng đọc. Bạn hãy bấm micro và đọc chậm, rõ ràng.',
      levelLabel: 'Thử lại',
    };
  }

  // LCS-based matching for resilient character-level scoring even with skipped/extra syllables
  const m = targetChars.length;
  const n = spokenChars.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      if (targetChars[i] === spokenChars[j]) {
        dp[i][j] = 1 + dp[i + 1][j + 1];
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const matchedTargetIdx = new Set<number>();
  const matchedSpokenIdx = new Set<number>();
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (targetChars[i] === spokenChars[j]) {
      matchedTargetIdx.add(i);
      matchedSpokenIdx.add(j);
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      i += 1;
    } else {
      j += 1;
    }
  }

  const chars: CharMatchResult[] = targetChars.map((char, idx) => ({
    char,
    matched: matchedTargetIdx.has(idx),
    status: matchedTargetIdx.has(idx) ? 'correct' : spokenChars.length > idx ? 'wrong' : 'missing',
  }));

  const extraChars = spokenChars.filter((_, idx) => !matchedSpokenIdx.has(idx));
  const matchedCount = matchedTargetIdx.size;
  const rawRatio = matchedCount / m;
  const extraPenalty = Math.min(0.15, (extraChars.length / m) * 0.15);
  const score = Math.max(0, Math.min(100, Math.round((rawRatio - extraPenalty) * 100)));

  let levelLabel: PronunciationScore['levelLabel'] = 'Thử lại';
  let feedback = 'Hãy nghe lại câu mẫu và chú ý thanh điệu của từng chữ.';

  if (score >= 90) {
    levelLabel = 'Xuất sắc';
    feedback = 'Phát âm rất chuẩn xác! Bạn có thể chuyển sang câu tiếp theo.';
  } else if (score >= 70) {
    levelLabel = 'Khá tốt';
    feedback = 'Khá rõ ràng. Thử đọc lại những chữ được đánh dấu đỏ để đạt điểm tối đa.';
  } else if (score >= 40) {
    levelLabel = 'Cần luyện thêm';
    feedback = 'Bạn đã đúng một phần. Nghe lại mẫu tốc độ chậm và tách nhịp từng cụm từ.';
  }

  return {
    score,
    matchedCount,
    totalChars: m,
    chars,
    extraChars,
    feedback,
    levelLabel,
  };
}

function deterministicShuffle<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateQuizQuestions(
  pool: VocabItem[],
  count = 10,
  rng: () => number = Math.random,
): QuizQuestion[] {
  if (pool.length === 0) return [];
  const shuffledPool = deterministicShuffle(pool, rng);
  const selected = shuffledPool.slice(0, Math.min(count, shuffledPool.length));
  const types: QuizQuestionType[] = ['zh-to-vi', 'zh-to-pinyin', 'audio-to-zh'];

  return selected.map((vocab, idx) => {
    const type = types[idx % types.length];
    const distractors = deterministicShuffle(
      pool.filter((item) => item.id !== vocab.id),
      rng,
    ).slice(0, 3);

    const rawOptions = deterministicShuffle([vocab, ...distractors], rng);

    const options = rawOptions.map((opt) => {
      if (type === 'zh-to-vi') {
        return {
          id: opt.id,
          label: opt.meaning,
          sublabel: opt.partOfSpeech,
          isCorrect: opt.id === vocab.id,
        };
      }
      if (type === 'zh-to-pinyin') {
        return {
          id: opt.id,
          label: opt.pinyin,
          isCorrect: opt.id === vocab.id,
        };
      }
      return {
        id: opt.id,
        label: opt.hanzi,
        isCorrect: opt.id === vocab.id,
      };
    });

    const promptLabel =
      type === 'zh-to-vi'
        ? 'Chọn nghĩa tiếng Việt đúng cho từ sau:'
        : type === 'zh-to-pinyin'
          ? 'Chọn phiên âm pinyin chính xác:'
          : 'Bấm nghe phát âm rồi chọn chữ Hán đúng:';

    return {
      id: `q-${idx + 1}-${vocab.id}`,
      type,
      vocab,
      promptLabel,
      options,
    };
  });
}

export function scoreQuiz(
  questions: QuizQuestion[],
  answers: Record<string, string>,
): {
  correctCount: number;
  totalCount: number;
  percent: number;
  earnedXp: number;
  passed: boolean;
} {
  const totalCount = questions.length;
  if (totalCount === 0) {
    return { correctCount: 0, totalCount: 0, percent: 0, earnedXp: 0, passed: false };
  }
  const correctCount = questions.reduce((acc, q) => {
    const selectedId = answers[q.id];
    const matched = q.options.find((opt) => opt.id === selectedId && opt.isCorrect);
    return acc + (matched ? 1 : 0);
  }, 0);

  const percent = Math.round((correctCount / totalCount) * 100);
  return {
    correctCount,
    totalCount,
    percent,
    earnedXp: correctCount * XP_PER_QUIZ_CORRECT,
    passed: percent >= 80,
  };
}
