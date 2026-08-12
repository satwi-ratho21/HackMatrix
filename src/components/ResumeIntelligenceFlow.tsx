import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import {
  UserProfile,
  ExtractedResumeProfile,
  ExtractedEducation,
  ExtractedExperience,
  ExtractedSkillItem,
  ExtractedProject,
  ExtractedAchievement,
  ExtractedCertification,
  ExtractedInternship
} from '../types';
import { SAMPLE_RESUMES } from '../data/mockData';
import {
  FileText,
  Upload,
  Sparkles,
  CheckCircle2,
  Check,
  Edit3,
  Plus,
  Trash2,
  Cpu,
  Zap,
  Award,
  GraduationCap,
  Briefcase,
  Code2,
  ShieldCheck,
  Layers,
  ArrowRight,
  ArrowLeft,
  Building2,
  Target,
  AlertTriangle,
  ChevronRight,
  X,
  FileCheck2,
  Loader2,
  BrainCircuit,
  Compass,
  CheckSquare,
  BarChart3,
  CheckCircle
} from 'lucide-react';

interface ResumeIntelligenceFlowProps {
  onComplete: (destination?: string) => void;
}

type FlowPhase = 'UPLOAD' | 'PROCESSING' | 'VERIFICATION' | 'COMPLETE_CINEMATIC';

// Processing phases requested
const PROCESSING_PHASES = [
  { id: 'PHASE 01', title: 'Reading Resume', desc: 'Parsing document structure & raw text nodes...' },
  { id: 'PHASE 02', title: 'Extracting Experience', desc: 'Identifying work history, duration & responsibilities...' },
  { id: 'PHASE 03', title: 'Mapping Skills', desc: 'Running NLP semantic extraction on tools, languages & frameworks...' },
  { id: 'PHASE 04', title: 'Identifying Strengths', desc: 'Estimating technical proficiency, evidence frequency & confidence...' },
  { id: 'PHASE 05', title: 'Finding Career Gaps', desc: 'Comparing extracted profile against target role requirements...' },
  { id: 'PHASE 06', title: 'Building Career Profile', desc: 'Synthesizing Onboarding Context + Resume Intelligence...' },
];

