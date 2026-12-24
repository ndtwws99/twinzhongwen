import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('UI ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F7F9F8] px-4">
          <div className="max-w-md rounded-2xl border border-[#DCE4E0] bg-white p-6 text-center shadow-sm sm:p-8">
            <h1 className="text-xl font-extrabold text-[#142620]">
              Đã xảy ra lỗi hiển thị
            </h1>
            <p className="mt-2 text-sm text-[#4D635B]">
              Dữ liệu học tập của bạn vẫn an toàn. Vui lòng tải lại trang để tiếp tục học.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 min-h-[44px] rounded-lg bg-[#C42B2B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#A32222]"
            >
              Tải lại trang
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
