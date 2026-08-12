import React, { useState } from 'react';
import { CareerCategory } from '../types';
import {
  GraduationCap,
  Award,
  Briefcase,
  ArrowRightLeft,
  FileText,
  ShieldCheck,
  Layers,
  Map,
  Bot,
  Mic,
  FolderGit2,
  Video,
  BarChart3,
  User,
  Clock,
  Compass,
  Zap,
  Sparkles,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  LayoutDashboard,
  CheckCircle2
} from 'lucide-react';

export interface SidebarFeature {
  id: string;
  label: string;
  description: string;
  targetView: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

export const ROLE_FEATURES_CONFIG: Record<CareerCategory, {
  roleName: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeColor: string;
  features: SidebarFeature[];
}> = {
  STUDENT: {
    roleName: 'Student',
    subtitle: 'Academic to Tech Industry Pipeline',
    icon: GraduationCap,
    badgeColor: 'from-blue-600 to-cyan-600',
    features: [
      {
        id: 'ai-mentor',
        label: 'AI Mentor',
        description: '24/7 career advice & internship matching',
        targetView: 'opportunities',
        icon: Bot
      },
      {
        id: 'voice-mentor',
        label: 'Voice Mentor',
        description: 'Real-time AI voice coaching session',
        targetView: 'mentor',
        icon: Mic,
        badge: 'Interactive'
      },
      {
        id: 'project-recommendations',
        label: 'Project Recommendations',
        description: 'Portfolio-grade projects for students',
        targetView: 'projects',
        icon: FolderGit2
      },
      {
        id: 'interview-prep',
        label: 'Interview Prep',
        description: 'AI mock interview & body posture analysis',
        targetView: 'interview',
        icon: Video
      },
      {
        id: 'career-insights',
        label: 'Career Insights',
        description: 'Readiness analytics & target benchmarks',
        targetView: 'dashboard',
        icon: BarChart3
      }
    ]
  },
  GRADUATE: {
    roleName: 'Graduate',
    subtitle: 'Entry-Level Job Search & Off-Campus Prep',
    icon: Award,
    badgeColor: 'from-purple-600 to-indigo-600',
    features: [
      {
        id: 'interview-prep',
        label: 'Interview Prep',
        description: 'Technical & behavioral interview simulator',
        targetView: 'interview',
        icon: Video,
        badge: 'High Impact'
      },
      {
        id: 'ai-mentor',
        label: 'AI Mentor',
        description: 'Fresh grad opportunity matcher & guide',
        targetView: 'opportunities',
        icon: Bot
      },
      {
        id: 'voice-mentor',
        label: 'Voice Mentor',
        description: 'Pitch & interview voice practice',
        targetView: 'mentor',
        icon: Mic
      },
      {
        id: 'career-insights',
        label: 'Career Insights',
        description: 'Employer hiring bar comparisons',
        targetView: 'dashboard',
        icon: BarChart3
      }
    ]
  },
  WORKING_PROFESSIONAL: {
    roleName: 'Working Professional',
    subtitle: 'Senior Growth & System Architecture Switch',
    icon: Briefcase,
    badgeColor: 'from-emerald-600 to-teal-600',
    features: [
      {
        id: 'career-profile',
        label: 'Career Profile',
        description: 'Deep professional experience mapping',
        targetView: 'journey',
        icon: User,
        badge: '3-Layer'
      },
      {
        id: 'smart-study-planner',
        label: 'Smart Study Planner',
        description: 'Time-optimized study schedule for pros',
        targetView: 'dashboard',
        icon: Clock,
        badge: 'Smart'
      },
      {
        id: 'ai-mentor',
        label: 'AI Mentor',
        description: 'Strategic career advice & negotiation',
        targetView: 'opportunities',
        icon: Bot
      },
      {
        id: 'voice-mentor',
        label: 'Voice Mentor',
        description: 'System design viva & leadership voice coach',
        targetView: 'mentor',
        icon: Mic
      },
      {
        id: 'interview-prep',
        label: 'Interview Prep',
        description: 'Senior engineering & arch interview prep',
        targetView: 'interview',
        icon: Video
      },
      {
        id: 'career-insights',
        label: 'Career Insights',
        description: 'Domain & compensation benchmark analytics',
        targetView: 'dashboard',
        icon: BarChart3
      }
    ]
  },
  CAREER_SWITCHER: {
    roleName: 'Career Switcher',
    subtitle: 'Domain Pivot & Transferable Skills Strategy',
    icon: ArrowRightLeft,
    badgeColor: 'from-amber-600 to-orange-600',
    features: [
      {
        id: 'career-transition',
        label: 'Career Transition',
        description: 'Domain transition roadmap & bridge',
        targetView: 'journey',
        icon: Compass,
        badge: 'Pivot'
      },
      {
        id: 'project-recommendations',
        label: 'Project Recommendations',
        description: 'Build portfolio to prove tech capability',
        targetView: 'projects',
        icon: FolderGit2
      },
      {
        id: 'interview-prep',
        label: 'Interview Prep',
        description: 'Career pivot story & technical prep',
        targetView: 'interview',
        icon: Video
      },
      {
        id: 'ai-mentor',
        label: 'AI Mentor',
        description: 'Pivot strategy & non-traditional entry advice',
        targetView: 'opportunities',
        icon: Bot
      },
      {
        id: 'voice-mentor',
        label: 'Voice Mentor',
        description: 'Articulate your career transition out loud',
        targetView: 'mentor',
        icon: Mic
      }
    ]
  }
};

interface CommandCenterSidebarProps {
  currentCategory: CareerCategory;
  onSelectCategory: (category: CareerCategory) => void;
  onNavigate: (viewId: string) => void;
  activeFeatureId?: string;
  className?: string;
}

export const CommandCenterSidebar: React.FC<CommandCenterSidebarProps> = ({
  currentCategory,
  onSelectCategory,
  onNavigate,
  activeFeatureId = 'career-insights',
  className = ''
}) => {
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [activeItem, setActiveItem] = useState(activeFeatureId);

  const currentRoleConfig = ROLE_FEATURES_CONFIG[currentCategory] || ROLE_FEATURES_CONFIG.STUDENT;
  const RoleIcon = currentRoleConfig.icon;

  const categoriesList: { key: CareerCategory; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: 'STUDENT', label: 'Student', icon: GraduationCap },
    { key: 'GRADUATE', label: 'Graduate', icon: Award },
    { key: 'WORKING_PROFESSIONAL', label: 'Working Professional', icon: Briefcase },
    { key: 'CAREER_SWITCHER', label: 'Career Switcher', icon: ArrowRightLeft }
  ];

