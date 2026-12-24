import { useState, type FormEvent } from 'react';
import { sendEmailVerification, type User } from 'firebase/auth';
import {
  AlertCircle,
  BookMarked,
  CheckCircle2,
  Clock,
  LogOut,
  Plus,
  Star,
  Trash2,
  Volume2,
} from 'lucide-react';
import { speakChinese } from '../utils/speech';
import type {
  CustomVocabItem,
  HskLevel,
  LearningProgress,
  StudyHistoryItem,
} from '../types';

interface AccountViewProps {
  user: User | null;
  authReady: boolean;
  syncing: boolean;
  progress: LearningProgress;
  customVocab: CustomVocabItem[];
  history: StudyHistoryItem[];
  onOpenAuth: (mode: 'login' | 'register') => void;
  onSignOut: () => void;
  onAddCustomVocab: (input: {
    hanzi: string;
    pinyin: string;
    meaning: string;
    hanViet: string;
    level: HskLevel;
    note: string;
  }) => Promise<void>;
  onToggleCustomMastered: (item: CustomVocabItem) => Promise<void>;
  onDeleteCustomVocab: (wordId: string) => Promise<void>;
  onDeleteHistoryEntry: (entryId: string) => Promise<void>;
}

const HISTORY_TYPE_LABELS: Record<StudyHistoryItem['type'], string> = {
  vocab: 'Từ vựng',
  dialogue: 'Bài khoá',
  grammar: 'Ngữ pháp',
  quiz: 'Kiểm tra',
  speaking: 'Phát âm',
  custom_vocab: 'Từ cá nhân',
};

function formatDateTime(ms: number): string {
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(new Date(ms));
  } catch {
    return '';
  }
}

