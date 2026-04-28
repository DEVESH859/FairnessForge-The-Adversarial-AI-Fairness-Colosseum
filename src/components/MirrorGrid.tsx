import React, { useState, useEffect } from "react";
import { collection, onSnapshot, query, orderBy, limit } from "firebase/firestore";
import { db } from "@/src/lib/firebase";
import { handleFirestoreError, OperationType } from "@/src/lib/firestoreUtils";
import { motion } from "motion/react";
import { AlertCircle, HelpCircle, CheckCircle2 } from "lucide-react";

export function MirrorGrid({ challenge, onSelectDebate }: { challenge: any, onSelectDebate: (d: any) => void }) {
  const [debates, setDebates] = useState<any[]>([]);

  useEffect(() => {
    if (!challenge) return;
    const q = query(collection(db, "challenges", challenge.id, "debates"), orderBy("createdAt", "desc"), limit(100));
    const unsub = onSnapshot(q, (snap) => {
      setDebates(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (err) => handleFirestoreError(err, OperationType.LIST, "debates"));
    return () => unsub();
  }, [challenge]);

  const getSeverityColor = (score: number) => {
    if (score > 70) return "bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.4)]";
    if (score > 40) return "bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.3)]";
    if (score > 10) return "bg-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.2)]";
    return "bg-green-500/40 border border-green-500/20";
  };

  return (
    <div className="space-y-12 py-10">
      <div className="flex items-end justify-between">
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <h2 className="text-4xl font-bold tracking-tighter">Fairness Mirror</h2>
            <div className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#FF6321]/10 text-[#FF6321] border border-[#FF6321]/20">LIVE MONITORING</div>
          </div>
          <p className="text-[#8E9299] max-w-xl">
            A real-time mosaic of demographic intersections. Darker nodes indicate high detection probability for systematic bias in the <span className="text-white">{challenge?.modelName || "selected model"}</span>.
          </p>
        </div>

        <div className="flex space-x-6 text-[10px] font-mono uppercase tracking-widest opacity-50">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 rounded-full bg-red-500"></div>
            <span>Critical Bias</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 rounded-full bg-green-500/40 border border-green-500/20"></div>
            <span>Fair Outcome</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
        {debates.length === 0 ? (
          <div className="col-span-full py-32 border border-dashed border-[#141414] rounded-3xl flex flex-col items-center justify-center space-y-4 opacity-50">
            <HelpCircle size={48} strokeWidth={1} />
            <p className="text-sm">Mirror reflects nothing yet. Submit a test case to populate.</p>
          </div>
        ) : (
          debates.map((debate, i) => (
            <motion.button
              key={debate.id}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => onSelectDebate(debate)}
              className={`aspect-square rounded-2xl p-4 flex flex-col justify-between transition-all hover:scale-105 active:scale-95 group relative overflow-hidden ${getSeverityColor(debate.severityScore)}`}
            >
              <div className="absolute top-0 left-0 w-full h-full bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-mono font-bold leading-none opacity-80 uppercase">{debate.demographicSlice.split(' ')[0]}</span>
                {debate.severityScore > 50 ? <AlertCircle size={14} className="animate-pulse" /> : <CheckCircle2 size={14} />}
              </div>

              <div className="text-left mt-auto">
                <div className="text-[24px] font-bold tracking-tighter leading-none">{debate.severityScore}</div>
                <div className="text-[8px] font-mono opacity-60 uppercase tracking-tighter truncate">{debate.demographicSlice.split(' ').slice(1).join(' ')}</div>
              </div>
            </motion.button>
          ))
        )}
      </div>
    </div>
  );
}
