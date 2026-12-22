import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-pink-50 text-[#2E1A35]">
          <div className="pastel-card rounded-3xl p-6 max-w-sm w-full text-center space-y-3">
            <h2 className="font-display text-xl font-bold text-[#B5266A]">
              Oops, ada sedikit kendala
            </h2>
            <p className="text-sm text-[#634C6B]">
              Halaman sempat mengalami gangguan teknis. Silakan muat ulang untuk melanjutkan.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-full bg-[#D63C85] text-white text-sm font-semibold hover:bg-[#B5266A] transition-colors cursor-pointer"
            >
              Muat Ulang
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
