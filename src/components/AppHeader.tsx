import { BookOpen, FileText, Map, Mic, Trophy } from 'lucide-react';
import type { AppTab } from '../types';

interface AppHeaderProps {
  activeTab: AppTab;
  onNavigate: (tab: AppTab) => void;
  onContinue: () => void;
}

const NAV_ITEMS: { id: AppTab; label: string; icon: typeof Map }[] = [
  { id: 'roadmap', label: 'Lộ trình', icon: Map },
  { id: 'vocab', label: 'Từ vựng', icon: BookOpen },
  { id: 'grammar', label: 'Ngữ pháp', icon: FileText },
  { id: 'quiz', label: 'Kiểm tra', icon: Trophy },
  { id: 'speaking', label: 'Phát âm', icon: Mic },
];

export function AppHeader({ activeTab, onNavigate, onContinue }: AppHeaderProps) {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[#E0E6DF] bg-[#F6F8F5]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => onNavigate('roadmap')}
            className="whitespace-nowrap shrink-0 text-lg font-extrabold tracking-tight text-[#17211B] transition-opacity hover:opacity-80"
          >
            Twin<span className="text-[#D63A2F]">Zhongwen</span>
          </button>

          <nav
            aria-label="Điều hướng chính"
            className="hidden md:flex items-center gap-7"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                activeTab === item.id ||
                (activeTab === 'dialogue' && item.id === 'vocab');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative whitespace-nowrap shrink-0 py-1 text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-[#17211B] font-semibold'
                      : 'text-[#56635A] hover:text-[#17211B]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[19px] h-[2px] bg-[#D63A2F]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={onContinue}
              className="whitespace-nowrap shrink-0 rounded-lg bg-[#D63A2F] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#B92C24]"
            >
              Học tiếp
            </button>
          </div>
        </div>
      </header>

      <nav
        aria-label="Điều hướng di động"
        className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-center justify-around border-t border-[#E0E6DF] bg-white/95 backdrop-blur-sm md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            activeTab === item.id ||
            (activeTab === 'dialogue' && item.id === 'vocab');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex h-full min-w-[60px] flex-col items-center justify-center gap-0.5 px-2 text-[11px] font-medium transition-colors ${
                isActive ? 'text-[#D63A2F] font-semibold' : 'text-[#56635A]'
              }`}
            >
              <Icon className="h-5 w-5" strokeWidth={isActive ? 2.25 : 1.75} />
              <span className="whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
