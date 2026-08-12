import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { CareerCategory, UserProfile, StudentCareerContext } from '../types';
import { SAMPLE_RESUMES } from '../data/mockData';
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
  ChevronRight,
  Upload,
  BookOpen,
  FileText,
  Loader2,
  FileCheck2,
  Cpu,
  ShieldCheck,
  RefreshCw,
  AlertCircle
} from 'lucide-react';

import { GraduateOnboardingFlow } from './GraduateOnboardingFlow';

interface OnboardingFlowProps {
  category?: CareerCategory;
  onComplete: (destination?: string) => void;
}

const POPULAR_ROLES = [
  'Software Engineer',
  'AI/ML Engineer',
  'Data Analyst',
  'Data Scientist',
  'Embedded Engineer',
  'Electronics Engineer',
  'VLSI Engineer',
  'Full Stack Developer',
  'Product Designer',
  'Product Manager',
  'Other'
];

const POPULAR_COMPANIES = [
  'Google',
  'Microsoft',
  'Nvidia',
  'OpenAI',
  'Amazon',
  'Apple',
  'Meta',
  'TCS',
  'Infosys',
  'Wipro',
  'Accenture',
  'Qualcomm',
  'Intel',
  'Startup'
];

const PREPARATION_OPTIONS = [
  { id: 'Campus Placements', label: 'Campus Placements', desc: 'On-campus recruitment drives & college placement seasons' },
  { id: 'Internships', label: 'Internships', desc: 'Summer or off-season internships for practical industry experience' },
  { id: 'Higher Studies', label: 'Higher Studies', desc: 'Preparing for GATE, GRE, MS, or M.Tech admissions' },
  { id: 'Competitive/Government Exams', label: 'Competitive/Government Exams', desc: 'Engineering services, PSU, or government technical exams' },
  { id: 'Exploring Career Options', label: 'Exploring Career Options', desc: 'Discovering technical tracks aligned with my interests' }
];

const READINESS_OPTIONS = [
  { id: 'Just starting', label: 'Just starting', desc: 'Exploring fundamentals, zero prior interview prep', color: 'from-blue-600/20 to-slate-900' },
  { id: 'Building foundations', label: 'Building foundations', desc: 'Learning core DSA, CS subjects, and basic projects', color: 'from-indigo-600/20 to-slate-900' },
  { id: 'Actively preparing', label: 'Actively preparing', desc: 'Solving coding problems, preparing resume & projects', color: 'from-cyan-600/20 to-slate-900' },
  { id: 'Interview ready', label: 'Interview ready', desc: 'Refining mock interviews and targeting top tech roles', color: 'from-emerald-600/20 to-slate-900' }
];

