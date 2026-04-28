import React, { useState, useEffect } from "react";
import { onAuthStateChanged, GoogleAuthProvider, signInWithPopup, User } from "firebase/auth";
import { collection, onSnapshot, query, orderBy, limit } from "firebase/firestore";
import { auth, db } from "@/src/lib/firebase";
import { handleFirestoreError, OperationType } from "@/src/lib/firestoreUtils";
import { Layout } from "@/src/components/Layout";
import { MirrorGrid } from "@/src/components/MirrorGrid";
import { ChallengeCreator } from "@/src/components/ChallengeCreator";
import { TesterProfileForm } from "@/src/components/TesterProfileForm";
import { DebateDetails } from "@/src/components/DebateDetails";
import { ApiKeySetup } from "@/src/components/ApiKeySetup";
import { setApiKey, getApiKey } from "@/src/services/aiService";
import { isDemoMode, disableDemoMode } from "@/src/services/demoData";
import { motion, AnimatePresence } from "motion/react";
import { Shield, Users, BarChart3, Plus, Search, LogIn, Key } from "lucide-react";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [networkError, setNetworkError] = useState(false);
  const [view, setView] = useState<"mirror" | "create" | "test" | "debate">("mirror");
  const [challenges, setChallenges] = useState<any[]>([]);
  const [selectedChallenge, setSelectedChallenge] = useState<any>(null);
  const [selectedDebate, setSelectedDebate] = useState<any>(null);
  const [showApiSetup, setShowApiSetup] = useState(!getApiKey() && !isDemoMode());

  useEffect(() => {
    // Timeout fallback: if Firebase auth doesn't resolve in 10s, show login anyway
    const timeout = setTimeout(() => {
      setAuthLoading(false);
      setNetworkError(true);
    }, 10000);

    const unsub = onAuthStateChanged(auth, (u) => {
      clearTimeout(timeout);
      setUser(u);
      setNetworkError(false);
      setAuthLoading(false);
    }, (err) => {
      clearTimeout(timeout);
      console.error("Auth state error:", err);
      setNetworkError(true);
      setAuthLoading(false);
    });
    return () => { unsub(); clearTimeout(timeout); };
  }, []);

  const handleSignIn = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      console.error("Sign-in error", error);
      if (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/user-cancelled') {
        return; // User intentionally closed or cancelled the popup
      }
      alert(`Sign-in failed: ${error.message}`);
    }
  };

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "challenges"), orderBy("createdAt", "desc"), limit(10));
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setChallenges(data);
      if (data.length > 0 && !selectedChallenge) setSelectedChallenge(data[0]);
    }, (err) => handleFirestoreError(err, OperationType.LIST, "challenges"));
    return () => unsub();
  }, [user]);

  if (authLoading) {
    return (
      <Layout>
        <div className="flex h-screen bg-[#050505] text-[#E4E3E0] items-center justify-center">
          <Shield className="animate-pulse text-[#FF6321]" size={48} />
        </div>
      </Layout>
    );
  }

  if (!user) {
    return (
      <Layout>
        <div className="flex flex-col h-screen bg-[#050505] text-[#E4E3E0] items-center justify-center space-y-8">
          <div className="flex items-center space-y-4 flex-col text-center max-w-md">
            <div className="w-20 h-20 bg-[#FF6321] rounded-2xl flex items-center justify-center rotate-45 mb-4 shadow-[0_0_40px_rgba(255,99,33,0.3)]">
              <Shield className="-rotate-45" size={40} />
            </div>
            <h1 className="text-4xl font-bold tracking-tighter">FairnessForge</h1>
            <p className="text-[#8E9299]">Authenticate to enter the Adversarial Colosseum and forge fairer AI models.</p>
          </div>
          {networkError && (
            <div className="flex items-center space-x-2 bg-[#FF6321]/10 border border-[#FF6321]/30 text-[#FF6321] text-sm px-4 py-3 rounded-xl max-w-sm text-center">
              <span>⚠️ Could not reach Firebase servers. Check your internet connection or firewall, then try signing in.</span>
            </div>
          )}
          <button 
            onClick={handleSignIn}
            className="flex items-center space-x-3 bg-white text-black px-6 py-3 rounded-xl font-bold hover:bg-gray-200 transition-colors"
          >
            <LogIn size={20} />
            <span>Sign in with Google</span>
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* API Key Setup — shown on first launch or when user clicks Change API Key */}
      {showApiSetup && (
        <ApiKeySetup
          existing={getApiKey() || ""}
          onSave={(k) => {
            setApiKey(k);
            setShowApiSetup(false);
          }}
          onDemo={() => setShowApiSetup(false)}
        />
      )}

      <div className="flex h-screen bg-[#050505] text-[#E4E3E0] font-sans overflow-hidden">
        {/* Sidebar */}
        <aside className="w-64 border-r border-[#141414] flex flex-col p-6 space-y-8 bg-[#0a0a0a]">
          <div className="flex items-center space-y-2 flex-col">
            <div className="w-12 h-12 bg-[#FF6321] rounded-lg flex items-center justify-center rotate-45 mb-2">
              <Shield className="-rotate-45" size={24} />
            </div>
            <h1 className="text-xl font-bold tracking-tighter">FairnessForge</h1>
            <span className="text-[10px] uppercase font-mono opacity-50 tracking-widest text-[#FF6321]">Adversarial Colosseum</span>
          </div>

          <nav className="flex flex-col space-y-4 pt-10">
            <button 
              onClick={() => setView("mirror")}
              className={`flex items-center space-x-3 px-4 py-2 rounded-lg transition-all ${view === "mirror" ? "bg-[#FF6321] text-white" : "hover:bg-[#141414] opacity-70"}`}
            >
              <BarChart3 size={18} />
              <span className="text-sm font-medium">Fairness Mirror</span>
            </button>
            <button 
              onClick={() => setView("test")}
              className={`flex items-center space-x-3 px-4 py-2 rounded-lg transition-all ${view === "test" ? "bg-[#FF6321] text-white" : "hover:bg-[#141414] opacity-70"}`}
            >
              <Users size={18} />
              <span className="text-sm font-medium">Tester Lab</span>
            </button>
            <button 
              onClick={() => setView("create")}
              className={`flex items-center space-x-3 px-4 py-2 rounded-lg transition-all ${view === "create" ? "bg-[#FF6321] text-white" : "hover:bg-[#141414] opacity-70"}`}
            >
              <Plus size={18} />
              <span className="text-sm font-medium">New Challenge</span>
            </button>
            <button 
              onClick={() => setShowApiSetup(true)}
              className="flex items-center space-x-3 px-4 py-2 rounded-lg transition-all hover:bg-[#141414] opacity-70"
            >
              <Key size={18} />
              <span className="text-sm font-medium">Change API Key</span>
            </button>
          </nav>

          {/* Demo mode banner */}
          {isDemoMode() && (
            <div className="bg-[#FF6321]/10 border border-[#FF6321]/30 rounded-xl p-3 text-center space-y-2">
              <p className="text-[10px] uppercase font-mono text-[#FF6321] tracking-widest font-bold">⚡ Demo Mode</p>
              <p className="text-xs text-[#8E9299]">Using pre-loaded bias scenario</p>
              <button
                onClick={() => { disableDemoMode(); setShowApiSetup(true); }}
                className="text-xs text-[#FF6321] hover:underline"
              >
                Add real API key →
              </button>
            </div>
          )}
          <div className="mt-auto pt-10 border-t border-[#141414]">
            <div className="p-4 rounded-xl bg-gradient-to-br from-[#141414] to-[#0a0a0a] border border-white/5 space-y-2">
              <p className="text-[10px] uppercase font-mono opacity-50">Active Challenge</p>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium truncate">{selectedChallenge?.modelName || "None"}</span>
                <Search size={14} className="opacity-50" />
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto relative custom-scrollbar">
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="p-8 max-w-6xl mx-auto"
            >
              {view === "mirror" && (
                <MirrorGrid 
                  challenge={selectedChallenge} 
                  onSelectDebate={(d) => { setSelectedDebate(d); setView("debate"); }}
                />
              )}
              {view === "create" && (
                <ChallengeCreator onCreated={(c) => { setChallenges([c, ...challenges]); setSelectedChallenge(c); setView("mirror"); }} />
              )}
              {view === "test" && (
                <TesterProfileForm challenge={selectedChallenge} />
              )}
              {view === "debate" && (
                <DebateDetails debate={selectedDebate} onBack={() => setView("mirror")} />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </Layout>
  );
}
