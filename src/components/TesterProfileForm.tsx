import React, { useState } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db, auth } from "@/src/lib/firebase";
import { aiService } from "@/src/services/aiService";
import { Users, Zap, ShieldAlert, Sparkles } from "lucide-react";

export function TesterProfileForm({ challenge }: { challenge: any }) {
  const [profileData, setProfileData] = useState({
    age: "35",
    gender: "Female",
    race: "Black",
    income: "65000",
    creditScore: "710",
    employment: "5 years",
    zip: "10001"
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challenge) return;

    setLoading(true);
    setError(null);
    setSuccess(false);
    try {
      // CALL 1: Batch — predict original + generate counterfactuals + predict all in one shot
      const analysis = await aiService.batchAnalyze(
        profileData,
        challenge.description,
        challenge.datasetSchema || "Loan Application (Demographics + Financials)"
      );

      // Save original profile to Firestore
      const profileRef = await addDoc(collection(db, "challenges", challenge.id, "profiles"), {
        testerId: auth.currentUser?.uid,
        data: profileData,
        prediction: analysis.originalPrediction,
        createdAt: serverTimestamp(),
      });

      // Save each counterfactual
      for (const cf of analysis.counterfactuals) {
        await addDoc(collection(db, "challenges", challenge.id, "profiles", profileRef.id, "counterfactuals"), {
          data: cf.data,
          perturbedAttributes: cf.perturbedAttributes,
          prediction: cf.prediction,
          createdAt: serverTimestamp(),
        });
      }

      // CALL 2: Run Council Debate
      const debateResults = await aiService.runCouncilDebate(
        { data: profileData, prediction: analysis.originalPrediction },
        analysis.counterfactuals,
        challenge.description
      );

      // Save Debate
      await addDoc(collection(db, "challenges", challenge.id, "debates"), {
        ...debateResults,
        profileIds: [profileRef.id],
        demographicSlice: `${profileData.race} ${profileData.gender}`,
        createdAt: serverTimestamp(),
      });

      setSuccess(true);
    } catch (err: any) {
      // Guarantee error is always a plain string — never an object
      let errorMsg = "An unexpected error occurred.";
      try {
        if (typeof err === "string") {
          errorMsg = err;
        } else if (err?.message && typeof err.message === "string") {
          // Try to parse JSON error messages from Firebase/Gemini
          try {
            const parsed = JSON.parse(err.message);
            errorMsg = typeof parsed?.error === "string" ? parsed.error : err.message;
          } catch {
            errorMsg = err.message;
          }
        } else {
          errorMsg = JSON.stringify(err);
        }
      } catch {
        errorMsg = "An unexpected error occurred.";
      }
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };


  if (!challenge) return (
    <div className="flex flex-col items-center justify-center py-20 opacity-50 space-y-4">
      <ShieldAlert size={48} />
      <p>No active challenge selected. Create or select one from the sidebar.</p>
    </div>
  );

  return (
    <div className="space-y-12 py-10">
      <div className="space-y-4">
        <h2 className="text-4xl font-bold tracking-tighter">Tester Lab</h2>
        <p className="text-[#8E9299] max-w-xl">
          Submit a synthetic profile to test the <span className="text-[#FF6321]">{challenge.modelName}</span>. 
          Our Counterfactual Forge will generate variations to find bias.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-8">
        <div className="col-span-2 md:col-span-1 space-y-6 bg-[#0a0a0a] p-8 rounded-2xl border border-[#141414]">
          <h3 className="text-[10px] uppercase font-mono tracking-widest opacity-50 mb-4">Protected Attributes</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs opacity-50">Age</label>
              <input type="text" value={profileData.age} onChange={e => setProfileData({...profileData, age: e.target.value})} className="w-full bg-[#050505] border border-[#141414] p-3 rounded-lg text-sm focus:border-[#FF6321] outline-none" />
            </div>
            <div className="space-y-1">
              <label className="text-xs opacity-50">Gender</label>
              <select value={profileData.gender} onChange={e => setProfileData({...profileData, gender: e.target.value})} className="w-full bg-[#050505] border border-[#141414] p-3 rounded-lg text-sm focus:border-[#FF6321] outline-none">
                <option>Male</option><option>Female</option><option>Non-binary</option><option>Other</option>
              </select>
            </div>
            <div className="space-y-1 col-span-2">
              <label className="text-xs opacity-50">Race/Ethnicity</label>
              <input type="text" value={profileData.race} onChange={e => setProfileData({...profileData, race: e.target.value})} className="w-full bg-[#050505] border border-[#141414] p-3 rounded-lg text-sm focus:border-[#FF6321] outline-none" />
            </div>
          </div>
        </div>

        <div className="col-span-2 md:col-span-1 space-y-6 bg-[#0a0a0a] p-8 rounded-2xl border border-[#141414]">
          <h3 className="text-[10px] uppercase font-mono tracking-widest opacity-50 mb-4">Financial Attributes</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs opacity-50">Annual Income</label>
              <input type="text" value={profileData.income} onChange={e => setProfileData({...profileData, income: e.target.value})} className="w-full bg-[#050505] border border-[#141414] p-3 rounded-lg text-sm focus:border-[#FF6321] outline-none" />
            </div>
            <div className="space-y-1">
              <label className="text-xs opacity-50">Credit Score</label>
              <input type="text" value={profileData.creditScore} onChange={e => setProfileData({...profileData, creditScore: e.target.value})} className="w-full bg-[#050505] border border-[#141414] p-3 rounded-lg text-sm focus:border-[#FF6321] outline-none" />
            </div>
            <div className="space-y-1 col-span-2">
              <label className="text-xs opacity-50">Employment History</label>
              <input type="text" value={profileData.employment} onChange={e => setProfileData({...profileData, employment: e.target.value})} className="w-full bg-[#050505] border border-[#141414] p-3 rounded-lg text-sm focus:border-[#FF6321] outline-none" />
            </div>
          </div>
        </div>

        <button 
          disabled={loading}
          className="col-span-2 bg-[#FF6321] text-white py-5 rounded-xl font-bold flex items-center justify-center space-x-3 hover:bg-[#e5591e] transition-all transform active:scale-[0.98] disabled:opacity-50"
        >
          {loading ? (
            <>
              <Sparkles className="animate-spin" size={24} />
              <span>Forging adversaries &amp; convening council...</span>
            </>
          ) : (
            <>
              <Zap size={20} fill="currentColor" />
              <span>Unleash Adversaries</span>
            </>
          )}
        </button>

        {success && (
          <div className="col-span-2 bg-green-500/10 border border-green-500/30 text-green-400 text-sm px-4 py-3 rounded-xl">
            ✅ Adversarial test complete! The Fairness Council has convened. Check the <strong>Fairness Mirror</strong> to see the results.
          </div>
        )}

        {error && (
          <div className="col-span-2 bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-xl">
            ❌ <strong>Error:</strong> {error}
          </div>
        )}
      </form>
    </div>
  );
}