  const handleFeatureClick = (feature: SidebarFeature) => {
    setActiveItem(feature.id);
    onNavigate(feature.targetView);
  };

  return (
    <aside className={`w-full lg:w-72 shrink-0 space-y-6 ${className}`}>
      
      {/* ROLE SELECTOR & STAGE CARD */}
      <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800/90 shadow-xl relative backdrop-blur-md">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
            Active Onboarding Persona
          </span>
          <span className="flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Configured
          </span>
        </div>

        {/* ROLE BADGE BUTTON / DROPDOWN TOGGLE */}
        <div className="mt-3 relative">
          <button
            onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
            className="w-full flex items-center justify-between p-3 rounded-2xl bg-gradient-to-r from-slate-950 to-slate-900 border border-slate-700/80 hover:border-cyan-500/50 transition-all cursor-pointer group shadow-inner"
          >
            <div className="flex items-center space-x-3 text-left">
              <div className={`p-2.5 rounded-xl bg-gradient-to-br ${currentRoleConfig.badgeColor} text-white shadow-md`}>
                <RoleIcon className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-xs font-mono text-cyan-400 uppercase font-semibold">
                  Selected Role
                </span>
                <span className="block text-sm font-black text-white group-hover:text-cyan-300 transition-colors">
                  {currentRoleConfig.roleName}
                </span>
              </div>
            </div>
            {roleDropdownOpen ? (
              <ChevronUp className="w-4 h-4 text-cyan-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400 group-hover:text-cyan-400 transition-colors" />
            )}
          </button>

          {/* DROPDOWN TO SWITCH ONBOARDING ROLE LIVE */}
          {roleDropdownOpen && (
            <div className="absolute top-full left-0 right-0 mt-2 z-50 bg-slate-950 border border-slate-700 rounded-2xl shadow-2xl p-2 space-y-1">
              <p className="px-3 py-1.5 text-[10px] font-mono text-slate-400 uppercase">
                Switch Role Features
              </p>
              {categoriesList.map((cat) => {
                const CatIcon = cat.icon;
                const isSelected = currentCategory === cat.key;
                return (
                  <button
                    key={cat.key}
                    onClick={() => {
                      onSelectCategory(cat.key);
                      setRoleDropdownOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-mono transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30'
                        : 'text-slate-300 hover:text-white hover:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <CatIcon className="w-4 h-4 text-cyan-400" />
                      <span>{cat.label}</span>
                    </div>
                    {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <p className="mt-3 text-xs text-slate-400 font-light leading-relaxed">
          {currentRoleConfig.subtitle}
        </p>
      </div>

      {/* FEATURE NAVIGATION MENU */}
      <div className="p-4 sm:p-5 rounded-3xl bg-slate-900/80 border border-slate-800/90 shadow-xl space-y-3">
        <div className="flex items-center justify-between px-1 pb-2 border-b border-slate-800">
          <div className="flex items-center space-x-2 text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">
            <LayoutDashboard className="w-4 h-4 text-cyan-400" />
            <span>{currentRoleConfig.roleName} Features</span>
          </div>
          <span className="text-[10px] font-mono text-slate-500 font-semibold bg-slate-800/80 px-2 py-0.5 rounded">
            {currentRoleConfig.features.length} Tools
          </span>
        </div>

        <nav className="space-y-1.5 pt-1">
          {currentRoleConfig.features.map((feature) => {
            const Icon = feature.icon;
            const isSelected = activeItem === feature.id;

            return (
              <button
                key={feature.id}
                onClick={() => handleFeatureClick(feature)}
                className={`w-full flex items-center justify-between p-3 rounded-2xl text-left transition-all duration-200 cursor-pointer group relative overflow-hidden ${
                  isSelected
                    ? 'bg-gradient-to-r from-blue-600/90 via-indigo-600/90 to-cyan-600/90 text-white font-semibold shadow-lg shadow-blue-500/20 border border-cyan-400/30'
                    : 'bg-slate-950/60 hover:bg-slate-800/90 border border-slate-800/80 text-slate-300 hover:text-white'
                }`}
              >
                <div className="flex items-center space-x-3 min-w-0 pr-2">
                  <div
                    className={`p-2 rounded-xl shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-900 text-cyan-400 group-hover:bg-cyan-500/10 group-hover:text-cyan-300'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-xs font-bold truncate group-hover:text-cyan-200 transition-colors">
                      {feature.label}
                    </span>
                    <span
                      className={`block text-[10px] font-mono truncate mt-0.5 ${
                        isSelected ? 'text-blue-100' : 'text-slate-400'
                      }`}
                    >
                      {feature.description}
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-1 shrink-0">
                  {feature.badge && (
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/20'
                      }`}
                    >
                      {feature.badge}
                    </span>
                  )}
                  <ChevronRight
                    className={`w-3.5 h-3.5 transition-transform ${
                      isSelected ? 'text-white translate-x-0.5' : 'text-slate-500 group-hover:text-slate-300'
                    }`}
                  />
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* QUICK ROLE GUIDANCE PROMPT */}
      <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-950/60 to-slate-900 border border-indigo-500/20 text-xs space-y-2">
        <div className="flex items-center space-x-1.5 text-indigo-400 font-mono font-bold">
          <Sparkles className="w-4 h-4" />
          <span>Role Recommendation</span>
        </div>
        <p className="text-slate-300 text-[11px] font-light leading-relaxed">
          {currentCategory === 'STUDENT' && 'Focus on establishing core Data Structures, GitHub portfolio repositories, and internship applications.'}
          {currentCategory === 'GRADUATE' && 'Prioritize ATS keyword formatting, mock interview speed drills, and off-campus entry-level referrals.'}
          {currentCategory === 'WORKING_PROFESSIONAL' && 'Focus on System Architecture design patterns, leadership impact metrics, and high-tier compensation benchmarks.'}
          {currentCategory === 'CAREER_SWITCHER' && 'Highlight non-tech domain mastery as transferable business strengths and complete 2 portfolio-grade projects.'}
        </p>
      </div>

    </aside>
  );
};
