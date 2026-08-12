import React, { useState } from 'react';
import {
  Sparkles,
  LayoutDashboard,
  Target,
  Layers,
  Map,
  FolderGit2,
  Briefcase,
  Bot,
  Video,
  Menu,
  X,
  LogIn,
  LogOut,
  User,
  Compass,
  GraduationCap,
  ChevronRight,
  Palette,
  Sun,
  Moon
} from 'lucide-react';
import { CareerCategory } from '../types';

export type ViewMode =
  | 'intro'
  | 'auth'
  | 'journey'
  | 'onboarding'
  | 'dashboard'
  | 'destination'
  | 'resume-analyzer'
  | 'skill-gap'
  | 'roadmap'
  | 'projects'
  | 'opportunities'
  | 'mentor'
  | 'interview'
  | 'visual-coach';

interface NavigationProps {
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  currentUser: any;
  onOpenAuth: () => void;
  onLogout: () => void;
  selectedCategory: CareerCategory | null;
  theme?: 'dark' | 'vibrant';
  onToggleTheme?: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({
  viewMode,
  setViewMode,
  currentUser,
  onOpenAuth,
  onLogout,
  selectedCategory,
  theme = 'dark',
  onToggleTheme
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { mode: ViewMode; label: string; icon: React.FC<{ className?: string }> }[] = [
    { mode: 'dashboard', label: 'Command Center', icon: LayoutDashboard },
    { mode: 'resume-analyzer', label: 'Resume Analyzer', icon: Target },
    { mode: 'journey', label: '3D Portals', icon: Compass },
    { mode: 'skill-gap', label: '3D Bridge', icon: Layers },
    { mode: 'roadmap', label: 'AI Roadmap', icon: Map },
    { mode: 'projects', label: 'Projects', icon: FolderGit2 },
    { mode: 'opportunities', label: 'Opportunities', icon: Briefcase },
    { mode: 'mentor', label: 'Voice Mentor', icon: Bot },
    { mode: 'interview', label: 'CV Interview', icon: Video },
    { mode: 'visual-coach', label: 'AI Visual Coach', icon: Sparkles }
  ];

  const handleNavClick = (mode: ViewMode) => {
    setViewMode(mode);
    setMobileMenuOpen(false);
  };

  // Strictly hide Navigation during 3D intro
  if (viewMode === 'intro') {
    return null;
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-slate-950/85 backdrop-blur-xl border-b border-slate-800/80 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Brand Logo & Tag */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => handleNavClick('dashboard')}>
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-500 p-0.5 shadow-lg shadow-blue-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-black text-lg text-white tracking-tight">EduBridge</span>
                <span className="text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 px-1.5 py-0.5 rounded border border-cyan-500/20">
                  AI 3D
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono hidden sm:block">Career Intelligence Bridge</p>
            </div>
          </div>

          {/* Desktop Navigation links removed per user selection */}

          {/* Right Action Cluster */}
          <div className="flex items-center space-x-3">
            {selectedCategory && (
              <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-cyan-300 text-[10px] font-mono uppercase">
                <GraduationCap className="w-3 h-3 text-cyan-400" />
                <span>{selectedCategory.replace('_', ' ')}</span>
              </span>
            )}

            {/* Theme Toggle Button (Only displayed after 3D Intro) */}
            {onToggleTheme && (
              <button
                onClick={onToggleTheme}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer border ${
                  theme === 'vibrant'
                    ? 'bg-amber-200 border-pink-400 text-purple-950 shadow-md hover:bg-pink-200'
                    : 'bg-slate-900 border-slate-800 text-cyan-300 hover:text-white hover:border-cyan-500/40 shadow-md'
                }`}
                title={theme === 'vibrant' ? 'Switch to Cyber Dark' : 'Switch to Vibrant Soft Pastel'}
              >
                {theme === 'vibrant' ? (
                  <>
                    <Palette className="w-3.5 h-3.5 text-pink-600 animate-bounce" />
                    <span className="hidden sm:inline">Vibrant Soft</span>
                  </>
                ) : (
                  <>
                    <Palette className="w-3.5 h-3.5 text-cyan-400" />
                    <span className="hidden sm:inline">Theme</span>
                  </>
                )}
              </button>
            )}

            {currentUser ? (
              <div className="flex items-center space-x-2">
                <div className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300">
                  <User className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="truncate max-w-[100px]">{currentUser.email?.split('@')[0] || 'User'}</span>
                </div>
                <button
                  onClick={onLogout}
                  className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-red-400 hover:border-red-500/30 transition-colors cursor-pointer"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-mono font-semibold shadow-md hover:shadow-blue-500/20 transition-all cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In / Auth</span>
              </button>
            )}

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white lg:hidden cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-slate-950 border-b border-slate-800 px-4 pt-2 pb-6 space-y-2">
          {onToggleTheme && (
            <button
              onClick={() => {
                onToggleTheme();
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center justify-between p-3 rounded-xl text-xs font-mono font-bold bg-pink-500/10 border border-pink-500/30 text-purple-900 cursor-pointer"
            >
              <div className="flex items-center space-x-2">
                <Palette className="w-4 h-4 text-pink-500" />
                <span>Toggle Theme ({theme === 'vibrant' ? 'Vibrant Soft' : 'Cyber Dark'})</span>
              </div>
              <ChevronRight className="w-4 h-4 text-pink-500" />
            </button>
          )}

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = viewMode === item.mode;
            return (
              <button
                key={item.mode}
                onClick={() => handleNavClick(item.mode)}
                className={`w-full flex items-center justify-between p-3 rounded-xl text-xs font-mono transition-all cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white font-semibold'
                    : 'bg-slate-900/60 border border-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <Icon className="w-4 h-4 text-cyan-400" />
                  <span>{item.label}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-500" />
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};


