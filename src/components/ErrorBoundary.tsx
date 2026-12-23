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
        <div className="flex min-h-screen items-center justify-center bg-[#F6F8F5] px-4">
          <div className="max-w-md rounded-2xl border border-[#E0E6DF] bg-white p-8 text-center">
            <h1 className="text-xl font-extrabold text-[#17211B]">
              Đã xảy ra lỗi hiển thị
            </h1>
            <p className="mt-2 text-sm text-[#56635A]">
              Dữ liệu học tập của bạn vẫn an toàn. Vui lòng tải lại trang để tiếp tục học.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 rounded-lg bg-[#D63A2F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#B92C24]"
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
