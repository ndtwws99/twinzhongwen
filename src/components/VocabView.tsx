import { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  CloudUpload,
  Copy,
  Download,
  RotateCw,
  Search,
  Star,
  Volume2,
} from 'lucide-react';
import { VOCAB_LIST } from '../data/vocab';
import { getLevelMeta } from '../data/levels';
import { downloadVocabJson, uploadJsonToCloudinary } from '../lib/cloudinary';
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
  userVocabCount: number;
  onToggleMastered: (id: string) => void;
  onSelectLevel: (level: HskLevel) => void;
  onSelectTab: (tab: AppTab) => void;
  onBackToRoadmap: () => void;
}

export function VocabView({
  level,
  progress,
  userVocabCount,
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
  const [uploading, setUploading] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [copiedUrl, setCopiedUrl] = useState(false);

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

  const handleUploadCloudinary = async () => {
    setUploading(true);
    setUploadError('');
    setCopiedUrl(false);
    try {
      const result = await uploadJsonToCloudinary(
        {
          version: 'hsk1-6-600',
          updatedAt: new Date().toISOString(),
          total: VOCAB_LIST.length,
          items: VOCAB_LIST,
        },
        'twinzhongwen-hsk1-6-vocab.json',
      );
      setUploadedUrl(result.secureUrl);
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : 'Không thể tải tệp JSON lên Cloudinary lúc này.',
      );
    } finally {
      setUploading(false);
    }
  };

  const handleCopyUrl = async () => {
    if (!uploadedUrl) return;
    try {
      await navigator.clipboard.writeText(uploadedUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // ignore clipboard errors
    }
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
      <div className="mb-5 flex flex-col gap-3 lg:mb-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3 lg:flex-1">
          <div className="relative flex-1 sm:max-w-sm">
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
              className="min-h-[42px] w-full rounded-lg border border-[#CFDAD4] bg-white py-2 pl-9 pr-3 text-sm text-[#142620] placeholder:text-[#7B8B84] focus:border-[#C42B2B] focus:outline-none"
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
              className="min-h-[42px] rounded-lg border border-[#CFDAD4] bg-white px-3 py-2 text-sm font-medium text-[#142620]"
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

        <div className="no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto pb-0.5 sm:overflow-visible sm:pb-0">
          <div
            role="group"
            aria-label="Lọc trạng thái thuộc từ"
            className="flex shrink-0 items-center gap-1 rounded-lg bg-[#E9F0EC] p-1"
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
                className={`min-h-[36px] whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  status === key
                    ? 'bg-white text-[#142620] shadow-sm'
                    : 'text-[#4D635B] hover:text-[#142620]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label="Chế độ hiển thị"
            className="flex shrink-0 items-center gap-1 rounded-lg bg-[#E9F0EC] p-1"
          >
            <button
              type="button"
              onClick={() => setMode('flashcard')}
              className={`min-h-[36px] whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                mode === 'flashcard'
                  ? 'bg-white text-[#142620] shadow-sm'
                  : 'text-[#4D635B] hover:text-[#142620]'
              }`}
            >
              Thẻ lật
            </button>
            <button
              type="button"
              onClick={() => setMode('list')}
              className={`min-h-[36px] whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                mode === 'list'
                  ? 'bg-white text-[#142620] shadow-sm'
                  : 'text-[#4D635B] hover:text-[#142620]'
              }`}
            >
              Danh sách
            </button>
          </div>
        </div>
      </div>

      {/* Sub-status line */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#4D635B] tabular-nums">
        <span>
          Đã thuộc {masteredInLevel}/{levelWords.length} từ HSK {level} · +2 XP mỗi từ mới
        </span>
        {activePool.length > 0 && mode === 'flashcard' && (
          <span>
            Thẻ {safeCardIndex + 1}/{activePool.length}
          </span>
        )}
      </div>

      {activePool.length === 0 ? (
        <div className="rounded-2xl border border-[#DCE4E0] bg-white p-8 text-center sm:p-12">
          <p className="text-base font-semibold text-[#142620]">
            Không tìm thấy từ vựng phù hợp
          </p>
          <p className="mt-1 text-sm text-[#4D635B]">
            Thử xoá bộ lọc tìm kiếm hoặc chuyển sang nhóm “Tất cả”.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setStatus('all');
            }}
            className="mt-5 min-h-[44px] rounded-lg bg-[#142620] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1F3A31]"
          >
            Đặt lại bộ lọc
          </button>
        </div>
      ) : mode === 'flashcard' && currentCard ? (
        <div className="mx-auto max-w-2xl">
          {/* Progress Bar */}
          <div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-[#E1E8E4] sm:mb-5">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%`, backgroundColor: meta.accent }}
            />
          </div>

          {/* 3D Flip Card */}
          <div className="perspective-1000">
            <div
              className={`relative min-h-[370px] w-full transition-transform duration-500 preserve-3d sm:min-h-[390px] ${
                isFlipped ? 'rotate-y-180' : ''
              }`}
            >
              {/* Front */}
              <div
                aria-hidden={isFlipped}
                className={`backface-hidden absolute inset-0 flex flex-col justify-between rounded-2xl border border-[#D4DDD8] bg-white p-5 shadow-sm sm:p-8 ${
                  isFlipped ? 'pointer-events-none' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-[#4D635B]">
                  <span className="truncate">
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
                    className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                      masteredSet.has(currentCard.id)
                        ? 'bg-[#FDF4DF] text-[#9A6300]'
                        : 'text-[#4D635B] hover:bg-[#EFF4F1]'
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
                  className="my-auto flex flex-col items-center justify-center py-6 text-center active:scale-[0.99]"
                  aria-label="Lật thẻ để xem nghĩa tiếng Việt"
                >
                  <span className="font-zh text-5xl font-bold tracking-wide text-[#142620] sm:text-6xl lg:text-7xl">
                    {currentCard.hanzi}
                  </span>
                  <span className="mt-3 text-lg font-semibold text-[#C42B2B] sm:text-xl">
                    {currentCard.pinyin}
                  </span>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-[#5D736B]">
                    <RotateCw className="h-3.5 w-3.5" />
                    Chạm để lật xem nghĩa tiếng Việt
                  </span>
                </button>

                <div className="flex items-center justify-center gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => speakChinese(currentCard.hanzi, { rate: 0.9 })}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg border border-[#D4DDD8] bg-[#F5F9F7] px-4 py-2 text-sm font-semibold text-[#142620] transition-colors hover:bg-[#E9F0EC] sm:flex-none"
                  >
                    <Volume2 className="h-4 w-4 text-[#C42B2B]" />
                    Nghe đọc
                  </button>
                  <button
                    type="button"
                    onClick={() => speakChinese(currentCard.hanzi, { rate: 0.65 })}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg border border-[#D4DDD8] bg-white px-4 py-2 text-sm font-medium text-[#4D635B] transition-colors hover:bg-[#EFF4F1] sm:flex-none"
                  >
                    Đọc chậm
                  </button>
                </div>
              </div>

              {/* Back */}
              <div
                aria-hidden={!isFlipped}
                className={`backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between overflow-y-auto rounded-2xl border border-[#D4DDD8] bg-[#FCFDFC] p-5 shadow-sm sm:p-8 ${
                  !isFlipped ? 'pointer-events-none' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-[#4D635B]">
                  <span className="truncate font-zh">
                    {currentCard.hanzi} · {currentCard.pinyin}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsFlipped(false)}
                    className="inline-flex min-h-[36px] shrink-0 items-center gap-1 font-medium text-[#4D635B] hover:text-[#142620]"
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                    Mặt trước
                  </button>
                </div>

                <div className="my-auto space-y-4 py-4 text-center sm:space-y-5">
                  <div>
                    <p className="text-2xl font-extrabold text-[#142620] sm:text-3xl">
                      {currentCard.meaning}
                    </p>
                    {currentCard.hanViet && (
                      <p className="mt-1.5 text-sm text-[#4D635B]">
                        Hán-Việt: <span className="font-semibold text-[#142620]">{currentCard.hanViet}</span> ·{' '}
                        {currentCard.partOfSpeech}
                      </p>
                    )}
                  </div>

                  <div className="rounded-xl border border-[#DCE4E0] bg-white p-3.5 text-left sm:p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-zh text-base font-medium text-[#142620] sm:text-lg">
                          {currentCard.exampleZh}
                        </p>
                        <p className="mt-1 text-xs font-medium text-[#C42B2B]">
                          {currentCard.examplePinyin}
                        </p>
                        <p className="mt-1 text-sm text-[#4D635B]">
                          {currentCard.exampleVi}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakChinese(currentCard.exampleZh, { rate: 0.88 })}
                        aria-label={`Nghe câu ví dụ ${currentCard.exampleZh}`}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#D4DDD8] text-[#C42B2B] transition-colors hover:bg-[#FFF5F5]"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() => onToggleMastered(currentCard.id)}
                    className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors sm:w-auto ${
                      masteredSet.has(currentCard.id)
                        ? 'bg-[#FDF4DF] text-[#9A6300] hover:bg-[#F9EBC8]'
                        : 'bg-[#1B5E3F] text-white hover:bg-[#144A31]'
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
          <div className="mt-5 flex items-center justify-between gap-2.5 sm:mt-6 sm:gap-4">
            <button
              type="button"
              onClick={handlePrev}
              className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#CFDAD4] bg-white px-3 py-2.5 text-sm font-semibold text-[#142620] transition-colors hover:bg-[#EFF4F1] active:scale-[0.98] sm:flex-none sm:px-4"
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="sm:hidden">Trước</span>
              <span className="hidden sm:inline">Từ trước</span>
            </button>
            <button
              type="button"
              onClick={() => setIsFlipped((prev) => !prev)}
              className="inline-flex min-h-[46px] items-center justify-center whitespace-nowrap rounded-lg px-2 text-xs font-semibold text-[#4D635B] underline-offset-4 hover:text-[#142620] hover:underline sm:text-sm"
            >
              {isFlipped ? 'Xem chữ Hán' : 'Xem nghĩa'}
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#142620] px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E382F] active:scale-[0.98] sm:flex-none sm:px-4"
            >
              <span className="sm:hidden">Tiếp</span>
              <span className="hidden sm:inline">Từ tiếp theo</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Mobile Card List (no horizontal scrolling needed on phones) */}
          <div className="space-y-3 md:hidden">
            {activePool.map((item) => {
              const isDone = masteredSet.has(item.id);
              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-[#DCE4E0] bg-white p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="font-zh text-2xl font-bold text-[#142620]">
                          {item.hanzi}
                        </span>
                        <span className="text-sm font-semibold text-[#C42B2B]">
                          {item.pinyin}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-medium text-[#142620]">{item.meaning}</p>
                      {item.hanViet && (
                        <p className="mt-0.5 text-xs text-[#4D635B]">
                          Hán-Việt: {item.hanViet}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => speakChinese(item.hanzi, { rate: 0.9 })}
                      aria-label={`Nghe đọc ${item.hanzi}`}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#D4DDD8] text-[#C42B2B] active:bg-[#FFF5F5]"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex justify-end border-t border-[#EDF2EF] pt-3">
                    <button
                      type="button"
                      onClick={() => onToggleMastered(item.id)}
                      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        isDone
                          ? 'border-[#EBD399] bg-[#FDF4DF] text-[#9A6300]'
                          : 'border-[#D4DDD8] bg-white text-[#4D635B]'
                      }`}
                    >
                      <Star
                        className="h-3.5 w-3.5"
                        fill={isDone ? '#D99B00' : 'none'}
                      />
                      {isDone ? 'Đã thuộc' : 'Đánh dấu đã thuộc'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Tablet & Desktop Table */}
          <div className="hidden overflow-x-auto rounded-xl border border-[#DCE4E0] bg-white md:block">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#DCE4E0] bg-[#F5F9F7] text-xs font-semibold text-[#4D635B]">
                  <th className="px-4 py-3">Chữ Hán</th>
                  <th className="px-4 py-3">Pinyin</th>
                  <th className="px-4 py-3">Hán-Việt</th>
                  <th className="px-4 py-3">Nghĩa tiếng Việt</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2EF]">
                {activePool.map((item) => {
                  const isDone = masteredSet.has(item.id);
                  return (
                    <tr key={item.id} className="transition-colors hover:bg-[#FAFDFB]">
                      <td className="px-4 py-3.5 font-zh text-lg font-bold text-[#142620]">
                        {item.hanzi}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-[#C42B2B]">
                        {item.pinyin}
                      </td>
                      <td className="px-4 py-3.5 text-[#4D635B]">
                        {item.hanViet ?? '—'}
                      </td>
                      <td className="px-4 py-3.5 text-[#142620]">
                        {item.meaning}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => speakChinese(item.hanzi, { rate: 0.9 })}
                            aria-label={`Nghe đọc ${item.hanzi}`}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D4DDD8] text-[#4D635B] transition-colors hover:bg-[#EFF4F1] hover:text-[#C42B2B]"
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
                            className={`min-h-[36px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                              isDone
                                ? 'border-[#EBD399] bg-[#FDF4DF] text-[#9A6300]'
                                : 'border-[#D4DDD8] bg-white text-[#4D635B] hover:bg-[#EFF4F1]'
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
        </>
      )}

      {/* Compact dataset export & Cloudinary backup bar */}
      <div className="mt-8 rounded-xl border border-[#DCE4E0] bg-white p-4 sm:flex sm:items-center sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <p className="text-sm font-bold text-[#142620] tabular-nums">
            Kho từ vựng toàn web: {VOCAB_LIST.length + userVocabCount} từ ({VOCAB_LIST.length} giáo trình + {userVocabCount} user thêm)
          </p>
          <p className="mt-0.5 text-xs text-[#4D635B]">
            Đã lưu sẵn trực tiếp trong ứng dụng để học ngoại tuyến nhanh. Bạn có thể tải tệp JSON hoặc sao lưu lên Cloudinary.
          </p>
          {uploadError && (
            <p role="alert" className="mt-2 text-xs font-medium text-[#A62626]">
              Lỗi tải lên: {uploadError}
            </p>
          )}
          {uploadedUrl && (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <a
                href={uploadedUrl}
                target="_blank"
                rel="noreferrer"
                className="max-w-full truncate text-xs font-semibold text-[#1B5E3F] underline underline-offset-2"
              >
                {uploadedUrl}
              </a>
              <button
                type="button"
                onClick={() => void handleCopyUrl()}
                className="inline-flex min-h-[30px] items-center gap-1 rounded-md border border-[#CFDAD4] bg-[#F5F9F7] px-2.5 text-xs font-semibold text-[#142620] hover:bg-[#E9F0EC]"
              >
                {copiedUrl ? <Check className="h-3.5 w-3.5 text-[#1B5E3F]" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedUrl ? 'Đã chép' : 'Chép link'}
              </button>
            </div>
          )}
        </div>

        <div className="mt-3 flex shrink-0 flex-col gap-2 sm:mt-0 sm:flex-row">
          <button
            type="button"
            onClick={() => downloadVocabJson(VOCAB_LIST)}
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[#CFDAD4] bg-white px-3.5 py-2 text-xs font-semibold text-[#142620] transition-colors hover:bg-[#EFF4F1]"
          >
            <Download className="h-4 w-4" />
            Tải JSON
          </button>
          <button
            type="button"
            disabled={uploading}
            onClick={() => void handleUploadCloudinary()}
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-[#1B5E3F] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#144A31] disabled:opacity-60"
          >
            <CloudUpload className="h-4 w-4" />
            {uploading ? 'Đang tải lên...' : 'Lưu lên Cloudinary'}
          </button>
        </div>
      </div>
    </div>
  );
}
