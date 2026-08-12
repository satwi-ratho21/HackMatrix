import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import {
  analyzeResumeStructuredAPI,
  StructuredResumeAnalysisResult
} from '../services/aiService';
import {
  saveResumeMetadataToFirestore
} from '../services/resumeAnalysisService';
import {
  FileText,
  Upload,
  Sparkles,
  Trash2,
  RefreshCw,
  Building2,
  Target,
  CheckCircle2,
  AlertTriangle,
  Layers,
  BarChart3,
  Search,
  FileCode,
  ShieldCheck,
  CheckCircle,
  HelpCircle,
  Zap,
  ArrowRight,
  Eye,
  Loader2,
  Award,
  ChevronRight,
  FileCheck2,
  Lightbulb,
  X,
  Code2,
  Briefcase,
  AlertCircle,
  TrendingUp,
  UserCheck,
  Info
} from 'lucide-react';
import { CareerCategory } from '../types';

interface ResumeAnalyzerProps {
  onNavigateNext?: (destination: string) => void;
}

export const ResumeAnalyzer: React.FC<ResumeAnalyzerProps> = ({ onNavigateNext }) => {
  const { currentUser, userProfile } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // File & Text State
  const [file, setFile] = useState<File | null>(null);
  const [fileSnippet, setFileSnippet] = useState<string>('');
  const [resumeText, setResumeText] = useState<string>(userProfile?.rawResumeText || '');
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Form Inputs
  const [targetCompany, setTargetCompany] = useState<string>(
    userProfile?.targetCompany || 'Google'
  );
  const [targetRole, setTargetRole] = useState<string>(
    userProfile?.targetRole || 'Software Engineer'
  );
  const [jobDescription, setJobDescription] = useState<string>(
    'Looking for a software engineer with expertise in system design, data structures, backend microservices, and modern frameworks.'
  );
  const [currentSkills, setCurrentSkills] = useState<string>(
    userProfile?.matchedSkills?.join(', ') || 'Python, JavaScript, React, Node.js, SQL, Git'
  );
  const [category, setCategory] = useState<CareerCategory>(
    userProfile?.category || 'STUDENT'
  );

  // Analysis Execution State
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<StructuredResumeAnalysisResult | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [firestoreSavedId, setFirestoreSavedId] = useState<string | null>(null);

  // Active Tab State for Analysis Results
  const [activeTab, setActiveTab] = useState<'strengths' | 'keywords' | 'technical' | 'soft' | 'recommendations' | 'priority'>('strengths');

  // Handle File Upload Selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      processFile(selectedFile);
    }
  };

  // Process Document File (PDF / DOCX)
  const processFile = (selectedFile: File) => {
    setUploadError(null);
    const fileName = selectedFile.name.toLowerCase();
    const isPdf = fileName.endsWith('.pdf') || selectedFile.type === 'application/pdf';
    const isDocx =
      fileName.endsWith('.docx') ||
      fileName.endsWith('.doc') ||
      selectedFile.type.includes('word') ||
      selectedFile.type.includes('officedocument');

    if (!isPdf && !isDocx) {
      setUploadError('Invalid file format. Please upload a PDF or DOCX file.');
      return;
    }

    if (selectedFile.size > 12 * 1024 * 1024) {
      setUploadError('File size exceeds 12MB limit.');
      return;
    }

    setFile(selectedFile);

    const reader = new FileReader();
    reader.onload = (evt) => {
      const content = evt.target?.result as string;
      if (content) {
        const cleaned = content.replace(/[^\x20-\x7E\n]/g, ' ').substring(0, 1000);
        setFileSnippet(cleaned);
        if (!resumeText) {
          setResumeText(cleaned);
        }
      }
    };
    reader.readAsText(selectedFile);
  };

  // Drag and Drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      processFile(droppedFile);
    }
  };

  const handleDeleteFile = () => {
    setFile(null);
    setFileSnippet('');
    setAnalysisResult(null);
    setFirestoreSavedId(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Trigger Gemini Analysis
  const handleAnalyzeResume = async () => {
    const contentToAnalyze = fileSnippet || resumeText || `Candidate applying for ${targetRole} at ${targetCompany}`;
    if (!contentToAnalyze.trim()) {
      setUploadError('Please upload a resume or paste text before analyzing.');
      return;
    }

    setIsAnalyzing(true);
    setUploadError(null);
    setAnalysisError(null);

    try {
      const result = await analyzeResumeStructuredAPI({
        resumeText: contentToAnalyze,
        targetCompany,
        targetRole,
        jobDescription,
        currentSkills,
        category
      });

      setAnalysisResult(result);

      // Save metadata to Firestore
      try {
        const savedDocId = await saveResumeMetadataToFirestore(
          currentUser?.uid || 'guest',
          file ? file.name : 'Resume.pdf',
          file ? file.size : 102400,
          file ? file.type || 'application/pdf' : 'application/pdf',
          targetCompany,
          targetRole,
          {
            id: 'res_' + Date.now(),
            atsMatchScore: result.atsScore,
            profileFit: {
              level: result.profileFitScore >= 80 ? 'Strong Match' : result.profileFitScore >= 60 ? 'Moderate Fit' : 'Needs Optimization',
              summary: `AI-estimated profile fit: ${result.profileFitScore}/100.`,
              categoryTier: 'Evaluated Candidate',
              scoreBreakdown: {
                keywordDensityScore: result.atsScore,
                skillsMatchScore: result.profileFitScore,
                formattingAtsScore: Math.min(100, result.atsScore + 5),
                experienceRelevanceScore: result.profileFitScore
              }
            },
            missingKeywords: result.missingKeywords.map(k => ({
              keyword: k.keyword,
              importance: 'Essential' as const,
              category: 'Tools' as const
            })),
            missingSkills: result.technicalSkillGaps.map(s => ({
              skill: s.skill,
              severity: 'Critical' as const,
              reason: s.details
            })),
            resumeStrengths: result.strengths.map(s => ({
              title: s.item,
              description: s.evidence
            })),
            improvementSuggestions: result.recommendations.map(r => ({
              section: 'Experience' as const,
              action: r,
              example: 'Update project descriptions with metrics'
            }))
          }
        );
        setFirestoreSavedId(savedDocId);
      } catch (fsErr) {
        console.warn('Firestore resume metadata saving warning:', fsErr);
      }
    } catch (err: any) {
      console.error('Error in handleAnalyzeResume:', err);
      setAnalysisError(err?.message || 'An error occurred during Gemini analysis. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      
      {/* HEADER SECTION */}
      <div className="space-y-3 border-b border-slate-800 pb-6">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-mono font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>EduBridge Gemini AI Service</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
          AI Resume &amp; Role Fit Diagnostic
        </h1>
        <p className="text-slate-400 text-sm sm:text-base max-w-3xl font-light leading-relaxed">
          Upload or paste your resume text to trigger server-side Gemini AI analysis against target company, role expectations, and job descriptions.
        </p>
      </div>

      {/* INPUT FORM: RESUME + TARGET DETAILS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: RESUME FILE UPLOAD & TEXT (7 COLS) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <label className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <FileText className="w-4 h-4 text-cyan-400" />
                <span>Resume Document &amp; Raw Content</span>
              </label>
              <span className="text-[10px] font-mono text-slate-400">
                PDF or DOCX (Max 12MB)
              </span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.doc,application/pdf"
              onChange={handleFileChange}
              className="hidden"
            />

            {uploadError && (
              <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{uploadError}</span>
              </div>
            )}

            {!file ? (
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-8 sm:p-10 text-center transition-all cursor-pointer group flex flex-col items-center justify-center space-y-3 ${
                  isDragOver
                    ? 'border-cyan-400 bg-cyan-500/10 scale-[1.01]'
                    : 'border-slate-700/80 hover:border-cyan-500/50 bg-slate-950/60 hover:bg-slate-900/80'
                }`}
              >
                <div className="p-3.5 rounded-2xl bg-slate-800/80 text-cyan-400 group-hover:bg-cyan-500/20 group-hover:scale-110 transition-all shadow-lg">
                  <Upload className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                    Click to upload or drag &amp; drop resume file
                  </p>
                  <p className="text-xs text-slate-400 font-light">
                    Supports PDF and DOCX files
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-slate-950/90 border border-cyan-500/30 space-y-3 shadow-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                      <FileCode className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white truncate max-w-xs">
                        {file.name}
                      </h4>
                      <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Loaded &amp; Ready
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={handleDeleteFile}
                    className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-mono border border-rose-500/20 flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            )}

            {/* TEXTAREA FOR DIRECT TEXT EDITING / ENTRY */}
            <div className="space-y-1.5 pt-2">
              <label className="block text-xs font-mono text-slate-300 uppercase font-semibold">
                Resume Content Text
              </label>
              <textarea
                rows={5}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste or edit raw resume text here (education, technical skills, projects, work experience)..."
                className="w-full p-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:border-cyan-500 focus:outline-none font-mono resize-none"
              />
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: TARGET COMPANY, ROLE, JOB DESC, SKILLS & CATEGORY (5 COLS) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
            <div className="pb-3 border-b border-slate-800">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <Target className="w-4 h-4 text-cyan-400" />
                <span>Target Career Context</span>
              </span>
            </div>

            {/* TARGET COMPANY */}
            <div className="space-y-1">
              <label className="block text-[11px] font-mono text-slate-300 uppercase font-semibold">
                Target Company
              </label>
              <input
                type="text"
                value={targetCompany}
                onChange={(e) => setTargetCompany(e.target.value)}
                placeholder="e.g. Google, Microsoft, Meta"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-cyan-500 font-semibold"
              />
            </div>

            {/* TARGET ROLE */}
            <div className="space-y-1">
              <label className="block text-[11px] font-mono text-slate-300 uppercase font-semibold">
                Target Role
              </label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g. Software Engineer, AI Engineer"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-cyan-500 font-semibold"
              />
            </div>

            {/* CAREER CATEGORY */}
            <div className="space-y-1">
              <label className="block text-[11px] font-mono text-slate-300 uppercase font-semibold">
                Career Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CareerCategory)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-cyan-500 font-semibold cursor-pointer"
              >
                <option value="STUDENT">Student / Campus Applicant</option>
                <option value="GRADUATE">Recent Graduate</option>
                <option value="WORKING_PROFESSIONAL">Working Professional</option>
                <option value="CAREER_SWITCHER">Career Switcher</option>
              </select>
            </div>

            {/* CURRENT DECLARED SKILLS */}
            <div className="space-y-1">
              <label className="block text-[11px] font-mono text-slate-300 uppercase font-semibold">
                Current Declared Skills
              </label>
              <input
                type="text"
                value={currentSkills}
                onChange={(e) => setCurrentSkills(e.target.value)}
                placeholder="e.g. Python, React, Node.js, SQL, Docker"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-cyan-500 font-semibold"
              />
            </div>

            {/* JOB DESCRIPTION */}
            <div className="space-y-1">
              <label className="block text-[11px] font-mono text-slate-300 uppercase font-semibold">
                Job Description / Role Requirements
              </label>
              <textarea
                rows={3}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste key responsibilities or requirements from the job posting..."
                className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono resize-none"
              />
            </div>

            {/* MAIN SUBMIT BUTTON */}
            <div className="pt-2">
              <button
                onClick={handleAnalyzeResume}
                disabled={isAnalyzing}
                className={`w-full py-3.5 px-6 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all duration-300 cursor-pointer flex items-center justify-center space-x-2.5 shadow-xl ${
                  isAnalyzing
                    ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:via-indigo-500 hover:to-cyan-400 text-white shadow-cyan-500/20 hover:scale-[1.01] border border-cyan-400/30'
                }`}
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-cyan-300" />
                    <span>Analyzing Resume with Gemini AI...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-cyan-300 animate-pulse" />
                    <span>Analyze Resume with Gemini AI</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ERROR MESSAGE DISPLAY */}
      {analysisError && (
        <div className="p-5 rounded-3xl bg-rose-500/10 border border-rose-500/30 text-rose-200 flex items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <AlertCircle className="w-6 h-6 text-rose-400 shrink-0" />
            <div>
              <h4 className="text-sm font-bold text-white">Analysis Request Error</h4>
              <p className="text-xs text-rose-300 font-light">{analysisError}</p>
            </div>
          </div>
          <button
            onClick={handleAnalyzeResume}
            className="px-4 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-white text-xs font-mono border border-rose-500/40 cursor-pointer"
          >
            Retry Analysis
          </button>
        </div>
      )}

      {/* LOADING STATE */}
      {isAnalyzing && (
        <div className="p-12 rounded-3xl bg-slate-900/80 border border-cyan-500/30 text-center space-y-6 max-w-2xl mx-auto shadow-2xl">
          <div className="relative w-20 h-20 mx-auto">
            <div className="absolute inset-0 rounded-full border-4 border-cyan-500/20 border-t-cyan-400 animate-spin" />
            <div className="absolute inset-2 rounded-full border-4 border-indigo-500/20 border-b-indigo-400 animate-spin" style={{ animationDirection: 'reverse' }} />
            <Sparkles className="w-8 h-8 text-cyan-400 absolute inset-0 m-auto animate-pulse" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-white">
              Running Server-Side Gemini AI Analysis
            </h3>
            <p className="text-xs font-mono text-cyan-400">
              Evaluating resume text against {targetRole} @ {targetCompany}...
            </p>
          </div>
        </div>
      )}

      {/* RESULTS DISPLAY */}
      {analysisResult && !isAnalyzing && (
        <div className="space-y-8 animate-fadeIn">
          
          {/* FIRESTORE NOTIFICATION */}
          {firestoreSavedId && (
            <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Resume analysis metadata stored in Firestore</span>
              </div>
              <span className="font-mono text-[10px] text-emerald-400/80 bg-emerald-500/20 px-2.5 py-0.5 rounded">
                Doc ID: {firestoreSavedId}
              </span>
            </div>
          )}

          {/* TOP METRIC GAUGES: ATS SCORE & AI-ESTIMATED PROFILE FIT */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* ATS MATCH SCORE CARD */}
            <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border border-cyan-500/30 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-cyan-400" />
                  <span>ATS Match Score</span>
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  Keyword Alignment
                </span>
              </div>

              <div className="flex items-center justify-center py-2">
                <div className="relative flex items-center justify-center">
                  <svg className="w-32 h-32 transform -rotate-90">
                    <circle cx="64" cy="64" r="54" stroke="currentColor" strokeWidth="10" className="text-slate-800" fill="transparent" />
                    <circle
                      cx="64"
                      cy="64"
                      r="54"
                      stroke="currentColor"
                      strokeWidth="10"
                      strokeDasharray={339}
                      strokeDashoffset={339 - (339 * analysisResult.atsScore) / 100}
                      className="text-cyan-400 transition-all duration-1000 ease-out"
                      strokeLinecap="round"
                      fill="transparent"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className="text-3xl font-black text-white">{analysisResult.atsScore}%</span>
                    <span className="text-[9px] font-mono text-cyan-300 uppercase font-semibold">ATS Density</span>
                  </div>
                </div>
              </div>
            </div>

            {/* AI-ESTIMATED PROFILE FIT CARD */}
            <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border border-indigo-500/30 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <Award className="w-4 h-4 text-indigo-400" />
                  <span>AI-estimated profile fit</span>
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  Role Alignment
                </span>
              </div>

              <div className="flex items-center justify-center py-2">
                <div className="relative flex items-center justify-center">
                  <svg className="w-32 h-32 transform -rotate-90">
                    <circle cx="64" cy="64" r="54" stroke="currentColor" strokeWidth="10" className="text-slate-800" fill="transparent" />
                    <circle
                      cx="64"
                      cy="64"
                      r="54"
                      stroke="currentColor"
                      strokeWidth="10"
                      strokeDasharray={339}
                      strokeDashoffset={339 - (339 * analysisResult.profileFitScore) / 100}
                      className="text-indigo-400 transition-all duration-1000 ease-out"
                      strokeLinecap="round"
                      fill="transparent"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className="text-3xl font-black text-white">{analysisResult.profileFitScore}%</span>
                    <span className="text-[9px] font-mono text-indigo-300 uppercase font-semibold">AI-Estimated Fit</span>
                  </div>
                </div>
              </div>

              <div className="text-[11px] text-slate-400 font-mono text-center flex items-center justify-center gap-1.5 pt-1">
                <Info className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span>Analytical heuristic based on resume &amp; role matching. Does not guarantee job selection.</span>
              </div>
            </div>
          </div>

          {/* STATUS LEGEND BADGES */}
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
            <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider">
              AI Evidence Status Legend:
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5 text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                Information Present in Resume
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1.5 text-[11px]">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                Information Missing from Resume
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 border border-slate-700 flex items-center gap-1.5 text-[11px]">
                <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                Information Cannot Be Determined
              </span>
            </div>
          </div>

          {/* TAB NAVIGATION */}
          <div className="flex border-b border-slate-800 space-x-2 overflow-x-auto pb-1 scrollbar-none">
            {[
              { id: 'strengths', label: 'Present Strengths', count: analysisResult.strengths.length },
              { id: 'keywords', label: 'Missing Keywords', count: analysisResult.missingKeywords.length },
              { id: 'technical', label: 'Technical Gaps', count: analysisResult.technicalSkillGaps.length },
              { id: 'soft', label: 'Soft Skill Gaps', count: analysisResult.softSkillGaps.length },
              { id: 'recommendations', label: 'Recommendations', count: analysisResult.recommendations.length },
              { id: 'priority', label: 'Priority Gaps', count: analysisResult.priorityGaps.length }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2.5 rounded-xl text-xs font-mono font-bold transition-all whitespace-nowrap cursor-pointer flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
              >
                <span>{tab.label}</span>
                <span className="px-1.5 py-0.2 text-[10px] rounded bg-slate-800 text-slate-300">
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* TAB 1: PRESENT STRENGTHS */}
          {activeTab === 'strengths' && (
            <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-6">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span>Information Present in Resume</span>
                </h3>
                <p className="text-xs text-slate-400 font-light mt-1">
                  Verified capabilities and evidence explicitly extracted from candidate resume content.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {analysisResult.strengths.map((item, idx) => (
                  <div key={idx} className="p-5 rounded-2xl bg-slate-950 border border-emerald-500/20 space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-white flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-emerald-400" />
                        {item.item}
                      </h4>
                      <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        Present in Resume
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 font-light leading-relaxed pt-1">
                      <strong className="text-emerald-400 font-mono">Evidence:</strong> {item.evidence}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: MISSING KEYWORDS */}
          {activeTab === 'keywords' && (
            <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-6">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Search className="w-5 h-5 text-amber-400" />
                  <span>Information Missing from Resume</span>
                </h3>
                <p className="text-xs text-slate-400 font-light mt-1">
                  Required ATS keywords and role expectations missing from current resume text.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {analysisResult.missingKeywords.map((item, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{item.keyword}</span>
                      <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        Missing from Resume
                      </span>
                    </div>
                    <span className="block text-[10px] font-mono text-slate-400">
                      Category: {item.category}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: TECHNICAL SKILL GAPS */}
          {activeTab === 'technical' && (
            <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-6">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Code2 className="w-5 h-5 text-cyan-400" />
                  <span>Technical Skill Gap Diagnostics</span>
                </h3>
                <p className="text-xs text-slate-400 font-light mt-1">
                  Evaluating technical skill alignment between candidate resume and {targetRole} requirements.
                </p>
              </div>

              <div className="space-y-3">
                {analysisResult.technicalSkillGaps.map((item, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-white">{item.skill}</span>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase ${
                        item.status === 'MISSING_FROM_RESUME'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-slate-800 text-slate-300 border border-slate-700'
                      }`}>
                        {item.status === 'MISSING_FROM_RESUME' ? 'Missing from Resume' : 'Cannot Be Determined'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 font-light leading-relaxed">
                      {item.details}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: SOFT SKILL GAPS */}
          {activeTab === 'soft' && (
            <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-6">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-indigo-400" />
                  <span>Soft Skill &amp; Leadership Evaluation</span>
                </h3>
                <p className="text-xs text-slate-400 font-light mt-1">
                  Evaluating communication, leadership, and cross-functional ownership signals.
                </p>
              </div>

              <div className="space-y-3">
                {analysisResult.softSkillGaps.map((item, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-white">{item.skill}</span>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase ${
                        item.status === 'MISSING_FROM_RESUME'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-slate-800 text-slate-300 border border-slate-700'
                      }`}>
                        {item.status === 'MISSING_FROM_RESUME' ? 'Missing from Resume' : 'Cannot Be Determined'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 font-light leading-relaxed">
                      {item.details}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: RECOMMENDATIONS */}
          {activeTab === 'recommendations' && (
            <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-6">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-amber-400" />
                  <span>Actionable Profile Optimization Steps</span>
                </h3>
                <p className="text-xs text-slate-400 font-light mt-1">
                  Specific, practical edits to optimize your resume for recruiters and ATS parsers.
                </p>
              </div>

              <div className="space-y-3">
                {analysisResult.recommendations.map((rec, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-start gap-3">
                    <span className="px-2.5 py-1 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-mono text-xs font-bold shrink-0">
                      Step #{idx + 1}
                    </span>
                    <p className="text-xs text-slate-200 font-light leading-relaxed pt-0.5">
                      {rec}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: PRIORITY GAPS */}
          {activeTab === 'priority' && (
            <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-6">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-rose-400" />
                  <span>Priority Gaps to Address First</span>
                </h3>
                <p className="text-xs text-slate-400 font-light mt-1">
                  High-impact gaps that directly improve your fit score for {targetCompany}.
                </p>
              </div>

              <div className="space-y-4">
                {analysisResult.priorityGaps.map((item, idx) => (
                  <div key={idx} className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-white">{item.gap}</span>
                      <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase bg-rose-500/20 text-rose-300 border border-rose-500/30">
                        High Priority
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 font-mono">
                      <span className="text-cyan-400 font-bold block mb-1">Recommended Action:</span>
                      {item.action}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* NEXT STEP CTA BUTTON */}
          {onNavigateNext && (
            <div className="flex justify-end pt-4">
              <button
                onClick={() => onNavigateNext('skill-gap')}
                className="px-6 py-3.5 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm transition-all flex items-center space-x-2 cursor-pointer shadow-lg shadow-cyan-500/20"
              >
                <span>Proceed to Skill Gap Analysis</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

        </div>
      )}

    </div>
  );
};
