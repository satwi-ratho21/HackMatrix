import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CareerCategory } from '../types';
import { AcademicCapIcon, RocketIcon, BriefcaseIcon, RefreshIcon } from './Icons';
import { Sparkles, ArrowRight, CheckCircle2, Globe, Orbit, ShieldCheck } from 'lucide-react';

interface JourneySelectorProps {
  selectedCategory: CareerCategory | null;
  onSelectCategory: (category: CareerCategory) => void;
  onHoverCategory?: (category: CareerCategory | null) => void;
}

const CATEGORIES: {
  id: CareerCategory;
  title: string;
  worldName: string;
  tagline: string;
  description: string;
  focusItems: string[];
  color: string;
  glowColor: string;
  IconComponent: React.FC<{ className?: string }>;
}[] = [
  {
    id: 'STUDENT',
    title: 'STUDENT',
    worldName: 'FOUNDATION WORLD',
    tagline: 'Build your foundation.',
    description: 'Undergraduate or Master’s engineering student preparing for first internships, campus placements, and core tech foundations.',
    focusItems: ['Educational Structures', 'Code Fragments', 'Circuit Patterns', 'Skill Nodes'],
    color: 'from-blue-600/30 via-indigo-600/20 to-cyan-600/10',
    glowColor: 'border-blue-500/60 shadow-blue-500/30',
    IconComponent: AcademicCapIcon
  },
  {
    id: 'GRADUATE',
    title: 'GRADUATE',
    worldName: 'LAUNCH WORLD',
    tagline: 'Launch your career.',
    description: 'Recent engineering graduate looking to convert skills into full-time offers at tier-1 dream companies.',
    focusItems: ['Futuristic Skyline', 'Company Towers', 'Interview Portals', 'Resume Holograms'],
    color: 'from-indigo-600/30 via-purple-600/20 to-pink-600/10',
    glowColor: 'border-indigo-500/60 shadow-indigo-500/30',
    IconComponent: RocketIcon
  },
  {
    id: 'WORKING_PROFESSIONAL',
    title: 'WORKING PROFESSIONAL',
    worldName: 'ASCEND WORLD',
    tagline: 'Build what’s next.',
    description: 'Experienced developer or engineer aiming for senior promotions, FAANG/MAMAA leaps, or higher compensation.',
    focusItems: ['Advanced Structures', 'Leadership Pathways', 'Skill Evolution', 'Promotion Nodes'],
    color: 'from-emerald-600/30 via-teal-600/20 to-cyan-600/10',
    glowColor: 'border-emerald-500/60 shadow-emerald-500/30',
    IconComponent: BriefcaseIcon
  },
  {
    id: 'CAREER_SWITCHER',
    title: 'CAREER SWITCHER',
    worldName: 'TRANSITION WORLD',
    tagline: 'Create a new direction.',
    description: 'Hardware, non-CS, or non-tech professional transitioning into Software Engineering, AI, or Data Science.',
    focusItems: ['Rebuilding Pathways', 'Old Node Fading', 'Transferable Skills', 'New Capstone Path'],
    color: 'from-amber-600/30 via-orange-600/20 to-red-600/10',
    glowColor: 'border-amber-500/60 shadow-amber-500/30',
    IconComponent: RefreshIcon
  }
];

export const JourneySelector: React.FC<JourneySelectorProps> = ({
  selectedCategory,
  onSelectCategory,
  onHoverCategory
}) => {
  const [hoveredId, setHoveredId] = useState<CareerCategory | null>(null);

  const handleMouseEnter = (catId: CareerCategory) => {
    setHoveredId(catId);
    if (onHoverCategory) onHoverCategory(catId);
  };

  const handleMouseLeave = () => {
    setHoveredId(null);
    if (onHoverCategory) onHoverCategory(null);
  };

  return (
    <section id="journey" className="relative py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-white z-10">
      <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
        <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-cyan-400 text-xs font-mono uppercase tracking-widest shadow-md">
          <Globe className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
          <span>Interactive 3D Career Worlds</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
          Enter Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400">Career Universe</span>
        </h2>
        <p className="text-slate-300 text-base sm:text-lg font-light leading-relaxed">
          Hover over each portal to direct the 3D environment camera. Click a world to enter its specialized career intelligence chamber.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
        {CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          const isHovered = hoveredId === cat.id;
          const isOtherHovered = hoveredId !== null && !isHovered;
          const Icon = cat.IconComponent;

          return (
            <motion.div
              key={cat.id}
              onMouseEnter={() => handleMouseEnter(cat.id)}
              onMouseLeave={handleMouseLeave}
              onClick={() => onSelectCategory(cat.id)}
              whileHover={{ scale: 1.03, y: -6 }}
              whileTap={{ scale: 0.98 }}
              className={`relative p-8 rounded-3xl border transition-all duration-300 cursor-pointer overflow-hidden backdrop-blur-xl flex flex-col justify-between ${
                isSelected
                  ? `bg-slate-900/95 ${cat.glowColor} border-2 shadow-2xl`
                  : isHovered
                  ? `bg-slate-900/90 border-blue-400/80 shadow-2xl shadow-blue-500/20`
                  : isOtherHovered
                  ? 'bg-slate-950/40 border-slate-800/60 opacity-60'
                  : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
              }`}
            >
              {/* Background Accent Glow */}
              <div className={`absolute -right-20 -bottom-20 w-64 h-64 rounded-full bg-gradient-to-br ${cat.color} blur-3xl pointer-events-none opacity-60`} />

              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 text-cyan-400 shadow-lg">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-mono tracking-[0.2em] uppercase text-cyan-400 bg-cyan-950/50 px-2.5 py-1 rounded-md border border-cyan-800/50">
                      {cat.worldName}
                    </span>
                  </div>

                  {isSelected && (
                    <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-semibold border border-emerald-500/30 shadow-md">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Active Portal
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  <h3 className="text-2xl font-black text-white tracking-tight group-hover:text-cyan-300 transition-colors">
                    {cat.title}
                  </h3>
                  <p className="text-blue-300 text-sm font-semibold italic">
                    “{cat.tagline}”
                  </p>
                  <p className="text-slate-300 text-sm font-light leading-relaxed pt-2">
                    {cat.description}
                  </p>
                </div>

                <div className="mt-6 pt-6 border-t border-slate-800/80 space-y-2">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Orbit className="w-3 h-3 text-cyan-400" />
                    <span>3D Environment Features:</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {cat.focusItems.map((item, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 text-xs font-mono"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-8 flex items-center justify-between text-xs font-semibold text-cyan-400 group">
                <span>Enter {cat.worldName}</span>
                <ArrowRight className={`w-4 h-4 transition-transform ${isHovered || isSelected ? 'translate-x-1.5' : ''}`} />
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};
