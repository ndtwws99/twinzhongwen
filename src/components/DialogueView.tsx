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
        <div className="rounded-2xl border border-[#E0E6DF] bg-white p-10 text-center text-sm text-[#56635A]">
          Chưa có bài khoá cho cấp độ này.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Lesson Selector */}
          <aside className="space-y-2.5 lg:col-span-4">
            <h2 className="mb-3 text-xs font-semibold text-[#56635A]">
              Danh sách bài khoá HSK {level} ({lessons.length})
            </h2>
            {lessons.map((lesson, idx) => {
              const selected = lesson.id === currentLesson.id;
              const done = progress.completedDialogues.includes(lesson.id);
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => handleSelectLesson(lesson.id)}
                  className={`w-full rounded-xl border p-4 text-left transition-colors ${
                    selected
                      ? 'border-[#17211B] bg-white shadow-sm'
                      : 'border-[#E0E6DF] bg-white/70 hover:border-[#BAC5B9] hover:bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-bold text-[#17211B]">
                      {String(idx + 1).padStart(2, '0')}. {lesson.title}
                    </span>
                    {done && (
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-[#2E7D32]"
                        aria-label="Đã hoàn thành"
                      />
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#56635A]">
                    {lesson.context}
                  </p>
                </button>
              );
            })}
          </aside>

          {/* Active Dialogue Stage */}
          <div className="lg:col-span-8">
            <div className="rounded-2xl border border-[#E0E6DF] bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EEF2ED] pb-5">
                <div>
                  <h2 className="text-xl font-extrabold text-[#17211B]">
                    {currentLesson.title}
                  </h2>
                  <p className="mt-1 text-sm text-[#56635A]">{currentLesson.context}</p>
                </div>

                <button
                  type="button"
                  onClick={handleTogglePlayAll}
                  style={
                    activeLineIdx < 0
                      ? { backgroundColor: meta.accent }
                      : undefined
                  }
                  className={`inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                    activeLineIdx >= 0
                      ? 'bg-[#D63A2F] text-white hover:bg-[#B92C24]'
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
              <div className="my-4 flex flex-wrap items-center gap-4 text-xs font-medium text-[#56635A]">
                <label className="inline-flex cursor-pointer items-center gap-2 select-none">
                  <input
                    type="checkbox"
                    checked={showPinyin}
                    onChange={(e) => setShowPinyin(e.target.checked)}
                    className="h-4 w-4 accent-[#2E7D32]"
                  />
                  Hiện pinyin
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 select-none">
                  <input
                    type="checkbox"
                    checked={showTranslation}
                    onChange={(e) => setShowTranslation(e.target.checked)}
                    className="h-4 w-4 accent-[#2E7D32]"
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
                      className={`flex items-start justify-between gap-4 rounded-xl border p-4 transition-colors ${
                        isActive
                          ? 'border-[#D63A2F] bg-[#FFF8F7]'
                          : 'border-[#EEF2ED] bg-[#FAFBF9]'
                      }`}
                    >
                      <div className="space-y-1">
                        <span className="text-xs font-semibold text-[#56635A]">
                          {line.speaker}
                        </span>
                        <p className="font-zh text-xl font-medium leading-relaxed text-[#17211B]">
                          {line.hanzi}
                        </p>
                        {showPinyin && (
                          <p className="text-sm font-medium text-[#D63A2F]">
                            {line.pinyin}
                          </p>
                        )}
                        {showTranslation && (
                          <p className="text-sm text-[#56635A]">{line.vi}</p>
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
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#DCE3DB] bg-white text-[#D63A2F] transition-colors hover:bg-[#FFF5F4]"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#EEF2ED] pt-5">
                <span className="text-xs text-[#56635A]">
                  Mẹo: Tắt pinyin và dịch tiếng Việt để tự luyện phản xạ nghe hiểu.
                </span>
                <button
                  type="button"
                  onClick={() => onCompleteDialogue(currentLesson.id)}
                  className={`inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                    isCompleted
                      ? 'bg-[#EAF4EA] text-[#2E7D32]'
                      : 'bg-[#17211B] text-white hover:bg-[#2A382F]'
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
