import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SkillGap, UserProfile } from '../types';
import { COURSE_PLATFORMS, getSkillRedirectDetails, cleanSkillName } from '../lib/coursePlatformLinks';
import { Network, CheckCircle2, AlertTriangle, ArrowRight, Zap, Layers as BridgeIcon, Play, RotateCcw, Sparkles, ExternalLink } from 'lucide-react';

interface SkillGapSceneProps {
  skillGap?: SkillGap;
  targetCompany?: string;
  targetRole?: string;
  onExploreRoadmap?: () => void;
  onBridgeProgressChange?: (progress: number) => void;
  profile?: UserProfile | null;
  onNext?: () => void;
}

export const SkillGapScene: React.FC<SkillGapSceneProps> = ({
  skillGap: propSkillGap,
  targetCompany: propTargetCompany,
  targetRole: propTargetRole,
  onExploreRoadmap,
  onBridgeProgressChange,
  profile,
  onNext
}) => {
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const [isBuildingBridge, setIsBuildingBridge] = useState<boolean>(false);
  const [bridgeBuiltSegments, setBridgeBuiltSegments] = useState<number>(0);
  const [bridgeCompleted, setBridgeCompleted] = useState<boolean>(false);

  const skillGap: SkillGap = propSkillGap || profile?.skillGap || {
    missingSkills: profile?.missingSkills || ['PyTorch', 'Distributed Systems', 'Kubernetes'],
    matchedSkills: profile?.matchedSkills || ['Python', 'TypeScript', 'Docker', 'SQL'],
    partialSkills: ['REST APIs', 'Git'],
    gapSeverity: 'MEDIUM'
  };

  const targetCompany = propTargetCompany || profile?.targetCompany || 'Microsoft';
  const targetRole = propTargetRole || profile?.targetRole || 'AI Engineer';

  const handleNextAction = () => {
    if (onExploreRoadmap) onExploreRoadmap();
    if (onNext) onNext();
  };

  const { matchedSkills, missingSkills, partialSkills } = skillGap;
  const totalSegments = missingSkills.length || 5;

  // Auto build physical 3D bridge step-by-step
  const handleConstructBridge = () => {
    setIsBuildingBridge(true);
    setBridgeBuiltSegments(0);
    setBridgeCompleted(false);

    let current = 0;
    const interval = setInterval(() => {
      current += 1;
      setBridgeBuiltSegments(current);
      if (onBridgeProgressChange) {
        onBridgeProgressChange(current / totalSegments);
      }

      if (current >= totalSegments) {
        clearInterval(interval);
        setIsBuildingBridge(false);
        setBridgeCompleted(true);
      }
    }, 600);
  };

  const handleResetBridge = () => {
    setBridgeBuiltSegments(0);
    setBridgeCompleted(false);
    setIsBuildingBridge(false);
    if (onBridgeProgressChange) onBridgeProgressChange(0);
  };

  return (
    <section id="skill-gap" className="relative py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-white z-10">
      <div className="text-center space-y-4 mb-14">
        <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-cyan-400 text-xs font-mono uppercase tracking-widest shadow-md">
          <BridgeIcon className="w-4 h-4 text-cyan-400" />
          <span>The Signature Physical 3D Career Bridge</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
          Watch Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400">Career Bridge Build Itself</span>
        </h2>
        <p className="text-slate-300 text-base sm:text-lg font-light max-w-2xl mx-auto leading-relaxed">
          The physical bridge spans from your current skill constellation to <span className="text-white font-medium">{targetRole}</span> at <span className="text-white font-medium">{targetCompany}</span>.
        </p>
      </div>

      {/* 3D BRIDGE CONSTRUCTION CONTROL BAR */}
      <div className="p-6 rounded-3xl bg-slate-950/90 border border-blue-500/30 shadow-2xl backdrop-blur-2xl mb-12 space-y-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center md:text-left">
            <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest">
              PHYSICAL 3D BRIDGE STATUS: {bridgeCompleted ? 'BRIDGE COMPLETE' : isBuildingBridge ? 'CONSTRUCTING...' : 'SEGMENTS READY'}
            </span>
            <p className="text-sm text-slate-300 font-light">
              Each missing skill locks in a physical structural segment of your bridge to {targetCompany}.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {!bridgeCompleted && !isBuildingBridge && (
              <button
                onClick={handleConstructBridge}
                className="px-6 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 text-white font-semibold text-xs tracking-wider uppercase shadow-xl shadow-cyan-500/20 hover:shadow-cyan-500/40 transition-all flex items-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Build Physical Bridge</span>
              </button>
            )}

            {(bridgeCompleted || bridgeBuiltSegments > 0) && (
              <button
                onClick={handleResetBridge}
                className="px-4 py-3 rounded-2xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white text-xs font-mono transition-colors flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Visual Bridge Segments Indicator */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span>YOU ARE HERE (Current Skills)</span>
            <span>{bridgeBuiltSegments} / {totalSegments} Segments Built</span>
            <span>{targetRole} at {targetCompany}</span>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
            {missingSkills.map((skill, idx) => {
              const isLockedIn = idx < bridgeBuiltSegments;
              return (
                <motion.div
                  key={idx}
                  animate={{
                    scale: isLockedIn ? [1, 1.08, 1] : 1,
                    borderColor: isLockedIn ? 'rgba(6, 182, 212, 0.8)' : 'rgba(30, 41, 59, 0.8)'
                  }}
                  className={`p-2 rounded-xl border text-center transition-all ${
                    isLockedIn
                      ? 'bg-cyan-950/80 border-cyan-400 text-cyan-300 shadow-md shadow-cyan-500/20'
                      : 'bg-slate-900/60 border-slate-800 text-slate-500'
                  }`}
                >
                  <div className="text-[10px] font-mono font-bold truncate">
                    SEG 0{idx + 1}
                  </div>
                  <div className="text-[9px] font-mono text-slate-400 truncate mt-1">
                    {skill}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Signature Completion Banner */}
        <AnimatePresence>
          {bridgeCompleted && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="p-6 rounded-2xl bg-gradient-to-r from-emerald-950/80 via-blue-950/80 to-purple-950/80 border border-emerald-500/40 text-center space-y-3"
            >
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-mono uppercase tracking-widest">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-spin" />
                <span>THE BRIDGE IS COMPLETE</span>
              </div>

              <h3 className="text-2xl md:text-3xl font-extrabold text-white">
                “You’re not starting over. <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-cyan-300 to-blue-400">You’re building forward.”</span>
              </h3>

              <p className="text-slate-300 text-xs md:text-sm font-light max-w-xl mx-auto">
                All {missingSkills.length} structural gap segments are mapped and ready to be mastered in your 6-phase EduBridge roadmap.
              </p>

              <div className="pt-2">
                <button
                  onClick={handleNextAction}
                  className="px-6 py-3 rounded-xl bg-emerald-500 text-black font-bold text-xs uppercase tracking-wider hover:bg-emerald-400 transition-colors shadow-lg cursor-pointer"
                >
                  Travel Across Bridge to Roadmap →
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* SKILL COMPARISON COLUMNS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* YOU HAVE Column */}
        <div className="lg:col-span-6 p-8 rounded-3xl bg-slate-950/80 border border-slate-800/80 shadow-2xl backdrop-blur-xl flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <h3 className="text-lg font-bold text-white tracking-wide">YOU HAVE</h3>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-mono border border-emerald-500/20">
                {matchedSkills.length} Verified Skills
              </span>
            </div>

            <p className="text-slate-300 text-xs font-light mt-3 mb-6">
              Skills extracted from your profile that directly align with {targetCompany}'s baseline:
            </p>

            <div className="flex flex-wrap gap-2.5">
              {matchedSkills.map((skill) => (
                <motion.div
                  key={skill}
                  whileHover={{ scale: 1.05 }}
                  onClick={() => setSelectedSkill(skill)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-mono tracking-wide border cursor-pointer transition-all ${
                    selectedSkill === skill
                      ? 'bg-emerald-500/20 border-emerald-400 text-white font-bold shadow-lg shadow-emerald-500/20'
                      : 'bg-slate-900/90 border-slate-800 text-emerald-300 hover:border-emerald-500/40'
                  }`}
                >
                  ✓ {skill}
                </motion.div>
              ))}
            </div>
          </div>

          {partialSkills && partialSkills.length > 0 && (
            <div className="pt-4 border-t border-slate-800/80">
              <span className="text-[11px] font-mono text-amber-400 uppercase tracking-wider block mb-2">
                Partial Alignment (Needs Polish)
              </span>
              <div className="flex flex-wrap gap-2">
                {partialSkills.map((pSkill) => (
                  <span
                    key={pSkill}
                    className="px-2.5 py-1 rounded-lg bg-amber-950/30 border border-amber-500/20 text-amber-300 text-[11px] font-mono"
                  >
                    ~ {pSkill}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* YOU NEED Column */}
        <div className="lg:col-span-6 p-8 rounded-3xl bg-slate-950/80 border border-slate-800/80 shadow-2xl backdrop-blur-xl flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-purple-400" />
                <h3 className="text-lg font-bold text-white tracking-wide">YOU NEED</h3>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-purple-500/10 text-purple-400 text-xs font-mono border border-purple-500/20">
                {missingSkills.length} High Impact
              </span>
            </div>

            <p className="text-slate-300 text-xs font-light mt-3 mb-6">
              Critical engineering skills required by {targetCompany} to qualify for interview rounds:
            </p>

            <div className="space-y-3">
              <div className="flex flex-wrap gap-2.5">
                {missingSkills.map((skill) => (
                  <motion.div
                    key={skill}
                    whileHover={{ scale: 1.03 }}
                    onClick={() => setSelectedSkill(skill === selectedSkill ? null : skill)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-mono tracking-wide border cursor-pointer transition-all ${
                      selectedSkill === skill
                        ? 'bg-purple-500/20 border-purple-400 text-white font-bold shadow-lg shadow-purple-500/20'
                        : 'bg-slate-900/90 border-slate-800 text-purple-300 hover:border-purple-500/40'
                    }`}
                  >
                    ⚡ {skill}
                  </motion.div>
                ))}
              </div>

              {/* Course Platform Redirection Links */}
              <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
                <span className="text-[10px] font-mono text-purple-300 uppercase block font-bold">
                  {selectedSkill ? `Personalized Skill Course for ${selectedSkill}:` : 'Targeted Skill Course Redirection:'}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(() => {
                    const skillToSearch = cleanSkillName(selectedSkill || missingSkills[0] || 'System Design');
                    const redirect = getSkillRedirectDetails(skillToSearch);
                    return (
                      <a
                        key={redirect.platform.id}
                        href={redirect.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`w-full py-2 px-3 rounded-xl text-xs font-mono font-bold border transition-all flex items-center justify-between ${redirect.platform.bgColor} ${redirect.platform.color} ${redirect.platform.borderColor} ${redirect.platform.hoverBg} shadow-md`}
                        title={`Search ${skillToSearch} on ${redirect.platform.name}`}
                      >
                        <span>Learn {skillToSearch} ({redirect.platform.name})</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    );
                  })()}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800/80 space-y-3">
            <p className="text-xs text-slate-300 font-light">
              EduBridge will construct a personalized step-by-step roadmap and recommend real portfolio projects to master these skills.
            </p>

            <button
              onClick={handleNextAction}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold text-xs tracking-wide shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/40 transition-all flex items-center justify-center space-x-2 cursor-pointer"
            >
              <span>Explore Personalized Roadmap →</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
