import { useEffect, useState, type FormEvent } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { AlertCircle, CheckCircle2, Lock, Mail, User, X } from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';

interface AuthModalProps {
  open: boolean;
  initialMode?: 'login' | 'register';
  onClose: () => void;
  onSuccess?: () => void;
}

function mapFirebaseAuthError(code: string): string {
  switch (code) {
    case 'auth/invalid-email':
      return 'Địa chỉ email chưa đúng định dạng.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Email hoặc mật khẩu chưa chính xác.';
    case 'auth/email-already-in-use':
      return 'Email này đã được đăng ký. Bạn hãy chuyển sang tab Đăng nhập.';
    case 'auth/weak-password':
      return 'Mật khẩu cần tối thiểu 6 ký tự.';
    case 'auth/operation-not-allowed':
      return 'Phương thức Email/Mật khẩu chưa được bật trong Firebase Console. Bạn hãy chọn “Đăng nhập với Google” hoặc bật Email/Password trong mục Authentication.';
    case 'auth/popup-closed-by-user':
      return 'Cửa sổ đăng nhập Google đã được đóng trước khi hoàn tất.';
    case 'auth/popup-blocked':
      return 'Trình duyệt đang chặn cửa sổ bật lên (popup). Hãy cho phép popup rồi thử lại.';
    case 'auth/unauthorized-domain':
      return 'Tên miền hiện tại chưa được cấp phép trong Firebase Console (Authentication → Settings → Authorized domains).';
    case 'auth/too-many-requests':
      return 'Bạn thao tác quá nhanh. Vui lòng chờ một lát rồi thử lại.';
    default:
      return 'Không thể hoàn tất xác thực lúc này. Vui lòng thử lại sau.';
  }
}

