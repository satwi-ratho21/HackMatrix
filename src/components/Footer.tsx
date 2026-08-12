import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Bot, Sparkles } from 'lucide-react';

interface FooterProps {
  onStartJourney: () => void;
  onTalkMentor: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onStartJourney, onTalkMentor }) => {
  return (
    <footer className="relative bg-black text-white pt-24 pb-12 px-4 sm:px-6 lg:px-8 border-t border-slate-900 overflow-hidden">
      <div className="max-w-5xl mx-auto text-center space-y-12">
        {/* Cinematic Call To Action */}
        <div className="space-y-6">
          <p className="text-xl sm:text-3xl font-extralight text-slate-400 tracking-wide">
            Stop guessing what to learn next.
          </p>
          <h2 className="text-4xl sm:text-7xl font-black tracking-tight text-white">
            Start building what’s next.
          </h2>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
              onClick={onStartJourney}
              className="px-8 py-4 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white font-semibold text-sm tracking-wide shadow-xl shadow-blue-500/25 hover:shadow-blue-500/40 transition-all flex items-center space-x-2 cursor-pointer w-full sm:w-auto justify-center"
            >
              <span>Start My Career Journey →</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>

            <button
              onClick={onTalkMentor}
              className="px-8 py-4 rounded-full bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white font-medium text-sm tracking-wide transition-colors flex items-center space-x-2 cursor-pointer w-full sm:w-auto justify-center"
            >
              <Bot className="w-4 h-4 text-purple-400" />
              <span>Talk to AI Mentor</span>
            </button>
          </div>
        </div>

        {/* Final Logo Moment */}
        <div className="pt-16 border-t border-slate-900/80 space-y-3">
          <h3 className="text-3xl font-black tracking-tight text-white">
            Edu<span className="text-blue-400">Bridge</span>
          </h3>
          <p className="text-slate-400 text-xs sm:text-sm font-light max-w-lg mx-auto leading-relaxed">
            Bridging the Gap Between Engineering Students and Their Dream Companies.
          </p>
          <div className="text-[11px] font-mono text-slate-600 pt-6">
            © 2026 EduBridge • Built for Engineering Excellence & AI Career Intelligence
          </div>
        </div>
      </div>
    </footer>
  );
};
