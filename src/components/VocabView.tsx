import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Search,
  Star,
  Volume2,
} from 'lucide-react';
import { VOCAB_LIST } from '../data/vocab';
import { getLevelMeta } from '../data/levels';
import {
  VOCAB_CHUNK_SIZE,
  chunkVocabulary,
  filterVocabulary,
} from '../utils/learning';
import { speakChinese } from '../utils/speech';
import { LevelNavStrip } from './LevelNavStrip';
import type { AppTab, HskLevel, LearningProgress } from '../types';

interface VocabViewProps {
  level: HskLevel;
  progress: LearningProgress;
  onToggleMastered: (id: string) => void;
  onSelectLevel: (level: HskLevel) => void;
  onSelectTab: (tab: AppTab) => void;
  onBackToRoadmap: () => void;
}

export function VocabView({
  level,
  progress,
  onToggleMastered,
  onSelectLevel,
  onSelectTab,
  onBackToRoadmap,
}: VocabViewProps) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'all' | 'unmastered' | 'mastered'>('all');
  const [mode, setMode] = useState<'flashcard' | 'list'>('flashcard');
  const [chunkIndex, setChunkIndex] = useState<number>(-1);
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const meta = getLevelMeta(level);
  const masteredSet = useMemo(() => new Set(progress.masteredIds), [progress.masteredIds]);

  const levelWords = useMemo(
    () => VOCAB_LIST.filter((item) => item.level === level),
    [level],
  );

  const chunks = useMemo(
    () => chunkVocabulary(levelWords, VOCAB_CHUNK_SIZE),
    [levelWords],
  );

  const activePool = useMemo(() => {
    const base = chunkIndex >= 0 && chunks[chunkIndex] ? chunks[chunkIndex] : levelWords;
    return filterVocabulary(base, {
      level,
      search,
      status,
      masteredIds: masteredSet,
    });
  }, [chunkIndex, chunks, levelWords, level, search, status, masteredSet]);

  const masteredInLevel = levelWords.filter((item) => masteredSet.has(item.id)).length;
  const safeCardIndex = activePool.length > 0 ? Math.min(cardIndex, activePool.length - 1) : 0;
  const currentCard = activePool[safeCardIndex];
  const progressPct =
    activePool.length > 0 ? Math.round(((safeCardIndex + 1) / activePool.length) * 100) : 0;

  const handleLevelChange = (nextLevel: HskLevel) => {
    onSelectLevel(nextLevel);
    setChunkIndex(-1);
    setCardIndex(0);
    setIsFlipped(false);
  };

  const handlePrev = () => {
    if (activePool.length === 0) return;
    setIsFlipped(false);
    setCardIndex((prev) => (prev - 1 + activePool.length) % activePool.length);
  };

  const handleNext = () => {
    if (activePool.length === 0) return;
    setIsFlipped(false);
    setCardIndex((prev) => (prev + 1) % activePool.length);
  };

  return (
    <div className="pb-12">
      <LevelNavStrip
        level={level}
        activeTab="vocab"
        onSelectLevel={handleLevelChange}
        onSelectTab={onSelectTab}
        onBackToRoadmap={onBackToRoadmap}
      />

      {/* Toolbar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-3 min-w-[260px]">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B786F]" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCardIndex(0);
                setIsFlipped(false);
              }}
              placeholder="Tìm chữ Hán, pinyin, nghĩa..."
              aria-label="Tìm từ vựng"
              className="w-full rounded-lg border border-[#D4DDD3] bg-white py-2 pl-9 pr-3 text-sm text-[#17211B] placeholder:text-[#7B877F] focus:border-[#D63A2F] focus:outline-none"
            />
          </div>

          {chunks.length > 1 && (
            <select
              aria-label="Chọn phần từ vựng"
              value={chunkIndex}
              onChange={(e) => {
                setChunkIndex(Number(e.target.value));
                setCardIndex(0);
                setIsFlipped(false);
              }}
              className="rounded-lg border border-[#D4DDD3] bg-white px-3 py-2 text-sm font-medium text-[#17211B]"
            >
              <option value={-1}>Tất cả · {levelWords.length} từ</option>
              {chunks.map((chunk, idx) => (
                <option key={idx} value={idx}>
                  Phần {idx + 1} · {chunk.length} từ
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Lọc trạng thái thuộc từ"
            className="flex items-center gap-1 rounded-lg bg-[#EAF0E9] p-1"
          >
            {(
              [
                ['all', 'Tất cả'],
                ['unmastered', 'Chưa thuộc'],
                ['mastered', 'Đã thuộc'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setStatus(key);
                  setCardIndex(0);
                  setIsFlipped(false);
                }}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  status === key
                    ? 'bg-white text-[#17211B] shadow-sm'
                    : 'text-[#56635A] hover:text-[#17211B]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label="Chế độ hiển thị"
            className="flex items-center gap-1 rounded-lg bg-[#EAF0E9] p-1"
          >
            <button
              type="button"
              onClick={() => setMode('flashcard')}
              className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                mode === 'flashcard'
                  ? 'bg-white text-[#17211B] shadow-sm'
                  : 'text-[#56635A] hover:text-[#17211B]'
              }`}
            >
              Thẻ lật
            </button>
            <button
              type="button"
              onClick={() => setMode('list')}
              className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                mode === 'list'
                  ? 'bg-white text-[#17211B] shadow-sm'
                  : 'text-[#56635A] hover:text-[#17211B]'
              }`}
            >
              Danh sách
            </button>
          </div>
        </div>
      </div>

      {/* Sub-status line */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#56635A] tabular-nums">
        <span>
          Đã thuộc {masteredInLevel}/{levelWords.length} từ HSK {level} · bấm đánh dấu đã thuộc
          (+2 XP mỗi từ mới)
        </span>
        {activePool.length > 0 && mode === 'flashcard' && (
          <span>
            Thẻ {safeCardIndex + 1}/{activePool.length}
          </span>
        )}
      </div>

      {activePool.length === 0 ? (
        <div className="rounded-2xl border border-[#E0E6DF] bg-white p-12 text-center">
          <p className="text-base font-semibold text-[#17211B]">
            Không tìm thấy từ vựng phù hợp
          </p>
          <p className="mt-1 text-sm text-[#56635A]">
            Thử xoá bộ lọc tìm kiếm hoặc chuyển sang nhóm “Tất cả”.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setStatus('all');
            }}
            className="mt-5 rounded-lg bg-[#17211B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2A382F]"
          >
            Đặt lại bộ lọc
          </button>
        </div>
      ) : mode === 'flashcard' && currentCard ? (
        <div className="mx-auto max-w-2xl">
          {/* Progress Bar */}
          <div className="mb-5 h-2 w-full overflow-hidden rounded-full bg-[#E3EAE2]">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%`, backgroundColor: meta.accent }}
            />
          </div>

          {/* 3D Flip Card */}
          <div className="perspective-1000">
            <div
              className={`relative min-h-[340px] w-full transition-transform duration-500 preserve-3d ${
                isFlipped ? 'rotate-y-180' : ''
              }`}
            >
              {/* Front */}
              <div
                aria-hidden={isFlipped}
                className={`backface-hidden absolute inset-0 flex flex-col justify-between rounded-2xl border border-[#DCE3DB] bg-white p-8 shadow-sm ${
                  isFlipped ? 'pointer-events-none' : ''
                }`}
              >
                <div className="flex items-center justify-between text-xs text-[#56635A]">
                  <span>
                    HSK {currentCard.level} · {currentCard.partOfSpeech}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleMastered(currentCard.id)}
                    aria-label={
                      masteredSet.has(currentCard.id)
                        ? `Bỏ đánh dấu đã thuộc ${currentCard.hanzi}`
                        : `Đánh dấu đã thuộc ${currentCard.hanzi}`
                    }
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                      masteredSet.has(currentCard.id)
                        ? 'bg-[#FDF4DF] text-[#9A6300]'
                        : 'text-[#56635A] hover:bg-[#F3F6F2]'
                    }`}
                  >
                    <Star
                      className="h-4 w-4"
                      fill={masteredSet.has(currentCard.id) ? '#D99B00' : 'none'}
                    />
                    {masteredSet.has(currentCard.id) ? 'Đã thuộc' : 'Đánh dấu'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setIsFlipped(true)}
                  className="my-auto flex flex-col items-center justify-center py-6 text-center"
                  aria-label="Lật thẻ để xem nghĩa tiếng Việt"
                >
                  <span className="font-zh text-6xl font-bold tracking-wide text-[#17211B] sm:text-7xl">
                    {currentCard.hanzi}
                  </span>
                  <span className="mt-3 text-xl font-semibold text-[#D63A2F]">
                    {currentCard.pinyin}
                  </span>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-[#6B786F]">
                    <RotateCw className="h-3.5 w-3.5" />
                    Chạm để lật xem nghĩa tiếng Việt
                  </span>
                </button>

                <div className="flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => speakChinese(currentCard.hanzi, { rate: 0.9 })}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#DCE3DB] bg-[#F8FAF7] px-4 py-2 text-sm font-semibold text-[#17211B] transition-colors hover:bg-[#EDF2EC]"
                  >
                    <Volume2 className="h-4 w-4 text-[#D63A2F]" />
                    Nghe đọc
                  </button>
                  <button
                    type="button"
                    onClick={() => speakChinese(currentCard.hanzi, { rate: 0.65 })}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#DCE3DB] bg-white px-4 py-2 text-sm font-medium text-[#56635A] transition-colors hover:bg-[#F3F6F2]"
                  >
                    Đọc chậm
                  </button>
                </div>
              </div>

              {/* Back */}
              <div
                aria-hidden={!isFlipped}
                className={`backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-2xl border border-[#DCE3DB] bg-[#FCFDFB] p-8 shadow-sm ${
                  !isFlipped ? 'pointer-events-none' : ''
                }`}
              >
                <div className="flex items-center justify-between text-xs text-[#56635A]">
                  <span>
                    {currentCard.hanzi} · {currentCard.pinyin}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsFlipped(false)}
                    className="inline-flex items-center gap-1 font-medium text-[#56635A] hover:text-[#17211B]"
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                    Lật mặt trước
                  </button>
                </div>

                <div className="my-auto space-y-5 py-4 text-center">
                  <div>
                    <p className="text-3xl font-extrabold text-[#17211B]">
                      {currentCard.meaning}
                    </p>
                    {currentCard.hanViet && (
                      <p className="mt-1.5 text-sm text-[#56635A]">
                        Âm Hán-Việt: <span className="font-semibold text-[#17211B]">{currentCard.hanViet}</span> ·{' '}
                        {currentCard.partOfSpeech}
                      </p>
                    )}
                  </div>

                  <div className="rounded-xl border border-[#E3EAE2] bg-white p-4 text-left">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-zh text-lg font-medium text-[#17211B]">
                          {currentCard.exampleZh}
                        </p>
                        <p className="mt-1 text-xs font-medium text-[#D63A2F]">
                          {currentCard.examplePinyin}
                        </p>
                        <p className="mt-1 text-sm text-[#56635A]">
                          {currentCard.exampleVi}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakChinese(currentCard.exampleZh, { rate: 0.88 })}
                        aria-label={`Nghe câu ví dụ ${currentCard.exampleZh}`}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DCE3DB] text-[#D63A2F] transition-colors hover:bg-[#FFF5F4]"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleMastered(currentCard.id)}
                    className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                      masteredSet.has(currentCard.id)
                        ? 'bg-[#FDF4DF] text-[#9A6300] hover:bg-[#F9EBC8]'
                        : 'bg-[#2E7D32] text-white hover:bg-[#256628]'
                    }`}
                  >
                    <Star
                      className="h-4 w-4"
                      fill={masteredSet.has(currentCard.id) ? '#9A6300' : 'none'}
                    />
                    {masteredSet.has(currentCard.id)
                      ? 'Đã đánh dấu thuộc'
                      : 'Đánh dấu đã thuộc (+2 XP)'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Card Navigation */}
          <div className="mt-6 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={handlePrev}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4DDD3] bg-white px-4 py-2.5 text-sm font-semibold text-[#17211B] transition-colors hover:bg-[#F3F6F2]"
            >
              <ChevronLeft className="h-4 w-4" />
              Từ trước
            </button>
            <button
              type="button"
              onClick={() => setIsFlipped((prev) => !prev)}
              className="text-sm font-medium text-[#56635A] underline-offset-4 hover:text-[#17211B] hover:underline"
            >
              {isFlipped ? 'Xem chữ Hán' : 'Xem nghĩa tiếng Việt'}
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#17211B] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#2B3A30]"
            >
              Từ tiếp theo
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        /* Clean List Table */
        <div className="overflow-x-auto rounded-xl border border-[#E0E6DF] bg-white">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#E0E6DF] bg-[#F8FAF7] text-xs font-semibold text-[#56635A]">
                <th className="px-4 py-3">Chữ Hán</th>
                <th className="px-4 py-3">Pinyin</th>
                <th className="px-4 py-3">Hán-Việt</th>
                <th className="px-4 py-3">Nghĩa tiếng Việt</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2ED]">
              {activePool.map((item) => {
                const isDone = masteredSet.has(item.id);
                return (
                  <tr key={item.id} className="transition-colors hover:bg-[#FAFBF9]">
                    <td className="px-4 py-3.5 font-zh text-lg font-bold text-[#17211B]">
                      {item.hanzi}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-[#D63A2F]">
                      {item.pinyin}
                    </td>
                    <td className="px-4 py-3.5 text-[#56635A]">
                      {item.hanViet ?? '—'}
                    </td>
                    <td className="px-4 py-3.5 text-[#17211B]">
                      {item.meaning}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => speakChinese(item.hanzi, { rate: 0.9 })}
                          aria-label={`Nghe đọc ${item.hanzi}`}
                          className="rounded-lg border border-[#DCE3DB] p-2 text-[#56635A] transition-colors hover:bg-[#F3F6F2] hover:text-[#D63A2F]"
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleMastered(item.id)}
                          aria-label={
                            isDone
                              ? `Bỏ đánh dấu thuộc ${item.hanzi}`
                              : `Đánh dấu thuộc ${item.hanzi}`
                          }
                          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                            isDone
                              ? 'border-[#EBD399] bg-[#FDF4DF] text-[#9A6300]'
                              : 'border-[#DCE3DB] bg-white text-[#56635A] hover:bg-[#F3F6F2]'
                          }`}
                        >
                          {isDone ? 'Đã thuộc' : 'Đánh dấu'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
