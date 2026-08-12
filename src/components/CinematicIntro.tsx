import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CareerCategory } from '../types';
import {
  ArrowRight,
  Sparkles,
  RotateCcw,
  Play,
  Pause,
  Cpu,
  Terminal,
  Compass,
  Zap,
  Layers,
  Globe,
  LogIn,
  GraduationCap,
  Briefcase,
  UserCheck,
  RefreshCw
} from 'lucide-react';

interface CinematicIntroProps {
  onSceneChange?: (sceneNumber: number) => void;
  onSelectCategoryAndLogin?: (category: CareerCategory) => void;
  onOpenAuth?: () => void;
}

const ROLES = [
  'AI ENGINEER',
  'SOFTWARE ENGINEER',
  'DATA SCIENTIST',
  'EMBEDDED ENGINEER',
  'CLOUD ARCHITECT',
  'FULL STACK DEVELOPER',
  'RESEARCHER',
];

const COMPANIES = [
  'GOOGLE',
  'MICROSOFT',
  'AMAZON',
  'NVIDIA',
  'ISRO',
  'TCS',
  'INFOSYS',
  'STARTUPS'
];

const SCENE_NAMES = [
  'System Boot',
  'Career Universe',
  'Career Chaos',
  'AI Activation',
  'EduBridge World',
  'Choose Path & Login'
];

const CATEGORY_CARDS: {
  id: CareerCategory;
  title: string;
  subtitle: string;
  icon: React.FC<{ className?: string }>;
  accentColor: string;
  borderColor: string;
}[] = [
  {
    id: 'STUDENT',
    title: 'STUDENT',
    subtitle: 'Undergrad & Placements',
    icon: GraduationCap,
    accentColor: 'text-blue-400 bg-blue-950/60',
    borderColor: 'hover:border-blue-500/80'
  },
  {
    id: 'GRADUATE',
    title: 'GRADUATE',
    subtitle: 'Entry Full-Time Roles',
    icon: UserCheck,
    accentColor: 'text-cyan-400 bg-cyan-950/60',
    borderColor: 'hover:border-cyan-500/80'
  },
  {
    id: 'WORKING_PROFESSIONAL',
    title: 'WORKING PROFESSIONAL',
    subtitle: 'Senior Roles & FAANG',
    icon: Briefcase,
    accentColor: 'text-emerald-400 bg-emerald-950/60',
    borderColor: 'hover:border-emerald-500/80'
  },
  {
    id: 'CAREER_SWITCHER',
    title: 'CAREER SWITCHER',
    subtitle: 'Transition to Software / AI',
    icon: RefreshCw,
    accentColor: 'text-amber-400 bg-amber-950/60',
    borderColor: 'hover:border-amber-500/80'
  }
];

