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
              className="rounded-2xl border border-[#E0E6DF] bg-white p-6 sm:p-8"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h2 className="text-xl font-extrabold text-[#17211B]">
                  <span className="mr-2 font-mono-num text-[#56635A]">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  {point.title}
                </h2>
                <button
                  type="button"
                  onClick={() => onToggleGrammar(point.id)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    done
                      ? 'border-[#C6E0C7] bg-[#EAF4EA] text-[#2E7D32]'
                      : 'border-[#DCE3DB] bg-white text-[#56635A] hover:bg-[#F3F6F2]'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {done ? 'Đã nắm vững' : 'Đánh dấu đã hiểu'}
                </button>
              </div>

              <div className="mt-5">
                <p className="text-xs font-semibold text-[#56635A]">Công thức</p>
                <div className="mt-1.5 rounded-xl bg-[#EDF5FC] px-4 py-3 text-sm font-bold text-[#0F4C81]">
                  {point.formula}
                </div>
              </div>

              <div className="mt-5">
                <p className="text-xs font-semibold text-[#56635A]">Giải thích cách dùng</p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#2C3630]">
                  {point.explanation}
                </p>
              </div>

              <div className="mt-5 rounded-xl border border-[#F0CE75] bg-[#FFFBEB] p-4">
                <p className="flex items-start gap-2 text-sm leading-relaxed text-[#714D00]">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B7791F]" />
                  <span>
                    <strong className="font-bold">Lưu ý &amp; lỗi thường gặp:</strong>{' '}
                    {point.commonMistake}
                  </span>
                </p>
              </div>

              <div className="mt-6">
                <p className="mb-2.5 text-xs font-semibold text-[#56635A]">
                  Ví dụ minh hoạ (bấm loa để nghe)
                </p>
                <div className="space-y-2.5">
                  {point.examples.map((ex, eIdx) => (
                    <div
                      key={eIdx}
                      className="flex items-start justify-between gap-4 rounded-xl border border-[#EEF2ED] bg-[#FAFBF9] p-4"
                    >
                      <div>
                        <p className="font-zh text-lg font-medium text-[#17211B]">
                          {ex.hanzi}
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-[#D63A2F]">
                          {ex.pinyin}
                        </p>
                        <p className="mt-1 text-sm text-[#56635A]">{ex.vi}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakChinese(ex.hanzi, { rate: 0.88 })}
                        aria-label={`Nghe ví dụ ${ex.hanzi}`}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DCE3DB] bg-white text-[#D63A2F] transition-colors hover:bg-[#FFF5F4]"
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
