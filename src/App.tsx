import { useEffect, useState } from 'react';
import { AppHeader } from './components/AppHeader';
import { RoadmapView } from './components/RoadmapView';
import { VocabView } from './components/VocabView';
import { DialogueView } from './components/DialogueView';
import { GrammarView } from './components/GrammarView';
import { QuizView } from './components/QuizView';
import { SpeakingView } from './components/SpeakingView';
import {
  XP_PER_DIALOGUE_DONE,
  XP_PER_MASTERED_WORD,
  XP_PER_SPEAKING_PASS,
  applyStudyXp,
  createInitialProgress,
  syncDailyState,
} from './utils/learning';
import type { AppTab, HskLevel, LearningProgress } from './types';

const STORAGE_KEY = 'twinzhongwen_hsk_progress_v1';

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

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage quota errors
    }
  }, [progress]);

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

  const handleToggleMastered = (id: string) => {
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
  };

  const handleCompleteDialogue = (id: string) => {
    setProgress((prev) => {
      if (prev.completedDialogues.includes(id)) return prev;
      const next = applyStudyXp(prev, XP_PER_DIALOGUE_DONE);
      return {
        ...next,
        completedDialogues: [...next.completedDialogues, id],
      };
    });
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
  };

  const handleRecordSpeakingScore = (promptId: string, score: number) => {
    setProgress((prev) => {
      const prevBest = prev.speakingBestScores[promptId] ?? 0;
      const passedFirstTime = prevBest < 70 && score >= 70;
      const base = passedFirstTime ? applyStudyXp(prev, XP_PER_SPEAKING_PASS) : prev;
      return {
        ...base,
        speakingBestScores: {
          ...base.speakingBestScores,
          [promptId]: Math.max(prevBest, score),
        },
      };
    });
  };

  const handleContinue = () => {
    const targetTab = progress.lastTab === 'roadmap' ? 'vocab' : progress.lastTab;
    navigate(targetTab, progress.lastLevel);
  };

  return (
    <div className="min-h-screen bg-[#F6F8F5] text-[#17211B]">
      <AppHeader
        activeTab={activeTab}
        onNavigate={(tab) => navigate(tab)}
        onContinue={handleContinue}
      />

      <main className="mx-auto max-w-6xl px-4 pb-24 pt-8 sm:px-6 md:pb-14 lg:px-8 lg:pt-10">
        {activeTab === 'roadmap' && (
          <RoadmapView
            progress={progress}
            onOpenModule={(level, tab) => navigate(tab, level)}
            onStartSpeaking={() => navigate('speaking', activeLevel)}
          />
        )}

        {activeTab === 'vocab' && (
          <VocabView
            level={activeLevel}
            progress={progress}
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
      </main>

      <footer className="hidden border-t border-[#E0E6DF] bg-white/60 py-6 md:block">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 text-xs text-[#56635A] sm:px-6 lg:px-8">
          <p>
            TwinZhongwen · Chương trình tự học tiếng Trung theo lộ trình HSK 3.0 (cấp 1–6)
          </p>
          <p>
            Giọng đọc và chấm phát âm sử dụng công nghệ giọng nói ngay trên trình duyệt.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
