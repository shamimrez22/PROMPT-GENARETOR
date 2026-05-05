/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Settings, X, Save, Key, Cpu } from "lucide-react";
import { ApiSettings, ApiProvider } from "../types";

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ApiSettings;
  onSave: (settings: ApiSettings) => void;
}

export default function SettingsPanel({ isOpen, onClose, settings, onSave }: SettingsPanelProps) {
  const [localSettings, setLocalSettings] = useState(settings);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave(localSettings);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="w-full max-w-md overflow-hidden bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl"
          >
            <div className="flex items-center justify-between p-6 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-indigo-400" />
                <h2 className="text-xl font-bold text-white tracking-tight">API Management</h2>
              </div>
              <button 
                onClick={onClose}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-colors"
                id="close-settings"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Preferred Engine</label>
                  <div className="grid grid-cols-2 gap-3">
                    {(['gemini', 'groq'] as ApiProvider[]).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setLocalSettings({ ...localSettings, provider: p })}
                        className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border transition-all font-bold text-sm ${
                          localSettings.provider === p
                            ? 'bg-indigo-500/10 border-indigo-500 text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.1)]'
                            : 'bg-slate-800/50 border-slate-700 text-slate-500 hover:border-slate-600'
                        }`}
                      >
                        <Cpu className="w-4 h-4" />
                        <span className="capitalize">{p === 'gemini' ? 'Gemini' : 'Groq'}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4 pt-2">
                  <div>
                    <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      <Key className="w-3 h-3" />
                      Gemini Key
                    </label>
                    <input
                      type="password"
                      value={localSettings.geminiKey}
                      onChange={(e) => setLocalSettings({ ...localSettings, geminiKey: e.target.value })}
                      placeholder="Paste your Gemini AI key..."
                      className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm"
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      <Key className="w-3 h-3" />
                      Groq Key
                    </label>
                    <input
                      type="password"
                      value={localSettings.groqKey}
                      onChange={(e) => setLocalSettings({ ...localSettings, groqKey: e.target.value })}
                      placeholder="Paste your Groq API key..."
                      className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-900/20 active:scale-[0.98] flex items-center justify-center gap-2"
                id="save-settings"
              >
                <Save className="w-5 h-5" />
                Synchronize Configuration
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
