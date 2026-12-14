import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
  /** Where the secondary button goes. Defaults to the employee dashboard. */
  homeHref?: string;
  /** When this value changes (for example the route), a caught error is cleared. */
  resetKey?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  public componentDidUpdate(prev: Props) {
    if (this.state.hasError && prev.resetKey !== this.props.resetKey) this.setState({ hasError: false, error: null });
  }

  // Re-render the children; if the error comes back, the fallback shows again.
  private handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div role="alert" className="min-h-[400px] flex items-center justify-center p-6">
          <div className="bg-white rounded-2xl border border-gray-200/80 p-8 max-w-md w-full shadow-lg text-center">
            <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4" aria-hidden="true">
              <AlertTriangle size={24} />
            </div>

            <h2 className="text-lg font-bold text-gray-900 mb-2">
              {this.props.fallbackTitle || 'Something went wrong'}
            </h2>

            <p className="text-xs text-gray-500 mb-6 leading-relaxed">
              An unexpected error occurred while showing this section. Try again, or go back to the dashboard.
            </p>

            {this.state.error && (
              <p className="text-[11px] font-mono text-rose-600 bg-rose-50 p-2.5 rounded-lg mb-6 text-left break-words overflow-auto max-h-24">
                {this.state.error.message}
              </p>
            )}

            <div className="flex gap-3 justify-center">
              <button
                type="button"
                onClick={this.handleRetry}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white bg-teal-primary hover:bg-teal-hover transition shadow-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary focus-visible:ring-offset-2"
              >
                <RefreshCw size={14} aria-hidden="true" />
                Try Again
              </button>

              <a
                href={this.props.homeHref ?? '/dashboard'}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"
              >
                <Home size={14} aria-hidden="true" />
                Dashboard
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

