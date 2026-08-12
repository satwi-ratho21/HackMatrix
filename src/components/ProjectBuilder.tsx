import React, { useState, useMemo } from 'react';
import { ProjectRecommendation, UserProfile } from '../types';
import { FolderGit2, Github, ExternalLink, Sparkles, CheckCircle2, Code2, ArrowRight, Layers, Lightbulb, Compass, ChevronDown, BookOpen, Cpu, Shield, Globe, Zap, Database, Terminal, Copy, Check } from 'lucide-react';

interface ProjectBuilderProps {
  projects?: ProjectRecommendation[];
  targetCompany?: string;
  profile?: UserProfile | null;
  onNext?: () => void;
}

interface GeneratedProjectCard {
  id: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  tagline: string;
  description: string;
  techStack: string[];
  roadmapSteps: string[];
  extraStepsCount: number;
  estimatedHours: number;
  resumeImpact: 'GAME CHANGER' | 'VERY HIGH' | 'HIGH';
  architectureOverview: string;
  githubUrl: string;
}

// Domain & Interests Mapping
const DOMAIN_INTERESTS_MAP: Record<string, { label: string; interests: string[] }> = {
  'Blockchain & Web3': {
    label: 'Blockchain & Web3',
    interests: [
      'EdTech & Academic Credential Verification',
      'DeFi & Automated Market Makers',
      'Smart Contracts & Security Auditing',
      'Decentralized Identity (DID)',
      'Supply Chain & Provenance Tracking',
      'Zero-Knowledge Proofs & Privacy'
    ]
  },
  'Artificial Intelligence & ML': {
    label: 'Artificial Intelligence & ML',
    interests: [
      'EdTech & Adaptive Learning Systems',
      'Generative AI & Autonomous Agents',
      'Healthcare & Clinical Diagnostics',
      'Computer Vision & Autonomous Robotics',
      'Fintech & Algorithmic Risk Analytics',
      'NLP & Neural Knowledge Graphs'
    ]
  },
  'Full Stack & Cloud Systems': {
    label: 'Full Stack & Cloud Systems',
    interests: [
      'EdTech Real-time Classrooms',
      'Microservices & Event-Driven Streaming',
      'Serverless & Edge Computing',
      'High-Throughput Distributed Caching',
      'DevOps Telemetry & Observability'
    ]
  },
  'Cybersecurity & Cryptography': {
    label: 'Cybersecurity & Cryptography',
    interests: [
      'Zero-Knowledge Access Control',
      'AI Kernel Threat Detection (eBPF)',
      'Smart Contract Static Analysis',
      'Privacy-Preserving Federated Enclaves'
    ]
  },
  'Data Science & Analytics': {
    label: 'Data Science & Analytics',
    interests: [
      'EdTech Student Performance Forecasting',
      'Real-Time Telemetry & Anomalies',
      'Multi-Modal Recommendation Engines',
      'NLP Sentiment & Financial Signal Processing'
    ]
  }
};