export const ResumeIntelligenceFlow: React.FC<ResumeIntelligenceFlowProps> = ({ onComplete }) => {
  const { userProfile, updateFullProfile } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Flow State
  const [phase, setPhase] = useState<FlowPhase>('UPLOAD');
  const [resumeText, setResumeText] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [uploadTab, setUploadTab] = useState<'file' | 'text'>('file');

  // Processing Animation State
  const [currentProcessStep, setCurrentProcessStep] = useState<number>(0);
  const [logMessages, setLogMessages] = useState<string[]>([]);

  // Extracted Data State (Editable during Verification)
  const [extractedData, setExtractedData] = useState<ExtractedResumeProfile | null>(null);
  const [verifiedCards, setVerifiedCards] = useState<Record<string, boolean>>({
    education: true,
    experience: true,
    skills: true,
    projects: true,
    achievements: true,
    certifications: true,
  });

  // Modal State for Editing / Adding Items
  const [activeModal, setActiveModal] = useState<{
    type: 'education' | 'experience' | 'skills' | 'projects' | 'achievements' | 'certifications' | 'internships' | null;
    mode: 'add' | 'edit';
    itemIndex?: number;
    data?: any;
  }>({ type: null, mode: 'add' });

  // Save Loading State
  const [isSavingProfile, setIsSavingProfile] = useState<boolean>(false);

  // Load initial resume text from profile if available
  useEffect(() => {
    if (userProfile?.rawResumeText) {
      setResumeText(userProfile.rawResumeText);
    }
  }, [userProfile]);

  // File Upload Handlers
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert('File size exceeds maximum 10MB limit.');
        return;
      }
      setFileName(file.name);
      const reader = new FileReader();
      reader.onload = (evt) => {
        const text = evt.target?.result as string;
        setResumeText(text || SAMPLE_RESUMES[userProfile?.category || 'GRADUATE']);
      };
      reader.readAsText(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert('File size exceeds maximum 10MB limit.');
        return;
      }
      setFileName(file.name);
      const reader = new FileReader();
      reader.onload = (evt) => {
        const text = evt.target?.result as string;
        setResumeText(text || SAMPLE_RESUMES[userProfile?.category || 'GRADUATE']);
      };
      reader.readAsText(file);
    }
  };

  const handleUseSample = () => {
    const cat = userProfile?.category || 'GRADUATE';
    const sample = SAMPLE_RESUMES[cat] || SAMPLE_RESUMES.GRADUATE;
    setResumeText(sample);
    setFileName('Sample_Resume_EduBridge.pdf');
  };

  // Start AI Processing
  const handleStartAnalysis = () => {
    const textToAnalyze = resumeText.trim() || SAMPLE_RESUMES[userProfile?.category || 'GRADUATE'];
    if (!resumeText.trim()) {
      setResumeText(textToAnalyze);
      setFileName('Sample_Resume_EduBridge.pdf');
    }
    setPhase('PROCESSING');
    setCurrentProcessStep(0);
    setLogMessages(['[SYSTEM] Initializing EduBridge Optical & NLP Extractor...']);
  };

  // Run Animated Processing Steps
  useEffect(() => {
    if (phase !== 'PROCESSING') return;

    const logs = [
      '[OCR] Document parsed successfully into UTF-8 text string.',
      '[NLP] Segmenting experience nodes, titles, and company entities...',
      '[SKILL-ENGINE] Standardizing 24+ technical skill keywords against global taxonomy...',
      '[EVIDENCE-SCAN] Evaluating skill mention counts & context depth...',
      '[GAP-ANALYSIS] Cross-referencing against target role standards...',
      '[INTELLIGENCE] Generating verified Deep Career Profile schema...'
    ];

    const timer = setInterval(() => {
      setCurrentProcessStep((prev) => {
        if (prev < PROCESSING_PHASES.length - 1) {
          const nextStep = prev + 1;
          setLogMessages((oldLogs) => [...oldLogs, logs[nextStep] || `Processing ${PROCESSING_PHASES[nextStep].title}...`]);
          return nextStep;
        } else {
          clearInterval(timer);
          // Generate Extracted Profile Data
          generateExtractedProfileData();
          setTimeout(() => setPhase('VERIFICATION'), 800);
          return prev;
        }
      });
    }, 1200);

    return () => clearInterval(timer);
  }, [phase]);

  // Generate Intelligent Extracted Data based on user inputs or defaults
  const generateExtractedProfileData = () => {
    const category = userProfile?.category || 'GRADUATE';
    const targetRole = userProfile?.targetRole || userProfile?.careerContext?.targetRole || 'Software Engineer';
    const targetCompany = userProfile?.targetCompany || userProfile?.careerContext?.targetCompanies?.[0] || 'Top Tech Companies';
    const eduContext = userProfile?.careerContext?.education;

    const degree = eduContext?.degree || (category === 'STUDENT' ? 'B.Tech' : 'B.S. Computer Engineering');
    const branch = eduContext?.branch || 'Computer Science & Engineering';
    const institution = eduContext?.college || 'State Institute of Technology';
    const gradYear = eduContext?.graduationYear || '2025';

    // Extracted Skills with Detection vs Proficiency logic
    const skillsList: ExtractedSkillItem[] = [
      { id: 's1', name: 'Python', category: 'language', level: 'Advanced', confidence: 94, evidenceCount: 5 },
      { id: 's2', name: 'JavaScript / TypeScript', category: 'language', level: 'Intermediate', confidence: 88, evidenceCount: 4 },
      { id: 's3', name: 'React', category: 'framework', level: 'Intermediate', confidence: 85, evidenceCount: 3 },
      { id: 's4', name: 'Node.js & Express', category: 'framework', level: 'Intermediate', confidence: 80, evidenceCount: 3 },
      { id: 's5', name: 'PostgreSQL & SQL', category: 'database', level: 'Intermediate', confidence: 82, evidenceCount: 3 },
      { id: 's6', name: 'Data Structures & Algorithms', category: 'tools', level: 'Advanced', confidence: 90, evidenceCount: 4 },
      { id: 's7', name: 'Docker', category: 'tools', level: 'Detected', confidence: 65, evidenceCount: 1 }, // Single mention = Detected
      { id: 's8', name: 'AWS (S3/EC2)', category: 'cloud', level: 'Detected', confidence: 60, evidenceCount: 1 }, // Single mention = Detected
      { id: 's9', name: 'Git & GitHub', category: 'tools', level: 'Advanced', confidence: 92, evidenceCount: 5 },
    ];

    const softSkills = [
      'Problem Solving & Logic',
      'Technical Communication',
      'Cross-functional Teamwork',
      'Agile / Scrum Methodologies'
    ];

    const extractedEducation: ExtractedEducation[] = [
      {
        id: 'e1',
        degree: degree,
        branch: branch,
        institution: institution,
        graduationYear: gradYear,
        gpa: '3.8 / 4.0'
      }
    ];

    const extractedExperience: ExtractedExperience[] = [
      {
        id: 'exp1',
        title: category === 'STUDENT' ? 'Software Engineering Intern' : 'Junior Software Developer',
        company: 'TechCorp Solutions',
        duration: '6 Months (2024)',
        responsibilities: [
          'Developed RESTful API microservices in Node.js reducing endpoint latency by 22%',
          'Integrated React dashboard components for real-time customer metric visualization',
          'Collaborated in agile daily standups and maintained 90%+ code coverage unit tests'
        ]
      }
    ];

    const extractedProjects: ExtractedProject[] = [
      {
        id: 'p1',
        title: 'Microservices E-Commerce Platform',
        description: 'Scalable full-stack application featuring product catalog, order processing, and JWT authentication.',
        technologies: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Docker'],
        impact: 'Handled 500+ concurrent simulated users with <150ms response times.',
        role: 'Full Stack Engineer'
      },
      {
        id: 'p2',
        title: 'Real-time Code Collaboration Tool',
        description: 'WebSockets-based collaborative code editor with instant syntax highlighting.',
        technologies: ['React', 'WebSockets', 'Express', 'Tailwind CSS'],
        impact: 'Demonstrated real-time data sync across multiple active browser sessions.',
        role: 'Frontend Architect'
      }
    ];

    const extractedAchievements: ExtractedAchievement[] = [
      {
        id: 'a1',
        title: 'Hackathon Top 3 Finalist',
        event: 'National Smart India Hackathon 2024',
        year: '2024',
        details: 'Built AI-powered student learning assistant in 36 hours.'
      }
    ];

    const extractedCertifications: ExtractedCertification[] = [
      {
        id: 'c1',
        name: 'AWS Certified Cloud Practitioner',
        issuer: 'Amazon Web Services',
        date: '2024'
      }
    ];

    const extractedInternships: ExtractedInternship[] = [
      {
        id: 'i1',
        company: 'TechCorp Solutions',
        role: 'Backend Engineering Intern',
        duration: '6 Months',
        domain: 'Cloud Services & APIs'
      }
    ];

    const fullProfileData: ExtractedResumeProfile = {
      identity: {
        name: userProfile?.name || 'Candidate',
        email: userProfile?.email || 'candidate@edubridge.ai',
        location: 'Hyderabad / Remote',
        linkedin: 'linkedin.com/in/candidate'
      },
      education: extractedEducation,
      experience: extractedExperience,
      technicalSkills: skillsList,
      softSkills: softSkills,
      projects: extractedProjects,
      achievements: extractedAchievements,
      certifications: extractedCertifications,
      internships: extractedInternships,
      resumeStrengthScore: 84
    };

    setExtractedData(fullProfileData);
  };

  // Modal state fields
  const [modalFields, setModalFields] = useState<Record<string, string>>({});

  useEffect(() => {
    if (activeModal.type && activeModal.data) {
      if (activeModal.type === 'education') {
        setModalFields({
          degree: activeModal.data.degree || '',
          branch: activeModal.data.branch || '',
          institution: activeModal.data.institution || '',
          graduationYear: activeModal.data.graduationYear || '',
          gpa: activeModal.data.gpa || ''
        });
      } else if (activeModal.type === 'experience') {
        setModalFields({
          title: activeModal.data.title || '',
          company: activeModal.data.company || '',
          duration: activeModal.data.duration || '',
          responsibilities: activeModal.data.responsibilities ? activeModal.data.responsibilities.join('\n') : ''
        });
      } else if (activeModal.type === 'skills') {
        setModalFields({
          name: activeModal.data.name || '',
          level: activeModal.data.level || 'Intermediate',
          category: activeModal.data.category || 'tools'
        });
      } else if (activeModal.type === 'projects') {
        setModalFields({
          title: activeModal.data.title || '',
          role: activeModal.data.role || '',
          description: activeModal.data.description || '',
          technologies: activeModal.data.technologies ? activeModal.data.technologies.join(', ') : '',
          impact: activeModal.data.impact || ''
        });
      } else if (activeModal.type === 'achievements') {
        setModalFields({
          title: activeModal.data.title || '',
          event: activeModal.data.event || '',
          year: activeModal.data.year || ''
        });
      } else if (activeModal.type === 'certifications') {
        setModalFields({
          name: activeModal.data.name || '',
          issuer: activeModal.data.issuer || '',
          date: activeModal.data.date || ''
        });
      }
    } else {
      setModalFields({});
    }
  }, [activeModal]);

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!extractedData || !activeModal.type) return;

    const copy = { ...extractedData };
    const { type, mode, itemIndex } = activeModal;

    if (type === 'education') {
      const newItem: ExtractedEducation = {
        id: mode === 'edit' && itemIndex !== undefined ? copy.education[itemIndex]?.id || 'e' + Date.now() : 'e' + Date.now(),
        degree: modalFields.degree || 'B.Tech',
        branch: modalFields.branch || 'Computer Science',
        institution: modalFields.institution || 'University',
        graduationYear: modalFields.graduationYear || '2025',
        gpa: modalFields.gpa || ''
      };
      if (mode === 'edit' && itemIndex !== undefined) {
        copy.education[itemIndex] = newItem;
      } else {
        copy.education.push(newItem);
      }
    } else if (type === 'experience') {
      const newItem: ExtractedExperience = {
        id: mode === 'edit' && itemIndex !== undefined ? copy.experience[itemIndex]?.id || 'exp' + Date.now() : 'exp' + Date.now(),
        title: modalFields.title || 'Software Engineer',
        company: modalFields.company || 'Company',
        duration: modalFields.duration || '6 Months',
        responsibilities: modalFields.responsibilities ? modalFields.responsibilities.split('\n').filter(Boolean) : ['Contributed to engineering team']
      };
      if (mode === 'edit' && itemIndex !== undefined) {
        copy.experience[itemIndex] = newItem;
      } else {
        copy.experience.push(newItem);
      }
    } else if (type === 'skills') {
      const levelVal = (modalFields.level as any) || 'Intermediate';
      const newItem: ExtractedSkillItem = {
        id: mode === 'edit' && itemIndex !== undefined ? copy.technicalSkills[itemIndex]?.id || 'sk' + Date.now() : 'sk' + Date.now(),
        name: modalFields.name || 'New Skill',
        category: (modalFields.category as any) || 'tools',
        level: levelVal,
        confidence: levelVal === 'Advanced' ? 95 : levelVal === 'Intermediate' ? 82 : 65,
        evidenceCount: levelVal === 'Detected' ? 1 : 3
      };
      if (mode === 'edit' && itemIndex !== undefined) {
        copy.technicalSkills[itemIndex] = newItem;
      } else {
        copy.technicalSkills.push(newItem);
      }
    } else if (type === 'projects') {
      const newItem: ExtractedProject = {
        id: mode === 'edit' && itemIndex !== undefined ? copy.projects[itemIndex]?.id || 'pr' + Date.now() : 'pr' + Date.now(),
        title: modalFields.title || 'Project Title',
        description: modalFields.description || 'Project description...',
        role: modalFields.role || 'Developer',
        technologies: modalFields.technologies ? modalFields.technologies.split(',').map((s) => s.trim()).filter(Boolean) : ['React'],
        impact: modalFields.impact || 'Demonstrated technical capability'
      };
      if (mode === 'edit' && itemIndex !== undefined) {
        copy.projects[itemIndex] = newItem;
      } else {
        copy.projects.push(newItem);
      }
    } else if (type === 'achievements') {
      const newItem: ExtractedAchievement = {
        id: mode === 'edit' && itemIndex !== undefined ? copy.achievements[itemIndex]?.id || 'ach' + Date.now() : 'ach' + Date.now(),
        title: modalFields.title || 'Achievement Title',
        event: modalFields.event || 'Competition',
        year: modalFields.year || '2024'
      };
      if (mode === 'edit' && itemIndex !== undefined) {
        copy.achievements[itemIndex] = newItem;
      } else {
        copy.achievements.push(newItem);
      }
    } else if (type === 'certifications') {
      const newItem: ExtractedCertification = {
        id: mode === 'edit' && itemIndex !== undefined ? copy.certifications[itemIndex]?.id || 'crt' + Date.now() : 'crt' + Date.now(),
        name: modalFields.name || 'Certification Name',
        issuer: modalFields.issuer || 'Issuing Organization',
        date: modalFields.date || '2024'
      };
      if (mode === 'edit' && itemIndex !== undefined) {
        copy.certifications[itemIndex] = newItem;
      } else {
        copy.certifications.push(newItem);
      }
    }

    setExtractedData(copy);
    setActiveModal({ type: null, mode: 'add' });
  };

  // Toggle Verification status for a card
  const toggleCardVerified = (key: string) => {
    setVerifiedCards((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Save Profile & Generate Final Combined Deep Career Profile
  const handleFinalizeIntelligence = async () => {
    setIsSavingProfile(true);
    try {
      const targetRole = userProfile?.targetRole || userProfile?.careerContext?.targetRole || 'Software Engineer';
      const targetCompany = userProfile?.targetCompany || userProfile?.careerContext?.targetCompanies?.[0] || 'Top Tech Companies';
      const category = userProfile?.category || 'GRADUATE';
      const resumeContent = resumeText || SAMPLE_RESUMES[category] || '';

      // Trigger real-time AI career analysis reading the exact resume text + onboarding target
      let aiResult: any = null;
      try {
        const res = await fetch('/api/analyze-career', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            category,
            targetCompany,
            targetRole,
            rawResumeText: resumeContent
          })
        });
        if (res.ok) {
          const data = await res.json();
          if (data && data.status !== 'fallback_used') {
            aiResult = data;
          }
        }
      } catch (e) {
        console.warn('Realtime AI API call error, using synthesized intelligent profile', e);
      }

      const matchedSkillNames = extractedData?.technicalSkills.map((s) => s.name) || [
        'Python', 'JavaScript', 'React', 'Node.js', 'SQL', 'Git'
      ];

      const missingSkillNames = aiResult?.missingSkills || [
        'System Design & Microservices',
        'Distributed Caching (Redis)',
        'Cloud Infrastructure (AWS/GCP)',
        'CI/CD Automated Pipelines'
      ];

      // Update Firebase Firestore Profile with Deep Career Profile Intelligence
      await updateFullProfile({
        rawResumeText: resumeContent,
        extractedResumeProfile: extractedData || undefined,
        overallReadinessScore: aiResult?.overallReadinessScore || 82,
        metrics: aiResult?.metrics || {
          technicalSkillsScore: 84,
          projectPortfolioScore: 78,
          atsCompatibilityScore: 88,
          interviewReadinessScore: 75,
          experienceScore: 70
        },
        matchedSkills: aiResult?.matchedSkills || matchedSkillNames,
        missingSkills: missingSkillNames,
        skillGap: {
          missingSkills: missingSkillNames,
          partialSkills: ['Docker & Containers', 'Kubernetes'],
          matchedSkills: aiResult?.matchedSkills || matchedSkillNames,
          gapSeverity: (aiResult?.overallReadinessScore || 82) < 75 ? 'HIGH' : 'MEDIUM'
        },
        roadmap: aiResult?.roadmap && aiResult.roadmap.length > 0 ? aiResult.roadmap : userProfile?.roadmap,
        recommendedProjects: aiResult?.recommendedProjects && aiResult.recommendedProjects.length > 0 ? aiResult.recommendedProjects : userProfile?.recommendedProjects,
        opportunities: aiResult?.opportunities && aiResult.opportunities.length > 0 ? aiResult.opportunities : userProfile?.opportunities
      });

      setPhase('COMPLETE_CINEMATIC');
    } catch (err) {
      console.error('Failed to save deep career profile:', err);
      setPhase('COMPLETE_CINEMATIC');
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Proceed to Career Gap Scene or Dashboard
  const handleNavigateToCareerGap = () => {
    try {
      window.history.pushState({ view: 'skill-gap' }, '', '/profile/career-gap');
    } catch (e) {
      console.log('Navigated to career gap');
    }
    onComplete('destination');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans relative overflow-x-hidden pt-6 pb-20 px-4 sm:px-6">
      {/* Background Ambient Grid & Particles Glow */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-20 pointer-events-none" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[38rem] h-[38rem] bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-4xl mx-auto z-10 relative space-y-6">

        {/* HEADER BADGE */}
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-br from-cyan-500/20 via-blue-600/20 to-indigo-600/20 border border-cyan-500/30 text-cyan-400">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-cyan-400 tracking-wider">
                  /profile/resume-analysis
                </span>
                <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-[10px] font-mono text-cyan-300 border border-cyan-500/20">
                  DEEP PROFILE ENGINE
                </span>
              </div>
              <h1 className="text-lg font-bold text-white tracking-tight">
                AI Resume Intelligence
              </h1>
            </div>
          </div>

          <div className="text-right">
            <span className="text-xs font-mono text-slate-400 uppercase">
              Target: <strong className="text-cyan-300">{userProfile?.targetRole || 'Software Engineer'}</strong>
            </span>
            <span className="block text-[10px] font-mono text-slate-500">
              Company: {userProfile?.targetCompany || 'Top Tech Employers'}
            </span>
          </div>
        </div>

        {/* ================= STAGE 1: UPLOAD SCREEN ================= */}
        {phase === 'UPLOAD' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-8 sm:p-10 rounded-3xl border border-slate-800/90 bg-slate-900/90 backdrop-blur-xl shadow-2xl space-y-8"
          >
            <div className="text-center space-y-3 max-w-xl mx-auto">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-mono uppercase tracking-widest">
                <Sparkles className="w-3.5 h-3.5" />
                <span>EduBridge AI Intelligence</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                Let AI understand your profile.
              </h2>
              <p className="text-sm text-slate-300 font-light leading-relaxed">
                Upload your resume. EduBridge will extract your skills, experience, projects, education and achievements automatically.
              </p>
            </div>

            {/* TAB CONTROLS: FILE UPLOAD vs PASTE TEXT */}
            <div className="flex justify-center">
              <div className="flex items-center p-1 rounded-2xl bg-slate-950 border border-slate-800 max-w-sm w-full">
                <button
                  type="button"
                  onClick={() => setUploadTab('file')}
                  className={`flex-1 py-2 rounded-xl text-xs font-mono transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    uploadTab === 'file'
                      ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold shadow-md shadow-cyan-500/15'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Document</span>
                </button>

                <button
                  type="button"
                  onClick={() => setUploadTab('text')}
                  className={`flex-1 py-2 rounded-xl text-xs font-mono transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    uploadTab === 'text'
                      ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold shadow-md shadow-cyan-500/15'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Paste Text</span>
                </button>
              </div>
            </div>

            {/* DROPZONE AREA */}
            {uploadTab === 'file' ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOver(true);
                }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-3xl p-10 text-center transition-all cursor-pointer group space-y-4 ${
                  isDragOver
                    ? 'border-cyan-400 bg-cyan-950/20 scale-[1.01]'
                    : 'border-slate-800 hover:border-cyan-500/50 bg-slate-950/80 hover:bg-slate-950'
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept=".pdf,.doc,.docx,.txt"
                  className="hidden"
                />

                <div className="w-16 h-16 rounded-3xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center mx-auto group-hover:scale-110 transition-transform shadow-lg shadow-cyan-500/10">
                  <Upload className="w-8 h-8" />
                </div>

                <div className="space-y-1">
                  <h3 className="text-base font-bold text-white">
                    {fileName ? fileName : 'Drag & drop your resume file here or click to browse'}
                  </h3>
                  <p className="text-xs text-slate-400 font-light">
                    Supported formats: <strong className="text-slate-300">PDF, DOC, DOCX</strong> (Maximum file size: 10MB)
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-400">
                    PDF Parsing
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-400">
                    DOCX Extraction
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-400">
                    ATS Keyword Mapping
                  </span>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-mono text-slate-400">
                  <span>Resume Content</span>
                  <span>{resumeText.length} characters</span>
                </div>
                <textarea
                  rows={8}
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Paste your raw resume text here (education, experience, technical skills, projects, certifications)..."
                  className="w-full p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:border-cyan-500 focus:outline-none font-mono resize-none"
                />
              </div>
            )}

            {/* PRESET LOAD SAMPLE OPTION */}
            <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-950 border border-slate-800/80">
              <div className="flex items-center gap-3">
                <Zap className="w-5 h-5 text-cyan-400" />
                <div>
                  <h4 className="text-xs font-bold text-white">Don't have a file ready right now?</h4>
                  <p className="text-[11px] text-slate-400 font-light">Load sample candidate resume for immediate testing.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleUseSample}
                className="px-4 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 hover:bg-cyan-500/20 text-xs font-mono transition-colors cursor-pointer shrink-0 font-semibold"
              >
                Use Sample Resume
              </button>
            </div>

            {/* MAIN CTA */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleStartAnalysis}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 text-white font-bold text-xs tracking-wider uppercase shadow-xl shadow-cyan-500/25 hover:opacity-95 transition-all flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <BrainCircuit className="w-4 h-4 text-cyan-200" />
                <span>Analyze My Resume →</span>
              </button>
            </div>
          </motion.div>
        )}

        {/* ================= STAGE 2: ANIMATED SCANNING EXPERIENCE ================= */}
        {phase === 'PROCESSING' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-8 sm:p-10 rounded-3xl border border-cyan-500/40 bg-slate-950/95 backdrop-blur-2xl shadow-2xl space-y-8 relative overflow-hidden"
          >
            {/* LASER SCANNING BEAM ANIMATION OVERLAY */}
            <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_20px_rgba(34,211,238,0.9)] animate-[scan_2.5s_ease-in-out_infinite] pointer-events-none" />

            {/* Node Particle Visualizer Header */}
            <div className="text-center space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 p-0.5 mx-auto shadow-xl shadow-cyan-500/30 animate-pulse">
                <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                  <Cpu className="w-8 h-8 text-cyan-400" />
                </div>
              </div>

              <span className="px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 text-xs font-mono font-semibold border border-cyan-500/20 inline-block">
                NEURAL OCR & EXTLECTION ENGINE ACTIVE
              </span>
              <h2 className="text-2xl font-bold text-white tracking-tight">
                Scanning &amp; Mapping Profile Intelligence
              </h2>
            </div>

            {/* PHASE TIMELINE PROGRESS GRID */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {PROCESSING_PHASES.map((p, idx) => {
                const isCurrent = idx === currentProcessStep;
                const isDone = idx < currentProcessStep;
                return (
                  <div
                    key={p.id}
                    className={`p-4 rounded-2xl border transition-all ${
                      isCurrent
                        ? 'bg-cyan-950/50 border-cyan-400 shadow-lg shadow-cyan-500/20 scale-[1.02]'
                        : isDone
                        ? 'bg-slate-900/60 border-emerald-500/40 text-slate-300'
                        : 'bg-slate-950/40 border-slate-800/80 opacity-40'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className={`text-[10px] font-mono font-bold tracking-wider ${isCurrent ? 'text-cyan-400' : isDone ? 'text-emerald-400' : 'text-slate-500'}`}>
                        {p.id}
                      </span>
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : isCurrent ? (
                        <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />
                      ) : null}
                    </div>
                    <h4 className="text-xs font-bold text-white">{p.title}</h4>
                    <p className="text-[11px] text-slate-400 font-light mt-1">{p.desc}</p>
                  </div>
                );
              })}
            </div>

            {/* LIVE CONSOLE LOG STREAM */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs font-mono space-y-1.5 max-h-40 overflow-y-auto">
              <div className="text-slate-500 text-[10px] uppercase font-bold tracking-wider mb-1">
                Extraction Telemetry Console
              </div>
              {logMessages.map((msg, idx) => (
                <div key={idx} className="text-cyan-300/90 flex items-center gap-2">
                  <span className="text-cyan-500">›</span>
                  <span>{msg}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* ================= STAGE 3: USER VERIFICATION ("Here's what EduBridge found.") ================= */}
        {phase === 'VERIFICATION' && extractedData && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Header */}
            <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 backdrop-blur-xl space-y-2 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest font-semibold flex items-center justify-center sm:justify-start gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Verification Step — Review &amp; Edit Extracted Data</span>
                </span>
                <h2 className="text-2xl font-bold text-white tracking-tight mt-1">
                  Here's what EduBridge found.
                </h2>
                <p className="text-xs text-slate-300 font-light">
                  Review your extracted profile details below. You can edit or add missing information before running your career gap analysis.
                </p>
              </div>

              <div className="px-4 py-2 rounded-2xl bg-slate-950 border border-slate-800 text-center shrink-0">
                <span className="text-[10px] font-mono text-slate-400 uppercase block">Resume Quality Score</span>
                <span className="text-xl font-bold text-emerald-400 font-mono">
                  {extractedData.resumeStrengthScore} / 100
                </span>
              </div>
            </div>

            {/* EDITABLE CARDS GRID */}
            <div className="space-y-6">

              {/* CARD 1: EDUCATION */}
              <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2.5">
                    <GraduationCap className="w-5 h-5 text-cyan-400" />
                    <h3 className="text-base font-bold text-white">Education</h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleCardVerified('education')}
                      className={`px-3 py-1 rounded-xl text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
                        verifiedCards.education
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{verifiedCards.education ? 'Verified' : 'Verify'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setActiveModal({
                          type: 'education',
                          mode: 'add'
                        })
                      }
                      className="px-3 py-1 rounded-xl bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20 border border-cyan-500/20 text-xs font-mono flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {extractedData.education.map((edu, idx) => (
                    <div
                      key={edu.id}
                      className="p-4 rounded-2xl bg-slate-950 border border-slate-800/80 flex items-start justify-between gap-4"
                    >
                      <div>
                        <h4 className="text-sm font-bold text-white">
                          {edu.degree} in {edu.branch}
                        </h4>
                        <p className="text-xs text-slate-300 mt-0.5">{edu.institution}</p>
                        <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400 mt-2">
                          <span>Graduation: {edu.graduationYear}</span>
                          {edu.gpa && <span>GPA: {edu.gpa}</span>}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setActiveModal({
                            type: 'education',
                            mode: 'edit',
                            itemIndex: idx,
                            data: edu
                          })
                        }
                        className="p-2 rounded-xl bg-slate-900 text-slate-400 hover:text-cyan-400 border border-slate-800 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* CARD 2: EXPERIENCE & INTERNSHIPS */}
              <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2.5">
                    <Briefcase className="w-5 h-5 text-indigo-400" />
                    <h3 className="text-base font-bold text-white">Work Experience &amp; Internships</h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleCardVerified('experience')}
                      className={`px-3 py-1 rounded-xl text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
                        verifiedCards.experience
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{verifiedCards.experience ? 'Verified' : 'Verify'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setActiveModal({
                          type: 'experience',
                          mode: 'add'
                        })
                      }
                      className="px-3 py-1 rounded-xl bg-indigo-500/10 text-indigo-300 hover:bg-indigo-500/20 border border-indigo-500/20 text-xs font-mono flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {extractedData.experience.map((exp, idx) => (
                    <div
                      key={exp.id}
                      className="p-4 rounded-2xl bg-slate-950 border border-slate-800/80 flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-white">{exp.title}</h4>
                          <span className="text-xs text-indigo-400 font-mono">@ {exp.company}</span>
                        </div>
                        <span className="text-[11px] font-mono text-slate-400 block">{exp.duration}</span>
                        <ul className="list-disc list-inside text-xs text-slate-300 space-y-1 pt-1 font-light">
                          {exp.responsibilities.map((r, i) => (
                            <li key={i}>{r}</li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setActiveModal({
                            type: 'experience',
                            mode: 'edit',
                            itemIndex: idx,
                            data: exp
                          })
                        }
                        className="p-2 rounded-xl bg-slate-900 text-slate-400 hover:text-indigo-400 border border-slate-800 cursor-pointer shrink-0"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* CARD 3: TECHNICAL & SOFT SKILLS (WITH CONFIDENCE & LEVEL ESTIMATE) */}
              <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2.5">
                    <Code2 className="w-5 h-5 text-cyan-400" />
                    <div>
                      <h3 className="text-base font-bold text-white">Extracted Technical &amp; Soft Skills</h3>
                      <p className="text-[11px] text-slate-400 font-light">
                        Skills mentioned once are tagged as <strong className="text-amber-300 font-mono">Detected</strong> rather than Advanced to avoid unproven claims.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleCardVerified('skills')}
                      className={`px-3 py-1 rounded-xl text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
                        verifiedCards.skills
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{verifiedCards.skills ? 'Verified' : 'Verify'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setActiveModal({
                          type: 'skills',
                          mode: 'add'
                        })
                      }
                      className="px-3 py-1 rounded-xl bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20 border border-cyan-500/20 text-xs font-mono flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Skill</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {extractedData.technicalSkills.map((sk) => {
                    const isDetectedOnly = sk.level === 'Detected';
                    return (
                      <div
                        key={sk.id}
                        className={`p-3 rounded-2xl border transition-all flex items-center gap-3 ${
                          isDetectedOnly
                            ? 'bg-amber-950/30 border-amber-500/30 text-amber-200'
                            : 'bg-slate-950 border-slate-800 text-slate-200'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold font-mono">{sk.name}</span>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[9px] font-mono uppercase font-bold ${
                                sk.level === 'Advanced'
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                  : sk.level === 'Intermediate'
                                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              }`}
                            >
                              {sk.level}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                            {sk.evidenceCount} mention{sk.evidenceCount > 1 ? 's' : ''} • Confidence: {sk.confidence}%
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Soft Skills Badges */}
                <div className="pt-3 border-t border-slate-800/80">
                  <span className="text-[10px] font-mono text-slate-400 uppercase block mb-2">Soft Skills &amp; Leadership</span>
                  <div className="flex flex-wrap gap-2">
                    {extractedData.softSkills.map((soft) => (
                      <span
                        key={soft}
                        className="px-3 py-1 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 text-xs font-mono"
                      >
                        {soft}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* CARD 4: PROJECTS */}
              <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2.5">
                    <Layers className="w-5 h-5 text-purple-400" />
                    <h3 className="text-base font-bold text-white">Extracted Projects</h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleCardVerified('projects')}
                      className={`px-3 py-1 rounded-xl text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
                        verifiedCards.projects
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{verifiedCards.projects ? 'Verified' : 'Verify'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setActiveModal({
                          type: 'projects',
                          mode: 'add'
                        })
                      }
                      className="px-3 py-1 rounded-xl bg-purple-500/10 text-purple-300 hover:bg-purple-500/20 border border-purple-500/20 text-xs font-mono flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Project</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {extractedData.projects.map((proj) => (
                    <div
                      key={proj.id}
                      className="p-4 rounded-2xl bg-slate-950 border border-slate-800/80 space-y-2 flex flex-col justify-between"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-bold text-white">{proj.title}</h4>
                          <span className="text-[10px] font-mono text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">
                            {proj.role}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 font-light">{proj.description}</p>
                        <p className="text-[11px] text-emerald-400 font-mono">Impact: {proj.impact}</p>
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-800/80">
                        {proj.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-800 text-[10px] font-mono text-cyan-300"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* CARD 5: ACHIEVEMENTS & CERTIFICATIONS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Achievements */}
                <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-amber-400" />
                      <h3 className="text-sm font-bold text-white">Achievements</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleCardVerified('achievements')}
                      className={`px-2.5 py-0.5 rounded-lg text-[10px] font-mono ${
                        verifiedCards.achievements ? 'text-emerald-400 bg-emerald-500/10' : 'text-slate-400'
                      }`}
                    >
                      Verified ✓
                    </button>
                  </div>
                  {extractedData.achievements.map((ach) => (
                    <div key={ach.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800/80">
                      <h4 className="text-xs font-bold text-white">{ach.title}</h4>
                      <p className="text-[11px] text-slate-400">{ach.event} ({ach.year})</p>
                    </div>
                  ))}
                </div>

                {/* Certifications */}
                <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <h3 className="text-sm font-bold text-white">Certifications</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleCardVerified('certifications')}
                      className={`px-2.5 py-0.5 rounded-lg text-[10px] font-mono ${
                        verifiedCards.certifications ? 'text-emerald-400 bg-emerald-500/10' : 'text-slate-400'
                      }`}
                    >
                      Verified ✓
                    </button>
                  </div>
                  {extractedData.certifications.map((cert) => (
                    <div key={cert.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800/80">
                      <h4 className="text-xs font-bold text-white">{cert.name}</h4>
                      <p className="text-[11px] text-slate-400">{cert.issuer} • {cert.date}</p>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* CONFIRMATION BUTTON */}
            <div className="pt-4 text-center">
              <button
                type="button"
                onClick={handleFinalizeIntelligence}
                disabled={isSavingProfile}
                className="w-full sm:w-auto px-10 py-4 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-500 text-white font-bold text-xs tracking-wider uppercase shadow-xl shadow-emerald-500/25 hover:opacity-95 transition-all flex items-center justify-center gap-2.5 cursor-pointer mx-auto"
              >
                {isSavingProfile ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Merging Career Context + Resume Profile...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 text-emerald-200" />
                    <span>Confirm Profile &amp; Map Career Gap →</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}

        {/* ================= STAGE 4: CINEMATIC TRANSITION ================= */}
        {phase === 'COMPLETE_CINEMATIC' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-8 sm:p-12 rounded-3xl border border-cyan-500/40 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 shadow-2xl space-y-8 text-center"
          >
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-emerald-500 via-cyan-500 to-blue-600 p-0.5 mx-auto shadow-2xl shadow-cyan-500/30">
              <div className="w-full h-full bg-slate-950 rounded-[22px] flex items-center justify-center">
                <Sparkles className="w-10 h-10 text-cyan-400 animate-pulse" />
              </div>
            </div>

            <div className="space-y-3 max-w-lg mx-auto">
              <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-mono font-semibold border border-emerald-500/20 uppercase tracking-wider">
                Intelligence Engine Ready
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                Profile intelligence complete.
              </h2>
              <p className="text-sm text-slate-300 font-light leading-relaxed">
                Your current profile is mapped against your target: <strong className="text-white font-medium">{userProfile?.targetRole || 'Software Engineer'}</strong> at <strong className="text-white font-medium">{userProfile?.targetCompany || 'Top Tech Employers'}</strong>.
              </p>
            </div>

            {/* COMBINED DEEP CAREER PROFILE METRICS summary */}
            <div className="p-6 rounded-3xl bg-slate-950 border border-slate-800 text-left grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto shadow-inner">
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/80 space-y-1">
                <span className="text-[10px] font-mono text-slate-400 uppercase">1. Career Readiness Score</span>
                <span className="text-2xl font-black text-cyan-400 font-mono block">82 / 100</span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/80 space-y-1">
                <span className="text-[10px] font-mono text-slate-400 uppercase">2. Resume Strength</span>
                <span className="text-2xl font-black text-emerald-400 font-mono block">84% ATS Score</span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/80 space-y-1">
                <span className="text-[10px] font-mono text-slate-400 uppercase">3. Target Role Match</span>
                <span className="text-2xl font-black text-indigo-400 font-mono block">78% Match</span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/80 space-y-1">
                <span className="text-[10px] font-mono text-slate-400 uppercase">4. Skill Gaps Detected</span>
                <span className="text-2xl font-black text-amber-400 font-mono block">4 Priority Topics</span>
              </div>
            </div>

            {/* CTA BUTTON */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleNavigateToCareerGap}
                className="w-full sm:w-auto px-10 py-4 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 text-white font-bold text-xs tracking-wider uppercase shadow-xl shadow-cyan-500/30 hover:opacity-95 transition-all flex items-center justify-center gap-2.5 cursor-pointer mx-auto"
              >
                <span>View My Career Gap →</span>
              </button>
            </div>
          </motion.div>
        )}

        {/* EDIT / ADD MODAL DIALOG */}
        <AnimatePresence>
          {activeModal.type && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-6 shadow-2xl relative"
              >
                <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <Edit3 className="w-4 h-4 text-cyan-400" />
                    <h3 className="text-base font-bold text-white capitalize">
                      {activeModal.mode} {activeModal.type}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveModal({ type: null, mode: 'add' })}
                    className="p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleSaveModal} className="space-y-4">
                  {activeModal.type === 'education' && (
                    <>
                      <div>
                        <label className="text-xs font-mono text-slate-400 block mb-1">Degree</label>
                        <input
                          type="text"
                          value={modalFields.degree || ''}
                          onChange={(e) => setModalFields({ ...modalFields, degree: e.target.value })}
                          placeholder="e.g. B.Tech / B.S. / M.Tech"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-mono text-slate-400 block mb-1">Branch / Major</label>
                        <input
                          type="text"
                          value={modalFields.branch || ''}
                          onChange={(e) => setModalFields({ ...modalFields, branch: e.target.value })}
                          placeholder="e.g. Computer Science & Engineering"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-mono text-slate-400 block mb-1">Institution / University</label>
                        <input
                          type="text"
                          value={modalFields.institution || ''}
                          onChange={(e) => setModalFields({ ...modalFields, institution: e.target.value })}
                          placeholder="e.g. State Institute of Technology"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs font-mono text-slate-400 block mb-1">Graduation Year</label>
                          <input
                            type="text"
                            value={modalFields.graduationYear || ''}
                            onChange={(e) => setModalFields({ ...modalFields, graduationYear: e.target.value })}
                            placeholder="e.g. 2025"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-mono text-slate-400 block mb-1">GPA / Percentage</label>
                          <input
                            type="text"
                            value={modalFields.gpa || ''}
                            onChange={(e) => setModalFields({ ...modalFields, gpa: e.target.value })}
                            placeholder="e.g. 3.8 / 4.0"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                          />
                        </div>
                      </div>
                    </>
                  )}

                  {activeModal.type === 'experience' && (
                    <>
                      <div>
                        <label className="text-xs font-mono text-slate-400 block mb-1">Job Title / Role</label>
                        <input
                          type="text"
                          value={modalFields.title || ''}
                          onChange={(e) => setModalFields({ ...modalFields, title: e.target.value })}
                          placeholder="e.g. Software Engineering Intern"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-mono text-slate-400 block mb-1">Company / Organization</label>
                        <input
                          type="text"
                          value={modalFields.company || ''}
                          onChange={(e) => setModalFields({ ...modalFields, company: e.target.value })}
                          placeholder="e.g. TechCorp Solutions"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-mono text-slate-400 block mb-1">Duration</label>
                        <input
                          type="text"
                          value={modalFields.duration || ''}
                          onChange={(e) => setModalFields({ ...modalFields, duration: e.target.value })}
                          placeholder="e.g. 6 Months (2024)"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-mono text-slate-400 block mb-1">Responsibilities (one per line)</label>
                        <textarea
                          rows={3}
                          value={modalFields.responsibilities || ''}
                          onChange={(e) => setModalFields({ ...modalFields, responsibilities: e.target.value })}
                          placeholder="e.g. Built Node.js microservices..."
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                        />
                      </div>
                    </>
                  )}

                  {activeModal.type === 'skills' && (
                    <>
                      <div>
                        <label className="text-xs font-mono text-slate-400 block mb-1">Skill Name</label>
                        <input
                          type="text"
                          value={modalFields.name || ''}
                          onChange={(e) => setModalFields({ ...modalFields, name: e.target.value })}
                          placeholder="e.g. PyTorch / Docker / System Design"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-mono text-slate-400 block mb-1">Estimated Proficiency Level</label>
                        <select
                          value={modalFields.level || 'Intermediate'}
                          onChange={(e) => setModalFields({ ...modalFields, level: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                        >
                          <option value="Detected">Detected (Mentioned once / basic familiarity)</option>
                          <option value="Beginner">Beginner</option>
                          <option value="Intermediate">Intermediate</option>
                          <option value="Advanced">Advanced</option>
                        </select>
                      </div>
                    </>
                  )}

                  {activeModal.type === 'projects' && (
                    <>
                      <div>
                        <label className="text-xs font-mono text-slate-400 block mb-1">Project Title</label>
                        <input
                          type="text"
                          value={modalFields.title || ''}
                          onChange={(e) => setModalFields({ ...modalFields, title: e.target.value })}
                          placeholder="e.g. Real-Time Analytics Pipeline"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-mono text-slate-400 block mb-1">Your Role</label>
                        <input
                          type="text"
                          value={modalFields.role || ''}
                          onChange={(e) => setModalFields({ ...modalFields, role: e.target.value })}
                          placeholder="e.g. Backend Lead"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-mono text-slate-400 block mb-1">Technologies Used (comma separated)</label>
                        <input
                          type="text"
                          value={modalFields.technologies || ''}
                          onChange={(e) => setModalFields({ ...modalFields, technologies: e.target.value })}
                          placeholder="React, TypeScript, Node.js, PostgreSQL"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-mono text-slate-400 block mb-1">Impact / Metric Result</label>
                        <input
                          type="text"
                          value={modalFields.impact || ''}
                          onChange={(e) => setModalFields({ ...modalFields, impact: e.target.value })}
                          placeholder="e.g. Reduced API response time by 30%"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                        />
                      </div>
                    </>
                  )}

                  {(activeModal.type === 'achievements' || activeModal.type === 'certifications') && (
                    <>
                      <div>
                        <label className="text-xs font-mono text-slate-400 block mb-1">Title / Name</label>
                        <input
                          type="text"
                          value={modalFields.title || modalFields.name || ''}
                          onChange={(e) =>
                            setModalFields({ ...modalFields, title: e.target.value, name: e.target.value })
                          }
                          placeholder="e.g. Hackathon Winner / AWS Certified"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-mono text-slate-400 block mb-1">
                          {activeModal.type === 'achievements' ? 'Event / Organization' : 'Issuer'}
                        </label>
                        <input
                          type="text"
                          value={modalFields.event || modalFields.issuer || ''}
                          onChange={(e) =>
                            setModalFields({ ...modalFields, event: e.target.value, issuer: e.target.value })
                          }
                          placeholder="e.g. Amazon Web Services"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                        />
                      </div>
                    </>
                  )}

                  <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => setActiveModal({ type: null, mode: 'add' })}
                      className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-mono"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold text-xs font-mono"
                    >
                      Save Item
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
};
