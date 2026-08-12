import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, ArrowRight, CheckCircle2, Zap } from 'lucide-react';

interface DreamRoleGeneratorProps {
  onSubmitPrompt: (company: string, role: string) => void;
}

export const DreamRoleGenerator: React.FC<DreamRoleGeneratorProps> = ({ onSubmitPrompt }) => {
  const [promptInput, setPromptInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = () => {
    if (!promptInput.trim()) return;

    setIsGenerating(true);

    // Extract company & role heuristic
    let company = 'Microsoft';
    let role = 'AI Engineer';

    const lower = promptInput.toLowerCase();
    if (lower.includes('google')) company = 'Google';
    else if (lower.includes('nvidia')) company = 'Nvidia';
    else if (lower.includes('amazon')) company = 'Amazon';
    else if (lower.includes('openai')) company = 'OpenAI';
    else if (lower.includes('tesla')) company = 'Tesla';
    else if (lower.includes('startup')) company = 'High-Growth Startup';

    if (lower.includes('data scientist')) role = 'Data Scientist';
    else if (lower.includes('full stack')) role = 'Full Stack Developer';
    else if (lower.includes('cloud') || lower.includes('devops')) role = 'Cloud Architect';
    else if (lower.includes('embedded')) role = 'Embedded Systems Engineer';
    else if (lower.includes('backend')) role = 'Software Engineer (Backend)';

    setTimeout(() => {
      setIsGenerating(false);
      onSubmitPrompt(company, role);
    }, 1200);
  };

  return (
    <section id="generator" className="relative py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-white">
      <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 border border-slate-800/80 shadow-2xl backdrop-blur-2xl text-center space-y-6 relative overflow-hidden">
        {/* Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-blue-500/10 blur-3xl rounded-full pointer-events-none" />

        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-mono uppercase tracking-widest">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Real-Time Pathway Construction</span>
        </div>

        <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
          Tell EduBridge where you want to go.
        </h2>

        <p className="text-slate-400 text-sm sm:text-base font-light max-w-xl mx-auto">
          State your career goal in natural language. EduBridge AI will construct your complete bridge from current profile to dream offer.
        </p>

        <div className="max-w-2xl mx-auto flex flex-col sm:flex-row items-center gap-3">
          <input
            type="text"
            value={promptInput}
            onChange={(e) => setPromptInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
            placeholder="e.g. I want to become an AI Engineer at Microsoft..."
            className="w-full px-5 py-4 rounded-2xl bg-slate-900 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-blue-500 shadow-inner"
          />

          <button
            onClick={handleGenerate}
            disabled={isGenerating || !promptInput.trim()}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold text-xs tracking-wide shadow-xl shadow-blue-500/25 hover:shadow-blue-500/40 disabled:opacity-50 transition-all flex items-center justify-center space-x-2 shrink-0 cursor-pointer"
          >
            {isGenerating ? (
              <span>Constructing Bridge...</span>
            ) : (
              <>
                <span>Generate Path →</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

        {/* Real-time Pathway Flow Nodes Preview */}
        <div className="pt-8 border-t border-slate-800/80">
          <div className="text-[11px] font-mono uppercase tracking-widest text-slate-400 mb-4">
            AI Transformation Journey:
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-mono text-slate-300">
            <span className="px-3 py-1 rounded-xl bg-slate-900 border border-slate-800 text-slate-400">YOUR PROFILE</span>
            <span className="text-blue-500">→</span>
            <span className="px-3 py-1 rounded-xl bg-slate-900 border border-slate-800 text-blue-300">TARGET ROLE</span>
            <span className="text-blue-500">→</span>
            <span className="px-3 py-1 rounded-xl bg-slate-900 border border-slate-800 text-indigo-300">SKILL GAP</span>
            <span className="text-blue-500">→</span>
            <span className="px-3 py-1 rounded-xl bg-slate-900 border border-slate-800 text-purple-300">ROADMAP & PROJECTS</span>
            <span className="text-blue-500">→</span>
            <span className="px-3 py-1 rounded-xl bg-slate-900 border border-slate-800 text-emerald-300">JOB READINESS</span>
          </div>
        </div>
      </div>
    </section>
  );
};