// Idea Generator Engine producing distinct, non-repetitive, highly impactful project ideas
function generateUniqueProjectIdeas(domain: string, interest: string, count: number): GeneratedProjectCard[] {
  const seedProjects: Record<string, Record<string, GeneratedProjectCard[]>> = {
    'Blockchain & Web3': {
      'EdTech & Academic Credential Verification': [
        {
          id: 'b-ed-1',
          title: 'Zero-Knowledge Academic Credential Engine',
          difficulty: 'Advanced',
          tagline: 'Cryptographic proof-of-degree without exposing personal student transcripts',
          description: 'A decentralized protocol enabling universities to issue tamper-proof digital diplomas via Ethereum/Polygon, allowing recruiters to verify qualifications instantly using zero-knowledge proofs.',
          techStack: ['Solidity', 'Circom (zk-SNARKs)', 'React', 'Ethers.js', 'IPFS', 'Docker'],
          roadmapSteps: [
            'Design ZK-circuits for credential attribute verification',
            'Deploy Smart Contracts for university DID registry on Sepolia testnet',
            'Build React frontend for student wallet signing & verifier portal',
            'Integrate IPFS for encrypted transcript storage'
          ],
          extraStepsCount: 3,
          estimatedHours: 42,
          resumeImpact: 'GAME CHANGER',
          architectureOverview: 'Issuer (University) signs credential hash -> Student holds zk-proof in Web3 wallet -> Employer verifies hash on-chain without viewing underlying transcript data.',
          githubUrl: 'https://github.com/edubridge-templates/zk-academic-verifier'
        },
        {
          id: 'b-ed-2',
          title: 'DeFi Sponsored Student Micro-Grants & DAO',
          difficulty: 'Intermediate',
          tagline: 'Automated milestone-driven scholarship funding via smart contracts',
          description: 'An open-source decentralized scholarship platform where alumni deposit yield-bearing stablecoins into liquidity pools that automatically release tuition micro-grants when students complete GitHub learning milestones.',
          techStack: ['Solidity', 'Hardhat', 'Next.js', 'Tailwind CSS', 'Chainlink Oracles', 'GraphQL'],
          roadmapSteps: [
            'Architect Staking & Milestone Escrow Smart Contracts',
            'Integrate Chainlink Functions to verify student GitHub PR merges',
            'Construct alumni DAO governance portal for scholarship Voting',
            'Deploy responsive dashboard for student applicant progress'
          ],
          extraStepsCount: 3,
          estimatedHours: 35,
          resumeImpact: 'VERY HIGH',
          architectureOverview: 'Alumni Staking Pool -> Chainlink Oracle checks GitHub API -> Smart Contract triggers ERC20 micro-grant release to student wallet upon milestone completion.',
          githubUrl: 'https://github.com/edubridge-templates/defi-scholarship-dao'
        },
        {
          id: 'b-ed-3',
          title: 'Decentralized Peer-to-Peer Peer Review Protocol',
          difficulty: 'Beginner',
          tagline: 'Incentivized academic paper review with tokenized reputation badges',
          description: 'A Web3 network rewarding student researchers with soulbound tokens (SBTs) for conducting peer reviews on academic research code and open-source learning repositories.',
          techStack: ['Solidity', 'React', 'Tailwind', 'Ethers.js', 'Subgraph / The Graph'],
          roadmapSteps: [
            'Create Soulbound Reputation Token ERC-5192 smart contract',
            'Build manuscript submission interface with IPFS integration',
            'Implement blind peer review review submission portal',
            'Index review activity with The Graph for real-time leaderboards'
          ],
          extraStepsCount: 2,
          estimatedHours: 28,
          resumeImpact: 'HIGH',
          architectureOverview: 'Author submits IPFS hash -> Random reviewer assigned via smart contract -> On review approval, soulbound token minted to reviewer address.',
          githubUrl: 'https://github.com/edubridge-templates/p2p-peer-review-protocol'
        }
      ]
    },
    'Artificial Intelligence & ML': {
      'EdTech & Adaptive Learning Systems': [
        {
          id: 'ai-ed-1',
          title: 'Adaptive Tutoring System with Reinforcement Learning',
          difficulty: 'Advanced',
          tagline: 'Personalized student learning paths powered by Deep Q-Networks (DQN)',
          description: 'An intelligent tutoring engine that analyzes student quiz response times, hesitation patterns, and mistake histories to dynamically adapt lesson sequencing using reinforcement learning to maximize retention.',
          techStack: ['Python', 'TensorFlow/PyTorch', 'FastAPI', 'React', 'PostgreSQL', 'Docker'],
          roadmapSteps: [
            'Design learning objective state space and reward signal',
            'Collect student interaction data and build environment simulator',
            'Train RL-based policy model for optimal content sequencing',
            'Build educator dashboard with real-time override controls'
          ],
          extraStepsCount: 3,
          estimatedHours: 45,
          resumeImpact: 'GAME CHANGER',
          architectureOverview: 'React Frontend -> FastAPI RL Agent -> PyTorch DQN Policy Model -> PostgreSQL Student History DB -> Dynamic Next-Lesson Recommendation.',
          githubUrl: 'https://github.com/edubridge-templates/rl-adaptive-tutoring'
        },
        {
          id: 'ai-ed-2',
          title: 'Automated Grading & Multi-Modal Feedback System using Vision-LLM',
          difficulty: 'Intermediate',
          tagline: 'Instant grading and step-by-step feedback for handwritten math and code',
          description: 'An AI grading pipeline using multi-modal Gemini Vision models to OCR handwritten problem solutions, evaluate step-by-step logic correctness, and generate personalized constructive feedback.',
          techStack: ['Python', 'Transformers', 'FastAPI', 'React', 'Tailwind CSS', 'Docker'],
          roadmapSteps: [
            'Collect and preprocess graded handwritten math/code datasets',
            'Configure multi-modal Vision prompt pipelines with structured JSON output',
            'Create REST API endpoints for student assignment submissions',
            'Build educator review portal for score overrides and audit logs'
          ],
          extraStepsCount: 3,
          estimatedHours: 32,
          resumeImpact: 'VERY HIGH',
          architectureOverview: 'Student uploads handwritten photo -> FastAPI receives image -> Gemini Multi-Modal Model analyzes step logic -> JSON grade and feedback returned to React UI.',
          githubUrl: 'https://github.com/edubridge-templates/multimodal-ai-grader'
        },
        {
          id: 'ai-ed-3',
          title: 'Skill Gap Analyzer with Personal Learning Paths',
          difficulty: 'Intermediate',
          tagline: 'Vector search engine matching resume skills against target job descriptions',
          description: 'A machine learning system combining semantic sentence embeddings and career taxonomy graphs to detect missing technical competencies and auto-generate weekly learning roadmaps.',
          techStack: ['Python', 'Scikit-learn', 'Qdrant / Pinecone', 'React', 'Node.js', 'PostgreSQL'],
          roadmapSteps: [
            'Design assessment instruments and skill taxonomy vector embeddings',
            'Collect baseline candidate skill profiles and target job postings',
            'Build semantic gap analysis engine with cosine similarity scoring',
            'Create interactive React UI for personalized weekly study plans'
          ],
          extraStepsCount: 3,
          estimatedHours: 30,
          resumeImpact: 'VERY HIGH',
          architectureOverview: 'Resume Text + Target Job Desc -> Embedding Model -> Vector DB Cosine Comparison -> Gap Identification -> Weekly Course & Project Generator.',
          githubUrl: 'https://github.com/edubridge-templates/skill-gap-analyzer'
        }
      ]
    }
  };

  // Generic fallback generator for any domain/interest combo ensuring rich, custom output
  const defaultIdeasForCombo: GeneratedProjectCard[] = [
    {
      id: `gen-${domain.slice(0,3)}-1`,
      title: `${interest.split('&')[0].trim()} Intelligent Optimization Engine`,
      difficulty: 'Advanced',
      tagline: `High-throughput neural pipeline tailored for ${domain}`,
      description: `An innovative enterprise-grade platform integrating automated predictive modeling and distributed orchestration to solve real-world efficiency challenges in ${interest}.`,
      techStack: ['Python', 'PyTorch', 'FastAPI', 'React', 'PostgreSQL', 'Docker'],
      roadmapSteps: [
        'Analyze domain datasets and formulate objective optimization function',
        'Train neural forecasting and feature extraction pipeline',
        'Build RESTful API backend with async message processing',
        'Develop interactive dashboard with live telemetry charts'
      ],
      extraStepsCount: 3,
      estimatedHours: 40,
      resumeImpact: 'GAME CHANGER',
      architectureOverview: 'Data Ingestion -> Preprocessing -> Model Inference Engine -> API Layer -> Real-time Visualizer UI.',
      githubUrl: 'https://github.com/edubridge-templates/intelligent-optimization-engine'
    },
    {
      id: `gen-${domain.slice(0,3)}-2`,
      title: `Automated ${interest.split('&')[0].trim()} Monitoring & Analytics System`,
      difficulty: 'Intermediate',
      tagline: `Real-time data aggregation and anomaly detection for ${domain}`,
      description: `A modern full-stack web application that continuously aggregates domain metrics, evaluates operational thresholds, and provides actionable automated alerts.`,
      techStack: ['TypeScript', 'React', 'Node.js/Express', 'PostgreSQL', 'Redis', 'Docker'],
      roadmapSteps: [
        'Design database schema for historical metric tracking',
        'Implement background workers for real-time telemetry ingestion',
        'Build anomaly detection rule engine with automated notifications',
        'Construct responsive frontend dashboard with filtering controls'
      ],
      extraStepsCount: 2,
      estimatedHours: 30,
      resumeImpact: 'VERY HIGH',
      architectureOverview: 'Telemetry Source -> Redis Cache -> Processing Service -> PostgreSQL -> React Dashboard.',
      githubUrl: 'https://github.com/edubridge-templates/analytics-monitoring-system'
    },
    {
      id: `gen-${domain.slice(0,3)}-3`,
      title: `Privacy-Preserving ${interest.split('&')[0].trim()} Verification Portal`,
      difficulty: 'Beginner',
      tagline: `Secure credential verification and access management in ${domain}`,
      description: `A user-friendly application leveraging cryptographic hashing and secure authentication to verify integrity and provenance without leaking sensitive user data.`,
      techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'SQLite/PostgreSQL'],
      roadmapSteps: [
        'Establish cryptographic hash verification utilities',
        'Build user authentication and role-based authorization layers',
        'Develop secure submission portal with client-side encryption',
        'Deploy verified badge sharing widget for external profiles'
      ],
      extraStepsCount: 2,
      estimatedHours: 22,
      resumeImpact: 'HIGH',
      architectureOverview: 'Client-side Encryption -> Secure API -> Cryptographic Verification Service -> Result Display.',
      githubUrl: 'https://github.com/edubridge-templates/verification-portal'
    }
  ];

  // Retrieve seed ideas if available
  const existing = seedProjects[domain]?.[interest];
  const pool = existing && existing.length > 0 ? existing : defaultIdeasForCombo;

  // Multiply or expand pool to match desired count (3, 6, 9) smoothly
  const result: GeneratedProjectCard[] = [];
  for (let i = 0; i < count; i++) {
    const base = pool[i % pool.length];
    if (i < pool.length) {
      result.push(base);
    } else {
      const variantNum = Math.floor(i / pool.length) + 1;
      const diffs: ('Beginner' | 'Intermediate' | 'Advanced')[] = ['Intermediate', 'Beginner', 'Advanced'];
      result.push({
        ...base,
        id: `${base.id}-v${variantNum}`,
        title: `${base.title} — Focus Area ${variantNum + 1}`,
        difficulty: diffs[i % diffs.length],
        tagline: `${base.tagline} (Specialized module ${variantNum + 1})`,
        description: `${base.description} Enhanced with tailored domain constraints for specialized industry deployment.`,
        roadmapSteps: base.roadmapSteps.map((step, idx) => `Module ${variantNum + 1}.${idx + 1}: ${step}`)
      });
    }
  }

  return result;
}