export function AccountView({
  user,
  authReady,
  syncing,
  progress,
  customVocab,
  history,
  onOpenAuth,
  onSignOut,
  onAddCustomVocab,
  onToggleCustomMastered,
  onDeleteCustomVocab,
  onDeleteHistoryEntry,
}: AccountViewProps) {
  const [section, setSection] = useState<'vocab' | 'history'>('vocab');
  const [hanzi, setHanzi] = useState('');
  const [pinyin, setPinyin] = useState('');
  const [meaning, setMeaning] = useState('');
  const [hanViet, setHanViet] = useState('');
  const [level, setLevel] = useState<HskLevel>(1);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [verifySentMsg, setVerifySentMsg] = useState('');

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!hanzi.trim() || !pinyin.trim() || !meaning.trim()) {
      setFormError('Vui lòng nhập đủ chữ Hán, pinyin và nghĩa tiếng Việt.');
      return;
    }

    setSubmitting(true);
    try {
      await onAddCustomVocab({
        hanzi: hanzi.trim(),
        pinyin: pinyin.trim(),
        meaning: meaning.trim(),
        hanViet: hanViet.trim(),
        level,
        note: note.trim(),
      });
      setHanzi('');
      setPinyin('');
      setMeaning('');
      setHanViet('');
      setNote('');
    } catch {
      setFormError('Chưa lưu được từ vựng lên đám mây. Hãy kiểm tra xác minh email và thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    if (!user) return;
    try {
      await sendEmailVerification(user);
      setVerifySentMsg('Đã gửi lại email xác minh. Vui lòng kiểm tra hộp thư (kể cả mục spam).');
    } catch {
      setVerifySentMsg('Không thể gửi lại email ngay lúc này. Bạn hãy thử lại sau.');
    }
  };

  if (!authReady) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-[#E0E6DF] bg-white p-10 text-center text-sm text-[#56635A]">
        Đang kiểm tra trạng thái đăng nhập...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-[#E0E6DF] bg-white p-8 sm:p-10">
        <p className="text-xs font-semibold text-[#D63A2F]">
          Tài khoản &amp; Đồng bộ dữ liệu
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#17211B] sm:text-3xl">
          Lưu lịch sử học và kho từ vựng cá nhân
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#56635A] sm:text-base">
          Đăng nhập hoặc tạo tài khoản để đồng bộ toàn bộ tiến độ HSK 3.0, chuỗi ngày học,
          điểm XP, lịch sử làm bài và sổ tay từ vựng riêng của bạn trên mọi thiết bị.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 border-y border-[#EEF2ED] py-5 text-sm sm:grid-cols-3">
          <div>
            <p className="font-bold text-[#17211B]">Kho từ vựng riêng</p>
            <p className="mt-1 text-xs text-[#56635A]">
              Thêm từ ngoài giáo trình, ghi chú mẹo nhớ và nghe đọc mẫu.
            </p>
          </div>
          <div>
            <p className="font-bold text-[#17211B]">Lịch sử học tập</p>
            <p className="mt-1 text-xs text-[#56635A]">
              Theo dõi từng lần thuộc từ, hoàn thành bài khoá và điểm kiểm tra.
            </p>
          </div>
          <div>
            <p className="font-bold text-[#17211B]">Gộp dữ liệu hiện có</p>
            <p className="mt-1 text-xs text-[#56635A]">
              Tự động giữ lại {progress.xp} XP và {progress.masteredIds.length} từ bạn đã học.
            </p>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onOpenAuth('login')}
            className="rounded-lg bg-[#D63A2F] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#B92C24]"
          >
            Đăng nhập
          </button>
          <button
            type="button"
            onClick={() => onOpenAuth('register')}
            className="rounded-lg border border-[#CFD8CE] bg-white px-5 py-2.5 text-sm font-semibold text-[#17211B] transition-colors hover:bg-[#F5F8F4]"
          >
            Tạo tài khoản mới
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-12">
      {/* Profile Header */}
      <section className="rounded-2xl border border-[#E0E6DF] bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EAF4EA] text-lg font-extrabold text-[#2E7D32]">
              {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-[#17211B] sm:text-2xl">
                {user.displayName || 'Học viên TwinZhongwen'}
              </h1>
              <p className="text-sm text-[#56635A]">
                {user.email} · {syncing ? 'Đang đồng bộ...' : 'Đã kết nối đám mây'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-[#DCE3DB] bg-white px-4 py-2 text-sm font-semibold text-[#344038] transition-colors hover:bg-[#F5F8F4]"
          >
            <LogOut className="h-4 w-4" />
            Đăng xuất
          </button>
        </div>

        {!user.emailVerified && (
          <div className="mt-5 rounded-xl border border-[#F0CE75] bg-[#FFFBEB] p-4 text-sm text-[#714D00]">
            <p className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B7791F]" />
              <span>
                Email của bạn chưa được xác minh nên dữ liệu tạm thời chỉ lưu trên thiết bị này.
                Hãy mở đường link xác minh trong hộp thư rồi tải lại trang để bật đồng bộ đám mây.
              </span>
            </p>
            <button
              type="button"
              onClick={handleResendVerification}
              className="mt-2.5 text-xs font-bold underline underline-offset-4 hover:opacity-80"
            >
              Gửi lại email xác minh
            </button>
            {verifySentMsg && <p className="mt-1.5 text-xs">{verifySentMsg}</p>}
          </div>
        )}

        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[#EEF2ED] pt-5 sm:grid-cols-4">
          <div>
            <p className="text-xs text-[#56635A]">Tổng XP</p>
            <p className="mt-1 text-xl font-bold text-[#17211B] tabular-nums">
              {progress.xp} XP
            </p>
          </div>
          <div>
            <p className="text-xs text-[#56635A]">Chuỗi ngày học</p>
            <p className="mt-1 text-xl font-bold text-[#17211B] tabular-nums">
              {progress.streak} ngày
            </p>
          </div>
          <div>
            <p className="text-xs text-[#56635A]">Từ vựng đã thuộc</p>
            <p className="mt-1 text-xl font-bold text-[#17211B] tabular-nums">
              {progress.masteredIds.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#56635A]">Từ vựng cá nhân</p>
            <p className="mt-1 text-xl font-bold text-[#17211B] tabular-nums">
              {customVocab.length}
            </p>
          </div>
        </div>
      </section>

      {/* Section Switch */}
      <div
        role="tablist"
        aria-label="Dữ liệu tài khoản"
        className="grid w-full grid-cols-2 items-center gap-1 rounded-lg bg-[#E9F0EC] p-1 sm:flex sm:w-fit"
      >
        <button
          type="button"
          role="tab"
          aria-selected={section === 'vocab'}
          onClick={() => setSection('vocab')}
          className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 py-2 text-xs font-semibold transition-colors sm:gap-2 sm:px-4 sm:text-sm ${
            section === 'vocab'
              ? 'bg-white text-[#142620] shadow-sm'
              : 'text-[#4D635B] hover:text-[#142620]'
          }`}
        >
          <BookMarked className="h-4 w-4 shrink-0" />
          <span className="truncate">Từ vựng ({customVocab.length})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={section === 'history'}
          onClick={() => setSection('history')}
          className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 py-2 text-xs font-semibold transition-colors sm:gap-2 sm:px-4 sm:text-sm ${
            section === 'history'
              ? 'bg-white text-[#142620] shadow-sm'
              : 'text-[#4D635B] hover:text-[#142620]'
          }`}
        >
          <Clock className="h-4 w-4 shrink-0" />
          <span className="truncate">Lịch sử ({history.length})</span>
        </button>
      </div>

      {section === 'vocab' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Add Form */}
          <form
            onSubmit={handleAdd}
            className="h-fit space-y-4 rounded-2xl border border-[#DCE4E0] bg-white p-5 sm:p-6 lg:col-span-5"
          >
            <h2 className="text-lg font-extrabold text-[#142620]">
              Thêm từ vựng cá nhân
            </h2>
            <p className="text-xs text-[#4D635B]">
              Lưu những từ mới bạn gặp khi đọc báo, xem phim hoặc giao tiếp hằng ngày.
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="cv-hanzi"
                  className="mb-1 block text-xs font-semibold text-[#294037]"
                >
                  Chữ Hán *
                </label>
                <input
                  id="cv-hanzi"
                  type="text"
                  maxLength={40}
                  value={hanzi}
                  onChange={(e) => setHanzi(e.target.value)}
                  placeholder="例如：加油"
                  className="min-h-[42px] w-full rounded-lg border border-[#CFDAD4] bg-white px-3 py-2 text-sm font-zh text-[#142620] focus:border-[#C42B2B] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="cv-pinyin"
                  className="mb-1 block text-xs font-semibold text-[#294037]"
                >
                  Pinyin *
                </label>
                <input
                  id="cv-pinyin"
                  type="text"
                  maxLength={80}
                  value={pinyin}
                  onChange={(e) => setPinyin(e.target.value)}
                  placeholder="jiāyóu"
                  className="min-h-[42px] w-full rounded-lg border border-[#CFDAD4] bg-white px-3 py-2 text-sm text-[#142620] focus:border-[#C42B2B] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="cv-meaning"
                className="mb-1 block text-xs font-semibold text-[#294037]"
              >
                Nghĩa tiếng Việt *
              </label>
              <input
                id="cv-meaning"
                type="text"
                maxLength={160}
                value={meaning}
                onChange={(e) => setMeaning(e.target.value)}
                placeholder="cố lên"
                className="min-h-[42px] w-full rounded-lg border border-[#CFDAD4] bg-white px-3 py-2 text-sm text-[#142620] focus:border-[#C42B2B] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="cv-hanviet"
                  className="mb-1 block text-xs font-semibold text-[#344038]"
                >
                  Âm Hán-Việt
                </label>
                <input
                  id="cv-hanviet"
                  type="text"
                  maxLength={80}
                  value={hanViet}
                  onChange={(e) => setHanViet(e.target.value)}
                  placeholder="gia du"
                  className="w-full rounded-lg border border-[#D4DDD3] bg-white px-3 py-2 text-sm text-[#17211B] focus:border-[#D63A2F] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="cv-level"
                  className="mb-1 block text-xs font-semibold text-[#344038]"
                >
                  Cấp độ HSK
                </label>
                <select
                  id="cv-level"
                  value={level}
                  onChange={(e) => setLevel(Number(e.target.value) as HskLevel)}
                  className="w-full rounded-lg border border-[#D4DDD3] bg-white px-3 py-2 text-sm text-[#17211B]"
                >
                  {[1, 2, 3, 4, 5, 6].map((lv) => (
                    <option key={lv} value={lv}>
                      HSK {lv}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="cv-note"
                className="mb-1 block text-xs font-semibold text-[#344038]"
              >
                Ghi chú / câu ví dụ ngắn
              </label>
              <textarea
                id="cv-note"
                rows={2}
                maxLength={240}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Dùng để cổ vũ bạn bè..."
                className="w-full rounded-lg border border-[#D4DDD3] bg-white px-3 py-2 text-sm text-[#17211B] focus:border-[#D63A2F] focus:outline-none"
              />
            </div>

            {formError && (
              <p className="text-xs font-medium text-[#8C1F19]">{formError}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#2E7D32] py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#256628] disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              {submitting ? 'Đang lưu...' : 'Lưu vào sổ tay từ vựng'}
            </button>
          </form>

          {/* Saved List */}
          <div className="space-y-3 lg:col-span-7">
            {customVocab.length === 0 ? (
              <div className="rounded-2xl border border-[#E0E6DF] bg-white p-10 text-center">
                <p className="text-base font-bold text-[#17211B]">
                  Chưa có từ vựng cá nhân nào
                </p>
                <p className="mt-1.5 text-sm text-[#56635A]">
                  Hãy dùng biểu mẫu bên trái để lưu từ mới đầu tiên vào tài khoản của bạn.
                </p>
              </div>
            ) : (
              customVocab.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-[#E0E6DF] bg-white p-5"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <span className="font-zh text-2xl font-bold text-[#17211B]">
                        {item.hanzi}
                      </span>
                      <span className="text-sm font-semibold text-[#D63A2F]">
                        {item.pinyin}
                      </span>
                      <span className="text-xs text-[#56635A]">
                        HSK {item.level}
                        {item.hanViet ? ` · ${item.hanViet}` : ''}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-[#17211B]">{item.meaning}</p>
                    {item.note && (
                      <p className="text-xs leading-relaxed text-[#56635A]">{item.note}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => speakChinese(item.hanzi, { rate: 0.9 })}
                      aria-label={`Nghe đọc ${item.hanzi}`}
                      className="rounded-lg border border-[#DCE3DB] p-2 text-[#56635A] hover:bg-[#F3F6F2] hover:text-[#D63A2F]"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleCustomMastered(item)}
                      aria-label={
                        item.mastered
                          ? `Bỏ đánh dấu thuộc ${item.hanzi}`
                          : `Đánh dấu thuộc ${item.hanzi}`
                      }
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                        item.mastered
                          ? 'border-[#EBD399] bg-[#FDF4DF] text-[#9A6300]'
                          : 'border-[#DCE3DB] bg-white text-[#56635A] hover:bg-[#F3F6F2]'
                      }`}
                    >
                      <Star
                        className="h-3.5 w-3.5"
                        fill={item.mastered ? '#D99B00' : 'none'}
                      />
                      {item.mastered ? 'Đã thuộc' : 'Chưa thuộc'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCustomVocab(item.id)}
                      aria-label={`Xoá từ ${item.hanzi}`}
                      className="rounded-lg border border-[#DCE3DB] p-2 text-[#56635A] hover:border-[#F2C6C3] hover:bg-[#FFF5F4] hover:text-[#B92C24]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E0E6DF] bg-white">
          {history.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-base font-bold text-[#17211B]">
                Chưa có lịch sử hoạt động nào
              </p>
              <p className="mt-1.5 text-sm text-[#56635A]">
                Mỗi lần đánh dấu thuộc từ, hoàn thành bài khoá, luyện nói hoặc kiểm tra sẽ tự
                động ghi lại tại đây.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#EEF2ED]">
              {history.map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-start justify-between gap-4 px-5 py-4 sm:px-6"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#56635A]">
                      <span className="font-semibold text-[#17211B]">
                        {HISTORY_TYPE_LABELS[entry.type]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>HSK {entry.level}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {formatDateTime(entry.createdAtMs)}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-[#17211B]">{entry.title}</p>
                    {entry.detail && (
                      <p className="text-xs text-[#56635A]">{entry.detail}</p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <div className="text-right tabular-nums">
                      {entry.score !== undefined && (
                        <p className="inline-flex items-center gap-1 text-xs font-bold text-[#2E7D32]">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {entry.score}%
                        </p>
                      )}
                      {entry.xpEarned > 0 && (
                        <p className="text-xs font-semibold text-[#B7791F]">
                          +{entry.xpEarned} XP
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteHistoryEntry(entry.id)}
                      aria-label={`Xoá mục lịch sử ${entry.title}`}
                      className="rounded-lg p-1.5 text-[#6B786F] hover:bg-[#FFF5F4] hover:text-[#B92C24]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
