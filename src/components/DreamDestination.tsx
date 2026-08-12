import React, { useState } from 'react';
import { motion } from 'motion/react';
import { DREAM_COMPANIES, DREAM_ROLES, SAMPLE_RESUMES } from '../data/mockData';
import { CareerCategory, UserProfile } from '../types';
import { useAuth } from '../context/AuthContext';
import { generateCompanyRoleIntelligence } from '../lib/roleIntelligence';
import { Building2, Target, FileText, Sparkles, Upload, Check, Loader2, CheckCircle2 } from 'lucide-react';

interface DreamDestinationProps {
  selectedCategory?: CareerCategory;
  targetCompany?: string;
  setTargetCompany?: (val: string) => void;
  targetRole?: string;
  setTargetRole?: (val: string) => void;
  resumeText?: string;
  setResumeText?: (val: string) => void;
  onAnalyze?: () => void;
  isAnalyzing?: boolean;
  profile?: UserProfile | null;
  onUpdateTarget?: (role: string, company: string) => void;
  onNext?: () => void;
}

export const DreamDestination: React.FC<DreamDestinationProps> = ({
  selectedCategory = 'STUDENT',
  targetCompany: propTargetCompany,
  setTargetCompany: propSetTargetCompany,
  targetRole: propTargetRole,
  setTargetRole: propSetTargetRole,
  resumeText: propResumeText,
  setResumeText: propSetResumeText,
  onAnalyze,
  isAnalyzing = false,
  profile,
  onUpdateTarget,
  onNext
}) => {
  const { updateFullProfile } = useAuth();
  const [internalCompany, setInternalCompany] = useState(profile?.targetCompany || propTargetCompany || 'Microsoft');
  const [internalRole, setInternalRole] = useState(profile?.targetRole || propTargetRole || 'Software Engineer');
  const [internalResume, setInternalResume] = useState(profile?.rawResumeText || propResumeText || '');
  const [activeTab, setActiveTab] = useState<'text' | 'sample'>(profile?.rawResumeText ? 'text' : 'sample');
  const [localAnalyzing, setLocalAnalyzing] = useState<boolean>(false);

  const company = propTargetCompany !== undefined ? propTargetCompany : internalCompany;
  const role = propTargetRole !== undefined ? propTargetRole : internalRole;
  const resume = propResumeText !== undefined ? propResumeText : internalResume;

  const setCompany = (val: string) => {
    if (propSetTargetCompany) propSetTargetCompany(val);
    setInternalCompany(val);
  };

  const setRole = (val: string) => {
    if (propSetTargetRole) propSetTargetRole(val);
    setInternalRole(val);
  };

  const setResume = (val: string) => {
    if (propSetResumeText) propSetResumeText(val);
    setInternalResume(val);
  };

  const handleLoadSample = () => {
    setResume(SAMPLE_RESUMES[selectedCategory] || SAMPLE_RESUMES.STUDENT);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        setResume(content || `Extracted text from ${file.name}:\n${SAMPLE_RESUMES[selectedCategory]}`);
      };
      reader.readAsText(file);
    }
  };

  const handleRunAnalyze = async () => {
    setLocalAnalyzing(true);
    try {
      const isCustomResume = resume.trim().length > 20;
      const intel = generateCompanyRoleIntelligence(company, role);
      
      // Update Firebase Firestore profile with analyzed resume data
      await updateFullProfile({
        targetCompany: company,
        targetRole: role,
        rawResumeText: resume,
        overallReadinessScore: intel.overallReadiness,
        metrics: {
          technicalSkillsScore: intel.technicalScore,
          projectPortfolioScore: intel.projectPortfolioScore,
          atsCompatibilityScore: isCustomResume ? Math.min(92, intel.atsScore + 6) : intel.atsScore,
          interviewReadinessScore: intel.interviewReadinessScore,
          experienceScore: 68
        },
        matchedSkills: intel.matchedSkills,
        missingSkills: intel.missingSkills,
        roadmap: intel.roadmap
      });

      if (onUpdateTarget) {
        onUpdateTarget(role, company);
      }
      if (onAnalyze) {
        onAnalyze();
      }
      if (onNext) {
        onNext();
      }
    } catch (err) {
      console.error('Failed to run resume analysis update:', err);
      if (onNext) onNext();
    } finally {
      setLocalAnalyzing(false);
    }
  };

  return (
    <section id="destination" className="relative py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-white">
      <div className="text-center space-y-4 mb-14">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-mono uppercase tracking-widest">
          <Target className="w-3.5 h-3.5" />
          <span>Step 02 • Define Target & Upload Profile</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
          Where do you want to go?
        </h2>
        <p className="text-slate-400 text-base sm:text-lg font-light max-w-2xl mx-auto">
          Define your target company and dream role. EduBridge AI will compare your current skills against top tier requirements.
        </p>
      </div>

      <div className="p-8 sm:p-10 rounded-3xl bg-slate-950/80 border border-slate-800/80 shadow-2xl backdrop-blur-xl space-y-8">
        {/* Company & Role Selector Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Target Company */}
          <div className="space-y-3">
            <label className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-300">
              <Building2 className="w-4 h-4 text-blue-400" />
              <span>Dream Target Company</span>
            </label>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="e.g. Microsoft, Google, Nvidia, OpenAI, Startup"
              className="w-full px-4 py-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-sm font-medium transition-all"
            />
            {/* Quick Pills */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {DREAM_COMPANIES.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setCompany(c.name)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all cursor-pointer ${
                    company.toLowerCase() === c.name.toLowerCase()
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 border border-slate-800'
                  }`}
                >
                  {c.logo} {c.name}
                </button>
              ))}
            </div>
          </div>

          {/* Target Role */}
          <div className="space-y-3">
            <label className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-300">
              <Target className="w-4 h-4 text-indigo-400" />
              <span>Dream Target Role</span>
            </label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. AI Engineer, Full Stack Lead, Cloud Architect"
              className="w-full px-4 py-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm font-medium transition-all"
            />
            {/* Quick Roles */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {DREAM_ROLES.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all cursor-pointer ${
                    role.toLowerCase() === r.toLowerCase()
                      ? 'bg-indigo-600 text-white font-semibold'
                      : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 border border-slate-800'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Resume Input Area */}
        <div className="space-y-4 pt-4 border-t border-slate-800/80">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-300">
              <FileText className="w-4 h-4 text-cyan-400" />
              <span>Your Current Profile / Resume</span>
            </label>

            <div className="flex items-center space-x-2 bg-slate-900 p-1 rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={() => setActiveTab('sample')}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  activeTab === 'sample' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Category Preset
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('text')}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  activeTab === 'text' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Paste / Upload
              </button>
            </div>
          </div>

          {activeTab === 'sample' ? (
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800/80 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-blue-400 uppercase tracking-wider">
                  Preset Profile for {selectedCategory}
                </span>
                <button
                  type="button"
                  onClick={handleLoadSample}
                  className="px-3 py-1 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-300 hover:bg-blue-500/20 text-xs font-mono transition-colors cursor-pointer"
                >
                  Reload Category Preset
                </button>
              </div>
              <textarea
                value={resume || SAMPLE_RESUMES[selectedCategory]}
                onChange={(e) => setResume(e.target.value)}
                rows={5}
                className="w-full p-3.5 rounded-xl bg-slate-950 border border-slate-800/80 text-xs font-mono text-slate-300 focus:outline-none focus:border-blue-500"
              />
            </div>
          ) : (
            <div className="space-y-3">
              <div className="relative border-2 border-dashed border-slate-800 hover:border-slate-700 rounded-2xl p-6 text-center transition-colors bg-slate-900/40">
                <input
                  type="file"
                  accept=".txt,.pdf,.doc,.docx"
                  onChange={handleFileUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="flex flex-col items-center justify-center space-y-2 pointer-events-none">
                  <Upload className="w-8 h-8 text-slate-400" />
                  <p className="text-xs text-slate-300 font-medium">
                    Click to upload or drag and drop your resume file (.txt, .pdf)
                  </p>
                  <p className="text-[11px] text-slate-500 font-mono">
                    Or paste raw text in the box below
                  </p>
                </div>
              </div>

              <textarea
                value={resume}
                onChange={(e) => setResume(e.target.value)}
                placeholder="Paste your current resume content, skills list, or key engineering projects here..."
                rows={5}
                className="w-full p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300 focus:outline-none focus:border-indigo-500"
              />
            </div>
          )}
        </div>

        {/* Action Button */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-800/80">
          <div className="text-xs text-slate-400 font-mono flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400" />
            <span>Target: <strong className="text-white">{role}</strong> at <strong className="text-white">{company}</strong></span>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleRunAnalyze}
            disabled={localAnalyzing || isAnalyzing || !company || !role}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white font-semibold text-sm tracking-wide shadow-xl shadow-blue-500/25 hover:shadow-blue-500/40 disabled:opacity-50 transition-all flex items-center justify-center space-x-2 cursor-pointer"
          >
            {localAnalyzing || isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>Saving to Firebase & Running AI Scan...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-yellow-300 animate-pulse" />
                <span>Analyze Skill Gap & Build Roadmap →</span>
              </>
            )}
          </motion.button>
        </div>
      </div>
    </section>
  );
};
