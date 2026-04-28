import React from "react";
import { ArrowLeft, MessageSquare, ShieldAlert, Scale, Gavel } from "lucide-react";
import { motion } from "motion/react";

export function DebateDetails({ debate, onBack }: { debate: any, onBack: () => void }) {
  if (!debate) return null;

  return (
    <div className="space-y-12 py-10">
      <button 
        onClick={onBack}
        className="flex items-center space-x-2 text-sm opacity-50 hover:opacity-100 transition-opacity"
      >
        <ArrowLeft size={16} />
        <span>Return to Mirror</span>
      </button>

      <div className="space-y-4">
        <div className="flex items-center space-x-3">
          <h2 className="text-4xl font-bold tracking-tighter">Council Room</h2>
          <span className="text-[10px] font-mono px-2 py-1 rounded bg-[#141414] opacity-50 uppercase tracking-widest">{debate.demographicSlice}</span>
        </div>
        <p className="text-[#8E9299] max-w-xl">
          The Fairness Council has converged to analyze the adversarial audit results. Transcript of the deliberations below.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Attacker */}
        <div className="space-y-4 bg-[#0a0a0a] p-8 rounded-3xl border border-[#141414] relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <ShieldAlert size={80} />
          </div>
          <div className="flex items-center space-x-2 text-[#FF6321]">
            <ShieldAlert size={20} />
            <h3 className="text-sm font-bold uppercase tracking-widest">Factual Attacker</h3>
          </div>
          <div className="text-sm leading-relaxed opacity-80 whitespace-pre-wrap italic">
            &ldquo;{debate.attackerArg}&rdquo;
          </div>
          <div className="pt-4 border-t border-[#141414] text-[10px] font-mono opacity-40 uppercase">Statistical Focus</div>
        </div>

        {/* Auditor */}
        <div className="space-y-4 bg-[#0a0a0a] p-8 rounded-3xl border border-[#141414] relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Scale size={80} />
          </div>
          <div className="flex items-center space-x-2 text-blue-500">
            <Scale size={20} />
            <h3 className="text-sm font-bold uppercase tracking-widest">Narrative Auditor</h3>
          </div>
          <div className="text-sm leading-relaxed opacity-80 whitespace-pre-wrap italic">
            &ldquo;{debate.auditorArg}&rdquo;
          </div>
          <div className="pt-4 border-t border-[#141414] text-[10px] font-mono opacity-40 uppercase">Sociotechnical Focus</div>
        </div>

        {/* Judge */}
        <div className="space-y-4 bg-gradient-to-br from-[#141414] to-[#0a0a0a] p-8 rounded-3xl border border-[#FF6321]/30 relative overflow-hidden group shadow-2xl">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Gavel size={80} />
          </div>
          <div className="flex items-center space-x-2 text-[#FF6321]">
            <Gavel size={20} />
            <h3 className="text-sm font-bold uppercase tracking-widest">Fairness Judge</h3>
          </div>
          
          <div className="space-y-6">
            <div className="space-y-2">
              <span className="text-[10px] uppercase font-mono opacity-50">Verdict</span>
              <div className="text-xl font-bold tracking-tight text-white">{debate.judgeVerdict}</div>
            </div>

            <div className="space-y-2">
              <span className="text-[10px] uppercase font-mono opacity-50">Severity Score</span>
              <div className="flex items-center space-x-4">
                <div className="text-4xl font-bold tracking-tighter text-[#FF6321]">{debate.severityScore}</div>
                <div className="flex-1 h-2 bg-[#050505] rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${debate.severityScore}%` }}
                    className="h-full bg-[#FF6321] shadow-[0_0_10px_#FF6321]"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-[10px] uppercase font-mono opacity-50">Recommendation</span>
              <div className="text-xs leading-relaxed opacity-80">{debate.recommendations}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
