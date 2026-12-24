import { AlertTriangle, CheckCircle2, Volume2 } from 'lucide-react';
import { GRAMMAR_POINTS } from '../data/grammar';
import { speakChinese } from '../utils/speech';
import { LevelNavStrip } from './LevelNavStrip';
import type { AppTab, HskLevel, LearningProgress } from '../types';

interface GrammarViewProps {
  level: HskLevel;
  progress: LearningProgress;
  onToggleGrammar: (id: string) => void;
  onSelectLevel: (level: HskLevel) => void;
  onSelectTab: (tab: AppTab) => void;
  onBackToRoadmap: () => void;
}

export function GrammarView({
  level,
  progress,
  onToggleGrammar,
  onSelectLevel,
  onSelectTab,
  onBackToRoadmap,
}: GrammarViewProps) {
  const points = GRAMMAR_POINTS.filter((item) => item.level === level);

  return (
    <div className="pb-12">
      <LevelNavStrip
        level={level}
        activeTab="grammar"
        onSelectLevel={onSelectLevel}
        onSelectTab={onSelectTab}
        onBackToRoadmap={onBackToRoadmap}
      />

      <div className="mx-auto max-w-3xl space-y-6">
        {points.map((point, idx) => {
          const done = progress.completedGrammar.includes(point.id);
          return (
            <article
              key={point.id}
              className="rounded-2xl border border-[#DCE4E0] bg-white p-5 sm:p-8"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <h2 className="text-lg font-extrabold text-[#142620] sm:text-xl">
                  <span className="mr-2 font-mono-num text-[#4D635B]">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  {point.title}
                </h2>
                <button
                  type="button"
                  onClick={() => onToggleGrammar(point.id)}
                  className={`inline-flex min-h-[38px] w-fit shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    done
                      ? 'border-[#B4D4C3] bg-[#E9F3EE] text-[#1B5E3F]'
                      : 'border-[#D4DDD8] bg-white text-[#4D635B] hover:bg-[#EFF4F1]'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {done ? 'Đã nắm vững' : 'Đánh dấu đã hiểu'}
                </button>
              </div>

              <div className="mt-5">
                <p className="text-xs font-semibold text-[#4D635B]">Công thức</p>
                <div className="mt-1.5 break-words rounded-xl bg-[#ECF3F9] px-4 py-3 text-sm font-bold text-[#15426E]">
                  {point.formula}
                </div>
              </div>

              <div className="mt-5">
                <p className="text-xs font-semibold text-[#4D635B]">Giải thích cách dùng</p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#253A32]">
                  {point.explanation}
                </p>
              </div>

              <div className="mt-5 rounded-xl border border-[#EBCD7B] bg-[#FFFBF0] p-4">
                <p className="flex items-start gap-2 text-sm leading-relaxed text-[#6E4B00]">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B8862D]" />
                  <span>
                    <strong className="font-bold">Lưu ý &amp; lỗi thường gặp:</strong>{' '}
                    {point.commonMistake}
                  </span>
                </p>
              </div>

              <div className="mt-6">
                <p className="mb-2.5 text-xs font-semibold text-[#4D635B]">
                  Ví dụ minh hoạ (bấm loa để nghe)
                </p>
                <div className="space-y-2.5">
                  {point.examples.map((ex, eIdx) => (
                    <div
                      key={eIdx}
                      className="flex items-start justify-between gap-3 rounded-xl border border-[#EDF2EF] bg-[#F8FBFA] p-3.5 sm:gap-4 sm:p-4"
                    >
                      <div className="min-w-0">
                        <p className="font-zh text-base font-medium text-[#142620] sm:text-lg">
                          {ex.hanzi}
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-[#C42B2B]">
                          {ex.pinyin}
                        </p>
                        <p className="mt-1 text-sm text-[#4D635B]">{ex.vi}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakChinese(ex.hanzi, { rate: 0.88 })}
                        aria-label={`Nghe ví dụ ${ex.hanzi}`}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#D4DDD8] bg-white text-[#C42B2B] transition-colors hover:bg-[#FFF5F5]"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
