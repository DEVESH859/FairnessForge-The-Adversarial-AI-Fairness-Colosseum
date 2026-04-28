import React, { useState } from "react";
import { Key, ExternalLink, Eye, EyeOff, Zap, PlayCircle } from "lucide-react";
import { enableDemoMode } from "../services/demoData";

interface Props {
  onSave: (key: string) => void;
  onDemo: () => void;
  existing?: string;
}

export function ApiKeySetup({ onSave, onDemo, existing }: Props) {
  const [key, setKey] = useState(existing || "");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

  const handleSave = () => {
    const trimmed = key.trim();
    if (!trimmed.startsWith("AIza") || trimmed.length < 30) {
      setError("That doesn't look like a valid Gemini API key. It should start with 'AIza'.");
      return;
    }
    setError("");
    onSave(trimmed);
  };

  return (
    <div className="fixed inset-0 bg-[#050505] flex items-center justify-center z-50 p-6">
      {/* Background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#FF6321]/5 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md space-y-8">
        {/* Logo */}
        <div className="text-center space-y-3">
          <div className="w-16 h-16 bg-[#FF6321] rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-[#FF6321]/30">
            <Key size={28} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-[#E4E3E0] tracking-tight">FairnessForge</h1>
            <p className="text-xs text-[#8E9299] uppercase tracking-widest mt-1">Adversarial AI Auditor</p>
          </div>
        </div>

        {/* Card */}
        <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-2xl p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-[#E4E3E0]">Enter your Gemini API Key</h2>
            <p className="text-sm text-[#8E9299]">
              Your key is saved only in your browser — never sent to any server.
            </p>
          </div>

          {/* Input */}
          <div className="space-y-2">
            <label className="text-xs text-[#8E9299] uppercase tracking-widest">API Key</label>
            <div className="relative">
              <input
                type={show ? "text" : "password"}
                value={key}
                onChange={e => { setKey(e.target.value); setError(""); }}
                onKeyDown={e => e.key === "Enter" && handleSave()}
                placeholder="AIzaSy..."
                className="w-full bg-[#050505] border border-[#1f1f1f] text-[#E4E3E0] placeholder-[#3a3a3a] font-mono text-sm px-4 py-3 pr-12 rounded-xl focus:border-[#FF6321] focus:outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShow(!show)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8E9299] hover:text-[#E4E3E0] transition-colors"
              >
                {show ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {error && (
              <p className="text-xs text-red-400">{error}</p>
            )}
          </div>

          {/* Get key link */}
          <a
            href="https://aistudio.google.com/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-2 text-xs text-[#FF6321] hover:text-[#e5591e] transition-colors"
          >
            <ExternalLink size={12} />
            <span>Get a free API key from Google AI Studio →</span>
          </a>

          {/* Submit */}
          <button
            onClick={handleSave}
            disabled={!key.trim()}
            className="w-full bg-[#FF6321] text-white py-3 rounded-xl font-bold flex items-center justify-center space-x-2 hover:bg-[#e5591e] transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <Zap size={18} fill="currentColor" />
            <span>Launch FairnessForge</span>
          </button>

          {/* Demo mode separator */}
          <div className="flex items-center space-x-3">
            <div className="flex-1 h-px bg-[#1f1f1f]" />
            <span className="text-xs text-[#3a3a3a] uppercase tracking-widest">or</span>
            <div className="flex-1 h-px bg-[#1f1f1f]" />
          </div>

          {/* Demo button */}
          <button
            onClick={() => { enableDemoMode(); onDemo(); }}
            className="w-full bg-transparent border border-[#2a2a2a] text-[#8E9299] py-3 rounded-xl font-semibold flex items-center justify-center space-x-2 hover:border-[#FF6321]/40 hover:text-[#E4E3E0] transition-all"
          >
            <PlayCircle size={18} />
            <span>Try Demo Mode</span>
          </button>
          <p className="text-center text-xs text-[#3a3a3a]">No API key needed · Pre-loaded loan bias scenario</p>

          <div className="relative flex items-center">
            <div className="flex-grow border-t border-[#1f1f1f]" />
            <span className="mx-3 text-xs text-[#3a3a3a]">or</span>
            <div className="flex-grow border-t border-[#1f1f1f]" />
          </div>

          <button
            onClick={() => onSave("DEMO")}
            className="w-full bg-transparent border border-[#1f1f1f] text-[#8E9299] py-3 rounded-xl font-bold hover:border-[#FF6321]/50 hover:text-[#E4E3E0] transition-all text-sm"
          >
            ⚡ Try Demo Mode (no API key needed)
          </button>
        </div>

        {/* Info */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { title: "Free Tier", desc: "~50 runs/day per key" },
            { title: "Private", desc: "Key stays in your browser" },
          ].map(item => (
            <div key={item.title} className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-xl p-3 text-center">
              <p className="text-xs font-bold text-[#E4E3E0]">{item.title}</p>
              <p className="text-xs text-[#8E9299] mt-0.5">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