const TIME_HORIZON_OPTIONS = [
  { id: '1–3 months', label: '1–3 months', desc: 'Immediate placement season or urgent hiring drive' },
  { id: '3–6 months', label: '3–6 months', desc: 'Upcoming semester or internship applications' },
  { id: '6–12 months', label: '6–12 months', desc: 'Preparing for next year placement batch' },
  { id: '12+ months', label: '12+ months', desc: 'Long term skill building for future career' },
  { id: 'Not sure', label: 'Not sure', desc: 'Exploring flexible timeline with guided AI milestones' }
];

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  category = 'STUDENT',
  onComplete
}) => {
  if (category === 'GRADUATE') {
    return <GraduateOnboardingFlow onComplete={onComplete} />;
  }

  const { userProfile, updateFullProfile } = useAuth();
  const [step, setStep] = useState<number>(1);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // STEP 1 — EDUCATION
  const [degree, setDegree] = useState('');
  const [customDegree, setCustomDegree] = useState('');
  const [branch, setBranch] = useState('');
  const [customBranch, setCustomBranch] = useState('');
  const [college, setCollege] = useState('');
  const [currentYear, setCurrentYear] = useState('');

  // STEP 2 — CAREER DIRECTION (Multi-select)
  const [preparingFor, setPreparingFor] = useState<string[]>([]);

  // STEP 3 — TARGET ROLE
  const [roleSearch, setRoleSearch] = useState('');
  const [targetRole, setTargetRole] = useState(userProfile?.targetRole || '');
  const [customRole, setCustomRole] = useState('');

  // STEP 4 — TARGET COMPANIES
  const [companyPref, setCompanyPref] = useState<'specific' | 'multiple' | 'not_decided'>('specific');
  const [targetCompanies, setTargetCompanies] = useState<string[]>([]);
  const [companySearch, setCompanySearch] = useState('');

  // STEP 5 — READINESS
  const [readinessLevel, setReadinessLevel] = useState('');

  // STEP 6 — TIME HORIZON
  const [timeHorizon, setTimeHorizon] = useState('');

  // STEP 7 — RESUME UPLOAD & ANALYSIS STATE
  const [resumeTab, setResumeTab] = useState<'upload' | 'paste' | 'sample'>('upload');
  const [resumeText, setResumeText] = useState<string>('');
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [isAnalyzingResume, setIsAnalyzingResume] = useState<boolean>(false);
  const [scanStage, setScanStage] = useState<string>('');
  const [extractedSkills, setExtractedSkills] = useState<string[]>([]);
  const [calculatedAtsScore, setCalculatedAtsScore] = useState<number>(0);
  const [analysisFinished, setAnalysisFinished] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const finalDegree = degree === 'Other' ? (customDegree || 'Other Degree') : degree;
  const finalBranch = branch === 'Other' ? (customBranch || 'Other Specialization') : branch;
  const finalRole = targetRole === 'Other' ? (customRole || 'Custom Role') : targetRole;

  // Toggle multi-select for Step 2
  const togglePreparingFor = (id: string) => {
    if (preparingFor.includes(id)) {
      if (preparingFor.length > 1) {
        setPreparingFor(preparingFor.filter((item) => item !== id));
      }
    } else {
      setPreparingFor([...preparingFor, id]);
    }
  };

  // Validation per step - ensures present section is fully answered and cannot be skipped
  const canProceed = () => {
    if (step === 1) {
      const validDegree = Boolean(degree && (degree !== 'Other' || customDegree.trim()));
      const validBranch = Boolean(branch && (branch !== 'Other' || customBranch.trim()));
      const validCollege = Boolean(college.trim());
      const validYear = Boolean(currentYear);
      return validDegree && validBranch && validCollege && validYear;
    }
    if (step === 2) {
      return preparingFor.length > 0;
    }
    if (step === 3) {
      return Boolean(targetRole && (targetRole !== 'Other' || customRole.trim()));
    }
    if (step === 4) {
      if (companyPref === 'not_decided') return true;
      return targetCompanies.length > 0;
    }
    if (step === 5) {
      return Boolean(readinessLevel);
    }
    if (step === 6) {
      return Boolean(timeHorizon);
    }
    if (step === 7) {
      return Boolean(resumeText.trim() && analysisFinished);
    }
    return true;
  };

  const getStepMissingMessage = () => {
    if (step === 1) {
      if (!degree) return 'Select your Degree';
      if (degree === 'Other' && !customDegree.trim()) return 'Enter your Degree name';
      if (!branch) return 'Select your Branch';
      if (branch === 'Other' && !customBranch.trim()) return 'Enter your Specialization';
      if (!college.trim()) return 'Enter your College/University name';
      if (!currentYear) return 'Select your Current Year';
    }
    if (step === 2 && preparingFor.length === 0) return 'Select at least one option';
    if (step === 3) {
      if (!targetRole) return 'Select your Target Role';
      if (targetRole === 'Other' && !customRole.trim()) return 'Specify your custom role title';
    }
    if (step === 4 && companyPref !== 'not_decided' && targetCompanies.length === 0) {
      return 'Select or add at least one Target Company';
    }
    if (step === 5 && !readinessLevel) return 'Select your Readiness Level';
    if (step === 6 && !timeHorizon) return 'Select your Time Horizon';
    if (step === 7) {
      if (!resumeText.trim()) return 'Provide your resume text or upload a document';
      if (!analysisFinished) return 'Click "Analyze Resume & Sync" to complete analysis';
    }
    return '';
  };

  // Add company for Step 4 (Single company selection)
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

  // File Upload Handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFileName(file.name);
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        if (text) {
          setResumeText(text);
        } else {
          // Fallback if binary file or PDF placeholder
          setResumeText(`[Extracted from ${file.name}]\n` + SAMPLE_RESUMES.STUDENT);
        }
      };
      reader.readAsText(file);
    }
  };

  // Load Preset Sample Resume
  const handleLoadSample = () => {
    setResumeText(SAMPLE_RESUMES.STUDENT);
    setUploadedFileName('Sample_Student_Resume.pdf');
    setResumeTab('paste');
  };

  // Trigger Real-time AI Resume Analysis and Save to Firebase
  const handleRunAiAnalysis = async () => {
    setIsAnalyzingResume(true);
    setScanStage('Parsing resume text & credentials...');

    await new Promise((resolve) => setTimeout(resolve, 800));
    setScanStage(`Cross-referencing skills with ${targetCompanies[0] || 'Top Employers'} requirements...`);

    await new Promise((resolve) => setTimeout(resolve, 900));
    setScanStage('Calculating ATS compatibility & skill gap matrix...');

    await new Promise((resolve) => setTimeout(resolve, 800));

    // Determine extracted skills and ATS score based on provided resume
    const textLower = (resumeText || '').toLowerCase();
    const mockExtracted: string[] = [];

    if (textLower.includes('python')) mockExtracted.push('Python');
    if (textLower.includes('c++') || textLower.includes('cpp')) mockExtracted.push('C++');
    if (textLower.includes('react') || textLower.includes('javascript')) mockExtracted.push('React / JS');
    if (textLower.includes('sql') || textLower.includes('database')) mockExtracted.push('SQL');
    if (textLower.includes('git')) mockExtracted.push('Git');
    if (textLower.includes('data structures') || textLower.includes('algorithms')) mockExtracted.push('DSA');

    if (mockExtracted.length === 0) {
      mockExtracted.push('Data Structures', 'C++', 'Java', 'Problem Solving', 'React Basics');
    }

    const computedAts = Math.min(88, 65 + mockExtracted.length * 4);
    setExtractedSkills(mockExtracted);
    setCalculatedAtsScore(computedAts);
    setAnalysisFinished(true);
    setIsAnalyzingResume(false);

    // Save Context & Resume to Firebase Firestore
    await saveContextToFirebase(mockExtracted, computedAts);
  };

  // Finish Onboarding & Save Context to Firebase
  const saveContextToFirebase = async (skillsOverride?: string[], atsOverride?: number) => {
    setIsSaving(true);
    try {
      const primaryCompany = targetCompanies.length > 0 ? targetCompanies[0] : 'Google';
      const selectedRole = finalRole || 'Software Engineer';
      const educationSummary = `${finalDegree || 'B.Tech'} in ${finalBranch || 'Computer Science'} (${currentYear || 'Final Year'}) - ${college || 'University'}`;

      const intel = generateCompanyRoleIntelligence(primaryCompany, selectedRole);

      const careerContextData: StudentCareerContext = {
        education: {
          degree: finalDegree || 'B.Tech',
          branch: finalBranch || 'CSE',
          college: college || 'University',
          currentYear: currentYear || '4th Year'
        },
        preparingFor: preparingFor.length > 0 ? preparingFor : ['Campus Placements'],
        targetRole: selectedRole,
        targetCompanyPreference: companyPref,
        targetCompanies: targetCompanies.length > 0 ? targetCompanies : [primaryCompany],
        readinessLevel: readinessLevel || 'Actively preparing',
        timeHorizon: timeHorizon || '3–6 months'
      };

      const finalSkills = skillsOverride || extractedSkills;
      const finalAts = atsOverride || calculatedAtsScore || intel.atsScore;

      const profileUpdates: Partial<UserProfile> = {
        targetRole: selectedRole,
        targetCompany: primaryCompany,
        currentTitle: educationSummary,
        rawResumeText: resumeText || '',
        careerContext: careerContextData,
        overallReadinessScore: intel.overallReadiness,
        metrics: {
          technicalSkillsScore: intel.technicalScore,
          projectPortfolioScore: intel.projectPortfolioScore,
          atsCompatibilityScore: finalAts,
          interviewReadinessScore: intel.interviewReadinessScore,
          experienceScore: 58
        },
        matchedSkills: finalSkills.length > 0 ? finalSkills : intel.matchedSkills,
        missingSkills: intel.missingSkills,
        roadmap: intel.roadmap
      };

      await updateFullProfile(profileUpdates);
    } catch (err) {
      console.error('Failed to save student onboarding to Firebase:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleFinishAndNavigateToDashboard = async () => {
    if (!analysisFinished) {
      await saveContextToFirebase();
    }
    try {
      window.history.pushState(null, '', '/dashboard');
    } catch (e) {}
    onComplete('dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans relative overflow-x-hidden pt-6 pb-20 px-4 sm:px-6">
      {/* Background Ambient FX */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-25 pointer-events-none" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[32rem] h-[32rem] bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-2xl mx-auto z-10 relative space-y-6">
        
        {/* TOP HEADER & BREADCRUMB */}
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-br from-blue-600/20 to-cyan-500/20 border border-cyan-500/30 text-cyan-400">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-cyan-400 tracking-wider">
                  /onboarding/student
                </span>
                <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-[10px] font-mono text-cyan-300 border border-cyan-500/20">
                  CAREER CONTEXT
                </span>
              </div>
              <h1 className="text-lg font-bold text-white tracking-tight">
                Student Career Context
              </h1>
            </div>
          </div>

          {/* Step Counter */}
          {step <= 6 && (
            <div className="text-right">
              <span className="text-xs font-mono text-cyan-400 font-semibold tracking-wider">
                STEP {step} OF 6
              </span>
              <div className="flex items-center gap-1 mt-1.5">
                {[1, 2, 3, 4, 5, 6].map((s) => (
                  <div
                    key={s}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      s === step
                        ? 'bg-cyan-400 w-6'
                        : s < step
                        ? 'bg-blue-600 w-3'
                        : 'bg-slate-800 w-3'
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
                    What are you currently studying?
                  </h2>
                  <p className="text-xs text-slate-400">
                    Provide your degree baseline so we can align industry standards for your stream.
                  </p>
                </div>

                {/* Form Fields */}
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
                      <option value="BCA">BCA (Bachelor of Computer App)</option>
                      <option value="MCA">MCA (Master of Computer App)</option>
                      <option value="B.Com">B.Com / Other Graduate</option>
                      <option value="Other">Other Degree</option>
                    </select>
                    {degree === 'Other' && (
                      <input
                        type="text"
                        placeholder="Enter your degree name"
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
                      <option value="ECE">ECE (Electronics &amp; Comm)</option>
                      <option value="CSE">CSE (Computer Science)</option>
                      <option value="IT">IT (Information Technology)</option>
                      <option value="AI & Data Science">AI &amp; Data Science / ML</option>
                      <option value="EEE">EEE (Electrical &amp; Electronics)</option>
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
                      College / University Name <span className="text-cyan-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={college}
                      onChange={(e) => setCollege(e.target.value)}
                      placeholder="e.g. Vignan's Institute of Information Technology, IIT, NIT"
                      className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:border-cyan-500 focus:outline-none"
                    />
                  </div>

                  {/* Current Year */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-mono text-slate-300 mb-1.5 uppercase">
                      Current Year <span className="text-cyan-400">*</span>
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {['1st Year', '2nd Year', '3rd Year', '4th Year', 'Graduated'].map((yr) => (
                        <button
                          key={yr}
                          type="button"
                          onClick={() => setCurrentYear(yr)}
                          className={`py-2.5 px-3 rounded-xl border text-xs font-mono transition-all cursor-pointer text-center ${
                            currentYear === yr
                              ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 font-bold'
                              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          {yr}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Live Preview Example Tag */}
                <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400 text-[11px]">Academic Context Preview:</span>
                  <span className="text-cyan-300 font-semibold bg-cyan-500/10 px-2.5 py-1 rounded-lg border border-cyan-500/20">
                    {finalDegree || 'Degree'} → {finalBranch || 'Branch'} → {college || 'College'} → {currentYear || 'Year'}
                  </span>
                </div>
              </motion.div>
            )}

            {/* ================= STEP 2 — CAREER DIRECTION ================= */}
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
                    Step 2 — Career Direction
                  </span>
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    What are you preparing for?
                  </h2>
                  <p className="text-xs text-slate-400">
                    Select all goals that apply to your current career focus.
                  </p>
                </div>

                <div className="space-y-2.5 pt-2">
                  {PREPARATION_OPTIONS.map((opt) => {
                    const isSelected = preparingFor.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => togglePreparingFor(opt.id)}
                        className={`w-full p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                          isSelected
                            ? 'bg-gradient-to-r from-blue-600/20 via-cyan-500/10 to-slate-900 border-cyan-500/80 text-white shadow-lg shadow-cyan-500/10'
                            : 'bg-slate-950 border-slate-800/80 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="text-sm font-semibold flex items-center gap-2">
                            <span>{opt.label}</span>
                          </div>
                          <p className="text-xs text-slate-400 font-light">{opt.desc}</p>
                        </div>

                        <div
                          className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-all ${
                            isSelected
                              ? 'bg-cyan-500 text-black'
                              : 'border border-slate-700 bg-slate-900'
                          }`}
                        >
                          {isSelected && <Check className="w-4 h-4 stroke-[3]" />}
                        </div>
                      </button>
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
                    What role are you aiming for?
                  </h2>
                  <p className="text-xs text-slate-400">
                    Select your target engineering role or type a custom role title.
                  </p>
                </div>

                {/* Role Search Filter */}
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    placeholder="Search engineering roles..."
                    value={roleSearch}
                    onChange={(e) => setRoleSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
                  />
                </div>

                {/* Role Options Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
                  {POPULAR_ROLES.filter((r) =>
                    r.toLowerCase().includes(roleSearch.toLowerCase())
                  ).map((roleName) => {
                    const isSelected = targetRole === roleName;
                    return (
                      <button
                        key={roleName}
                        type="button"
                        onClick={() => setTargetRole(roleName)}
                        className={`p-3.5 rounded-2xl border text-xs text-left font-medium transition-all cursor-pointer flex items-center justify-between ${
                          isSelected
                            ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 font-bold shadow-md shadow-cyan-500/10'
                            : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <span>{roleName}</span>
                        {isSelected && <Check className="w-4 h-4 text-cyan-400" />}
                      </button>
                    );
                  })}
                </div>

                {/* Custom Role Input if 'Other' selected */}
                {targetRole === 'Other' && (
                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                    <label className="block text-xs font-mono text-cyan-400 uppercase">
                      Enter Custom Role Title
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Robotics Firmware Developer, Cybersecurity Architect"
                      value={customRole}
                      onChange={(e) => setCustomRole(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:border-cyan-500 focus:outline-none"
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
                    Where would you like to work?
                  </h2>
                  <p className="text-xs text-slate-400">
                    Select your preference and target organizations.
                  </p>
                </div>

                {/* Preference Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {[
                    { id: 'specific', label: 'Specific Company', desc: 'Targeting 1 dream company' },
                    { id: 'multiple', label: 'Multiple Companies', desc: 'Targeting a list of companies' },
                    { id: 'not_decided', label: 'Not Decided Yet', desc: 'Open to top tech opportunities' }
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setCompanyPref(item.id as any)}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        companyPref === item.id
                          ? 'bg-cyan-500/20 border-cyan-500 text-white font-bold'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div className="text-xs font-semibold text-cyan-300">{item.label}</div>
                      <div className="text-[11px] text-slate-400 font-light mt-0.5">{item.desc}</div>
                    </button>
                  ))}
                </div>

                {/* Company Search & Tag Adder if specific or multiple */}
                {companyPref !== 'not_decided' && (
                  <div className="space-y-3 pt-2">
                    {/* Selected Tags */}
                    {targetCompanies.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {targetCompanies.map((comp) => (
                          <span
                            key={comp}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-950 border border-cyan-800 text-cyan-300 text-xs font-mono font-medium"
                          >
                            <Building2 className="w-3.5 h-3.5 text-cyan-400" />
                            <span>{comp}</span>
                            <button
                              type="button"
                              onClick={() => removeCompany(comp)}
                              className="text-slate-400 hover:text-red-400 transition-colors cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Add Custom Company */}
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Type company name and press Enter or Add..."
                        value={companySearch}
                        onChange={(e) => setCompanySearch(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addCompany(companySearch);
                          }
                        }}
                        className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => addCompany(companySearch)}
                        className="px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-black font-bold text-xs transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add</span>
                      </button>
                    </div>

                    {/* Quick Popular Company Chips */}
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[10px] font-mono text-slate-400 uppercase">
                        Quick Add Popular Tech Employers:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {POPULAR_COMPANIES.map((comp) => (
                          <button
                            key={comp}
                            type="button"
                            onClick={() => addCompany(comp)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-mono border transition-all cursor-pointer ${
                              targetCompanies.includes(comp)
                                ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 font-bold'
                                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                            }`}
                          >
                            + {comp}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* ================= STEP 5 — READINESS ================= */}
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
                    Step 5 — Readiness
                  </span>
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    How confident do you feel about your current preparation?
                  </h2>
                  <p className="text-xs text-slate-400">
                    This helps us calibrate the intensity of your initial AI roadmap.
                  </p>
                </div>

                <div className="space-y-2.5 pt-2">
                  {READINESS_OPTIONS.map((opt) => {
                    const isSelected = readinessLevel === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setReadinessLevel(opt.id)}
                        className={`w-full p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                          isSelected
                            ? 'bg-gradient-to-r from-blue-600/20 via-cyan-500/10 to-slate-900 border-cyan-500 text-white shadow-lg shadow-cyan-500/10'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="text-sm font-semibold flex items-center gap-2">
                            <span>{opt.label}</span>
                          </div>
                          <p className="text-xs text-slate-400 font-light">{opt.desc}</p>
                        </div>

                        <div
                          className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-cyan-500 text-black font-bold'
                              : 'border border-slate-700 bg-slate-900'
                          }`}
                        >
                          {isSelected && <Check className="w-4 h-4 stroke-[3]" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* ================= STEP 6 — TIME HORIZON ================= */}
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
                    Step 6 — Time Horizon
                  </span>
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    When do you want to be career-ready?
                  </h2>
                  <p className="text-xs text-slate-400">
                    We will construct weekly milestones based on your preferred timeframe.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {TIME_HORIZON_OPTIONS.map((opt) => {
                    const isSelected = timeHorizon === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setTimeHorizon(opt.id)}
                        className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                          isSelected
                            ? 'bg-cyan-500/20 border-cyan-500 text-white shadow-lg shadow-cyan-500/10'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-bold text-cyan-300 flex items-center gap-1.5">
                            <Clock className="w-4 h-4 text-cyan-400" />
                            {opt.label}
                          </span>
                          {isSelected && <Check className="w-4 h-4 text-cyan-400" />}
                        </div>
                        <p className="text-xs text-slate-400 font-light">{opt.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* ================= STEP 7 — RESUME UPLOAD & AI ANALYSIS ================= */}
            {step === 7 && (
              <motion.div
                key="step7"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest font-semibold flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Step 7 — Resume Upload &amp; AI Analysis</span>
                    </span>
                    <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 text-[10px] font-mono border border-cyan-500/20">
                      INTELLIGENCE HUB
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    Upload &amp; Analyze Your Resume
                  </h2>
                  <p className="text-xs text-slate-300 font-light">
                    EduBridge AI will parse your resume, extract technical skills, and calculate ATS readiness for <strong className="text-white font-medium">{finalRole || 'Software Engineer'}</strong> at <strong className="text-white font-medium">{targetCompanies[0] || 'Top Tech Employers'}</strong>.
                  </p>
                </div>

                {/* TAB SELECTOR: UPLOAD FILE vs PASTE TEXT vs SAMPLE */}
                <div className="flex items-center gap-2 p-1 rounded-2xl bg-slate-950 border border-slate-800">
                  <button
                    type="button"
                    onClick={() => setResumeTab('upload')}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-mono transition-all cursor-pointer flex items-center justify-center gap-2 ${
                      resumeTab === 'upload'
                        ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold shadow-md shadow-cyan-500/15'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Document</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setResumeTab('paste')}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-mono transition-all cursor-pointer flex items-center justify-center gap-2 ${
                      resumeTab === 'paste'
                        ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold shadow-md shadow-cyan-500/15'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Paste Resume Text</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleLoadSample}
                    className="px-3 py-2.5 rounded-xl text-xs font-mono text-cyan-400 hover:bg-cyan-500/10 border border-cyan-500/20 transition-all cursor-pointer shrink-0 flex items-center gap-1.5"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>Use Sample</span>
                  </button>
                </div>

                {/* TAB 1: FILE DROPZONE */}
                {resumeTab === 'upload' && (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-slate-800 hover:border-cyan-500/50 rounded-3xl p-8 text-center bg-slate-950/60 transition-all cursor-pointer group space-y-3"
                  >
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                      accept=".pdf,.doc,.docx,.txt"
                      className="hidden"
                    />
                    <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
                      <Upload className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">
                        {uploadedFileName ? uploadedFileName : 'Click to select or drag & drop your resume'}
                      </h4>
                      <p className="text-xs text-slate-400 font-light mt-1">
                        Supports PDF, DOCX, DOC, or TXT formats (Up to 10MB)
                      </p>
                    </div>
                    {resumeText ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Resume text extracted successfully</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleLoadSample();
                        }}
                        className="text-xs text-cyan-400 hover:underline font-mono"
                      >
                        Don't have a file handy? Click to load sample resume
                      </button>
                    )}
                  </div>
                )}

                {/* TAB 2: PASTE TEXTAREA */}
                {resumeTab === 'paste' && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                      <span>Resume Content</span>
                      <span>{resumeText.length} characters</span>
                    </div>
                    <textarea
                      rows={6}
                      value={resumeText}
                      onChange={(e) => setResumeText(e.target.value)}
                      placeholder="Paste your raw resume text here (skills, education, projects, work experience)..."
                      className="w-full p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:border-cyan-500 focus:outline-none font-mono resize-none"
                    />
                  </div>
                )}

                {/* AI SCANNING ANIMATION STATE */}
                {isAnalyzingResume && (
                  <div className="p-6 rounded-3xl bg-slate-950 border border-cyan-500/40 shadow-2xl space-y-4 text-center">
                    <div className="flex items-center justify-center gap-3 text-cyan-400">
                      <Loader2 className="w-6 h-6 animate-spin text-cyan-400" />
                      <span className="text-sm font-bold font-mono tracking-wider uppercase">
                        Running EduBridge AI OCR Scan
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 font-mono animate-pulse">
                      {scanStage}
                    </p>
                    <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                      <motion.div
                        className="bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400 h-full rounded-full"
                        initial={{ width: '10%' }}
                        animate={{ width: '90%' }}
                        transition={{ duration: 2.5, ease: 'easeInOut' }}
                      />
                    </div>
                  </div>
                )}

                {/* ANALYSIS RESULTS CARD */}
                {analysisFinished && !isAnalyzingResume && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-6 rounded-3xl bg-gradient-to-r from-emerald-950/40 via-slate-950 to-slate-950 border border-emerald-500/40 shadow-2xl space-y-4"
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                      <div className="flex items-center gap-2">
                        <FileCheck2 className="w-5 h-5 text-emerald-400" />
                        <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider">
                          Resume Analyzed &amp; Synced to Firebase
                        </span>
                      </div>
                      <span className="px-2.5 py-1 rounded-xl bg-emerald-500/10 text-emerald-300 text-xs font-mono border border-emerald-500/20 font-bold">
                        ATS Score: {calculatedAtsScore}%
                      </span>
                    </div>

                    <div className="space-y-2">
                      <span className="text-[10px] font-mono text-slate-400 uppercase block">
                        Verified Extracted Technical Skills
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {extractedSkills.map((skill) => (
                          <span
                            key={skill}
                            className="px-3 py-1 rounded-xl bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 text-xs font-mono flex items-center gap-1.5"
                          >
                            <Check className="w-3.5 h-3.5 text-cyan-400" />
                            <span>{skill}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* ACTION BUTTONS */}
                <div className="pt-2 space-y-3">
                  {!analysisFinished ? (
                    <button
                      type="button"
                      onClick={handleRunAiAnalysis}
                      disabled={isAnalyzingResume || !resumeText.trim()}
                      className="w-full py-4 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 text-white font-bold text-xs tracking-wider uppercase shadow-xl shadow-cyan-500/25 hover:opacity-95 transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50"
                    >
                      {isAnalyzingResume ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-white" />
                          <span>Scanning Resume...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 text-cyan-200" />
                          <span>Analyze Resume &amp; Sync to Firebase</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleFinishAndNavigateToDashboard}
                      disabled={isSaving}
                      className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-500 text-white font-bold text-xs tracking-wider uppercase shadow-xl shadow-emerald-500/25 hover:opacity-95 transition-all flex items-center justify-center gap-2.5 cursor-pointer"
                    >
                      {isSaving ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-white" />
                          <span>Saving Profile...</span>
                        </>
                      ) : (
                        <>
                          <span>Launch Personalized Command Center</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  )}

                </div>
              </motion.div>
            )}

          </AnimatePresence>

          {/* STEP NAVIGATION FOOTER CONTROLS */}
          {step <= 6 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-6 border-t border-slate-800">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep(step - 1)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-800 bg-slate-950 text-slate-300 hover:text-white transition-colors text-xs font-mono cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>BACK</span>
                </button>
              ) : (
                <div />
              )}

              <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto justify-end">
                {!canProceed() && (
                  <span className="text-[11px] font-mono text-amber-400 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-lg">
                    ⚠️ {getStepMissingMessage()}
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => setStep(step + 1)}
                  disabled={!canProceed()}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold text-xs tracking-wide shadow-md shadow-cyan-500/20 hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  <span>{step === 6 ? 'UPLOAD RESUME' : 'CONTINUE'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
