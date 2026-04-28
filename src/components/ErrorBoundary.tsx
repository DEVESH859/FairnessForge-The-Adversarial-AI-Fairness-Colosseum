import React from "react";
import { Shield, RefreshCw } from "lucide-react";

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: string;
}

// Error Boundary must be a class component
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export class ErrorBoundary extends React.Component {
  declare props: Props;
  declare state: State;

  constructor(props: Props) {
    super(props);
    (this as any).state = { hasError: false, error: "" };
  }

  static getDerivedStateFromError(error: unknown): State {
    let msg = "An unexpected error occurred.";
    if (typeof error === "string") msg = error;
    else if (error instanceof Error) msg = error.message;
    else { try { msg = JSON.stringify(error); } catch { /* ignore */ } }
    return { hasError: true, error: msg };
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo) {
    console.error("ErrorBoundary caught:", error, info);
  }

  render() {
    const state = (this as any).state as State;
    if (state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-[#050505] text-[#E4E3E0] space-y-6 p-8">
          <div className="w-16 h-16 bg-red-500/20 border border-red-500/30 rounded-2xl flex items-center justify-center">
            <Shield className="text-red-400" size={32} />
          </div>
          <div className="text-center space-y-2 max-w-lg">
            <h2 className="text-xl font-bold">Something went wrong</h2>
            <p className="text-sm text-[#8E9299] font-mono bg-[#0a0a0a] border border-[#141414] p-4 rounded-xl text-left break-all">
              {state.error || "An unexpected error occurred."}
            </p>
          </div>
          <button
            onClick={() => {
              (this as any).setState({ hasError: false, error: "" });
              window.location.reload();
            }}
            className="flex items-center space-x-2 bg-[#FF6321] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#e5591e] transition-colors"
          >
            <RefreshCw size={18} />
            <span>Reload App</span>
          </button>
        </div>
      );
    }
    return (this as any).props.children;
  }
}
