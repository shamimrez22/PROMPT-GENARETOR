/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, 
  Settings as SettingsIcon, 
  Wand2, 
  AlertCircle, 
  Loader2,
  Zap,
  Lock,
  ChevronRight
} from "lucide-react";
import { ApiSettings, ApiProvider } from "./types";
import { generatePrompts } from "./services/apiService";
import SettingsPanel from "./components/SettingsPanel";
import PromptList from "./components/PromptList";

const DEFAULT_SETTINGS: ApiSettings = {
  provider: 'gemini',
  geminiKey: '',
  groqKey: '',
};

export default function App() {
  const [basePrompt, setBasePrompt] = useState("");
  const [extraDetails, setExtraDetails] = useState("");
  const [quantity, setQuantity] = useState(50);
  const [isGenerating, setIsGenerating] = useState(false);
  const [prompts, setPrompts] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [settings, setSettings] = useState<ApiSettings>(DEFAULT_SETTINGS);

  // Load settings from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('prompt_gen_settings');
    if (saved) {
      try {
        setSettings(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load settings", e);
      }
    }
  }, []);

  const saveSettings = (newSettings: ApiSettings) => {
    setSettings(newSettings);
    localStorage.setItem('prompt_gen_settings', JSON.stringify(newSettings));
  };

  const handleGenerate = async () => {
    if (!basePrompt.trim()) {
      setError("Please enter a base prompt first.");
      return;
    }

    const currentKey = settings.provider === 'gemini' ? settings.geminiKey : settings.groqKey;
    if (!currentKey && settings.provider === 'groq') {
       setError("Please set your Groq API key.");
       return;
    }

    setIsGenerating(true);
    setError(null);
    setPrompts([]);

    try {
      const results = await generatePrompts({ basePrompt, extraDetails, quantity }, settings);
      setPrompts(results);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="w-full h-screen bg-slate-950 text-slate-200 font-sans flex flex-col overflow-hidden select-none">
      {/* Header Navigation */}
      <nav className="h-16 border-b border-slate-800 bg-slate-900/50 backdrop-blur-xl flex items-center justify-between px-8 shrink-0 relative z-20">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-500 rounded flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.5)]">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">PromptGen <span className="text-indigo-400">PRO</span></span>
        </div>
        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-2 bg-slate-800/50 px-3 py-1.5 rounded-full border border-slate-700">
            <span className={`w-2 h-2 rounded-full ${isGenerating ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`}></span>
            <span className="text-xs font-medium text-slate-400">
              {settings.provider === 'gemini' ? 'Gemini AI Active' : 'Groq API Active'}
            </span>
          </div>
          <button 
            onClick={() => setShowSettingsModal(true)}
            className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-white"
            id="open-settings"
          >
            <SettingsIcon className="w-5 h-5" />
          </button>
        </div>
      </nav>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Controls */}
        <aside className="w-80 border-r border-slate-800 bg-slate-900/30 p-6 flex flex-col gap-6 shrink-0 z-10 overflow-y-auto custom-scrollbar">
          <div className="space-y-4">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Configuration</label>
            <div className="space-y-2">
              <label className="text-sm text-slate-300">Base Prompt</label>
              <textarea 
                value={basePrompt}
                onChange={(e) => setBasePrompt(e.target.value)}
                className="w-full h-24 bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none text-slate-100 placeholder-slate-600" 
                placeholder="Describe your core idea..."
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-slate-300">Extra Details</label>
              <input 
                type="text" 
                value={extraDetails}
                onChange={(e) => setExtraDetails(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-slate-100 placeholder-slate-600" 
                placeholder="e.g. 8k, photorealistic, cinematic" 
              />
            </div>
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <label className="text-sm text-slate-300">Prompt Quantity</label>
                <span className="text-xs font-bold text-indigo-400 bg-indigo-400/10 px-2 py-0.5 rounded-full">{quantity}</span>
              </div>
              <input 
                type="range"
                min="1"
                max="500"
                step="1"
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
              <div className="flex justify-between text-[10px] text-slate-600 font-bold uppercase tracking-widest">
                <span>1</span>
                <span>250</span>
                <span>500</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Fast API Settings</label>
            <select 
              value={settings.provider}
              onChange={(e) => saveSettings({ ...settings, provider: e.target.value as ApiProvider })}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm text-slate-300 outline-none"
            >
              <option value="gemini">Google Gemini Flash</option>
              <option value="groq">Groq Llama 3 (Ultra-Fast)</option>
            </select>
            <div className="relative">
              <input 
                type="password" 
                value={settings.provider === 'gemini' ? settings.geminiKey : settings.groqKey}
                onChange={(e) => saveSettings({
                  ...settings,
                  [settings.provider === 'gemini' ? 'geminiKey' : 'groqKey']: e.target.value
                })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 pr-10 text-sm text-slate-400 outline-none focus:border-slate-500" 
                placeholder="API Key hidden for security"
              />
              <Lock className="w-4 h-4 absolute right-3 top-3.5 text-slate-500 pointer-events-none" />
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <p className="text-xs text-red-400 leading-tight">{error}</p>
            </div>
          )}

          <button 
            onClick={handleGenerate}
            disabled={isGenerating}
            className="w-full mt-auto bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-900/20 transition-all flex items-center justify-center gap-2 group active:scale-[0.98]"
            id="generate-button"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <>
                <span>Generate {quantity} Prompts</span>
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </aside>

        {/* Main Output Area */}
        <main className="flex-1 bg-slate-950 p-8 overflow-hidden flex flex-col relative z-0">
          <AnimatePresence mode="wait">
            {!isGenerating && prompts.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col items-center justify-center text-center opacity-40"
              >
                <div className="w-20 h-20 bg-slate-900 rounded-3xl flex items-center justify-center mb-6">
                  <Wand2 className="w-10 h-10 text-slate-700" />
                </div>
                <h3 className="text-xl font-bold text-slate-400">Ready to build your vision?</h3>
                <p className="text-sm text-slate-600 max-w-xs mt-2">Enter your core idea in the sidebar and click generate to see the magic happen.</p>
              </motion.div>
            ) : isGenerating ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col items-center justify-center"
              >
                <div className="relative mb-6">
                  <div className="w-24 h-24 border-b-2 border-indigo-500 rounded-full animate-spin" />
                  <Sparkles className="absolute inset-0 m-auto w-8 h-8 text-indigo-400 animate-pulse" />
                </div>
                <div className="text-center">
                  <h3 className="text-indigo-400 font-bold uppercase tracking-[0.3em] text-xs mb-2">Engine Synchronizing</h3>
                  <p className="text-slate-500 text-sm">Architecting 50 cinematic variations...</p>
                </div>
                {/* Progress bar simulation */}
                <div className="w-48 h-1 bg-slate-900 rounded-full mt-8 overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 5, ease: "linear" }}
                    className="h-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]"
                  />
                </div>
              </motion.div>
            ) : (
              <PromptList prompts={prompts} />
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Footer Status Bar */}
      <footer className="h-8 bg-indigo-900/40 border-t border-indigo-900/20 flex items-center px-6 shrink-0 justify-between text-[10px] font-bold uppercase tracking-wider text-indigo-300 relative z-20">
        <div className="flex gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full shadow-[0_0_5px_rgba(16,185,129,0.5)]"></span>
            Session: Active
          </span>
          <span className="opacity-60">Status: {isGenerating ? 'Generating' : 'Idle'}</span>
        </div>
        <div className="flex gap-4">
          <span className="opacity-60">Professional Edition</span>
          <span>System Status: Optimal</span>
        </div>
      </footer>

      <SettingsPanel
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        settings={settings}
        onSave={saveSettings}
      />
    </div>
  );
}

