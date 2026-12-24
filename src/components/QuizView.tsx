import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import { VOCAB_LIST } from '../data/vocab';
import { getLevelMeta } from '../data/levels';
import {
  XP_PER_QUIZ_CORRECT,
  generateQuizQuestions,
  scoreQuiz,
} from '../utils/learning';
import { speakChinese } from '../utils/speech';
import { LevelNavStrip } from './LevelNavStrip';
import type { AppTab, HskLevel, LearningProgress, QuizQuestion } from '../types';

interface QuizViewProps {
  level: HskLevel;
  progress: LearningProgress;
  onFinishQuiz: (level: HskLevel, percent: number, earnedXp: number) => void;
  onSelectLevel: (level: HskLevel) => void;
  onSelectTab: (tab: AppTab) => void;
  onBackToRoadmap: () => void;
}

export function QuizView({
  level,
  progress,
  onFinishQuiz,
  onSelectLevel,
  onSelectTab,
  onBackToRoadmap,
}: QuizViewProps) {
  const [phase, setPhase] = useState<'intro' | 'active' | 'result'>('intro');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [savedForRun, setSavedForRun] = useState(false);

  const meta = getLevelMeta(level);
  const levelPool = VOCAB_LIST.filter((item) => item.level === level);
  const bestScore = progress.quizBestScores[level];

  useEffect(() => {
    setPhase('intro');
    setQuestions([]);
    setCurrentIdx(0);
    setAnswers({});
    setSavedForRun(false);
  }, [level]);

  const startQuiz = () => {
    const generated = generateQuizQuestions(levelPool, Math.min(10, levelPool.length));
    setQuestions(generated);
    setCurrentIdx(0);
    setAnswers({});
    setSavedForRun(false);
    setPhase('active');
    if (generated[0]?.type === 'audio-to-zh') {
      speakChinese(generated[0].vocab.hanzi, { rate: 0.85 });
    }
  };

  const currentQuestion = questions[currentIdx];
  const selectedOptId = currentQuestion ? answers[currentQuestion.id] : undefined;
  const isAnswered = Boolean(selectedOptId);

  const handleChoose = (optId: string) => {
    if (!currentQuestion || isAnswered) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optId }));
  };

  const handleNext = () => {
    if (currentIdx + 1 < questions.length) {
      const nextIdx = currentIdx + 1;
      setCurrentIdx(nextIdx);
      if (questions[nextIdx]?.type === 'audio-to-zh') {
        speakChinese(questions[nextIdx].vocab.hanzi, { rate: 0.85 });
      }
      return;
    }

    const summary = scoreQuiz(questions, answers);
    if (!savedForRun) {
      onFinishQuiz(level, summary.percent, summary.earnedXp);
      setSavedForRun(true);
    }
    setPhase('result');
  };

  const summary = phase === 'result' ? scoreQuiz(questions, answers) : null;

  return (
    <div className="pb-12">
      <LevelNavStrip
        level={level}
        activeTab="quiz"
        onSelectLevel={onSelectLevel}
        onSelectTab={onSelectTab}
        onBackToRoadmap={onBackToRoadmap}
      />

      <div className="mx-auto max-w-2xl">
        {phase === 'intro' && (
          <div className="rounded-2xl border border-[#DCE4E0] bg-white p-5 sm:p-8">
            <div className="flex items-start gap-3.5 sm:gap-4">
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white sm:h-12 sm:w-12"
                style={{ backgroundColor: meta.accent }}
              >
                <Trophy className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-[#142620] sm:text-xl">
                  Kiểm tra HSK {level}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4D635B]">
                  {Math.min(10, levelPool.length)} câu trắc nghiệm trộn 3 dạng: chọn nghĩa tiếng
                  Việt, chọn pinyin đúng và nghe – chọn chữ Hán. Đúng mỗi câu cộng +
                  {XP_PER_QUIZ_CORRECT} XP. Đạt từ 80% trở lên để hoàn thành cấp.
                </p>
                {bestScore !== undefined && (
                  <p className="mt-3 text-sm font-semibold text-[#142620] tabular-nums">
                    Điểm cao nhất hiện tại: {bestScore}%
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6 sm:mt-7">
              <button
                type="button"
                onClick={startQuiz}
                style={{ backgroundColor: meta.accent }}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90 active:scale-[0.98] sm:w-auto"
              >
                Bắt đầu làm bài
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {phase === 'active' && currentQuestion && (
          <div className="rounded-2xl border border-[#DCE4E0] bg-white p-5 sm:p-8">
            <div className="mb-4 flex items-center justify-between text-xs font-semibold text-[#4D635B] tabular-nums">
              <span>
                Câu {currentIdx + 1} / {questions.length}
              </span>
              <span>
                {currentQuestion.type === 'zh-to-vi'
                  ? 'Đọc hiểu nghĩa'
                  : currentQuestion.type === 'zh-to-pinyin'
                    ? 'Nhận diện pinyin'
                    : 'Nghe chọn chữ Hán'}
              </span>
            </div>

            <div className="mb-5 h-2 w-full overflow-hidden rounded-full bg-[#E1E8E4] sm:mb-6">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${Math.round(((currentIdx + 1) / questions.length) * 100)}%`,
                  backgroundColor: meta.accent,
                }}
              />
            </div>

            <p className="text-sm font-medium text-[#4D635B]">
              {currentQuestion.promptLabel}
            </p>

            {/* Prompt Display */}
            <div className="my-5 flex flex-col items-center justify-center rounded-xl border border-[#E6ECE9] bg-[#F8FBFA] px-4 py-7 text-center sm:my-6 sm:py-8">
              {currentQuestion.type === 'audio-to-zh' ? (
                <button
                  type="button"
                  onClick={() => speakChinese(currentQuestion.vocab.hanzi, { rate: 0.85 })}
                  className="inline-flex min-h-[48px] items-center gap-2.5 rounded-xl bg-[#C42B2B] px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#A32222] active:scale-[0.98]"
                >
                  <Volume2 className="h-5 w-5" />
                  Nghe phát âm mẫu
                </button>
              ) : (
                <>
                  <span className="font-zh text-4xl font-bold text-[#142620] sm:text-5xl lg:text-6xl">
                    {currentQuestion.vocab.hanzi}
                  </span>
                  <button
                    type="button"
                    onClick={() => speakChinese(currentQuestion.vocab.hanzi, { rate: 0.9 })}
                    aria-label={`Nghe đọc ${currentQuestion.vocab.hanzi}`}
                    className="mt-4 inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-[#C42B2B] hover:bg-[#FFF5F5]"
                  >
                    <Volume2 className="h-4 w-4" />
                    Nghe đọc
                  </button>
                </>
              )}
            </div>

            {/* Options */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {currentQuestion.options.map((opt) => {
                const isSelected = selectedOptId === opt.id;
                let stateClass =
                  'border-[#D4DDD8] bg-white text-[#142620] hover:border-[#AEC0B7] hover:bg-[#F5F9F7] active:scale-[0.99]';

                if (isAnswered) {
                  if (opt.isCorrect) {
                    stateClass = 'border-[#1B5E3F] bg-[#E9F3EE] text-[#13442D]';
                  } else if (isSelected) {
                    stateClass = 'border-[#C42B2B] bg-[#FDECEC] text-[#7A1C1C]';
                  } else {
                    stateClass = 'border-[#E6ECE9] bg-[#F8FBFA] text-[#7B8B84]';
                  }
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleChoose(opt.id)}
                    className={`flex min-h-[54px] items-center justify-between gap-2 rounded-xl border px-4 py-3.5 text-left transition-colors ${stateClass}`}
                  >
                    <div className="min-w-0">
                      <span
                        className={`block font-bold ${
                          currentQuestion.type === 'audio-to-zh'
                            ? 'font-zh text-2xl'
                            : 'text-sm sm:text-base'
                        }`}
                      >
                        {opt.label}
                      </span>
                      {opt.sublabel && (
                        <span className="mt-0.5 block text-xs opacity-75">
                          {opt.sublabel}
                        </span>
                      )}
                    </div>
                    {isAnswered && opt.isCorrect && (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-[#1B5E3F]" />
                    )}
                    {isAnswered && isSelected && !opt.isCorrect && (
                      <XCircle className="h-5 w-5 shrink-0 text-[#C42B2B]" />
                    )}
                  </button>
                );
              })}
            </div>

            {isAnswered && (
              <div className="mt-6 flex flex-col gap-3 border-t border-[#EDF2EF] pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-[#142620]">
                  <span className="font-zh font-bold">{currentQuestion.vocab.hanzi}</span> (
                  {currentQuestion.vocab.pinyin}) — {currentQuestion.vocab.meaning}
                </p>
                <button
                  type="button"
                  onClick={handleNext}
                  style={{ backgroundColor: meta.accent }}
                  className="inline-flex min-h-[46px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-5 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90 active:scale-[0.98] sm:w-auto"
                >
                  {currentIdx + 1 < questions.length ? 'Câu tiếp theo' : 'Xem kết quả'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {phase === 'result' && summary && (
          <div className="rounded-2xl border border-[#DCE4E0] bg-white p-5 sm:p-8">
            <div className="text-center">
              <p className="text-sm font-semibold text-[#4D635B]">
                Kết quả Kiểm tra HSK {level}
              </p>
              <p className="mt-2 text-5xl font-extrabold text-[#142620] tabular-nums">
                {summary.percent}%
              </p>
              <p className="mt-2 text-sm text-[#4D635B] tabular-nums">
                Trả lời đúng {summary.correctCount}/{summary.totalCount} câu · Nhận thêm +
                {summary.earnedXp} XP
              </p>
              <p
                className={`mt-3 inline-flex items-center gap-1.5 text-sm font-bold ${
                  summary.passed ? 'text-[#1B5E3F]' : 'text-[#A62626]'
                }`}
              >
                {summary.passed ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    Đạt chuẩn! Bạn đã sẵn sàng tiến lên cấp tiếp theo.
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 shrink-0" />
                    Chưa đạt mốc 80%. Hãy ôn lại từ vựng rồi thử sức lần nữa.
                  </>
                )}
              </p>
            </div>

            <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:mt-7 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={startQuiz}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-[#CFDAD4] bg-white px-5 py-2.5 text-sm font-semibold text-[#142620] hover:bg-[#EFF4F1]"
              >
                <RotateCcw className="h-4 w-4" />
                Làm bài mới
              </button>
              {summary.passed && level < 6 && (
                <button
                  type="button"
                  onClick={() => onSelectLevel((level + 1) as HskLevel)}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#1B5E3F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#144A31]"
                >
                  Học HSK {level + 1}
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="mt-8 border-t border-[#EDF2EF] pt-5">
              <h3 className="mb-3 text-xs font-semibold text-[#4D635B]">
                Rà soát lại từng câu
              </h3>
              <ul className="divide-y divide-[#EDF2EF] text-sm">
                {questions.map((q) => {
                  const chosen = answers[q.id];
                  const isCorrect = q.options.some((o) => o.id === chosen && o.isCorrect);
                  return (
                    <li
                      key={q.id}
                      className="flex items-center justify-between gap-3 py-2.5"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        {isCorrect ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1B5E3F]" />
                        ) : (
                          <XCircle className="h-4 w-4 shrink-0 text-[#C42B2B]" />
                        )}
                        <span className="truncate">
                          <span className="font-zh font-bold text-[#142620]">
                            {q.vocab.hanzi}
                          </span>{' '}
                          <span className="text-[#4D635B]">
                            ({q.vocab.pinyin}) — {q.vocab.meaning}
                          </span>
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakChinese(q.vocab.hanzi, { rate: 0.9 })}
                        aria-label={`Nghe ${q.vocab.hanzi}`}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#C42B2B] hover:bg-[#FFF5F5]"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
