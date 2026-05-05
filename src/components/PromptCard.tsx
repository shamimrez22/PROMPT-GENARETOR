/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion } from "motion/react";
import { Copy, Check } from "lucide-react";

interface PromptCardProps {
  text: string;
  index: number;
}

const PromptCard: React.FC<PromptCardProps> = ({ text, index }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy!", err);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: Math.min(index * 0.02, 0.5) }}
      className="group bg-slate-900/40 border border-slate-800 hover:border-slate-600 rounded-xl p-4 flex items-start gap-4 transition-all group"
      id={`prompt-card-${index}`}
    >
      <div className="shrink-0 w-6 h-6 bg-slate-800 rounded flex items-center justify-center text-[10px] font-bold text-slate-500 group-hover:bg-indigo-500/20 group-hover:text-indigo-400 transition-colors mt-0.5">
        {index + 1}
      </div>
      
      <div className="flex-1">
        <p className="text-slate-300 text-sm leading-relaxed selection:bg-indigo-500/30">
          {text}
        </p>
      </div>

      <button
        onClick={handleCopy}
        className={`shrink-0 p-2 rounded-lg transition-all ${
          copied 
            ? 'bg-emerald-600/20 text-emerald-400 opacity-100' 
            : 'bg-slate-800 text-slate-400 md:opacity-0 group-hover:opacity-100 hover:bg-indigo-600 hover:text-white'
        }`}
        title="Copy Prompt"
        id={`copy-btn-${index}`}
      >
        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
      </button>
    </motion.div>
  );
};

export default PromptCard;
