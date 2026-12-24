export type HskLevel = 1 | 2 | 3 | 4 | 5 | 6;

export type AppTab =
  | 'roadmap'
  | 'vocab'
  | 'dialogue'
  | 'grammar'
  | 'quiz'
  | 'speaking'
  | 'account';

export interface VocabItem {
  id: string;
  level: HskLevel;
  hanzi: string;
  pinyin: string;
  meaning: string;
  hanViet?: string;
  partOfSpeech: string;
  exampleZh: string;
  examplePinyin: string;
  exampleVi: string;
}

export interface CustomVocabItem {
  id: string;
  ownerId: string;
  hanzi: string;
  pinyin: string;
  meaning: string;
  hanViet: string;
  level: HskLevel;
  note: string;
  mastered: boolean;
  createdAtMs: number;
  updatedAtMs: number;
}

export type HistoryEntryType =
  | 'vocab'
  | 'dialogue'
  | 'grammar'
  | 'quiz'
  | 'speaking'
  | 'custom_vocab';

export interface StudyHistoryItem {
  id: string;
  ownerId: string;
  type: HistoryEntryType;
  title: string;
  detail: string;
  xpEarned: number;
  score?: number;
  level: HskLevel;
  createdAtMs: number;
}

export interface DialogueLine {
  speaker: string;
  hanzi: string;
  pinyin: string;
  vi: string;
}

export interface DialogueLesson {
  id: string;
  level: HskLevel;
  title: string;
  context: string;
  lines: DialogueLine[];
}

export interface GrammarExample {
  hanzi: string;
  pinyin: string;
  vi: string;
}

export interface GrammarPoint {
  id: string;
  level: HskLevel;
  title: string;
  formula: string;
  explanation: string;
  commonMistake: string;
  examples: GrammarExample[];
}

export interface SpeakingPrompt {
  id: string;
  level: HskLevel;
  hanzi: string;
  pinyin: string;
  vi: string;
  tip: string;
}

export interface HskLevelMeta {
  level: HskLevel;
  title: string;
  subtitle: string;
  description: string;
  accent: string;
  accentSoft: string;
  accentDark: string;
}

export type QuizQuestionType = 'zh-to-vi' | 'zh-to-pinyin' | 'audio-to-zh';

export interface QuizQuestion {
  id: string;
  type: QuizQuestionType;
  vocab: VocabItem;
  promptLabel: string;
  options: {
    id: string;
    label: string;
    sublabel?: string;
    isCorrect: boolean;
  }[];
}

export interface LearningProgress {
  masteredIds: string[];
  completedDialogues: string[];
  completedGrammar: string[];
  speakingBestScores: Record<string, number>;
  quizBestScores: Record<number, number>;
  xp: number;
  dailyXp: number;
  dailyGoal: number;
  streak: number;
  lastStudyDate: string;
  lastLevel: HskLevel;
  lastTab: AppTab;
}

export interface CharMatchResult {
  char: string;
  matched: boolean;
  status: 'correct' | 'wrong' | 'missing';
}

export interface PronunciationScore {
  score: number;
  matchedCount: number;
  totalChars: number;
  chars: CharMatchResult[];
  extraChars: string[];
  feedback: string;
  levelLabel: 'Xuất sắc' | 'Khá tốt' | 'Cần luyện thêm' | 'Thử lại';
}

export interface AdminLearnerSummary {
  uid: string;
  displayName: string;
  email: string;
  xp: number;
  streak: number;
  masteredCount: number;
  lastLevel: HskLevel;
  lastStudyDate: string;
}

