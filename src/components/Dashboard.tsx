import React, { useState } from 'react';
import { UserProfile, CareerCategory } from '../types';
import { useAuth } from '../context/AuthContext';
import { CommandCenterSidebar } from './CommandCenterSidebar';
import { COURSE_PLATFORMS, getSkillRedirectDetails, cleanSkillName, getPlatformSearchUrl } from '../lib/coursePlatformLinks';
import { generateCompanyRoleIntelligence } from '../lib/roleIntelligence';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  Tooltip
} from 'recharts';
import {
  LayoutDashboard,
  Target,
  CheckCircle2,
  AlertTriangle,
  Map,
  Bot,
  Camera,
  Upload,
  Clock,
  GraduationCap,
  UserCheck,
  ExternalLink,
  BookOpen,
  Search,
  Zap,
  TrendingUp,
  Sparkles,
  CheckSquare,
  Square,
  ChevronDown,
  ChevronUp,
  BookMarked,
  Award,
  Layers,
  BarChart3,
  PieChart as PieIcon,
  Activity
} from 'lucide-react';

interface DashboardProps {
  profile: UserProfile;
  onNavigate: (sectionId: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ profile, onNavigate }) => {
  const { selectedCategory, updateUserCategory } = useAuth();
  const currentCategory: CareerCategory = selectedCategory || profile.category || 'STUDENT';

  const handleSelectCategory = (newCategory: CareerCategory) => {
    updateUserCategory(newCategory);
  };

  const {
    targetCompany,
    targetRole,
    overallReadinessScore,
    metrics,
    missingSkills,
    matchedSkills,
    roadmap,
    rawResumeText,
    careerContext
  } = profile;

  const [expandedPhase, setExpandedPhase] = useState<number>(1);
  const [completedTaskIds, setCompletedTaskIds] = useState<Record<string, boolean>>({});
  const [customCourseSearch, setCustomCourseSearch] = useState<string>('');

  const hasResume = Boolean(rawResumeText && rawResumeText.trim().length > 10);
  const companyName = targetCompany || 'Top Tech Employers';
  const roleName = targetRole || 'Software Engineer';
  const candidateBranch = careerContext?.education?.branch || 'Computer Science';

  // Compute dynamic intelligence based on candidate's rawResumeText, branch, role & company
  const intel = generateCompanyRoleIntelligence(
    companyName,
    roleName,
    rawResumeText,
    candidateBranch
  );

  const currentRoadmap = (roadmap && roadmap.length > 0) ? roadmap : intel.roadmap;
  const currentMissingSkills = (missingSkills && missingSkills.length > 0) ? missingSkills : intel.missingSkills;
  const currentMatchedSkills = (matchedSkills && matchedSkills.length > 0) ? matchedSkills : intel.matchedSkills;

  const toggleTask = (taskId: string) => {
    setCompletedTaskIds((prev) => ({
      ...prev,
      [taskId]: !prev[taskId]
    }));
  };

  return (
    <section id="dashboard" className="relative py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-white space-y-10">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-mono uppercase tracking-widest mb-2">
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>EduBridge Intelligence Command Center</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Welcome back, {profile.name}!
          </h2>
          <p className="text-slate-400 text-sm font-light mt-1 flex flex-wrap items-center gap-2">
            <span>Branch: <strong className="text-cyan-400 font-semibold">{candidateBranch}</strong></span>
            <span className="text-slate-600">•</span>
            <span>Target Role: <strong className="text-indigo-400 font-semibold">{roleName}</strong></span>
            <span className="text-slate-600">•</span>
            <span>Target Employer: <strong className="text-purple-400 font-semibold">{companyName}</strong></span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('destination')}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-xs font-mono transition-all shadow-md shadow-blue-500/20 cursor-pointer flex items-center gap-2"
          >
            <Upload className="w-4 h-4" />
            <span>{hasResume ? 'Update Resume' : 'Upload & Analyze Resume'}</span>
          </button>

          <button
            onClick={() => onNavigate('destination')}
            className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-mono text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center gap-2"
          >
            <Target className="w-4 h-4 text-cyan-400" />
            <span>Change Target Company/Role</span>
          </button>
        </div>
      </div>

      {/* MAIN TWO-COLUMN COMMAND CENTER LAYOUT WITH LEFT SIDEBAR */}
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* ROLE-SPECIFIC LEFT SIDEBAR */}
        <CommandCenterSidebar
          currentCategory={currentCategory}
          onSelectCategory={handleSelectCategory}
          onNavigate={onNavigate}
        />

        {/* RIGHT DASHBOARD CONTENT CONTAINER */}
        <div className="flex-1 w-full min-w-0 space-y-10">

      {/* 3-LAYER UNIFIED CAREER PROFILE ARCHITECTURE CARD */}
      {profile.careerProfile && (
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-950/90 border border-slate-800 shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <div className="inline-flex items-center space-x-2 text-xs font-mono text-cyan-400 uppercase tracking-widest font-bold">
                <Layers className="w-4 h-4 text-cyan-400" />
                <span>UNIFIED CAREER PROFILE ARCHITECTURE</span>
              </div>
              <h3 className="text-xl font-bold text-white mt-1">
                3-Layer Unified Intelligence Engine
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Combining Identity, Career Context, and Deep Resume NLP Analysis without dataset duplication.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-300 font-mono text-xs border border-cyan-500/20 shrink-0">
              Stage: {profile.careerProfile.identity.careerStage.replace('_', ' ')}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* LAYER 1 — IDENTITY */}
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800/80 space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-md bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-mono font-bold uppercase">
                  LAYER 1 — IDENTITY
                </span>
                <UserCheck className="w-4 h-4 text-blue-400" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-white">{profile.careerProfile.identity.name}</h4>
                <p className="text-xs font-mono text-slate-400">{profile.careerProfile.identity.email || 'Registered User'}</p>
                <div className="pt-2">
                  <span className="inline-block px-2.5 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 font-mono text-[11px] font-bold">
                    Career Stage: {profile.careerProfile.identity.careerStage}
                  </span>
                </div>
              </div>
            </div>

            {/* LAYER 2 — CAREER CONTEXT */}
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800/80 space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-md bg-purple-500/10 border border-purple-500/20 text-purple-400 text-[10px] font-mono font-bold uppercase">
                  LAYER 2 — CAREER CONTEXT
                </span>
                <Target className="w-4 h-4 text-purple-400" />
              </div>
              <div className="space-y-1.5 text-xs text-slate-300">
                <p><strong>Target Role:</strong> {profile.careerProfile.context.targetRole}</p>
                <p><strong>Target Companies:</strong> {profile.careerProfile.context.targetCompanies.join(', ')}</p>
                <p><strong>Timeline:</strong> {profile.careerProfile.context.timeline}</p>
                <p className="text-[11px] text-slate-400 italic mt-1">&quot;{profile.careerProfile.context.currentSituation}&quot;</p>
              </div>
            </div>

            {/* LAYER 3 — DEEP PROFILE */}
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800/80 space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[10px] font-mono font-bold uppercase">
                  LAYER 3 — DEEP PROFILE
                </span>
                <Award className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="space-y-1.5 text-xs text-slate-300">
                <p><strong>Education:</strong> {profile.careerProfile.deepProfile.education[0]?.degree || 'Engineering'}</p>
                <p><strong>Extracted Skills:</strong> {profile.careerProfile.deepProfile.skills.length} Technical Skills</p>
                <p><strong>Projects:</strong> {profile.careerProfile.deepProfile.projects.length} Verified Repositories</p>
                <div className="pt-1 flex flex-wrap gap-1">
                  {profile.careerProfile.deepProfile.technicalStrengths.slice(0, 3).map((st) => (
                    <span key={st} className="px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/20 text-[10px] font-mono">
                      ✓ {st}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TARGET COMPANY & ROLE INTELLIGENCE ATS SUMMARY BANNER */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950/70 border border-indigo-500/30 shadow-2xl relative overflow-hidden flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-md bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-mono font-bold uppercase tracking-wider">
              {companyName} Target Analytics
            </span>
            <span className="px-2.5 py-1 rounded-md bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-mono font-bold">
              Role: {roleName}
            </span>
            <span className="px-2.5 py-1 rounded-md bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 text-xs font-mono">
              Branch: {candidateBranch}
            </span>
          </div>
          <h3 className="text-2xl font-bold text-white">
            Target Match &amp; ATS Score: <span className="text-emerald-400">{intel.atsScore}% ATS Compatible</span>
          </h3>
          <p className="text-slate-300 text-xs font-light leading-relaxed">
            EduBridge AI evaluated your resume content against <strong>{candidateBranch}</strong> academic subjects and <strong>{companyName}</strong>&apos;s live engineering job specifications.
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-4 shrink-0">
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 text-center space-y-1 min-w-[120px]">
            <span className="text-[10px] font-mono text-slate-400 uppercase block">ATS Score</span>
            <span className="text-2xl font-black text-emerald-400 font-mono">{intel.atsScore}%</span>
          </div>
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 text-center space-y-1 min-w-[120px]">
            <span className="text-[10px] font-mono text-slate-400 uppercase block">Overall Readiness</span>
            <span className="text-2xl font-black text-blue-400 font-mono">{intel.overallReadiness}%</span>
          </div>
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 text-center space-y-1 min-w-[120px]">
            <span className="text-[10px] font-mono text-slate-400 uppercase block">Skill Gaps</span>
            <span className="text-2xl font-black text-amber-400 font-mono">{currentMissingSkills.length}</span>
          </div>
        </div>
      </div>

      {/* DASHBOARD CHARTS: SKILL MATRIX (RADAR) & SCORE GROWTH (AREA) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* CHART 1: SKILL MATRIX (Proficiency vs Market Demand) */}
        <div className="p-6 sm:p-8 rounded-3xl bg-[#0b0f19] border border-slate-800/90 shadow-2xl space-y-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-extrabold text-white tracking-tight">
                Skill Matrix
              </h3>
              <p className="text-xs font-mono text-slate-400 mt-0.5">
                Proficiency vs Market Demand ({candidateBranch})
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 text-indigo-400">
              <Zap className="w-5 h-5 text-indigo-400 fill-indigo-400/20" />
            </div>
          </div>

          <div className="w-full h-72 py-2">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={intel.branchSubjectsMatrix}>
                <PolarGrid stroke="#1e293b" />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'monospace' }}
                />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#475569', fontSize: 9 }} />
                <Radar
                  name="Proficiency"
                  dataKey="proficiency"
                  stroke="#6366f1"
                  fill="#6366f1"
                  fillOpacity={0.4}
                />
                <Radar
                  name="Market Demand"
                  dataKey="marketDemand"
                  stroke="#38bdf8"
                  fill="#38bdf8"
                  fillOpacity={0.1}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#f8fafc'
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-center gap-6 pt-3 border-t border-slate-800/80 text-xs font-mono">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-indigo-500 inline-block" />
              <span className="text-slate-300">Your Resume Proficiency</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-sky-400/50 border border-sky-400 inline-block" />
              <span className="text-slate-400">{companyName} Market Demand</span>
            </div>
          </div>
        </div>

        {/* CHART 2: SCORE GROWTH (Resume Optimization History) */}
        <div className="p-6 sm:p-8 rounded-3xl bg-[#0b0f19] border border-slate-800/90 shadow-2xl space-y-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-extrabold text-white tracking-tight">
                Score Growth
              </h3>
              <p className="text-xs font-mono text-slate-400 mt-0.5">
                Resume optimization history
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 text-emerald-400">
              <TrendingUp className="w-5 h-5 text-emerald-400" />
            </div>
          </div>

          <div className="w-full h-72 py-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={intel.scoreGrowthHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="scoreColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.6} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#475569" tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'monospace' }} />
                <YAxis domain={[30, 100]} stroke="#475569" tick={{ fill: '#64748b', fontSize: 10 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#f8fafc'
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  name="Readiness Score"
                  stroke="#818cf8"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#scoreColor)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 text-xs font-mono text-slate-400">
            <span>Starting Score: <strong className="text-slate-200">{intel.scoreGrowthHistory[0].score}%</strong></span>
            <span className="text-emerald-400 font-bold flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+{intel.overallReadiness - intel.scoreGrowthHistory[0].score}% Improvement</span>
            </span>
            <span>Current: <strong className="text-cyan-400">{intel.overallReadiness}%</strong></span>
          </div>
        </div>

      </div>

      {/* ADDITIONAL VISUAL CHARTS: DOMAIN COMPETENCY, COMPANY BENCHMARKS & WEEKLY LEARNING ALLOCATION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* CHART 3: DOMAIN COMPETENCY BREAKDOWN (STACKED BAR) */}
        <div className="p-6 sm:p-8 rounded-3xl bg-[#0b0f19] border border-slate-800/90 shadow-2xl space-y-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-extrabold text-white tracking-tight">
                Domain Competency
              </h3>
              <p className="text-xs font-mono text-slate-400 mt-0.5">
                Matched score vs skill gaps
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 text-cyan-400">
              <BarChart3 className="w-5 h-5 text-cyan-400" />
            </div>
          </div>

          <div className="w-full h-72 py-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={intel.domainCompetencyBreakdown} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <XAxis dataKey="category" stroke="#475569" tick={{ fill: '#94a3b8', fontSize: 9, fontFamily: 'monospace' }} interval={0} angle={-15} textAnchor="end" />
                <YAxis domain={[0, 100]} stroke="#475569" tick={{ fill: '#64748b', fontSize: 10 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#f8fafc'
                  }}
                />
                <Bar dataKey="matchedScore" name="Matched Score" stackId="a" fill="#10b981" radius={[0, 0, 4, 4]} />
                <Bar dataKey="gapScore" name="Gap To Bridge" stackId="a" fill="#f43f5e" fillOpacity={0.6} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-center gap-6 pt-3 border-t border-slate-800/80 text-xs font-mono">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-emerald-500 inline-block" />
              <span className="text-slate-300">Resume Matched</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-rose-500/60 inline-block" />
              <span className="text-slate-400">Required Gap</span>
            </div>
          </div>
        </div>

        {/* CHART 4: COMPANY HIRING BENCHMARKS (GROUPED BAR CHART) */}
        <div className="p-6 sm:p-8 rounded-3xl bg-[#0b0f19] border border-slate-800/90 shadow-2xl space-y-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-extrabold text-white tracking-tight">
                {companyName} Benchmark
              </h3>
              <p className="text-xs font-mono text-slate-400 mt-0.5">
                Candidate vs {companyName} hiring bar
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 text-purple-400">
              <Activity className="w-5 h-5 text-purple-400" />
            </div>
          </div>

          <div className="w-full h-72 py-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={intel.companyBenchmarkComparison} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <XAxis dataKey="metric" stroke="#475569" tick={{ fill: '#94a3b8', fontSize: 9, fontFamily: 'monospace' }} interval={0} angle={-15} textAnchor="end" />
                <YAxis domain={[0, 100]} stroke="#475569" tick={{ fill: '#64748b', fontSize: 10 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#f8fafc'
                  }}
                />
                <Bar dataKey="candidateScore" name="Your Score" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="targetCompanyBar" name={`${companyName} Hiring Bar`} fill="#a855f7" radius={[4, 4, 0, 0]} />
                <Bar dataKey="industryAvg" name="Industry Average" fill="#475569" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-3 border-t border-slate-800/80 text-[11px] font-mono">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" />
              <span className="text-slate-300">You</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-500 inline-block" />
              <span className="text-purple-300">{companyName} Bar</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-600 inline-block" />
              <span className="text-slate-400">Industry Avg</span>
            </div>
          </div>
        </div>

        {/* CHART 5: WEEKLY LEARNING ALLOCATION (DONUT PIE CHART) */}
        <div className="p-6 sm:p-8 rounded-3xl bg-[#0b0f19] border border-slate-800/90 shadow-2xl space-y-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-extrabold text-white tracking-tight">
                Weekly Study Plan
              </h3>
              <p className="text-xs font-mono text-slate-400 mt-0.5">
                Targeted 26 hrs/week effort allocation
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 text-amber-400">
              <PieIcon className="w-5 h-5 text-amber-400" />
            </div>
          </div>

          <div className="w-full h-72 py-2 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={intel.weeklyStudyAllocation}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="hours"
                  nameKey="domain"
                >
                  {intel.weeklyStudyAllocation.map((entry) => (
                    <Cell key={entry.domain} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#f8fafc'
                  }}
                  formatter={(value: number) => [`${value} hrs/week`, 'Time Effort']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 pt-3 border-t border-slate-800/80 text-[11px] font-mono">
            {intel.weeklyStudyAllocation.slice(0, 3).map((item) => (
              <div key={item.domain} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-slate-300">{item.domain}</span>
                </div>
                <span className="text-slate-400 font-bold">{item.hours} hrs</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* DYNAMIC RESUME-SPECIFIC COURSES SECTION */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-950/90 border border-slate-800 shadow-2xl space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <div className="inline-flex items-center space-x-2 text-xs font-mono text-cyan-400 uppercase tracking-wider font-bold">
              <BookMarked className="w-4 h-4 text-cyan-400" />
              <span>Dynamic Courses Tailored to Your Resume</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Course recommendations dynamically generated from your resume text and target gaps for <strong>{companyName}</strong>.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-300 font-mono text-xs border border-cyan-500/20 shrink-0">
            {intel.dynamicCourses.length} Dynamic Courses
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {intel.dynamicCourses.map((course) => (
            <div key={course.id} className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-cyan-500/40 transition-all flex flex-col justify-between space-y-4 group">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-md bg-blue-500/10 border border-blue-500/20 text-blue-300 text-[10px] font-mono font-bold">
                    {course.platform}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    ⏱️ {course.estimatedHours} • {course.level}
                  </span>
                </div>

                <h4 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors leading-snug">
                  {course.title}
                </h4>

                <p className="text-[11px] text-slate-400 font-light leading-relaxed">
                  {course.reasoning}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-800/80 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-purple-300 uppercase font-bold">
                    ⚡ Target Skill: {course.skillTag}
                  </span>
                  <span className="text-[10px] font-mono text-cyan-400 font-bold">
                    Direct Link
                  </span>
                </div>

                <a
                  href={getPlatformSearchUrl(course.platform, course.skillTag)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-mono text-xs font-bold transition-all shadow-md flex items-center justify-between group/btn cursor-pointer"
                  title={`Redirect directly to ${course.skillTag} course on ${course.platform}`}
                >
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 rounded-full bg-cyan-300 animate-pulse" />
                    <span>Go to {cleanSkillName(course.skillTag)} ({course.platform})</span>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* INTERACTIVE FULL CAREER ROADMAP IN DASHBOARD */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-950/90 border border-slate-800 shadow-2xl space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <div className="inline-flex items-center space-x-2 text-xs font-mono text-blue-400 uppercase tracking-widest font-bold">
              <Map className="w-4 h-4 text-blue-400" />
              <span>DYNAMIC ROADMAP FOR {companyName.toUpperCase()}</span>
            </div>
            <h3 className="text-2xl font-bold text-white mt-1">
              Personalized Multi-Phase Career Roadmap
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Generated specifically for your resume background, branch (<strong>{candidateBranch}</strong>), and target role (<strong>{roleName}</strong>).
            </p>
          </div>

          <button
            onClick={() => onNavigate('roadmap')}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-mono text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 shrink-0"
          >
            <span>Full Roadmap View</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* ROADMAP PHASES ACCORDION */}
        <div className="space-y-4">
          {currentRoadmap.map((phase) => {
            const isExpanded = expandedPhase === phase.phaseNumber;
            return (
              <div
                key={phase.phaseNumber}
                className={`rounded-2xl border transition-all overflow-hidden ${
                  isExpanded ? 'bg-slate-900/90 border-blue-500/40 shadow-xl' : 'bg-slate-900/50 border-slate-800 hover:border-slate-700'
                }`}
              >
                {/* Phase Header */}
                <div
                  onClick={() => setExpandedPhase(isExpanded ? 0 : phase.phaseNumber)}
                  className="p-5 flex items-center justify-between cursor-pointer select-none"
                >
                  <div className="flex items-center space-x-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-mono font-bold text-sm ${
                      isExpanded ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'
                    }`}>
                      0{phase.phaseNumber}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-blue-400 font-bold">{phase.durationWeeks} Weeks</span>
                        <span className="text-slate-600">•</span>
                        <span className="text-xs font-mono text-slate-400">{phase.subtitle}</span>
                      </div>
                      <h4 className="text-base font-bold text-white mt-0.5">{phase.title}</h4>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <span className="hidden md:inline-block text-xs font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-500/20">
                      Milestone: {phase.keyMilestone}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="w-5 h-5 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                </div>

                {/* Expanded Phase Content */}
                {isExpanded && (
                  <div className="px-5 pb-6 pt-2 border-t border-slate-800/80 space-y-4">
                    <p className="text-xs text-slate-300 font-light leading-relaxed">
                      {phase.description}
                    </p>

                    {/* Skills to master */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-mono text-slate-400 uppercase font-bold">Skills to Master:</span>
                      {phase.skillsToMaster?.map((skill) => (
                        <span key={skill} className="px-2.5 py-1 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-300 font-mono text-xs">
                          ⚡ {skill}
                        </span>
                      ))}
                    </div>

                    {/* Actionable tasks */}
                    <div className="space-y-2.5 pt-2">
                      <span className="text-[11px] font-mono text-slate-400 uppercase font-bold block">
                        Actionable Tasks &amp; Platform Course Links:
                      </span>
                      {phase.actionableTasks?.map((task) => {
                        const isDone = Boolean(completedTaskIds[task.id]);
                        return (
                          <div
                            key={task.id}
                            className={`p-4 rounded-xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-3 ${
                              isDone
                                ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-200'
                                : 'bg-slate-950/80 border-slate-800/80 text-slate-200'
                            }`}
                          >
                            <div
                              onClick={() => toggleTask(task.id)}
                              className="flex items-center space-x-3 cursor-pointer select-none flex-grow"
                            >
                              {isDone ? (
                                <CheckSquare className="w-5 h-5 text-emerald-400 shrink-0" />
                              ) : (
                                <Square className="w-5 h-5 text-slate-500 shrink-0" />
                              )}
                              <div className="space-y-1">
                                <span className={`text-xs block ${isDone ? 'line-through text-emerald-300/70' : 'text-slate-200'}`}>
                                  {task.text}
                                </span>
                                {(task as any).traceability && (
                                  <div className="flex items-center gap-1.5 text-[10px] font-mono">
                                    <span className={`px-2 py-0.5 rounded border ${
                                      (task as any).traceability.source === 'target_role_requirements'
                                        ? 'bg-purple-500/10 border-purple-500/20 text-purple-300'
                                        : (task as any).traceability.source === 'resume_evidence'
                                        ? 'bg-cyan-500/10 border-cyan-500/20 text-cyan-300'
                                        : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
                                    }`}>
                                      {(task as any).traceability.source === 'target_role_requirements'
                                        ? '🎯 Target Role Bar'
                                        : (task as any).traceability.source === 'resume_evidence'
                                        ? '📄 Resume Evidence'
                                        : '👤 User Context Goal'}
                                    </span>
                                    <span className="text-slate-400 font-sans italic">
                                      {(task as any).traceability.detail}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 shrink-0 pl-8 md:pl-0">
                              {(() => {
                                const redirect = getSkillRedirectDetails(task.text, phase.skillsToMaster?.[0]);
                                return (
                                  <a
                                    key={redirect.platform.id}
                                    href={redirect.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`px-3 py-1.5 rounded-xl text-[11px] font-mono font-bold border ${redirect.platform.bgColor} ${redirect.platform.color} ${redirect.platform.borderColor} hover:opacity-90 flex items-center gap-1.5 transition-all shadow-sm`}
                                    title={`Redirect to ${redirect.skillName} course on ${redirect.platform.name}`}
                                  >
                                    <span>Learn {redirect.skillName} ({redirect.platform.shortName})</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                );
                              })()}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* DIRECT COURSE SEARCH & PLATFORM REDIRECTION LAUNCHPAD */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-950/90 border border-slate-800 shadow-2xl space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase tracking-wider font-bold">
            <BookOpen className="w-4 h-4 text-cyan-400" />
            <span>Course &amp; Platform Redirection Launchpad</span>
          </div>
          <span className="text-[10px] font-mono text-slate-400 uppercase bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
            6 Platforms Supported
          </span>
        </div>

        <p className="text-xs text-slate-300 font-light">
          Search any skill, topic, or subject below to launch direct course catalog results on <strong>Coursera, Udemy, NPTEL, YouTube, GeeksforGeeks, and edX</strong>.
        </p>

        <div className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
            <input
              type="text"
              value={customCourseSearch}
              onChange={(e) => setCustomCourseSearch(e.target.value)}
              placeholder="e.g. System Design, Docker, Microservices, Python, React, SQL..."
              className="w-full bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-2xl pl-11 pr-4 py-3 text-xs text-white placeholder-slate-500 outline-none transition-colors"
            />
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <span className="text-xs font-mono text-slate-400 self-center mr-2">Search Platform Catalogs:</span>
            {COURSE_PLATFORMS.map((platform) => {
              const activeSkill = cleanSkillName(customCourseSearch.trim() || currentMissingSkills[0] || 'System Design');
              return (
                <a
                  key={platform.id}
                  href={platform.getUrl(activeSkill)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`px-3 py-2 rounded-xl text-xs font-mono border transition-all flex items-center gap-1.5 ${platform.bgColor} ${platform.color} ${platform.borderColor} ${platform.hoverBg}`}
                  title={`Search ${activeSkill} on ${platform.name}`}
                >
                  <span className="font-bold">{platform.name}</span>
                  <span className="text-[10px] opacity-80">({activeSkill})</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              );
            })}
          </div>
        </div>
      </div>

      {/* QUICK HUB LAUNCHERS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div
          onClick={() => onNavigate('mentor')}
          className="p-6 rounded-3xl bg-slate-950/90 border border-slate-800 hover:border-purple-500/40 transition-all cursor-pointer space-y-3 group"
        >
          <div className="p-3 rounded-2xl bg-purple-950/40 border border-purple-500/30 text-purple-400 w-fit group-hover:scale-105 transition-transform">
            <Bot className="w-5 h-5" />
          </div>
          <h4 className="text-base font-bold text-white group-hover:text-purple-400 transition-colors">
            AI Career Mentor
          </h4>
          <p className="text-slate-400 text-xs font-light leading-relaxed">
            Ask strategy questions, get instant resume tips, or refine your target roadmap.
          </p>
        </div>

        <div
          onClick={() => onNavigate('interview')}
          className="p-6 rounded-3xl bg-slate-950/90 border border-slate-800 hover:border-cyan-500/40 transition-all cursor-pointer space-y-3 group"
        >
          <div className="p-3 rounded-2xl bg-cyan-950/40 border border-cyan-500/30 text-cyan-400 w-fit group-hover:scale-105 transition-transform">
            <Camera className="w-5 h-5" />
          </div>
          <h4 className="text-base font-bold text-white group-hover:text-cyan-400 transition-colors">
            Interview Coach
          </h4>
          <p className="text-slate-400 text-xs font-light leading-relaxed">
            Practice technical questions with Computer Vision eye-contact &amp; depth scoring.
          </p>
        </div>
      </div>

        </div>
      </div>

    </section>
  );
};
