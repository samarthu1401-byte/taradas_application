import { Component, ReactNode } from "react";

type Props = { children: ReactNode };
type State = { hasError: boolean };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error("Application error boundary caught:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#0A0905] px-6 text-center text-white">
          <div className="max-w-md rounded-3xl border border-[#382F16] bg-[#12100A] p-8 shadow-soft">
            <h1 className="text-2xl font-bold">Something went wrong</h1>
            <p className="mt-3 text-sm leading-6 text-[#A0A0A0]">
              Please refresh the page. If the problem persists, the app shell needs a closer look.
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
