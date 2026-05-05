/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from "motion/react";
import { Copy, Sparkles, Check } from "lucide-react";
import { useState } from "react";
import PromptCard from "./PromptCard";

interface PromptListProps {
  prompts: string[];
}

export default function PromptList({ prompts }: PromptListProps) {
  const [allCopied, setAllCopied] = useState(false);

  const copyAll = async () => {
    try {
      const textToCopy = prompts.join('\n\n');
      await navigator.clipboard.writeText(textToCopy);
      setAllCopied(true);
      setTimeout(() => setAllCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy all!", err);
    }
  };

  if (prompts.length === 0) return null;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between mb-6 shrink-0">
        <div>
          <h2 className="text-2xl font-bold text-white">Generated Variations</h2>
          <p className="text-slate-400 text-sm">Created {prompts.length} unique cinematic variations for your vision.</p>
        </div>
        <button 
          onClick={copyAll}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-all ${
            allCopied 
              ? 'bg-emerald-600 text-white border-emerald-500' 
              : 'bg-slate-800 hover:bg-slate-700 text-white border-slate-700'
          }`}
          id="copy-all-btn"
        >
          {allCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          {allCopied ? 'All Copied' : 'Copy All Prompts'}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto pr-4 space-y-3 custom-scrollbar px-1">
        {prompts.map((prompt, idx) => (
          <PromptCard key={`prompt-${idx}`} text={prompt} index={idx} />
        ))}
        <div className="p-8 text-center text-slate-600 text-[10px] uppercase tracking-widest font-bold border-t border-slate-900/50 mt-4">
          End of variations
        </div>
      </div>
    </div>
  );
}