export function AuthModal({
  open,
  initialMode = 'login',
  onClose,
  onSuccess,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [noticeMsg, setNoticeMsg] = useState('');

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setErrorMsg('');
      setNoticeMsg('');
    }
  }, [open, initialMode]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleGoogleSignIn = async () => {
    setBusy(true);
    setErrorMsg('');
    setNoticeMsg('');
    try {
      await signInWithPopup(auth, googleProvider);
      onSuccess?.();
      onClose();
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code: unknown }).code)
          : '';
      setErrorMsg(mapFirebaseAuthError(code));
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setNoticeMsg('');

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setErrorMsg('Vui lòng nhập đầy đủ email và mật khẩu.');
      return;
    }

    if (mode === 'register') {
      if (!displayName.trim()) {
        setErrorMsg('Vui lòng nhập tên hiển thị của bạn.');
        return;
      }
      if (password.length < 6) {
        setErrorMsg('Mật khẩu cần tối thiểu 6 ký tự.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Mật khẩu nhập lại không khớp.');
        return;
      }
    }

    setBusy(true);
    try {
      if (mode === 'login') {
        await signInWithEmailAndPassword(auth, cleanEmail, password);
        onSuccess?.();
        onClose();
      } else {
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        await updateProfile(cred.user, {
          displayName: displayName.trim().slice(0, 80),
        });
        try {
          await sendEmailVerification(cred.user);
          setNoticeMsg(
            'Đã tạo tài khoản! Vui lòng mở email xác minh để kích hoạt đồng bộ đám mây.',
          );
        } catch {
          setNoticeMsg('Đã tạo tài khoản thành công!');
        }
        onSuccess?.();
        setTimeout(() => onClose(), 1200);
      }
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code: unknown }).code)
          : '';
      setErrorMsg(mapFirebaseAuthError(code));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#142620]/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="pb-safe relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-[#DCE4E0] bg-white p-6 shadow-xl sm:rounded-2xl sm:p-8">
        <div
          aria-hidden="true"
          className="mx-auto mb-4 h-1 w-10 rounded-full bg-[#CFDAD4] sm:hidden"
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng khung đăng nhập"
          className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-lg text-[#4D635B] transition-colors hover:bg-[#EFF4F1] hover:text-[#142620] sm:right-4 sm:top-4"
        >
          <X className="h-5 w-5" />
        </button>

        <div>
          <p className="text-xs font-semibold text-[#C42B2B]">
            TwinZhongwen · Đồng bộ tài khoản
          </p>
          <h2
            id="auth-modal-title"
            className="mt-1 text-2xl font-extrabold tracking-tight text-[#142620]"
          >
            {mode === 'login' ? 'Đăng nhập tài khoản' : 'Tạo tài khoản mới'}
          </h2>
          <p className="mt-1.5 text-sm text-[#4D635B]">
            Lưu lịch sử học tập, chuỗi ngày XP và kho từ vựng cá nhân xuyên suốt mọi thiết bị.
          </p>
        </div>

        {/* Mode Switch */}
        <div
          role="tablist"
          aria-label="Chọn đăng nhập hoặc đăng ký"
          className="mt-6 grid grid-cols-2 gap-1 rounded-lg bg-[#EAF0E9] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            onClick={() => {
              setMode('login');
              setErrorMsg('');
              setNoticeMsg('');
            }}
            className={`rounded-md py-2 text-sm font-semibold transition-colors ${
              mode === 'login'
                ? 'bg-white text-[#17211B] shadow-sm'
                : 'text-[#56635A] hover:text-[#17211B]'
            }`}
          >
            Đăng nhập
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            onClick={() => {
              setMode('register');
              setErrorMsg('');
              setNoticeMsg('');
            }}
            className={`rounded-md py-2 text-sm font-semibold transition-colors ${
              mode === 'register'
                ? 'bg-white text-[#17211B] shadow-sm'
                : 'text-[#56635A] hover:text-[#17211B]'
            }`}
          >
            Đăng ký
          </button>
        </div>

        {/* Google One-Click */}
        <button
          type="button"
          disabled={busy}
          onClick={handleGoogleSignIn}
          className="mt-5 flex w-full items-center justify-center gap-2.5 rounded-lg border border-[#CFD8CE] bg-white px-4 py-2.5 text-sm font-semibold text-[#17211B] transition-colors hover:bg-[#F5F8F4] disabled:opacity-60"
        >
          <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.27v3.1A12 12 0 0 0 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.27a12 12 0 0 0 0 10.8l4.01-3.1z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.76 0 3.34.6 4.58 1.8l3.44-3.44C17.95 1.18 15.24 0 12 0A12 12 0 0 0 1.27 6.6l4.01 3.1c.95-2.84 3.6-4.95 6.72-4.95z"
            />
          </svg>
          Tiếp tục với Google
        </button>

        <div className="my-5 flex items-center gap-3 text-xs text-[#6B786F]">
          <span className="h-[1px] flex-1 bg-[#E0E6DF]" />
          <span>hoặc dùng email</span>
          <span className="h-[1px] flex-1 bg-[#E0E6DF]" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label
                htmlFor="auth-display-name"
                className="mb-1 block text-xs font-semibold text-[#344038]"
              >
                Tên hiển thị
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B786F]" />
                <input
                  id="auth-display-name"
                  type="text"
                  maxLength={80}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Ví dụ: Nguyễn Minh Anh"
                  className="w-full rounded-lg border border-[#D4DDD3] bg-white py-2.5 pl-9 pr-3 text-sm text-[#17211B] placeholder:text-[#7B877F] focus:border-[#D63A2F] focus:outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="mb-1 block text-xs font-semibold text-[#344038]"
            >
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B786F]" />
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ban@email.com"
                className="w-full rounded-lg border border-[#D4DDD3] bg-white py-2.5 pl-9 pr-3 text-sm text-[#17211B] placeholder:text-[#7B877F] focus:border-[#D63A2F] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="mb-1 block text-xs font-semibold text-[#344038]"
            >
              Mật khẩu
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B786F]" />
              <input
                id="auth-password"
                type="password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Tối thiểu 6 ký tự"
                className="w-full rounded-lg border border-[#D4DDD3] bg-white py-2.5 pl-9 pr-3 text-sm text-[#17211B] placeholder:text-[#7B877F] focus:border-[#D63A2F] focus:outline-none"
              />
            </div>
          </div>

          {mode === 'register' && (
            <div>
              <label
                htmlFor="auth-confirm-password"
                className="mb-1 block text-xs font-semibold text-[#344038]"
              >
                Nhập lại mật khẩu
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B786F]" />
                <input
                  id="auth-confirm-password"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Nhập lại mật khẩu"
                  className="w-full rounded-lg border border-[#D4DDD3] bg-white py-2.5 pl-9 pr-3 text-sm text-[#17211B] placeholder:text-[#7B877F] focus:border-[#D63A2F] focus:outline-none"
                />
              </div>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-[#F2C6C3] bg-[#FFF5F4] px-3 py-2.5 text-xs leading-relaxed text-[#8C1F19]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {noticeMsg && (
            <div className="flex items-start gap-2 rounded-lg border border-[#C6E0C7] bg-[#EAF4EA] px-3 py-2.5 text-xs leading-relaxed text-[#1E5622]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{noticeMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-[#D63A2F] py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#B92C24] disabled:opacity-60"
          >
            {busy
              ? 'Đang xử lý...'
              : mode === 'login'
                ? 'Đăng nhập'
                : 'Tạo tài khoản'}
          </button>
        </form>
      </div>
    </div>
  );
}
