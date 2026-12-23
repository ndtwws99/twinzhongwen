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
          <div className="rounded-2xl border border-[#E0E6DF] bg-white p-8">
            <div className="flex items-start gap-4">
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white"
                style={{ backgroundColor: meta.accent }}
              >
                <Trophy className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-[#17211B]">
                  Kiểm tra HSK {level}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#56635A]">
                  {Math.min(10, levelPool.length)} câu trắc nghiệm trộn 3 dạng: chọn nghĩa tiếng
                  Việt, chọn pinyin đúng và nghe – chọn chữ Hán. Đúng mỗi câu cộng +
                  {XP_PER_QUIZ_CORRECT} XP. Đạt từ 80% trở lên để hoàn thành cấp.
                </p>
                {bestScore !== undefined && (
                  <p className="mt-3 text-sm font-semibold text-[#17211B] tabular-nums">
                    Điểm cao nhất hiện tại: {bestScore}%
                  </p>
                )}
              </div>
            </div>

            <div className="mt-7">
              <button
                type="button"
                onClick={startQuiz}
                style={{ backgroundColor: meta.accent }}
                className="inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90"
              >
                Bắt đầu làm bài
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {phase === 'active' && currentQuestion && (
          <div className="rounded-2xl border border-[#E0E6DF] bg-white p-6 sm:p-8">
            <div className="mb-4 flex items-center justify-between text-xs font-semibold text-[#56635A] tabular-nums">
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

            <div className="mb-6 h-2 w-full overflow-hidden rounded-full bg-[#E3EAE2]">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${Math.round(((currentIdx + 1) / questions.length) * 100)}%`,
                  backgroundColor: meta.accent,
                }}
              />
            </div>

            <p className="text-sm font-medium text-[#56635A]">
              {currentQuestion.promptLabel}
            </p>

            {/* Prompt Display */}
            <div className="my-6 flex flex-col items-center justify-center rounded-xl border border-[#EEF2ED] bg-[#FAFBF9] py-8 text-center">
              {currentQuestion.type === 'audio-to-zh' ? (
                <button
                  type="button"
                  onClick={() => speakChinese(currentQuestion.vocab.hanzi, { rate: 0.85 })}
                  className="inline-flex items-center gap-2.5 rounded-xl bg-[#D63A2F] px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#B92C24]"
                >
                  <Volume2 className="h-5 w-5" />
                  Nghe phát âm mẫu
                </button>
              ) : (
                <>
                  <span className="font-zh text-5xl font-bold text-[#17211B] sm:text-6xl">
                    {currentQuestion.vocab.hanzi}
                  </span>
                  <button
                    type="button"
                    onClick={() => speakChinese(currentQuestion.vocab.hanzi, { rate: 0.9 })}
                    aria-label={`Nghe đọc ${currentQuestion.vocab.hanzi}`}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#D63A2F] hover:underline"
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
                  'border-[#DCE3DB] bg-white text-[#17211B] hover:border-[#B4C0B3] hover:bg-[#F9FBF9]';

                if (isAnswered) {
                  if (opt.isCorrect) {
                    stateClass = 'border-[#2E7D32] bg-[#EAF4EA] text-[#1B4D1E]';
                  } else if (isSelected) {
                    stateClass = 'border-[#C62828] bg-[#FDECEC] text-[#7A1C1C]';
                  } else {
                    stateClass = 'border-[#E6ECE5] bg-[#FAFBF9] text-[#7B877F]';
                  }
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleChoose(opt.id)}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3.5 text-left transition-colors ${stateClass}`}
                  >
                    <div>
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
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-[#2E7D32]" />
                    )}
                    {isAnswered && isSelected && !opt.isCorrect && (
                      <XCircle className="h-5 w-5 shrink-0 text-[#C62828]" />
                    )}
                  </button>
                );
              })}
            </div>

            {isAnswered && (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#EEF2ED] pt-5">
                <p className="text-sm text-[#17211B]">
                  <span className="font-zh font-bold">{currentQuestion.vocab.hanzi}</span> (
                  {currentQuestion.vocab.pinyin}) — {currentQuestion.vocab.meaning}
                </p>
                <button
                  type="button"
                  onClick={handleNext}
                  style={{ backgroundColor: meta.accent }}
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-5 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
                >
                  {currentIdx + 1 < questions.length ? 'Câu tiếp theo' : 'Xem kết quả'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {phase === 'result' && summary && (
          <div className="rounded-2xl border border-[#E0E6DF] bg-white p-8">
            <div className="text-center">
              <p className="text-sm font-semibold text-[#56635A]">
                Kết quả Kiểm tra HSK {level}
              </p>
              <p className="mt-2 text-5xl font-extrabold text-[#17211B] tabular-nums">
                {summary.percent}%
              </p>
              <p className="mt-2 text-sm text-[#56635A] tabular-nums">
                Trả lời đúng {summary.correctCount}/{summary.totalCount} câu · Nhận thêm +
                {summary.earnedXp} XP
              </p>
              <p
                className={`mt-3 inline-flex items-center gap-1.5 text-sm font-bold ${
                  summary.passed ? 'text-[#2E7D32]' : 'text-[#B92C24]'
                }`}
              >
                {summary.passed ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Đạt chuẩn! Bạn đã sẵn sàng tiến lên cấp tiếp theo.
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4" />
                    Chưa đạt mốc 80%. Hãy ôn lại từ vựng rồi thử sức lần nữa.
                  </>
                )}
              </p>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={startQuiz}
                className="inline-flex items-center gap-2 rounded-lg border border-[#D4DDD3] bg-white px-5 py-2.5 text-sm font-semibold text-[#17211B] hover:bg-[#F3F6F2]"
              >
                <RotateCcw className="h-4 w-4" />
                Làm bài mới
              </button>
              {summary.passed && level < 6 && (
                <button
                  type="button"
                  onClick={() => onSelectLevel((level + 1) as HskLevel)}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#2E7D32] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#256628]"
                >
                  Học HSK {level + 1}
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="mt-8 border-t border-[#EEF2ED] pt-5">
              <h3 className="mb-3 text-xs font-semibold text-[#56635A]">
                Rà soát lại từng câu
              </h3>
              <ul className="divide-y divide-[#EEF2ED] text-sm">
                {questions.map((q) => {
                  const chosen = answers[q.id];
                  const isCorrect = q.options.some((o) => o.id === chosen && o.isCorrect);
                  return (
                    <li
                      key={q.id}
                      className="flex items-center justify-between gap-4 py-2.5"
                    >
                      <div className="flex items-center gap-2.5">
                        {isCorrect ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2E7D32]" />
                        ) : (
                          <XCircle className="h-4 w-4 shrink-0 text-[#C62828]" />
                        )}
                        <span className="font-zh font-bold text-[#17211B]">
                          {q.vocab.hanzi}
                        </span>
                        <span className="text-[#56635A]">
                          ({q.vocab.pinyin}) — {q.vocab.meaning}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakChinese(q.vocab.hanzi, { rate: 0.9 })}
                        aria-label={`Nghe ${q.vocab.hanzi}`}
                        className="text-[#D63A2F] hover:opacity-75"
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