export const CinematicIntro: React.FC<CinematicIntroProps> = ({
  onSceneChange,
  onSelectCategoryAndLogin,
  onOpenAuth
}) => {
  const [scene, setScene] = useState<number>(1);
  const [bootStep, setBootStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Sync scene state with parent 3D background camera
  const goToScene = (s: number) => {
    const nextS = Math.max(1, Math.min(6, s));
    setScene(nextS);
    if (onSceneChange) onSceneChange(nextS);

    if (nextS === 1) {
      setBootStep(0);
    }
  };

  // Scene 1 internal boot progression
  useEffect(() => {
    if (scene === 1 && isPlaying) {
      const b1 = setTimeout(() => setBootStep(1), 800);
      const b2 = setTimeout(() => setBootStep(2), 1600);
      const b3 = setTimeout(() => setBootStep(3), 2400);
      return () => {
        clearTimeout(b1);
        clearTimeout(b2);
        clearTimeout(b3);
      };
    }
  }, [scene, isPlaying]);

  // Autoplay progression through all 6 scenes
  useEffect(() => {
    if (!isPlaying) return;

    if (timerRef.current) clearTimeout(timerRef.current);

    const durations: Record<number, number> = {
      1: 4200, // System Boot
      2: 5000, // Career Universe
      3: 4500, // Career Chaos
      4: 5500, // AI Activation
      5: 5000, // EduBridge World
      6: 6000, // Enter Journey (Loops back to 1 if auto-playing)
    };

    timerRef.current = setTimeout(() => {
      if (scene < 6) {
        goToScene(scene + 1);
      } else {
        goToScene(1); // Auto loop back to scene 1
      }
    }, durations[scene] || 5000);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [scene, isPlaying]);

  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleReplay = () => {
    goToScene(1);
    setIsPlaying(true);
  };

  return (
    <div className="relative w-full min-h-screen bg-black/80 text-white overflow-hidden flex flex-col justify-between items-center select-none font-sans z-10 px-4 py-6">
      {/* Top Header Controls Bar */}
      <div className="w-full max-w-7xl flex items-center justify-between z-50 pt-2">
        {/* System Identifier */}
        <div className="flex items-center gap-3 px-4 py-2 rounded-full bg-slate-900/80 border border-slate-800 text-xs font-mono text-slate-300 backdrop-blur-xl shadow-lg">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
          <span className="font-bold text-white tracking-wider">EDUBRIDGE 3D OS</span>
          <span className="text-slate-600">|</span>
          <span className="text-cyan-400 font-semibold">SCENE 0{scene} / 06 • {SCENE_NAMES[scene - 1]}</span>
        </div>

        {/* Play / Pause, Replay Controls & Auth CTA */}
        <div className="flex items-center gap-2">
          {onOpenAuth && (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-mono text-xs font-semibold hover:shadow-lg hover:shadow-cyan-500/20 transition-all cursor-pointer backdrop-blur-md"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>SIGN IN / REGISTER</span>
            </button>
          )}

          <button
            onClick={togglePlayPause}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/80 border border-slate-700/80 text-slate-300 hover:text-white hover:border-cyan-500/60 transition-all text-xs font-mono cursor-pointer backdrop-blur-md shadow-md"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5 text-cyan-400" /> : <Play className="w-3.5 h-3.5 text-cyan-400" />}
            <span>{isPlaying ? 'PAUSE AUTOPLAY' : 'PLAY AUTOPLAY'}</span>
          </button>

          <button
            onClick={handleReplay}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/80 border border-slate-700/80 text-slate-300 hover:text-white hover:border-purple-500/60 transition-all text-xs font-mono cursor-pointer backdrop-blur-md shadow-md"
          >
            <RotateCcw className="w-3.5 h-3.5 text-purple-400" />
            <span>REPLAY 3D INTRO</span>
          </button>
        </div>
      </div>

      {/* Main Center Stage for the 6 Cinematic Scenes */}
      <div className="relative z-10 max-w-5xl mx-auto px-6 text-center w-full my-auto py-8">
        <AnimatePresence mode="wait">
          {/* SCENE 01: SYSTEM BOOT */}
          {scene === 1 && (
            <motion.div
              key="scene1"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.8 }}
              className="flex flex-col items-center justify-center space-y-6"
            >
              {/* Central Glowing Light Point */}
              <div className="relative flex items-center justify-center">
                <div className="w-20 h-20 rounded-full bg-blue-500/20 animate-pulse flex items-center justify-center">
                  <div className="w-10 h-10 rounded-full bg-cyan-400/90 blur-xs shadow-2xl shadow-cyan-500/60 flex items-center justify-center">
                    <Cpu className="w-5 h-5 text-black animate-spin" />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-center space-x-2 text-xs tracking-[0.35em] uppercase text-cyan-400 font-mono">
                  <Terminal className="w-4 h-4" />
                  <span>EDUBRIDGE INTELLIGENCE OS</span>
                </div>
                <h2 className="text-3xl sm:text-6xl font-extralight tracking-tight text-white font-mono">
                  CAREER INTELLIGENCE SYSTEM
                </h2>
              </div>

              {/* Boot Progression Text */}
              <div className="h-20 flex flex-col items-center justify-center font-mono text-xs sm:text-sm text-slate-400 space-y-1.5 bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80 backdrop-blur-md max-w-lg mx-auto">
                {bootStep >= 1 && (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-blue-400">
                    &gt; INITIALIZING CORE INTELLIGENCE NODES...
                  </motion.p>
                )}
                {bootStep >= 2 && (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-indigo-400">
                    &gt; ANALYZING GLOBAL CAREER ENVIRONMENT...
                  </motion.p>
                )}
                {bootStep >= 3 && (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-emerald-400">
                    &gt; CONNECTING COMPANY &amp; ROLE DESTINATIONS...
                  </motion.p>
                )}
              </div>
            </motion.div>
          )}

          {/* SCENE 02: THE CAREER UNIVERSE */}
          {scene === 2 && (
            <motion.div
              key="scene2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.9 }}
              className="space-y-8"
            >
              <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-blue-950/60 border border-blue-500/30 text-blue-300 text-xs font-mono uppercase tracking-widest backdrop-blur-md">
                <Compass className="w-4 h-4 text-blue-400" />
                <span>SCENE 02 • THE CAREER UNIVERSE</span>
              </div>

              <h1 className="text-3xl sm:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-slate-400 leading-tight tracking-tight max-w-4xl mx-auto">
                Infinite Destinations. Millions of Paths.
              </h1>

              {/* Floating Role & Company Tag Particles */}
              <div className="relative w-full h-56 flex items-center justify-center overflow-hidden">
                {ROLES.map((role, idx) => (
                  <motion.div
                    key={'role-' + idx}
                    initial={{
                      x: (Math.random() - 0.5) * 520,
                      y: (Math.random() - 0.5) * 180,
                      opacity: 0,
                    }}
                    animate={{
                      x: (Math.random() - 0.5) * 460,
                      y: (Math.random() - 0.5) * 150,
                      opacity: [0.3, 0.9, 0.4],
                      scale: [0.85, 1.15, 0.9]
                    }}
                    transition={{
                      duration: 4,
                      repeat: Infinity,
                      repeatType: 'reverse',
                      delay: idx * 0.15
                    }}
                    className="absolute px-4 py-1.5 rounded-full border border-slate-700/60 bg-slate-900/80 text-slate-300 text-xs font-mono tracking-wider backdrop-blur-md shadow-md"
                  >
                    {role}
                  </motion.div>
                ))}

                {COMPANIES.map((comp, idx) => (
                  <motion.div
                    key={'comp-' + idx}
                    initial={{
                      x: (Math.random() - 0.5) * 580,
                      y: (Math.random() - 0.5) * 200,
                      opacity: 0,
                    }}
                    animate={{
                      x: (Math.random() - 0.5) * 500,
                      y: (Math.random() - 0.5) * 170,
                      opacity: [0.4, 1, 0.5],
                      scale: [0.9, 1.25, 0.9]
                    }}
                    transition={{
                      duration: 3.5,
                      repeat: Infinity,
                      repeatType: 'reverse',
                      delay: idx * 0.2
                    }}
                    className="absolute px-4 py-1.5 rounded-full border border-blue-500/40 bg-blue-950/70 text-blue-300 text-xs font-bold tracking-widest backdrop-blur-md shadow-lg shadow-blue-950/50"
                  >
                    {comp}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* SCENE 03: CAREER CHAOS */}
          {scene === 3 && (
            <motion.div
              key="scene3"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-6"
            >
              <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-amber-950/60 border border-amber-500/30 text-amber-300 text-xs font-mono uppercase tracking-widest backdrop-blur-md">
                <Zap className="w-4 h-4 text-amber-400" />
                <span>SCENE 03 • CAREER CHAOS</span>
              </div>

              <div className="space-y-4">
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="text-2xl sm:text-4xl font-extralight text-slate-300 uppercase tracking-widest"
                >
                  TOO MANY CHOICES
                </motion.p>
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6, duration: 0.4 }}
                  className="text-2xl sm:text-4xl font-light text-slate-200 uppercase tracking-widest"
                >
                  TOO MANY SKILLS
                </motion.p>
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.2, duration: 0.4 }}
                  className="text-2xl sm:text-4xl font-medium text-amber-300 uppercase tracking-widest"
                >
                  TOO MANY REQUIREMENTS
                </motion.p>
                <motion.p
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1.05 }}
                  transition={{ delay: 1.8, duration: 0.5 }}
                  className="text-3xl sm:text-6xl font-black text-red-500 tracking-tight uppercase"
                >
                  NOT ENOUGH DIRECTION
                </motion.p>
              </div>
            </motion.div>
          )}

          {/* SCENE 04: AI ACTIVATION */}
          {scene === 4 && (
            <motion.div
              key="scene4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              className="space-y-8"
            >
              <div className="w-full max-w-lg mx-auto h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-pulse shadow-lg shadow-cyan-500/50" />

              <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 text-xs font-mono uppercase tracking-widest backdrop-blur-md">
                <Sparkles className="w-4 h-4 text-cyan-400 animate-spin" />
                <span>SCENE 04 • AI ACTIVATION</span>
              </div>

              <div className="space-y-4">
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8 }}
                  className="text-xl sm:text-3xl text-slate-300 font-extralight tracking-wide"
                >
                  WHAT IF AI COULD UNDERSTAND WHERE YOU ARE...
                </motion.p>

                <motion.p
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.2, duration: 0.9 }}
                  className="text-2xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 leading-tight max-w-3xl mx-auto"
                >
                  ...AND BUILD THE BRIDGE TO WHERE YOU WANT TO GO?
                </motion.p>
              </div>
            </motion.div>
          )}

          {/* SCENE 05: EDUBRIDGE WORLD */}
          {scene === 5 && (
            <motion.div
              key="scene5"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              className="space-y-6"
            >
              <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full border border-blue-500/40 bg-blue-950/60 text-cyan-300 text-xs font-mono uppercase tracking-[0.25em] backdrop-blur-md">
                <Globe className="w-4 h-4 text-cyan-400 animate-pulse" />
                <span>SCENE 05 • EDUBRIDGE WORLD</span>
              </div>

              <h1 className="text-5xl sm:text-8xl font-black tracking-tight text-white">
                Edu<span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500">Bridge</span>
              </h1>

              <div className="flex flex-wrap justify-center gap-2 max-w-2xl mx-auto py-2 text-xs font-mono">
                {['SKILLS', 'PROJECTS', 'EXPERIENCE', 'COMPANIES', 'ROLES', 'INTERVIEWS', 'OPPORTUNITIES'].map((tag, idx) => (
                  <span key={idx} className="px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-slate-700/60 text-slate-300 shadow-sm">
                    {tag}
                  </span>
                ))}
              </div>

              <p className="text-lg sm:text-2xl text-slate-300 font-light max-w-2xl mx-auto leading-relaxed">
                Bridging the Gap Between Engineering Students and Their Dream Companies.
              </p>
            </motion.div>
          )}

          {/* SCENE 06: ENTER YOUR JOURNEY & CHOOSE PATH */}
          {scene === 6 && (
            <motion.div
              key="scene6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              className="space-y-6 py-2"
            >
              <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full border border-purple-500/40 bg-purple-950/60 text-purple-300 text-xs font-mono uppercase tracking-[0.25em] backdrop-blur-md">
                <Layers className="w-4 h-4 text-purple-400" />
                <span>SCENE 06 • CHOOSE PATH &amp; AUTHENTICATE</span>
              </div>

              <h1 className="text-3xl sm:text-6xl font-extrabold text-white tracking-tight">
                Select Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400">Career Category</span>
              </h1>

              <p className="text-sm sm:text-lg text-slate-300 font-light max-w-xl mx-auto">
                Click your category below to enter the secure login &amp; sign-up portal with Firebase authentication constraints:
              </p>

              {/* 4 Interactive Category Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 max-w-5xl mx-auto pt-2">
                {CATEGORY_CARDS.map((card) => {
                  const Icon = card.icon;
                  return (
                    <motion.div
                      key={card.id}
                      whileHover={{ scale: 1.04, y: -4 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        if (onSelectCategoryAndLogin) {
                          onSelectCategoryAndLogin(card.id);
                        } else if (onOpenAuth) {
                          onOpenAuth();
                        }
                      }}
                      className={`p-4 rounded-2xl border border-slate-800 bg-slate-900/90 ${card.borderColor} backdrop-blur-xl transition-all cursor-pointer text-left flex flex-col justify-between hover:shadow-xl hover:shadow-cyan-500/10 group`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <div className={`p-2.5 rounded-xl border border-slate-700 ${card.accentColor}`}>
                            <Icon className="w-5 h-5" />
                          </div>
                          <span className="text-[10px] font-mono tracking-wider uppercase text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded">
                            CHOOSE PATH
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                          {card.title}
                        </h3>
                        <p className="text-xs text-slate-400 font-light mt-1">
                          {card.subtitle}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-semibold text-cyan-400">
                        <span>Continue to Auth</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              <div className="pt-2 flex justify-center items-center gap-4">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => goToScene(1)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-slate-700 bg-slate-900/80 text-slate-300 hover:text-white text-xs font-mono transition-all cursor-pointer backdrop-blur-md"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-cyan-300" />
                  <span>Replay 6-Scene Intro</span>
                </motion.button>

                {onOpenAuth && (
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={onOpenAuth}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white text-xs font-mono font-bold tracking-wider shadow-lg shadow-blue-500/30 cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Direct Sign In / Register</span>
                  </motion.button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>


    </div>
  );
};
