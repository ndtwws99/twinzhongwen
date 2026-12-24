import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Play, Square, Volume2 } from 'lucide-react';
import { DIALOGUE_LESSONS } from '../data/dialogues';
import { getLevelMeta } from '../data/levels';
import { speakChinese, speakSequence, stopSpeaking } from '../utils/speech';
import { LevelNavStrip } from './LevelNavStrip';
import type { AppTab, HskLevel, LearningProgress } from '../types';

interface DialogueViewProps {
  level: HskLevel;
  progress: LearningProgress;
  onCompleteDialogue: (id: string) => void;
  onSelectLevel: (level: HskLevel) => void;
  onSelectTab: (tab: AppTab) => void;
  onBackToRoadmap: () => void;
}

export function DialogueView({
  level,
  progress,
  onCompleteDialogue,
  onSelectLevel,
  onSelectTab,
  onBackToRoadmap,
}: DialogueViewProps) {
  const lessons = DIALOGUE_LESSONS.filter((item) => item.level === level);
  const [selectedId, setSelectedId] = useState<string>(lessons[0]?.id ?? '');
  const [showPinyin, setShowPinyin] = useState(true);
  const [showTranslation, setShowTranslation] = useState(true);
  const [activeLineIdx, setActiveLineIdx] = useState<number>(-1);
  const stopSeqRef = useRef<(() => void) | null>(null);

  const meta = getLevelMeta(level);
  const currentLesson = lessons.find((item) => item.id === selectedId) ?? lessons[0];

  useEffect(() => {
    setSelectedId(lessons[0]?.id ?? '');
    stopSeqRef.current?.();
    setActiveLineIdx(-1);
  }, [level]);

  useEffect(() => {
    return () => {
      stopSeqRef.current?.();
      stopSpeaking();
    };
  }, []);

  const handleTogglePlayAll = () => {
    if (!currentLesson) return;
    if (activeLineIdx >= 0) {
      stopSeqRef.current?.();
      stopSeqRef.current = null;
      setActiveLineIdx(-1);
      return;
    }

    stopSeqRef.current = speakSequence(
      currentLesson.lines.map((l) => l.hanzi),
      0.86,
      (idx) => setActiveLineIdx(idx),
      () => {
        stopSeqRef.current = null;
        setActiveLineIdx(-1);
      },
    );
  };

  const handleSelectLesson = (id: string) => {
    stopSeqRef.current?.();
    setActiveLineIdx(-1);
    setSelectedId(id);
  };

  const isCompleted = currentLesson
    ? progress.completedDialogues.includes(currentLesson.id)
    : false;

  return (
    <div className="pb-12">
      <LevelNavStrip
        level={level}
        activeTab="dialogue"
        onSelectLevel={onSelectLevel}
        onSelectTab={onSelectTab}
        onBackToRoadmap={onBackToRoadmap}
      />

      {!currentLesson ? (
        <div className="rounded-2xl border border-[#DCE4E0] bg-white p-8 text-center text-sm text-[#4D635B] sm:p-10">
          Chưa có bài khoá cho cấp độ này.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Lesson Selector: horizontal swipe strip on mobile/tablet, sidebar on desktop */}
          <aside className="lg:col-span-4">
            <h2 className="mb-2.5 text-xs font-semibold text-[#4D635B] lg:mb-3">
              Danh sách bài khoá HSK {level} ({lessons.length})
            </h2>
            <div className="no-scrollbar -mx-4 flex flex-nowrap gap-3 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-col lg:gap-2.5 lg:overflow-visible lg:px-0 lg:pb-0">
              {lessons.map((lesson, idx) => {
                const selected = lesson.id === currentLesson.id;
                const done = progress.completedDialogues.includes(lesson.id);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => handleSelectLesson(lesson.id)}
                    className={`w-[250px] shrink-0 rounded-xl border p-4 text-left transition-colors sm:w-[280px] lg:w-full ${
                      selected
                        ? 'border-[#142620] bg-white shadow-sm'
                        : 'border-[#DCE4E0] bg-white/75 hover:border-[#B5C4BC] hover:bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-bold text-[#142620]">
                        {String(idx + 1).padStart(2, '0')}. {lesson.title}
                      </span>
                      {done && (
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-[#1B5E3F]"
                          aria-label="Đã hoàn thành"
                        />
                      )}
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#4D635B]">
                      {lesson.context}
                    </p>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Active Dialogue Stage */}
          <div className="lg:col-span-8">
            <div className="rounded-2xl border border-[#DCE4E0] bg-white p-5 sm:p-8">
              <div className="flex flex-col gap-4 border-b border-[#EDF2EF] pb-5 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-[#142620] sm:text-xl">
                    {currentLesson.title}
                  </h2>
                  <p className="mt-1 text-sm text-[#4D635B]">{currentLesson.context}</p>
                </div>

                <button
                  type="button"
                  onClick={handleTogglePlayAll}
                  style={
                    activeLineIdx < 0
                      ? { backgroundColor: meta.accent }
                      : undefined
                  }
                  className={`inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition-colors sm:w-auto ${
                    activeLineIdx >= 0
                      ? 'bg-[#C42B2B] text-white hover:bg-[#A32222]'
                      : 'text-white hover:opacity-90'
                  }`}
                >
                  {activeLineIdx >= 0 ? (
                    <>
                      <Square className="h-3.5 w-3.5 fill-current" />
                      Dừng đọc
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" />
                      Nghe cả bài
                    </>
                  )}
                </button>
              </div>

              {/* Display Toggles */}
              <div className="my-4 flex flex-wrap items-center gap-5 text-xs font-medium text-[#4D635B]">
                <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 select-none">
                  <input
                    type="checkbox"
                    checked={showPinyin}
                    onChange={(e) => setShowPinyin(e.target.checked)}
                    className="h-4 w-4 accent-[#1B5E3F]"
                  />
                  Hiện pinyin
                </label>
                <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 select-none">
                  <input
                    type="checkbox"
                    checked={showTranslation}
                    onChange={(e) => setShowTranslation(e.target.checked)}
                    className="h-4 w-4 accent-[#1B5E3F]"
                  />
                  Hiện dịch tiếng Việt
                </label>
              </div>

              {/* Lines */}
              <div className="space-y-3">
                {currentLesson.lines.map((line, idx) => {
                  const isActive = activeLineIdx === idx;
                  return (
                    <div
                      key={idx}
                      className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 transition-colors sm:gap-4 sm:p-4 ${
                        isActive
                          ? 'border-[#C42B2B] bg-[#FFF7F6]'
                          : 'border-[#EDF2EF] bg-[#F8FBFA]'
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <span className="text-xs font-semibold text-[#4D635B]">
                          {line.speaker}
                        </span>
                        <p className="font-zh text-lg font-medium leading-relaxed text-[#142620] sm:text-xl">
                          {line.hanzi}
                        </p>
                        {showPinyin && (
                          <p className="text-sm font-medium text-[#C42B2B]">
                            {line.pinyin}
                          </p>
                        )}
                        {showTranslation && (
                          <p className="text-sm text-[#4D635B]">{line.vi}</p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          stopSeqRef.current?.();
                          setActiveLineIdx(idx);
                          speakChinese(line.hanzi, {
                            rate: 0.88,
                            onEnd: () => setActiveLineIdx(-1),
                            onError: () => setActiveLineIdx(-1),
                          });
                        }}
                        aria-label={`Nghe câu thoại của ${line.speaker}`}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#D4DDD8] bg-white text-[#C42B2B] transition-colors hover:bg-[#FFF5F5]"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 flex flex-col gap-3 border-t border-[#EDF2EF] pt-5 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-xs text-[#4D635B]">
                  Mẹo: Tắt pinyin và dịch tiếng Việt để tự luyện phản xạ nghe hiểu.
                </span>
                <button
                  type="button"
                  onClick={() => onCompleteDialogue(currentLesson.id)}
                  className={`inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition-colors sm:w-auto ${
                    isCompleted
                      ? 'bg-[#E9F3EE] text-[#1B5E3F]'
                      : 'bg-[#142620] text-white hover:bg-[#1E382F]'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {isCompleted ? 'Đã hoàn thành bài khoá' : 'Đánh dấu hoàn thành (+8 XP)'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
