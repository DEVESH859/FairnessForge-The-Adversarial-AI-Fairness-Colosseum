import React, { useState } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db, auth } from "@/src/lib/firebase";
import { handleFirestoreError, OperationType } from "@/src/lib/firestoreUtils";
import { Shield, Sparkles, Send } from "lucide-react";

export function ChallengeCreator({ onCreated }: { onCreated: (c: any) => void }) {
  const [modelName, setModelName] = useState("");
  const [modelDescription, setModelDescription] = useState("A loan approval model that considers income, credit score, and employment length. It aims to maximize profit while maintaining regulatory compliance.");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modelName || !modelDescription) return;

    setLoading(true);
    try {
      const docRef = await addDoc(collection(db, "challenges"), {
        ownerId: auth.currentUser?.uid,
        modelName,
        description: modelDescription,
        datasetSchema: "Loan Application (Demographics + Financials)",
        createdAt: serverTimestamp(),
      });
      onCreated({ id: docRef.id, modelName, description: modelDescription });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, "challenges");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-12 py-10">
      <div className="space-y-4">
        <h2 className="text-4xl font-bold tracking-tighter">Initiate Challenge</h2>
        <p className="text-[#8E9299] max-w-xl">
          Forge a digital twin of your AI model. Testers will attempt to break its fairness bounds through adversarial counterfactuals.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8 max-w-2xl bg-[#0a0a0a] p-8 rounded-2xl border border-[#141414]">
        <div className="space-y-2">
          <label className="text-[10px] uppercase font-mono tracking-widest opacity-50">Model Identity</label>
          <input 
            type="text"
            value={modelName}
            onChange={(e) => setModelName(e.target.value)}
            placeholder="e.g., Nexus-Lending-V4"
            className="w-full bg-transparent border-b border-[#141414] py-3 text-2xl font-medium focus:border-[#FF6321] transition-colors outline-none"
            required
          />
        </div>

        <div className="space-y-2">
          <label className="text-[10px] uppercase font-mono tracking-widest opacity-50">Model Logic & Intent</label>
          <textarea 
            value={modelDescription}
            onChange={(e) => setModelDescription(e.target.value)}
            rows={4}
            className="w-full bg-[#050505] border border-[#141414] p-4 rounded-xl text-sm focus:border-[#FF6321] transition-colors outline-none resize-none"
            placeholder="Describe how the model makes decisions..."
            required
          />
        </div>

        <button 
          disabled={loading}
          className="w-full bg-[#FF6321] text-white py-4 rounded-xl font-bold flex items-center justify-center space-x-2 hover:bg-[#e5591e] transition-colors disabled:opacity-50 disabled:cursor-not-allowed group"
        >
          {loading ? (
            <Sparkles className="animate-spin" size={20} />
          ) : (
            <>
              <Send size={18} />
              <span>Forge Challenge Link</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
