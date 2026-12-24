import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { sendEmailVerification, type User } from 'firebase/auth';
import {
  AlertCircle,
  BookMarked,
  CheckCircle2,
  Clock,
  LogOut,
  Plus,
  RefreshCw,
  ShieldCheck,
  Star,
  Trash2,
  Users,
  Volume2,
} from 'lucide-react';
import { VOCAB_LIST } from '../data/vocab';
import { isAdminUser } from '../lib/admin';
import { loadAdminOverview, syncGlobalUserVocabCount } from '../lib/firestoreSync';
import { speakChinese } from '../utils/speech';
import type {
  AdminLearnerSummary,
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
  userVocabCount: number;
  onGlobalVocabCountSynced: (count: number) => void;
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
  userVocabCount,
  onGlobalVocabCountSynced,
  onOpenAuth,
  onSignOut,
  onAddCustomVocab,
  onToggleCustomMastered,
  onDeleteCustomVocab,
  onDeleteHistoryEntry,
}: AccountViewProps) {
  const isAdmin = isAdminUser(user);
  const [section, setSection] = useState<'vocab' | 'history' | 'admin'>('vocab');
  const effectiveSection = section === 'admin' && !isAdmin ? 'vocab' : section;
  const totalWebVocab = VOCAB_LIST.length + userVocabCount;

  const [hanzi, setHanzi] = useState('');
  const [pinyin, setPinyin] = useState('');
  const [meaning, setMeaning] = useState('');
  const [hanViet, setHanViet] = useState('');
  const [level, setLevel] = useState<HskLevel>(1);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [verifySentMsg, setVerifySentMsg] = useState('');

  const [adminData, setAdminData] = useState<{
    learners: AdminLearnerSummary[];
    totalUserVocab: number;
  } | null>(null);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState('');
  const [adminNotice, setAdminNotice] = useState('');
  const adminFetchedForUidRef = useRef<string | null>(null);

  const levelVocabCounts = useMemo(() => {
    const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    for (const item of VOCAB_LIST) {
      counts[item.level] = (counts[item.level] ?? 0) + 1;
    }
    return counts;
  }, []);

  const handleRefreshAdmin = useCallback(async () => {
    if (!isAdmin) return;
    setAdminLoading(true);
    setAdminError('');
    setAdminNotice('');
    try {
      const overview = await loadAdminOverview();
      setAdminData(overview);
      await syncGlobalUserVocabCount(overview.totalUserVocab);
      onGlobalVocabCountSynced(overview.totalUserVocab);
      setAdminNotice(
        `Đã tải ${overview.learners.length} học viên và đồng bộ bộ đếm (${overview.totalUserVocab} từ do user thêm).`,
      );
    } catch {
      setAdminError(
        'Không thể tải dữ liệu quản trị. Hãy đảm bảo database Firestore (default) đã được tạo và bạn đã Publish firestore.rules mới nhất.',
      );
    } finally {
      setAdminLoading(false);
    }
  }, [isAdmin, onGlobalVocabCountSynced]);

  useEffect(() => {
    if (!user?.uid || !isAdmin) {
      adminFetchedForUidRef.current = null;
      setAdminData(null);
      setAdminError('');
      setAdminNotice('');
      return;
    }
    if (effectiveSection === 'admin' && adminFetchedForUidRef.current !== user.uid) {
      adminFetchedForUidRef.current = user.uid;
      void handleRefreshAdmin();
    }
  }, [user?.uid, isAdmin, effectiveSection, handleRefreshAdmin]);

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
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-extrabold text-[#17211B] sm:text-2xl">
                  {user.displayName || 'Học viên TwinZhongwen'}
                </h1>
                {isAdmin && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-[#EBD399] bg-[#FDF4DF] px-2 py-0.5 text-xs font-bold text-[#9A6300]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Admin
                  </span>
                )}
              </div>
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

        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[#EEF2ED] pt-5 sm:grid-cols-3 lg:grid-cols-5">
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
          <div className="col-span-2 sm:col-span-1">
            <p className="text-xs text-[#56635A]">Kho từ toàn web</p>
            <p className="mt-1 text-xl font-bold text-[#1B5E3F] tabular-nums">
              {totalWebVocab} từ
            </p>
            <p className="text-[11px] text-[#56635A] tabular-nums">
              {VOCAB_LIST.length} gốc · +{userVocabCount} user
            </p>
          </div>
        </div>
      </section>

      {/* Section Switch */}
      <div
        role="tablist"
        aria-label="Dữ liệu tài khoản"
        className={`grid w-full ${isAdmin ? 'grid-cols-3' : 'grid-cols-2'} items-center gap-1 rounded-lg bg-[#E9F0EC] p-1 sm:flex sm:w-fit`}
      >
        <button
          type="button"
          role="tab"
          aria-selected={effectiveSection === 'vocab'}
          onClick={() => setSection('vocab')}
          className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-2 text-xs font-semibold transition-colors sm:gap-2 sm:px-4 sm:text-sm ${
            effectiveSection === 'vocab'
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
          aria-selected={effectiveSection === 'history'}
          onClick={() => setSection('history')}
          className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-2 text-xs font-semibold transition-colors sm:gap-2 sm:px-4 sm:text-sm ${
            effectiveSection === 'history'
              ? 'bg-white text-[#142620] shadow-sm'
              : 'text-[#4D635B] hover:text-[#142620]'
          }`}
        >
          <Clock className="h-4 w-4 shrink-0" />
          <span className="truncate">Lịch sử ({history.length})</span>
        </button>
        {isAdmin && (
          <button
            type="button"
            role="tab"
            aria-selected={effectiveSection === 'admin'}
            onClick={() => setSection('admin')}
            className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-2 text-xs font-semibold transition-colors sm:gap-2 sm:px-4 sm:text-sm ${
              effectiveSection === 'admin'
                ? 'bg-white text-[#142620] shadow-sm'
                : 'text-[#4D635B] hover:text-[#142620]'
            }`}
          >
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#9A6300]" />
            <span className="truncate">Quản trị</span>
          </button>
        )}
      </div>

      {effectiveSection === 'vocab' ? (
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
      ) : effectiveSection === 'history' ? (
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
      ) : (
        <div className="space-y-6">
          {/* Admin Header & Sync */}
          <section className="rounded-2xl border border-[#DCE4E0] bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9A6300]">
                  <ShieldCheck className="h-4 w-4" />
                  Bảng quản trị hệ thống
                </div>
                <h2 className="mt-1 text-lg font-extrabold text-[#142620] sm:text-xl">
                  Thống kê từ vựng &amp; học viên TwinZhongwen
                </h2>
                <p className="mt-1 text-xs text-[#4D635B]">
                  Dành riêng cho quản trị viên ({user.email}). Bấm nút đồng bộ để đếm lại toàn bộ từ cá nhân của người dùng trên Firestore.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleRefreshAdmin()}
                disabled={adminLoading}
                className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-lg bg-[#1B5E3F] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#154A31] disabled:opacity-60 sm:text-sm"
              >
                <RefreshCw className={`h-4 w-4 ${adminLoading ? 'animate-spin' : ''}`} />
                {adminLoading ? 'Đang đồng bộ...' : 'Tải dữ liệu & đồng bộ bộ đếm'}
              </button>
            </div>

            {adminError && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#F2C6C3] bg-[#FFF5F4] p-3.5 text-xs text-[#8C1F19]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{adminError}</span>
              </div>
            )}

            {adminNotice && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#C6E2CF] bg-[#F5F9F7] p-3.5 text-xs text-[#1B5E3F]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{adminNotice}</span>
              </div>
            )}

            {/* Admin KPI Grid */}
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              <div className="rounded-xl border border-[#DCE4E0] bg-[#F5F9F7] p-4">
                <p className="text-xs font-medium text-[#4D635B]">Từ giáo trình</p>
                <p className="mt-1 text-2xl font-extrabold text-[#142620] tabular-nums">
                  {VOCAB_LIST.length}
                </p>
                <p className="text-[11px] text-[#4D635B]">HSK 1–6 có sẵn</p>
              </div>
              <div className="rounded-xl border border-[#DCE4E0] bg-[#F5F9F7] p-4">
                <p className="text-xs font-medium text-[#4D635B]">Từ user thêm</p>
                <p className="mt-1 text-2xl font-extrabold text-[#C42B2B] tabular-nums">
                  {adminData ? adminData.totalUserVocab : userVocabCount}
                </p>
                <p className="text-[11px] text-[#4D635B]">Trên đám mây</p>
              </div>
              <div className="rounded-xl border border-[#DCE4E0] bg-[#F5F9F7] p-4">
                <p className="text-xs font-medium text-[#4D635B]">Tổng toàn web</p>
                <p className="mt-1 text-2xl font-extrabold text-[#1B5E3F] tabular-nums">
                  {VOCAB_LIST.length + (adminData ? adminData.totalUserVocab : userVocabCount)}
                </p>
                <p className="text-[11px] text-[#4D635B]">Gốc + đóng góp</p>
              </div>
              <div className="rounded-xl border border-[#DCE4E0] bg-[#F5F9F7] p-4">
                <p className="inline-flex items-center gap-1 text-xs font-medium text-[#4D635B]">
                  <Users className="h-3.5 w-3.5" />
                  Học viên
                </p>
                <p className="mt-1 text-2xl font-extrabold text-[#142620] tabular-nums">
                  {adminData ? adminData.learners.length : '—'}
                </p>
                <p className="text-[11px] text-[#4D635B]">Tối đa 100 mới nhất</p>
              </div>
            </div>
          </section>

          {/* HSK 1-6 Breakdown */}
          <section className="rounded-2xl border border-[#DCE4E0] bg-white p-5 sm:p-6">
            <h3 className="text-sm font-extrabold text-[#142620]">
              Phân bổ từ vựng giáo trình theo cấp độ HSK 1–6
            </h3>
            <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
              {([1, 2, 3, 4, 5, 6] as HskLevel[]).map((lv) => (
                <div
                  key={lv}
                  className="rounded-xl border border-[#DCE4E0] bg-[#F5F9F7] px-3 py-3 text-center"
                >
                  <p className="text-xs font-bold text-[#4D635B]">HSK {lv}</p>
                  <p className="mt-1 text-lg font-extrabold text-[#142620] tabular-nums">
                    {levelVocabCounts[lv]}
                  </p>
                  <p className="text-[11px] text-[#4D635B]">từ</p>
                </div>
              ))}
            </div>
          </section>

          {/* Learner List */}
          <section className="rounded-2xl border border-[#DCE4E0] bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCE4E0] px-5 py-4 sm:px-6">
              <h3 className="text-sm font-extrabold text-[#142620]">
                Danh sách học viên đã đăng ký
              </h3>
              <span className="text-xs text-[#4D635B] tabular-nums">
                {adminData ? `${adminData.learners.length} tài khoản` : 'Chưa tải dữ liệu'}
              </span>
            </div>

            {!adminData ? (
              <div className="p-8 text-center text-sm text-[#4D635B]">
                {adminLoading
                  ? 'Đang tải danh sách học viên...'
                  : 'Nhấn "Tải dữ liệu & đồng bộ bộ đếm" để xem danh sách học viên.'}
              </div>
            ) : adminData.learners.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#4D635B]">
                Chưa có hồ sơ học viên nào trên Firestore.
              </div>
            ) : (
              <>
                {/* Mobile Cards */}
                <ul className="divide-y divide-[#DCE4E0] md:hidden">
                  {adminData.learners.map((learner) => (
                    <li key={learner.uid} className="space-y-2 px-5 py-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[#142620]">
                            {learner.displayName}
                          </p>
                          <p className="truncate text-xs text-[#4D635B]">
                            {learner.email || '—'}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-md bg-[#E9F0EC] px-2 py-0.5 text-xs font-bold text-[#142620]">
                          HSK {learner.lastLevel}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-xs text-[#4D635B] tabular-nums">
                        <div>
                          <span className="font-bold text-[#9A6300]">{learner.xp}</span> XP
                        </div>
                        <div>
                          <span className="font-bold text-[#C42B2B]">{learner.streak}</span> ngày
                        </div>
                        <div>
                          <span className="font-bold text-[#1B5E3F]">{learner.masteredCount}</span> từ
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>

                {/* Desktop / Tablet Table */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[#DCE4E0] bg-[#F5F9F7] text-xs font-semibold text-[#4D635B]">
                      <tr>
                        <th className="px-6 py-3">Học viên</th>
                        <th className="px-4 py-3">Email</th>
                        <th className="px-4 py-3">Cấp độ</th>
                        <th className="px-4 py-3 text-right">XP</th>
                        <th className="px-4 py-3 text-right">Chuỗi ngày</th>
                        <th className="px-6 py-3 text-right">Đã thuộc</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DCE4E0]">
                      {adminData.learners.map((learner) => (
                        <tr key={learner.uid}>
                          <td className="px-6 py-3 font-semibold text-[#142620]">
                            {learner.displayName}
                          </td>
                          <td className="px-4 py-3 text-xs text-[#4D635B]">
                            {learner.email || '—'}
                          </td>
                          <td className="px-4 py-3 text-xs font-semibold text-[#142620]">
                            HSK {learner.lastLevel}
                          </td>
                          <td className="px-4 py-3 text-right font-bold text-[#9A6300] tabular-nums">
                            {learner.xp}
                          </td>
                          <td className="px-4 py-3 text-right font-semibold text-[#C42B2B] tabular-nums">
                            {learner.streak} ngày
                          </td>
                          <td className="px-6 py-3 text-right font-semibold text-[#1B5E3F] tabular-nums">
                            {learner.masteredCount} từ
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
