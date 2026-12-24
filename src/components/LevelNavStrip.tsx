import { ArrowLeft, BookOpen, FileText, MessageSquare, Mic, Trophy } from 'lucide-react';
import { HSK_LEVELS, getLevelMeta } from '../data/levels';
import type { AppTab, HskLevel } from '../types';

interface LevelNavStripProps {
  level: HskLevel;
  activeTab: AppTab;
  onSelectLevel: (level: HskLevel) => void;
  onSelectTab: (tab: AppTab) => void;
  onBackToRoadmap: () => void;
}

const MODULE_TABS: { id: Exclude<AppTab, 'roadmap'>; label: string; icon: typeof BookOpen }[] = [
  { id: 'vocab', label: 'Từ vựng', icon: BookOpen },
  { id: 'dialogue', label: 'Bài khoá', icon: MessageSquare },
  { id: 'grammar', label: 'Ngữ pháp', icon: FileText },
  { id: 'speaking', label: 'Phát âm', icon: Mic },
  { id: 'quiz', label: 'Kiểm tra', icon: Trophy },
];

export function LevelNavStrip({
  level,
  activeTab,
  onSelectLevel,
  onSelectTab,
  onBackToRoadmap,
}: LevelNavStripProps) {
  const meta = getLevelMeta(level);

  return (
    <section className="mb-6 border-b border-[#DCE4E0] pb-5 sm:mb-8 sm:pb-6">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <button
          type="button"
          onClick={onBackToRoadmap}
          className="inline-flex min-h-[40px] w-fit items-center gap-1.5 whitespace-nowrap text-sm font-medium text-[#4D635B] transition-colors hover:text-[#142620]"
        >
          <ArrowLeft className="h-4 w-4" />
          Tất cả các cấp
        </button>

        <div
          role="group"
          aria-label="Chọn cấp độ HSK"
          className="no-scrollbar flex flex-nowrap items-center gap-1 overflow-x-auto rounded-lg bg-[#E9F0EC] p-1 sm:w-fit"
        >
          {HSK_LEVELS.map((item) => {
            const isSelected = item.level === level;
            return (
              <button
                key={item.level}
                type="button"
                onClick={() => onSelectLevel(item.level)}
                className={`min-h-[38px] whitespace-nowrap shrink-0 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  isSelected
                    ? 'bg-white text-[#142620] shadow-sm'
                    : 'text-[#4D635B] hover:text-[#142620]'
                }`}
              >
                HSK {item.level}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mb-4 sm:mb-5">
        <h1 className="text-xl font-extrabold tracking-tight text-[#142620] sm:text-2xl lg:text-3xl">
          {meta.title}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#4D635B] sm:text-base">
          {meta.description}
        </p>
      </div>

      <div className="no-scrollbar -mx-4 flex flex-nowrap items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
        {MODULE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              style={isActive ? { backgroundColor: meta.accent, borderColor: meta.accent } : undefined}
              className={`inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors active:scale-[0.98] ${
                isActive
                  ? 'text-white shadow-sm'
                  : 'border-[#D4DDD8] bg-white text-[#294037] hover:border-[#B5C4BC] hover:bg-[#F5F9F7]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
