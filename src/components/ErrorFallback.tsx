import { Component, type ErrorInfo, type ReactNode } from 'react';

interface State {
  hasError: boolean;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  onReset?: () => void;
}

/**
 * Section 8.8: Daylight key light, Mona title, one flat ink pill with daylight text at 11.5px.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary caught an error:', error, info);
    }
  }

  private handleReset = () => {
    this.setState({ hasError: false });
    this.props.onReset?.();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#f5f0e8] px-6 text-center text-[#161514]">
        <div aria-hidden="true" className="keylight pointer-events-none fixed inset-0 z-0" />
        <div className="relative z-10 flex flex-col items-center gap-6">
          <h1
            className="font-display-locked m-0 text-[#161514]"
            style={{ fontSize: 'clamp(2rem, 5vw, 3.25rem)', letterSpacing: '-0.03em' }}
          >
            Something went out
          </h1>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="focus-pill inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border-0 bg-[#161514] px-6 py-3 text-[11.5px] font-light uppercase tracking-[0.14em] text-[#f5f0e8]"
            >
              Reload page
            </button>
            {this.props.onReset && (
              <button
                type="button"
                onClick={this.handleReset}
                className="text-link-locked focus-link inline-flex min-h-[44px] cursor-pointer items-center bg-transparent px-2 text-[11.5px] font-light uppercase tracking-[0.14em] text-[#161514]"
              >
                Try again
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }
}
