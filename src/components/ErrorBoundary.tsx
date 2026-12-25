import { Component, type ReactNode } from "react";

interface ErrorBoundaryProps {
  /** Shown in place of the children once they have crashed or failed to load. */
  fallback: ReactNode;
  onError?: () => void;
  children: ReactNode;
}

/** Keeps a crash, or a lazy-loaded file that cannot be fetched, from blanking the whole page. */
class ErrorBoundary extends Component<ErrorBoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    console.error("Part of the page failed:", error);
    this.props.onError?.();
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default ErrorBoundary;