export const ProjectBuilder: React.FC<ProjectBuilderProps> = ({
  projects: propProjects,
  targetCompany: propTargetCompany,
  profile,
  onNext
}) => {
  const targetCompany = propTargetCompany || profile?.targetCompany || 'Microsoft';

  // Domain & Interest States
  const [selectedDomain, setSelectedDomain] = useState<string>('Artificial Intelligence & ML');
  const [selectedInterest, setSelectedInterest] = useState<string>('EdTech & Adaptive Learning Systems');
  const [ideaCount, setIdeaCount] = useState<number>(6);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [selectedArchModal, setSelectedArchModal] = useState<GeneratedProjectCard | null>(null);
  const [selectedDeployModal, setSelectedDeployModal] = useState<GeneratedProjectCard | null>(null);
  const [deployTab, setDeployTab] = useState<'LOCAL' | 'DOCKER' | 'CLOUDRUN' | 'VERCEL' | 'RENDER'>('LOCAL');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  // Generated project cards state
  const [generatedProjects, setGeneratedProjects] = useState<GeneratedProjectCard[]>(() => 
    generateUniqueProjectIdeas('Artificial Intelligence & ML', 'EdTech & Adaptive Learning Systems', 6)
  );

  // Available interests based on selected domain
  const availableInterests = useMemo(() => {
    return DOMAIN_INTERESTS_MAP[selectedDomain]?.interests || [
      'EdTech & Adaptive Learning',
      'Generative AI & LLM Agents',
      'Healthcare & Diagnostics',
      'Fintech Analytics'
    ];
  }, [selectedDomain]);

  // Handle domain dropdown change
  const handleDomainChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newDomain = e.target.value;
    setSelectedDomain(newDomain);
    const defaultInterest = DOMAIN_INTERESTS_MAP[newDomain]?.interests[0] || 'EdTech & Adaptive Learning';
    setSelectedInterest(defaultInterest);
  };

  // Trigger AI generation
  const handleGenerateIdeas = () => {
    setIsGenerating(true);
    setTimeout(() => {
      const newIdeas = generateUniqueProjectIdeas(selectedDomain, selectedInterest, ideaCount);
      setGeneratedProjects(newIdeas);
      setIsGenerating(false);
    }, 700);
  };

  const getDifficultyBadge = (difficulty: 'Beginner' | 'Intermediate' | 'Advanced') => {
    switch (difficulty) {
      case 'Advanced':
        return 'bg-purple-500/15 text-purple-300 border-purple-500/30';
      case 'Intermediate':
        return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
      case 'Beginner':
      default:
        return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
    }
  };

  return (
    <section id="projects" className="relative py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-white">
      {/* Title Header */}
      <div className="text-center space-y-3 mb-10">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-mono uppercase tracking-widest">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Step 05 • AI Project Generator</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-purple-200 bg-clip-text text-transparent">
          AI Project Generator
        </h2>
        <p className="text-slate-400 text-sm sm:text-base font-light max-w-2xl mx-auto">
          Get unique, plagiarism-free project ideas with architecture & roadmaps tailored directly for <span className="text-white font-medium">{targetCompany}</span> interview qualification.
        </p>
      </div>

      {/* FILTER CONTROL BAR (Matches user screenshot layout) */}
      <div className="mb-12 p-4 sm:p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl backdrop-blur-2xl">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          {/* Domain Dropdown */}
          <div className="md:col-span-4 space-y-1.5">
            <label className="text-xs font-mono uppercase text-slate-400 font-semibold flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-purple-400" />
              <span>Domain</span>
            </label>
            <div className="relative">
              <select
                value={selectedDomain}
                onChange={handleDomainChange}
                className="w-full pl-4 pr-10 py-3 rounded-2xl bg-slate-950 border border-slate-800 text-slate-100 text-sm font-medium focus:outline-none focus:border-purple-500 appearance-none cursor-pointer"
              >
                {Object.keys(DOMAIN_INTERESTS_MAP).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Specific Interests Dropdown */}
          <div className="md:col-span-4 space-y-1.5">
            <label className="text-xs font-mono uppercase text-slate-400 font-semibold flex items-center gap-1.5">
              <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
              <span>Specific Interests</span>
            </label>
            <div className="relative">
              <select
                value={selectedInterest}
                onChange={(e) => setSelectedInterest(e.target.value)}
                className="w-full pl-4 pr-10 py-3 rounded-2xl bg-slate-950 border border-slate-800 text-slate-100 text-sm font-medium focus:outline-none focus:border-purple-500 appearance-none cursor-pointer"
              >
                {availableInterests.map((interest) => (
                  <option key={interest} value={interest}>
                    {interest}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Number of Ideas Dropdown */}
          <div className="md:col-span-2 space-y-1.5">
            <div className="relative">
              <select
                value={ideaCount}
                onChange={(e) => setIdeaCount(Number(e.target.value))}
                className="w-full pl-4 pr-8 py-3 rounded-2xl bg-slate-950 border border-slate-800 text-slate-100 text-sm font-medium focus:outline-none focus:border-purple-500 appearance-none cursor-pointer"
              >
                <option value={3}>3 ideas</option>
                <option value={6}>6 ideas</option>
                <option value={9}>9 ideas</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Generate Button */}
          <div className="md:col-span-2">
            <button
              onClick={handleGenerateIdeas}
              disabled={isGenerating}
              className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-purple-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isGenerating ? (
                <span>Generating...</span>
              ) : (
                <>
                  <span>Generate {ideaCount} Ideas</span>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* GENERATED PROJECT CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {generatedProjects.map((proj) => (
          <div
            key={proj.id}
            className="p-7 rounded-3xl bg-slate-950/90 border border-slate-800/90 shadow-2xl backdrop-blur-xl flex flex-col justify-between space-y-6 hover:border-purple-500/40 transition-all duration-300 relative group"
          >
            <div className="space-y-4">
              {/* Card Header & Difficulty Badge */}
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-lg font-extrabold text-white tracking-tight leading-snug">
                  {proj.title}
                </h3>
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase border shrink-0 ${getDifficultyBadge(proj.difficulty)}`}>
                  {proj.difficulty}
                </span>
              </div>

              {/* Tagline & Description */}
              <p className="text-slate-300 text-xs font-light leading-relaxed">
                {proj.description}
              </p>

              {/* Tech Stack Badges */}
              <div className="space-y-2 pt-2 border-t border-slate-900">
                <span className="text-[10px] font-mono uppercase text-slate-400 font-semibold block tracking-wider">
                  TECH STACK
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {proj.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-purple-300 text-[11px] font-mono"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Implementation Roadmap Preview */}
              <div className="space-y-2 pt-2 border-t border-slate-900">
                <span className="text-[10px] font-mono uppercase text-purple-400 font-semibold block tracking-wider">
                  IMPLEMENTATION ROADMAP
                </span>
                <div className="space-y-1.5">
                  {proj.roadmapSteps.map((step, idx) => (
                    <div key={idx} className="flex items-start space-x-2 text-xs text-slate-300 bg-slate-900/60 p-2 rounded-xl border border-slate-800/60">
                      <span className="w-4 h-4 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-mono font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span className="text-[11px] font-medium leading-snug">{step}</span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => setSelectedArchModal(proj)}
                  className="text-[11px] font-mono text-purple-400 hover:text-purple-300 pt-1 flex items-center gap-1 cursor-pointer"
                >
                  <span>+{proj.extraStepsCount} more steps & System Architecture</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>

              {/* Card Footer Actions */}
              <div className="pt-4 border-t border-slate-800/80 grid grid-cols-3 gap-2">
                <button
                  onClick={() => setSelectedArchModal(proj)}
                  className="px-2 sm:px-2.5 py-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-300 hover:bg-purple-500/20 text-[11px] font-mono font-medium transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <Layers className="w-3.5 h-3.5 shrink-0" />
                  <span>Arch</span>
                </button>

                <button
                  onClick={() => setSelectedDeployModal(proj)}
                  className="px-2 sm:px-2.5 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 hover:bg-cyan-500/20 text-[11px] font-mono font-medium transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <Terminal className="w-3.5 h-3.5 shrink-0" />
                  <span>Deploy</span>
                </button>

                <a
                  href={proj.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-2 sm:px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 hover:text-white text-[11px] font-mono transition-all cursor-pointer whitespace-nowrap"
                >
                  <Github className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                  <span>Template</span>
                </a>
              </div>
          </div>
        ))}
      </div>

      {/* SYSTEM ARCHITECTURE MODAL */}
      {selectedArchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="max-w-2xl w-full p-6 sm:p-8 rounded-3xl bg-slate-900 border border-purple-500/30 shadow-2xl space-y-6 text-white relative">
            <div className="flex items-start justify-between">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-mono font-bold uppercase">
                  {selectedArchModal.difficulty} • ARCHITECTURE SPEC
                </span>
                <h3 className="text-xl font-bold mt-2">{selectedArchModal.title}</h3>
              </div>
              <button
                onClick={() => setSelectedArchModal(null)}
                className="text-slate-400 hover:text-white text-sm font-mono p-1 rounded-lg bg-slate-800 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-slate-300 text-xs leading-relaxed">{selectedArchModal.description}</p>

            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
              <span className="text-[10px] font-mono uppercase text-purple-400 font-bold block">
                SYSTEM ARCHITECTURE FLOW
              </span>
              <p className="text-xs font-mono text-slate-200 leading-relaxed">
                {selectedArchModal.architectureOverview}
              </p>
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-mono uppercase text-slate-400 font-bold block">
                FULL 7-STEP ROADMAP
              </span>
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {selectedArchModal.roadmapSteps.map((step, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs text-slate-300 bg-slate-950 p-2 rounded-xl">
                    <CheckCircle2 className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                    <span>Step {idx + 1}: {step}</span>
                  </div>
                ))}
                <div className="flex items-center gap-2 text-xs text-slate-300 bg-slate-950 p-2 rounded-xl">
                  <CheckCircle2 className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                  <span>Step 5: Docker Containerization & Multi-stage Build</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-300 bg-slate-950 p-2 rounded-xl">
                  <CheckCircle2 className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                  <span>Step 6: CI/CD Pipeline Setup via GitHub Actions</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-300 bg-slate-950 p-2 rounded-xl">
                  <CheckCircle2 className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                  <span>Step 7: Production Cloud Deployment & Performance Benchmarks</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
              <button
                onClick={() => setSelectedArchModal(null)}
                className="px-5 py-2.5 rounded-xl bg-slate-800 text-slate-200 text-xs font-mono hover:text-white cursor-pointer"
              >
                Close
              </button>
              <a
                href={selectedArchModal.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="px-5 py-2.5 rounded-xl bg-purple-600 text-white text-xs font-mono font-bold flex items-center gap-2 cursor-pointer"
              >
                <Github className="w-4 h-4" />
                <span>Get Starter Repository</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* DEPLOYMENT COMMANDS MODAL */}
      {selectedDeployModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="max-w-3xl w-full p-6 sm:p-8 rounded-3xl bg-slate-900 border border-cyan-500/40 shadow-2xl space-y-6 text-white relative">
            <div className="flex items-start justify-between">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-mono font-bold uppercase flex items-center gap-1.5 w-fit">
                  <Terminal className="w-3 h-3" />
                  <span>DEPLOYMENT COMMANDS & SPEC</span>
                </span>
                <h3 className="text-xl font-bold mt-2">{selectedDeployModal.title}</h3>
                <p className="text-xs font-mono text-slate-400 mt-0.5">
                  Target Stack: {selectedDeployModal.techStack.join(' • ')}
                </p>
              </div>
              <button
                onClick={() => setSelectedDeployModal(null)}
                className="text-slate-400 hover:text-white text-sm font-mono p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Target Tab Selectors */}
            <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-slate-950 border border-slate-800 overflow-x-auto">
              <button
                onClick={() => setDeployTab('LOCAL')}
                className={`px-3.5 py-2 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer ${
                  deployTab === 'LOCAL' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-md' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                1. Local Build (npm)
              </button>
              <button
                onClick={() => setDeployTab('DOCKER')}
                className={`px-3.5 py-2 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer ${
                  deployTab === 'DOCKER' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-md' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                2. Docker Container
              </button>
              <button
                onClick={() => setDeployTab('CLOUDRUN')}
                className={`px-3.5 py-2 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer ${
                  deployTab === 'CLOUDRUN' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-md' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                3. Google Cloud Run
              </button>
              <button
                onClick={() => setDeployTab('VERCEL')}
                className={`px-3.5 py-2 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer ${
                  deployTab === 'VERCEL' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-md' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                4. Vercel CLI
              </button>
              <button
                onClick={() => setDeployTab('RENDER')}
                className={`px-3.5 py-2 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer ${
                  deployTab === 'RENDER' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-md' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                5. Render (Web Service)
              </button>
            </div>

            {/* TAB CONTENTS */}
            <div className="space-y-4">
              {deployTab === 'LOCAL' && (
                <div className="space-y-3">
                  <p className="text-xs text-slate-300">Run production build & test CommonJS bundle locally on port 3000:</p>
                  {[
                    { label: 'Install Dependencies', cmd: 'npm install' },
                    { label: 'Compile Frontend & Server (Vite + esbuild)', cmd: 'npm run build' },
                    { label: 'Start Production Server', cmd: 'npm start' }
                  ].map((item, idx) => (
                    <div key={idx} className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-1.5 relative group">
                      <div className="flex items-center justify-between text-[11px] font-mono text-cyan-400">
                        <span># {item.label}</span>
                        <button
                          onClick={() => copyToClipboard(item.cmd, idx)}
                          className="text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                        >
                          {copiedIndex === idx ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          <span className="text-[10px]">{copiedIndex === idx ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                      <code className="text-xs font-mono text-slate-200 block bg-slate-900/80 p-2 rounded-xl overflow-x-auto border border-slate-800">
                        $ {item.cmd}
                      </code>
                    </div>
                  ))}
                </div>
              )}

              {deployTab === 'DOCKER' && (
                <div className="space-y-3">
                  <p className="text-xs text-slate-300">Build optimized multi-stage OCI Docker container image:</p>
                  {[
                    { label: 'Build Production Container Image', cmd: `docker build -t ${selectedDeployModal.id}:v1.0 .` },
                    { label: 'Run Container Locally on Port 3000', cmd: `docker run -p 3000:3000 -e NODE_ENV=production ${selectedDeployModal.id}:v1.0` },
                    { label: 'Verify Health Endpoint', cmd: 'curl http://localhost:3000/api/health' }
                  ].map((item, idx) => (
                    <div key={idx} className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-1.5 relative group">
                      <div className="flex items-center justify-between text-[11px] font-mono text-cyan-400">
                        <span># {item.label}</span>
                        <button
                          onClick={() => copyToClipboard(item.cmd, idx + 10)}
                          className="text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                        >
                          {copiedIndex === idx + 10 ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          <span className="text-[10px]">{copiedIndex === idx + 10 ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                      <code className="text-xs font-mono text-slate-200 block bg-slate-900/80 p-2 rounded-xl overflow-x-auto border border-slate-800">
                        $ {item.cmd}
                      </code>
                    </div>
                  ))}
                </div>
              )}

              {deployTab === 'CLOUDRUN' && (
                <div className="space-y-3">
                  <p className="text-xs text-slate-300">Deploy directly to Google Cloud Run container service:</p>
                  {[
                    { label: 'Authenticate gcloud CLI', cmd: 'gcloud auth login && gcloud config set project YOUR_PROJECT_ID' },
                    { label: 'Submit Image to Artifact Registry', cmd: `gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/${selectedDeployModal.id}:latest` },
                    { label: 'Deploy Service with Environment Variables', cmd: `gcloud run deploy ${selectedDeployModal.id}-app --image gcr.io/YOUR_PROJECT_ID/${selectedDeployModal.id}:latest --platform managed --region us-central1 --allow-unauthenticated --port 3000` }
                  ].map((item, idx) => (
                    <div key={idx} className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-1.5 relative group">
                      <div className="flex items-center justify-between text-[11px] font-mono text-cyan-400">
                        <span># {item.label}</span>
                        <button
                          onClick={() => copyToClipboard(item.cmd, idx + 20)}
                          className="text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                        >
                          {copiedIndex === idx + 20 ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          <span className="text-[10px]">{copiedIndex === idx + 20 ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                      <code className="text-xs font-mono text-slate-200 block bg-slate-900/80 p-2 rounded-xl overflow-x-auto border border-slate-800">
                        $ {item.cmd}
                      </code>
                    </div>
                  ))}
                </div>
              )}

              {deployTab === 'VERCEL' && (
                <div className="space-y-3">
                  <p className="text-xs text-slate-300">Deploy to Vercel via Serverless Edge CLI:</p>
                  {[
                    { label: 'Install Vercel CLI', cmd: 'npm i -g vercel' },
                    { label: 'Deploy Preview', cmd: 'vercel' },
                    { label: 'Deploy to Production Domain', cmd: 'vercel --prod' }
                  ].map((item, idx) => (
                    <div key={idx} className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-1.5 relative group">
                      <div className="flex items-center justify-between text-[11px] font-mono text-cyan-400">
                        <span># {item.label}</span>
                        <button
                          onClick={() => copyToClipboard(item.cmd, idx + 30)}
                          className="text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                        >
                          {copiedIndex === idx + 30 ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          <span className="text-[10px]">{copiedIndex === idx + 30 ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                      <code className="text-xs font-mono text-slate-200 block bg-slate-900/80 p-2 rounded-xl overflow-x-auto border border-slate-800">
                        $ {item.cmd}
                      </code>
                    </div>
                  ))}
                </div>
              )}

              {deployTab === 'RENDER' && (
                <div className="space-y-3">
                  <p className="text-xs text-slate-300">Deploy as a Web Service on Render (render.com):</p>
                  {[
                    { label: 'Render Web Service Build Command', cmd: 'npm install && npm run build' },
                    { label: 'Render Web Service Start Command', cmd: 'npm start' },
                    { label: 'Render Blueprint Config (render.yaml)', cmd: `services:\n  - type: web\n    name: ${selectedDeployModal.id}\n    env: node\n    buildCommand: npm install && npm run build\n    startCommand: npm start\n    envVars:\n      - key: NODE_ENV\n        value: production\n      - key: PORT\n        value: 3000` },
                    { label: 'Trigger Automated Deploy via Render CLI / API Hook', cmd: 'curl -X POST https://api.render.com/deploy/srv-YOUR_SERVICE_ID?key=YOUR_DEPLOY_KEY' }
                  ].map((item, idx) => (
                    <div key={idx} className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-1.5 relative group">
                      <div className="flex items-center justify-between text-[11px] font-mono text-cyan-400">
                        <span># {item.label}</span>
                        <button
                          onClick={() => copyToClipboard(item.cmd, idx + 40)}
                          className="text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                        >
                          {copiedIndex === idx + 40 ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          <span className="text-[10px]">{copiedIndex === idx + 40 ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                      <code className="text-xs font-mono text-slate-200 block bg-slate-900/80 p-2 rounded-xl overflow-x-auto border border-slate-800 whitespace-pre">
                        {item.cmd.startsWith('services:') ? item.cmd : `$ ${item.cmd}`}
                      </code>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
              <button
                onClick={() => setSelectedDeployModal(null)}
                className="px-5 py-2.5 rounded-xl bg-slate-800 text-slate-200 text-xs font-mono hover:text-white cursor-pointer"
              >
                Close Window
              </button>
            </div>
          </div>
        </div>
      )}

      {onNext && (
        <div className="pt-12 text-center">
          <button
            onClick={onNext}
            className="px-8 py-4 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 text-white font-bold text-xs uppercase tracking-wider shadow-xl shadow-purple-500/20 hover:opacity-95 transition-all inline-flex items-center gap-2 cursor-pointer"
          >
            <span>Explore Matched Career Opportunities →</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </section>
  );
};

