import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { CareerCategory, UserProfile, StudentCareerContext } from '../types';
import { generateCompanyRoleIntelligence } from '../lib/roleIntelligence';
import {
  GraduationCap,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Building2,
  Target,
  Search,
  Plus,
  X,
  Compass,
  Clock,
  Zap,
  Check,
  Briefcase,
  Layers,
  Award,
  Globe,
  Loader2
} from 'lucide-react';

interface GraduateOnboardingFlowProps {
  onComplete: (destination?: string) => void;
}

const GRADUATE_ROLES = [
  'Software Engineer',
  'AI/ML Engineer',
  'Data Analyst',
  'Data Scientist',
  'Full Stack Developer',
  'Embedded Engineer',
  'Electronics Engineer',
  'VLSI Engineer',
  'Cloud Engineer',
  'Cybersecurity Analyst',
  'UI/UX Designer',
  'Other'
];

const CURRENT_SITUATION_OPTIONS = [
  { id: 'Actively looking for a job', title: 'Actively looking for a job', desc: 'Ready for immediate hiring, applying to entry-level tech roles' },
  { id: 'Preparing for placements', title: 'Preparing for placements', desc: 'Gearing up for upcoming off-campus or campus hiring drives' },
  { id: 'Preparing for interviews', title: 'Preparing for interviews', desc: 'Honing coding, system design & core CS interview skills' },
  { id: 'Doing an internship', title: 'Doing an internship', desc: 'Gaining industry experience & aiming for PPO/full-time conversion' },
  { id: 'Higher studies', title: 'Higher studies', desc: 'Preparing for MS, M.Tech, or competitive exams' },
  { id: 'Exploring options', title: 'Exploring options', desc: 'Discovering different engineering paths & domain specializations' }
];

const POPULAR_COMPANIES = [
  'Google',
  'Microsoft',
  'Amazon',
  'Nvidia',
  'OpenAI',
  'Meta',
  'Apple',
  'TCS',
  'Infosys',
  'Wipro',
  'Accenture',
  'Qualcomm',
  'Intel',
  'Early Stage Startup'
];

const JOB_PREFERENCE_OPTIONS = [
  { id: 'Full-time', title: 'Full-time', desc: 'Permanent entry-level software or engineering position' },
  { id: 'Internship', title: 'Internship', desc: 'Short-term or 6-month internship with conversion scope' },
  { id: 'Contract', title: 'Contract', desc: 'Project-based or fixed-term engineering contract' },
  { id: 'Any', title: 'Any Opportunity', desc: 'Open to full-time, internship, or contract roles' }
];

const READINESS_OPTIONS = [
  { id: 'Starting from scratch', title: 'Starting from scratch', desc: 'Need foundational guidance on DSA, projects & interview roadmap' },
  { id: 'Preparing fundamentals', title: 'Preparing fundamentals', desc: 'Brushing up core Computer Science concepts and basic coding' },
  { id: 'Practicing interviews', title: 'Practicing interviews', desc: 'Solving LeetCode, building portfolio projects, mock interviews' },
  { id: 'Interview ready', title: 'Interview ready', desc: 'Confident in technical rounds & actively taking interview calls' }
];

const TIMELINE_OPTIONS = [
  { id: 'Within 1 month', title: 'Within 1 month', desc: 'Urgent job search, ready for immediate joining' },
  { id: '1–3 months', title: '1–3 months', desc: 'Looking to secure a role in the next quarter' },
  { id: '3–6 months', title: '3–6 months', desc: 'Planning ahead for upcoming hiring season' },
  { id: '6–12 months', title: '6–12 months', desc: 'Long term preparation and skill building' },
  { id: 'Flexible', title: 'Flexible', desc: 'No strict deadline, focusing on finding the right fit' }
];

