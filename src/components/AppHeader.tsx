import {
  BookOpen,
  FileText,
  Map,
  Mic,
  Moon,
  Snowflake,
  Sun,
  Trophy,
  UserCircle2,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { AppTab } from '../types';

interface AppHeaderProps {
  activeTab: AppTab;
  user: User | null;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onNavigate: (tab: AppTab) => void;
  onOpenAuth: () => void;
}

const NAV_ITEMS: { id: AppTab; label: string; icon: typeof Map }[] = [
  { id: 'roadmap', label: 'Lộ trình', icon: Map },
  { id: 'vocab', label: 'Từ vựng', icon: BookOpen },
  { id: 'grammar', label: 'Ngữ pháp', icon: FileText },
  { id: 'quiz', label: 'Kiểm tra', icon: Trophy },
  { id: 'speaking', label: 'Phát âm', icon: Mic },
];

export function AppHeader({
  activeTab,
  user,
  darkMode,
  onToggleDarkMode,
  onNavigate,
  onOpenAuth,
}: AppHeaderProps) {
  const shortName =
    user?.displayName?.trim().split(/\s+/).slice(-1)[0] ||
    user?.email?.split('@')[0] ||
    'Tài khoản';

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[#DCE4E0] bg-[#F7F9F8]/95 backdrop-blur-md">
        <div aria-hidden="true" className="noel-ribbon h-[3px] w-full" />
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 md:h-16 md:gap-4 lg:gap-8 lg:px-8">
          <button
            type="button"
            onClick={() => onNavigate('roadmap')}
            className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap shrink-0 text-base font-extrabold tracking-tight text-[#142620] transition-opacity hover:opacity-80 sm:text-lg"
          >
            <Snowflake aria-hidden="true" className="h-4 w-4 text-[#1B5E3F]" strokeWidth={2.25} />
            <span>
              Twin<span className="text-[#C42B2B]">Zhongwen</span>
            </span>
          </button>

          <nav
            aria-label="Điều hướng chính"
            className="hidden md:flex items-center gap-5 lg:gap-7"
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
                      ? 'text-[#142620] font-semibold'
                      : 'text-[#4D635B] hover:text-[#142620]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[19px] h-[2px] bg-[#C42B2B]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
              title={darkMode ? 'Chế độ sáng' : 'Chế độ tối'}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#CFDAD4] bg-white text-[#142620] transition-colors hover:bg-[#EFF4F1] active:scale-[0.96]"
            >
              {darkMode ? (
                <Sun className="h-[18px] w-[18px] text-[#F4C96B]" />
              ) : (
                <Moon className="h-[18px] w-[18px] text-[#142620]" />
              )}
            </button>

            {user ? (
              <button
                type="button"
                onClick={() => onNavigate('account')}
                className={`inline-flex min-h-[40px] max-w-[120px] items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border px-2.5 py-1.5 text-sm font-semibold transition-colors sm:max-w-[160px] sm:gap-2 sm:px-3.5 sm:py-2 ${
                  activeTab === 'account'
                    ? 'border-[#142620] bg-[#142620] text-white'
                    : 'border-[#CFDAD4] bg-white text-[#142620] hover:bg-[#EFF4F1]'
                }`}
              >
                <UserCircle2 className="h-4 w-4 shrink-0" />
                <span className="truncate">{shortName}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="inline-flex min-h-[40px] items-center whitespace-nowrap shrink-0 rounded-lg bg-[#C42B2B] px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-[#A32222] active:scale-[0.98] sm:px-4 sm:py-2"
              >
                Đăng nhập
              </button>
            )}
          </div>
        </div>
      </header>

      <nav
        aria-label="Điều hướng di động"
        className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-[#DCE4E0] bg-white/95 backdrop-blur-md md:hidden"
      >
        <div className="grid h-[60px] grid-cols-5 items-stretch">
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
                className={`relative flex flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-medium transition-colors active:bg-[#F3F6F4] ${
                  isActive ? 'text-[#C42B2B] font-semibold' : 'text-[#4D635B]'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 top-0 h-[2px] rounded-b-full bg-[#C42B2B]"
                  />
                )}
                <Icon className="h-5 w-5" strokeWidth={isActive ? 2.25 : 1.75} />
                <span className="truncate max-w-full whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
