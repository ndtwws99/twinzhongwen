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
    <section className="mb-8 border-b border-[#E0E6DF] pb-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackToRoadmap}
          className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-medium text-[#56635A] transition-colors hover:text-[#17211B]"
        >
          <ArrowLeft className="h-4 w-4" />
          Tất cả các cấp
        </button>

        <div
          role="group"
          aria-label="Chọn cấp độ HSK"
          className="flex flex-wrap items-center gap-1 rounded-lg bg-[#EAF0E9] p-1"
        >
          {HSK_LEVELS.map((item) => {
            const isSelected = item.level === level;
            return (
              <button
                key={item.level}
                type="button"
                onClick={() => onSelectLevel(item.level)}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isSelected
                    ? 'bg-white text-[#17211B] shadow-sm'
                    : 'text-[#56635A] hover:text-[#17211B]'
                }`}
              >
                HSK {item.level}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mb-5">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#17211B] sm:text-3xl">
          {meta.title}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#56635A] sm:text-base">
          {meta.description}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {MODULE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              style={isActive ? { backgroundColor: meta.accent, borderColor: meta.accent } : undefined}
              className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors ${
                isActive
                  ? 'text-white'
                  : 'border-[#DCE3DB] bg-white text-[#344038] hover:border-[#BFC9BE] hover:bg-[#F9FBF9]'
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