export const GraduateOnboardingFlow: React.FC<GraduateOnboardingFlowProps> = ({ onComplete }) => {
  const { userProfile, updateFullProfile } = useAuth();
  const [step, setStep] = useState<number>(1);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // STEP 1 — EDUCATION
  const [degree, setDegree] = useState('');
  const [customDegree, setCustomDegree] = useState('');
  const [branch, setBranch] = useState('');
  const [customBranch, setCustomBranch] = useState('');
  const [college, setCollege] = useState('');
  const [graduationYear, setGraduationYear] = useState('2025');

  // STEP 2 — CURRENT SITUATION
  const [currentSituation, setCurrentSituation] = useState('');

  // STEP 3 — TARGET ROLE
  const [roleSearch, setRoleSearch] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [customRole, setCustomRole] = useState('');

  // STEP 4 — TARGET COMPANIES
  const [targetCompanies, setTargetCompanies] = useState<string[]>([]);
  const [companySearch, setCompanySearch] = useState('');

  // STEP 5 — JOB PREFERENCE
  const [jobPreference, setJobPreference] = useState('');

  // STEP 6 — CAREER READINESS
  const [interviewReadiness, setInterviewReadiness] = useState('');

  // STEP 7 — TIMELINE
  const [timeline, setTimeline] = useState('');

  const finalDegree = degree === 'Other' ? (customDegree || 'Other Degree') : degree;
  const finalBranch = branch === 'Other' ? (customBranch || 'Other Specialization') : branch;
  const finalRole = targetRole === 'Other' ? (customRole || 'Custom Role') : targetRole;

  // Add Company Helper (Single Company Selection)
  const addCompany = (comp: string) => {
    const trimmed = comp.trim();
    if (trimmed) {
      setTargetCompanies([trimmed]);
      setCompanySearch('');
    }
  };

  const removeCompany = (comp: string) => {
    setTargetCompanies([]);
  };

  const handleOpenToAnyCompany = () => {
    setTargetCompanies(["Open to Any Top Tech Employer"]);
  };

  // Filtered Roles for Step 3
  const filteredRoles = GRADUATE_ROLES.filter((r) =>
    r.toLowerCase().includes(roleSearch.toLowerCase())
  );

  // Final Save & Redirect to /profile/resume-analysis
  const handleSaveGraduateContext = async () => {
    setIsSaving(true);
    try {
      const primaryCompany = targetCompanies.length > 0 ? targetCompanies[0] : 'Google';
      const selectedRole = finalRole || 'Software Engineer';
      const educationSummary = `${finalDegree || 'B.Tech'} in ${finalBranch || 'Computer Science'} (${graduationYear || '2025'}) - ${college || 'University'}`;

      const intel = generateCompanyRoleIntelligence(primaryCompany, selectedRole);

      const careerContextData: StudentCareerContext = {
        education: {
          degree: finalDegree || 'B.Tech',
          branch: finalBranch || 'CSE',
          college: college || 'University',
          graduationYear: graduationYear || '2025'
        },
        currentSituation: currentSituation || 'Actively looking for a job',
        targetRole: selectedRole,
        targetCompanyPreference: targetCompanies.length > 0 ? 'specific' : 'not_decided',
        targetCompanies: targetCompanies.length > 0 ? targetCompanies : [primaryCompany],
        jobPreference: jobPreference || 'Full-time',
        readinessLevel: interviewReadiness || 'Actively preparing',
        interviewReadiness: interviewReadiness || 'Actively preparing',
        timeHorizon: timeline || '1–3 months',
        timeline: timeline || '1–3 months'
      };

      const profileUpdates: Partial<UserProfile> = {
        category: 'GRADUATE',
        targetRole: selectedRole,
        targetCompany: primaryCompany,
        currentTitle: educationSummary,
        careerContext: careerContextData,
        overallReadinessScore: intel.overallReadiness,
        metrics: {
          technicalSkillsScore: intel.technicalScore,
          projectPortfolioScore: intel.projectPortfolioScore,
          atsCompatibilityScore: intel.atsScore,
          interviewReadinessScore: intel.interviewReadinessScore,
          experienceScore: 60
        },
        matchedSkills: intel.matchedSkills,
        missingSkills: intel.missingSkills,
        roadmap: intel.roadmap
      };

      await updateFullProfile(profileUpdates);

      try {
        window.history.pushState({ page: 'resume-analysis' }, '', '/profile/resume-analysis');
      } catch (e) {
        console.log('Navigated to /profile/resume-analysis');
      }

      onComplete('destination');
    } catch (err) {
      console.error('Failed to save graduate onboarding context:', err);
      onComplete('destination');
    } finally {
      setIsSaving(false);
    }
  };

  // Validation per step
  const canProceed = () => {
    if (step === 1) {
      const validDegree = Boolean(degree && (degree !== 'Other' || customDegree.trim()));
      const validBranch = Boolean(branch && (branch !== 'Other' || customBranch.trim()));
      return Boolean(validDegree && validBranch && college.trim() && graduationYear);
    }
    if (step === 2) return Boolean(currentSituation);
    if (step === 3) return Boolean(targetRole && (targetRole !== 'Other' || customRole.trim()));
    if (step === 4) return targetCompanies.length > 0;
    if (step === 5) return Boolean(jobPreference);
    if (step === 6) return Boolean(interviewReadiness);
    if (step === 7) return Boolean(timeline);
    return true;
  };

  const getStepMissingMessage = () => {
    if (step === 1) {
      if (!degree) return 'Select your Degree';
      if (degree === 'Other' && !customDegree.trim()) return 'Enter your Degree title';
      if (!branch) return 'Select your Branch';
      if (branch === 'Other' && !customBranch.trim()) return 'Enter your Specialization';
      if (!college.trim()) return 'Enter your College/University name';
      if (!graduationYear) return 'Select your Graduation Year';
    }
    if (step === 2 && !currentSituation) return 'Select your Current Situation';
    if (step === 3) {
      if (!targetRole) return 'Select your Target Role';
      if (targetRole === 'Other' && !customRole.trim()) return 'Specify your custom role title';
    }
    if (step === 4 && targetCompanies.length === 0) return 'Select or add at least one Target Company';
    if (step === 5 && !jobPreference) return 'Select your Job Preference';
    if (step === 6 && !interviewReadiness) return 'Select your Interview Readiness';
    if (step === 7 && !timeline) return 'Select your Hiring Timeline';
    return '';
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans relative overflow-x-hidden pt-6 pb-20 px-4 sm:px-6">
      {/* Background Ambient Grid & Glow FX */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-25 pointer-events-none" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[34rem] h-[34rem] bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-2xl mx-auto z-10 relative space-y-6">
        
        {/* TOP HEADER & BREADCRUMB */}
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-br from-blue-600/20 via-indigo-600/20 to-cyan-500/20 border border-cyan-500/30 text-cyan-400">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-cyan-400 tracking-wider">
                  /onboarding/graduate
                </span>
                <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-[10px] font-mono text-cyan-300 border border-cyan-500/20">
                  CAREER CONTEXT
                </span>
              </div>
              <h1 className="text-lg font-bold text-white tracking-tight">
                Graduate Career Context
              </h1>
            </div>
          </div>

          {/* Progress Indicator Steps 1 to 7 */}
          {step <= 7 && (
            <div className="text-right">
              <span className="text-xs font-mono text-cyan-400 font-semibold tracking-wider">
                STEP {step} OF 7
              </span>
              <div className="flex items-center gap-1 mt-1.5">
                {[1, 2, 3, 4, 5, 6, 7].map((s) => (
                  <div
                    key={s}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      s === step
                        ? 'bg-cyan-400 w-5'
                        : s < step
                        ? 'bg-blue-600 w-2.5'
                        : 'bg-slate-800 w-2.5'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* STEP CARDS CONTAINER */}
        <div className="p-6 sm:p-8 rounded-3xl border border-slate-800/90 bg-slate-900/90 backdrop-blur-xl shadow-2xl space-y-6">
          <AnimatePresence mode="wait">

            {/* ================= STEP 1 — EDUCATION ================= */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest font-semibold">
                    Step 1 — Education
                  </span>
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    What did you graduate in?
                  </h2>
                  <p className="text-xs text-slate-400">
                    Provide your degree baseline so we can align industry standards for your field.
                  </p>
                </div>

                {/* Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  {/* Degree */}
                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1.5 uppercase">
                      Degree <span className="text-cyan-400">*</span>
                    </label>
                    <select
                      value={degree}
                      onChange={(e) => setDegree(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:border-cyan-500 focus:outline-none transition-all cursor-pointer"
                    >
                      <option value="">Select Degree...</option>
                      <option value="B.Tech">B.Tech (Bachelor of Technology)</option>
                      <option value="B.E.">B.E. (Bachelor of Engineering)</option>
                      <option value="M.Tech">M.Tech (Master of Technology)</option>
                      <option value="B.Sc">B.Sc (Bachelor of Science)</option>
                      <option value="M.Sc">M.Sc (Master of Science)</option>
                      <option value="BCA">BCA (Bachelor of Computer App)</option>
                      <option value="MCA">MCA (Master of Computer App)</option>
                      <option value="B.Com / BBA">B.Com / BBA / Other Graduate</option>
                      <option value="Other">Other Degree</option>
                    </select>
                    {degree === 'Other' && (
                      <input
                        type="text"
                        placeholder="Enter degree title"
                        value={customDegree}
                        onChange={(e) => setCustomDegree(e.target.value)}
                        className="mt-2 w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:border-cyan-500 focus:outline-none"
                      />
                    )}
                  </div>

                  {/* Branch / Specialization */}
                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1.5 uppercase">
                      Branch / Specialization <span className="text-cyan-400">*</span>
                    </label>
                    <select
                      value={branch}
                      onChange={(e) => setBranch(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:border-cyan-500 focus:outline-none transition-all cursor-pointer"
                    >
                      <option value="">Select Branch / Specialization...</option>
                      <option value="Computer Science">Computer Science (CSE)</option>
                      <option value="Electronics & Comm">Electronics &amp; Comm (ECE)</option>
                      <option value="Information Tech">Information Tech (IT)</option>
                      <option value="AI & Data Science">AI &amp; Data Science / ML</option>
                      <option value="Electrical">Electrical Engineering (EEE)</option>
                      <option value="Mechanical">Mechanical Engineering</option>
                      <option value="Civil">Civil Engineering</option>
                      <option value="Other">Other Specialization</option>
                    </select>
                    {branch === 'Other' && (
                      <input
                        type="text"
                        placeholder="Enter specialization"
                        value={customBranch}
                        onChange={(e) => setCustomBranch(e.target.value)}
                        className="mt-2 w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:border-cyan-500 focus:outline-none"
                      />
                    )}
                  </div>

                  {/* College / University */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-mono text-slate-300 mb-1.5 uppercase">
                      College / University <span className="text-cyan-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={college}
                      onChange={(e) => setCollege(e.target.value)}
                      placeholder="e.g. Vignan's Institute of Information Technology, IIT, NIT, Anna University"
                      className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:border-cyan-500 focus:outline-none"
                    />
                  </div>

                  {/* Graduation Year */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-mono text-slate-300 mb-1.5 uppercase">
                      Graduation Year <span className="text-cyan-400">*</span>
                    </label>
                    <select
                      value={graduationYear}
                      onChange={(e) => setGraduationYear(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:border-cyan-500 focus:outline-none cursor-pointer"
                    >
                      <option value="2026">2026 (Graduating soon)</option>
                      <option value="2025">2025 (Recent graduate)</option>
                      <option value="2024">2024 (Batch of 2024)</option>
                      <option value="2023">2023</option>
                      <option value="2022 or earlier">2022 or earlier</option>
                    </select>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ================= STEP 2 — CURRENT SITUATION ================= */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest font-semibold">
                    Step 2 — Current Situation
                  </span>
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    Where are you right now?
                  </h2>
                  <p className="text-xs text-slate-400">
                    Select the option that best describes your present situation.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 pt-2">
                  {CURRENT_SITUATION_OPTIONS.map((opt) => {
                    const selected = currentSituation === opt.id;
                    return (
                      <div
                        key={opt.id}
                        onClick={() => setCurrentSituation(opt.id)}
                        className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                          selected
                            ? 'bg-gradient-to-r from-blue-950/60 via-slate-900 to-slate-950 border-cyan-500 shadow-lg shadow-cyan-500/10'
                            : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <h4 className={`text-sm font-bold ${selected ? 'text-cyan-300' : 'text-white'}`}>
                            {opt.title}
                          </h4>
                          <p className="text-xs text-slate-400 font-light">{opt.desc}</p>
                        </div>
                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ml-3 ${
                          selected ? 'bg-cyan-500 border-cyan-400 text-black' : 'border-slate-700'
                        }`}>
                          {selected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* ================= STEP 3 — TARGET ROLE ================= */}
            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest font-semibold">
                    Step 3 — Target Role
                  </span>
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    What role are you targeting?
                  </h2>
                  <p className="text-xs text-slate-400">
                    Select or search for your primary career role.
                  </p>
                </div>

                {/* Role Search Bar */}
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    placeholder="Search roles (e.g. Full Stack Developer, Data Scientist)..."
                    value={roleSearch}
                    onChange={(e) => setRoleSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-white focus:border-cyan-500 focus:outline-none"
                  />
                </div>

                {/* Roles List Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
                  {filteredRoles.map((role) => {
                    const isSelected = targetRole === role;
                    return (
                      <button
                        key={role}
                        type="button"
                        onClick={() => setTargetRole(role)}
                        className={`p-3 rounded-xl border text-left text-xs font-mono transition-all cursor-pointer flex items-center justify-between ${
                          isSelected
                            ? 'bg-cyan-950/60 border-cyan-500 text-cyan-300 font-bold shadow-md shadow-cyan-500/10'
                            : 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-300'
                        }`}
                      >
                        <span>{role}</span>
                        {isSelected && <Check className="w-4 h-4 text-cyan-400" />}
                      </button>
                    );
                  })}
                </div>

                {targetRole === 'Other' && (
                  <div className="pt-1">
                    <label className="block text-xs font-mono text-slate-300 mb-1 uppercase">
                      Specify Custom Role Title
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. DevSecOps Engineer, Robotics Specialist"
                      value={customRole}
                      onChange={(e) => setCustomRole(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:border-cyan-500 focus:outline-none"
                    />
                  </div>
                )}
              </motion.div>
            )}

            {/* ================= STEP 4 — TARGET COMPANIES ================= */}
            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest font-semibold">
                    Step 4 — Target Companies
                  </span>
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    Which companies are you targeting?
                  </h2>
                  <p className="text-xs text-slate-400">
                    Search and select companies, or choose "I'm open to any company".
                  </p>
                </div>

                {/* Selected Companies Tags */}
                {targetCompanies.length > 0 && (
                  <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                    <span className="text-[10px] font-mono text-slate-400 uppercase block">Selected Target Employers</span>
                    <div className="flex flex-wrap gap-2">
                      {targetCompanies.map((c) => (
                        <span
                          key={c}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-cyan-950/60 border border-cyan-500/40 text-cyan-300 text-xs font-mono"
                        >
                          <span>{c}</span>
                          <button
                            type="button"
                            onClick={() => removeCompany(c)}
                            className="hover:text-red-400 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Search Box & Quick Add */}
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      placeholder="Type company name (e.g. Microsoft, Google, TCS)..."
                      value={companySearch}
                      onChange={(e) => setCompanySearch(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addCompany(companySearch);
                        }
                      }}
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:border-cyan-500 focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => addCompany(companySearch)}
                    disabled={!companySearch.trim()}
                    className="px-4 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-black font-bold text-xs font-mono transition-colors cursor-pointer flex items-center gap-1 shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add</span>
                  </button>
                </div>

                {/* Popular Presets */}
                <div className="space-y-2">
                  <span className="text-[10px] font-mono text-slate-400 uppercase block">Popular Employers</span>
                  <div className="flex flex-wrap gap-2">
                    {POPULAR_COMPANIES.map((comp) => {
                      const isAdded = targetCompanies.includes(comp);
                      return (
                        <button
                          key={comp}
                          type="button"
                          onClick={() => (isAdded ? removeCompany(comp) : addCompany(comp))}
                          className={`px-3 py-1.5 rounded-xl text-xs font-mono border transition-all cursor-pointer flex items-center gap-1.5 ${
                            isAdded
                              ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                              : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          <span>{comp}</span>
                          {isAdded ? <Check className="w-3 h-3 text-cyan-400" /> : <Plus className="w-3 h-3 text-slate-500" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Quick Option: Open to Any */}
                <div className="pt-2 border-t border-slate-800/80">
                  <button
                    type="button"
                    onClick={handleOpenToAnyCompany}
                    className="w-full py-3 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 border border-slate-800 hover:border-cyan-500/40 text-xs font-mono text-cyan-400 hover:text-cyan-300 transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Globe className="w-4 h-4 text-cyan-400" />
                    <span>I'm open to any company</span>
                  </button>
                </div>
              </motion.div>
            )}

            {/* ================= STEP 5 — JOB PREFERENCE ================= */}
            {step === 5 && (
              <motion.div
                key="step5"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest font-semibold">
                    Step 5 — Job Preference
                  </span>
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    What type of opportunity are you looking for?
                  </h2>
                  <p className="text-xs text-slate-400">
                    Specify the position type you prefer.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {JOB_PREFERENCE_OPTIONS.map((opt) => {
                    const selected = jobPreference === opt.id;
                    return (
                      <div
                        key={opt.id}
                        onClick={() => setJobPreference(opt.id)}
                        className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-2 ${
                          selected
                            ? 'bg-gradient-to-r from-blue-950/60 via-slate-900 to-slate-950 border-cyan-500 shadow-lg shadow-cyan-500/10'
                            : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <h4 className={`text-sm font-bold ${selected ? 'text-cyan-300' : 'text-white'}`}>
                            {opt.title}
                          </h4>
                          <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                            selected ? 'bg-cyan-500 border-cyan-400 text-black' : 'border-slate-700'
                          }`}>
                            {selected && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                        </div>
                        <p className="text-xs text-slate-400 font-light">{opt.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* ================= STEP 6 — CAREER READINESS ================= */}
            {step === 6 && (
              <motion.div
                key="step6"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest font-semibold">
                    Step 6 — Career Readiness
                  </span>
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    How ready are you for interviews?
                  </h2>
                  <p className="text-xs text-slate-400">
                    Be honest so we can align the roadmap to your current level.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 pt-2">
                  {READINESS_OPTIONS.map((opt) => {
                    const selected = interviewReadiness === opt.id;
                    return (
                      <div
                        key={opt.id}
                        onClick={() => setInterviewReadiness(opt.id)}
                        className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                          selected
                            ? 'bg-gradient-to-r from-blue-950/60 via-slate-900 to-slate-950 border-cyan-500 shadow-lg shadow-cyan-500/10'
                            : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <h4 className={`text-sm font-bold ${selected ? 'text-cyan-300' : 'text-white'}`}>
                            {opt.title}
                          </h4>
                          <p className="text-xs text-slate-400 font-light">{opt.desc}</p>
                        </div>
                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ml-3 ${
                          selected ? 'bg-cyan-500 border-cyan-400 text-black' : 'border-slate-700'
                        }`}>
                          {selected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* ================= STEP 7 — TIMELINE ================= */}
            {step === 7 && (
              <motion.div
                key="step7"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest font-semibold">
                    Step 7 — Timeline
                  </span>
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    How soon do you want to land your next opportunity?
                  </h2>
                  <p className="text-xs text-slate-400">
                    Select your preferred hiring time horizon.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 pt-2">
                  {TIMELINE_OPTIONS.map((opt) => {
                    const selected = timeline === opt.id;
                    return (
                      <div
                        key={opt.id}
                        onClick={() => setTimeline(opt.id)}
                        className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                          selected
                            ? 'bg-gradient-to-r from-blue-950/60 via-slate-900 to-slate-950 border-cyan-500 shadow-lg shadow-cyan-500/10'
                            : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <h4 className={`text-sm font-bold ${selected ? 'text-cyan-300' : 'text-white'}`}>
                            {opt.title}
                          </h4>
                          <p className="text-xs text-slate-400 font-light">{opt.desc}</p>
                        </div>
                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ml-3 ${
                          selected ? 'bg-cyan-500 border-cyan-400 text-black' : 'border-slate-700'
                        }`}>
                          {selected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* ================= END SCREEN ================= */}
            {step === 8 && (
              <motion.div
                key="step8"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center space-y-6 py-4"
              >
                <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 p-0.5 mx-auto shadow-xl shadow-cyan-500/20">
                  <div className="w-full h-full bg-slate-950 rounded-[22px] flex items-center justify-center">
                    <CheckCircle2 className="w-8 h-8 text-cyan-400" />
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 text-xs font-mono font-semibold border border-cyan-500/20">
                    CAREER CONTEXT CAPTURED
                  </span>
                  <h2 className="text-2xl font-black text-white tracking-tight">
                    Career context captured.
                  </h2>
                  <p className="text-sm text-slate-300 max-w-lg mx-auto font-light leading-relaxed">
                    Now let's analyze your resume to understand your actual strengths and gaps.
                  </p>
                </div>

                {/* Captured Context Summary Badge */}
                <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 text-left text-xs font-mono space-y-2.5 max-w-md mx-auto shadow-inner">
                  <div className="flex justify-between border-b border-slate-800/80 pb-2 text-slate-400">
                    <span>Education Baseline</span>
                    <span className="text-white font-bold">{finalDegree} ({finalBranch}) - {graduationYear}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800/80 pb-2 text-slate-400">
                    <span>Target Role</span>
                    <span className="text-cyan-300 font-bold">{finalRole}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800/80 pb-2 text-slate-400">
                    <span>Target Employers</span>
                    <span className="text-white font-medium">{targetCompanies.join(', ') || 'Top Employers'}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Hiring Timeline</span>
                    <span className="text-emerald-400 font-bold">{timeline}</span>
                  </div>
                </div>

                {/* Primary CTA */}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleSaveGraduateContext}
                    disabled={isSaving}
                    className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 text-white font-bold text-xs tracking-wider uppercase shadow-xl shadow-cyan-500/25 hover:opacity-95 transition-all flex items-center justify-center gap-2.5 cursor-pointer mx-auto disabled:opacity-50"
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-white" />
                        <span>Saving Career Context...</span>
                      </>
                    ) : (
                      <>
                        <span>Analyze My Profile</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            )}

          </AnimatePresence>

          {/* FOOTER BUTTONS: BACK & NEXT */}
          {step <= 7 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-800/80">
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                disabled={step === 1}
                className="px-4 py-2.5 rounded-xl border border-slate-800 text-slate-400 hover:text-white disabled:opacity-30 text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto justify-end">
                {!canProceed() && (
                  <span className="text-[11px] font-mono text-amber-400 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-lg">
                    ⚠️ {getStepMissingMessage()}
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => setStep((s) => s + 1)}
                  disabled={!canProceed()}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold text-xs font-mono tracking-wide shadow-md shadow-cyan-500/15 hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
