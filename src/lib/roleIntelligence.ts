import { RoadmapPhase } from '../types';

export interface BranchSubjectScore {
  subject: string;
  proficiency: number;   // Candidate level 0 - 100
  marketDemand: number;  // Industry requirement 0 - 100
}

export interface GrowthHistoryPoint {
  month: string;
  score: number;      // Overall readiness score
  atsScore: number;   // ATS compatibility score
}

export interface DynamicCourseRecommendation {
  id: string;
  title: string;
  platform: string;
  skillTag: string;
  estimatedHours: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  reasoning: string;
  searchQuery: string;
}

export interface DomainCompetency {
  category: string;
  matchedScore: number;
  gapScore: number;
  industryBenchmark: number;
}

export interface CompanyBenchmark {
  metric: string;
  candidateScore: number;
  targetCompanyBar: number;
  industryAvg: number;
}

export interface WeeklyStudyAllocation {
  domain: string;
  hours: number;
  progressPercent: number;
  color: string;
}

export interface CompanyRoleProfile {
  atsScore: number;
  overallReadiness: number;
  technicalScore: number;
  projectPortfolioScore: number;
  atsCompatibilityScore: number;
  interviewReadinessScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  roadmap: RoadmapPhase[];
  branchSubjectsMatrix: BranchSubjectScore[];
  scoreGrowthHistory: GrowthHistoryPoint[];
  dynamicCourses: DynamicCourseRecommendation[];
  domainCompetencyBreakdown: DomainCompetency[];
  companyBenchmarkComparison: CompanyBenchmark[];
  weeklyStudyAllocation: WeeklyStudyAllocation[];
}

// Helper hashing function to produce stable pseudo-random variations per resume content
function stringHash(str: string): number {
  let hash = 0;
  if (!str || str.length === 0) return 42;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return Math.abs(hash);
}

export function generateCompanyRoleIntelligence(
  targetCompany: string = 'Google',
  targetRole: string = 'Software Engineer',
  rawResumeText: string = '',
  branch: string = 'Computer Science'
): CompanyRoleProfile {
  const company = targetCompany || 'Top Tech Employers';
  const role = targetRole || 'Software Engineer';
  const roleLower = role.toLowerCase();
  const companyLower = company.toLowerCase();
  const resumeLower = (rawResumeText || '').toLowerCase();
  const branchLower = (branch || '').toLowerCase();

  const resumeHash = stringHash(rawResumeText + company + role + branch);
  const hashVal = (offset: number) => ((resumeHash + offset * 17) % 30); // 0..29

  // Skill pools by role domain
  let potentialSkills: { name: string; category: string }[] = [];
  
  if (roleLower.includes('frontend') || roleLower.includes('web')) {
    potentialSkills = [
      { name: 'JavaScript (ES6+)', category: 'core' },
      { name: 'TypeScript', category: 'core' },
      { name: 'React.js', category: 'framework' },
      { name: 'Next.js & SSR', category: 'framework' },
      { name: 'HTML5 & CSS3', category: 'core' },
      { name: 'Tailwind CSS', category: 'ui' },
      { name: 'State Management (Zustand/Redux)', category: 'architecture' },
      { name: 'Web Performance & Web Vitals', category: 'optimization' },
      { name: 'Testing (Jest / Cypress)', category: 'testing' },
      { name: 'REST APIs & GraphQL', category: 'network' },
      { name: 'Git & GitHub Workflow', category: 'tools' },
      { name: 'CI/CD & Vercel Deployment', category: 'devops' }
    ];
  } else if (roleLower.includes('backend') || roleLower.includes('server')) {
    potentialSkills = [
      { name: 'Java / Python / Go', category: 'core' },
      { name: 'Node.js & Express', category: 'framework' },
      { name: 'Data Structures & Algorithms', category: 'core' },
      { name: 'PostgreSQL & SQL Optimization', category: 'database' },
      { name: 'MongoDB / Redis Caching', category: 'database' },
      { name: 'System Design & Distributed Systems', category: 'architecture' },
      { name: 'Docker & Containerization', category: 'devops' },
      { name: 'Kubernetes Cluster Mgmt', category: 'devops' },
      { name: 'REST APIs & gRPC Services', category: 'network' },
      { name: 'Kafka & Event Streaming', category: 'architecture' },
      { name: 'AWS / GCP Cloud Services', category: 'cloud' },
      { name: 'Security & OAuth2 / JWT', category: 'security' }
    ];
  } else if (roleLower.includes('data') || roleLower.includes('ai') || roleLower.includes('ml')) {
    potentialSkills = [
      { name: 'Python & Pandas', category: 'core' },
      { name: 'SQL & Data Warehousing', category: 'database' },
      { name: 'Machine Learning (Scikit-Learn)', category: 'aiml' },
      { name: 'Deep Learning (PyTorch / TensorFlow)', category: 'aiml' },
      { name: 'Transformer Architectures & LLMs', category: 'aiml' },
      { name: 'MLOps & Model Deployment', category: 'devops' },
      { name: 'Feature Engineering & Data Cleaning', category: 'data' },
      { name: 'Big Data (Spark / Hadoop)', category: 'bigdata' },
      { name: 'Vector Databases (Chroma / Pinecone)', category: 'database' },
      { name: 'Linear Algebra & Statistics', category: 'math' },
      { name: 'Data Visualization (Tableau / Matplotlib)', category: 'analytics' },
      { name: 'Git & Model Version Control', category: 'tools' }
    ];
  } else if (roleLower.includes('cloud') || roleLower.includes('devops')) {
    potentialSkills = [
      { name: 'Linux Shell & Bash Scripting', category: 'core' },
      { name: 'Docker Container Runtimes', category: 'devops' },
      { name: 'Kubernetes & Helm Charts', category: 'devops' },
      { name: 'Terraform & Infrastructure as Code', category: 'cloud' },
      { name: 'AWS Services (EC2, S3, ECS, IAM)', category: 'cloud' },
      { name: 'GCP / Azure Cloud Architectures', category: 'cloud' },
      { name: 'CI/CD Pipelines (GitHub Actions / Jenkins)', category: 'devops' },
      { name: 'Prometheus & Grafana Monitoring', category: 'observability' },
      { name: 'Networking & VPC Security', category: 'network' },
      { name: 'Python / Go Automation Scripts', category: 'core' }
    ];
  } else {
    // Default Software Engineering Pool
    potentialSkills = [
      { name: 'Data Structures & Algorithms', category: 'core' },
      { name: 'System Design & Scalability', category: 'architecture' },
      { name: 'Object-Oriented Programming (OOP)', category: 'core' },
      { name: 'Git & Collaborative Version Control', category: 'tools' },
      { name: 'RESTful API Engineering', category: 'network' },
      { name: 'Relational DBMS & SQL Queries', category: 'database' },
      { name: 'Cloud Architecture (AWS/GCP)', category: 'cloud' },
      { name: 'Docker & Microservices', category: 'devops' },
      { name: 'CI/CD & Automated Testing', category: 'testing' },
      { name: 'Operating Systems & Concurrency', category: 'core' },
      { name: 'Agile & Code Review Practices', category: 'process' }
    ];
  }

  // Detect which skills exist in resume vs missing
  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  potentialSkills.forEach((sk) => {
    const term = sk.name.toLowerCase().split(' ')[0];
    if (resumeLower.includes(term) || (sk.name.length < 5 && resumeLower.includes(sk.name.toLowerCase()))) {
      matchedSkills.push(sk.name);
    } else {
      missingSkills.push(sk.name);
    }
  });

  // Ensure minimum matched and missing skills for balanced display
  if (matchedSkills.length < 3) {
    matchedSkills.push('Computer Science Fundamentals', 'Problem Solving & Logic', 'Git & GitHub');
  }
  if (missingSkills.length < 4) {
    missingSkills.push('System Design & Microservices', 'Cloud Deployment (AWS/GCP)', 'Docker Containerization', 'Automated Testing Suites');
  }

  // Company specific additions
  if (companyLower.includes('google') && !missingSkills.includes('Large Scale Distributed Systems')) {
    missingSkills.unshift('Large Scale Distributed Systems');
  } else if (companyLower.includes('amazon') && !missingSkills.includes('AWS Cloud Native Services')) {
    missingSkills.unshift('AWS Cloud Native Services');
  } else if (companyLower.includes('microsoft') && !missingSkills.includes('Azure Enterprise Systems')) {
    missingSkills.unshift('Azure Enterprise Systems');
  } else if (companyLower.includes('meta') && !missingSkills.includes('High-Throughput Concurrent Systems')) {
    missingSkills.unshift('High-Throughput Concurrent Systems');
  }

  // Dynamic ATS Score Calculation based on resume length and matched skill density
  let baseAts = 65 + (matchedSkills.length * 4) - (missingSkills.length * 2) + hashVal(1);
  if (rawResumeText.length > 500) baseAts += 8;
  if (rawResumeText.length > 1500) baseAts += 5;
  const atsScore = Math.min(96, Math.max(52, baseAts));

  const technicalScore = Math.min(95, Math.max(50, atsScore - 2 + hashVal(2)));
  const projectPortfolioScore = Math.min(92, Math.max(48, atsScore - 5 + hashVal(3)));
  const interviewReadinessScore = Math.min(90, Math.max(45, atsScore - 8 + hashVal(4)));
  const overallReadiness = Math.round((atsScore + technicalScore + projectPortfolioScore + interviewReadinessScore) / 4);

  // 1. DYNAMIC SKILL MATRIX RADAR DATA (Branch & Subjects based)
  let branchSubjectsMatrix: BranchSubjectScore[] = [];

  if (branchLower.includes('ai') || branchLower.includes('data science') || branchLower.includes('machine learning')) {
    branchSubjectsMatrix = [
      { subject: 'Python & DS', proficiency: Math.min(95, 60 + hashVal(5)), marketDemand: 90 },
      { subject: 'ML & PyTorch', proficiency: Math.min(90, 50 + hashVal(6)), marketDemand: 92 },
      { subject: 'Linear Algebra', proficiency: Math.min(88, 55 + hashVal(7)), marketDemand: 80 },
      { subject: 'SQL & Big Data', proficiency: Math.min(85, 45 + hashVal(8)), marketDemand: 85 },
      { subject: 'MLOps & Deployment', proficiency: Math.min(80, 35 + hashVal(9)), marketDemand: 88 },
      { subject: 'LLMs & RAG', proficiency: Math.min(85, 40 + hashVal(10)), marketDemand: 95 }
    ];
  } else if (branchLower.includes('ece') || branchLower.includes('electronics')) {
    branchSubjectsMatrix = [
      { subject: 'Embedded C/C++', proficiency: Math.min(90, 65 + hashVal(5)), marketDemand: 88 },
      { subject: 'Microcontrollers', proficiency: Math.min(88, 60 + hashVal(6)), marketDemand: 82 },
      { subject: 'Signal Processing', proficiency: Math.min(85, 50 + hashVal(7)), marketDemand: 78 },
      { subject: 'VLSI / Verilog', proficiency: Math.min(82, 45 + hashVal(8)), marketDemand: 80 },
      { subject: 'IoT Systems', proficiency: Math.min(85, 55 + hashVal(9)), marketDemand: 85 },
      { subject: 'Python Scripting', proficiency: Math.min(88, 58 + hashVal(10)), marketDemand: 90 }
    ];
  } else if (branchLower.includes('eee') || branchLower.includes('electrical')) {
    branchSubjectsMatrix = [
      { subject: 'Circuit Theory', proficiency: Math.min(88, 65 + hashVal(5)), marketDemand: 80 },
      { subject: 'Control Systems', proficiency: Math.min(85, 58 + hashVal(6)), marketDemand: 82 },
      { subject: 'Power Electronics', proficiency: Math.min(82, 52 + hashVal(7)), marketDemand: 85 },
      { subject: 'MATLAB / Python', proficiency: Math.min(90, 60 + hashVal(8)), marketDemand: 88 },
      { subject: 'Embedded Hardware', proficiency: Math.min(82, 48 + hashVal(9)), marketDemand: 84 },
      { subject: 'Smart Grids', proficiency: Math.min(80, 42 + hashVal(10)), marketDemand: 80 }
    ];
  } else if (branchLower.includes('mech') || branchLower.includes('civil')) {
    branchSubjectsMatrix = [
      { subject: 'Engineering Math', proficiency: Math.min(90, 65 + hashVal(5)), marketDemand: 80 },
      { subject: 'CAD/CAM & Design', proficiency: Math.min(88, 62 + hashVal(6)), marketDemand: 85 },
      { subject: 'Structural/Thermo', proficiency: Math.min(85, 55 + hashVal(7)), marketDemand: 78 },
      { subject: 'Python Analytics', proficiency: Math.min(80, 45 + hashVal(8)), marketDemand: 88 },
      { subject: 'SQL & Data Analysis', proficiency: Math.min(82, 48 + hashVal(9)), marketDemand: 85 },
      { subject: 'Project Management', proficiency: Math.min(85, 52 + hashVal(10)), marketDemand: 82 }
    ];
  } else {
    // Standard CSE / IT Subject Matrix matching the user's design image:
    // React, TypeScript, Node.js, System Design, Cloud (AWS), Testing
    branchSubjectsMatrix = [
      { subject: 'React', proficiency: Math.min(95, 65 + hashVal(5)), marketDemand: 92 },
      { subject: 'TypeScript', proficiency: Math.min(92, 58 + hashVal(6)), marketDemand: 88 },
      { subject: 'Node.js', proficiency: Math.min(90, 52 + hashVal(7)), marketDemand: 86 },
      { subject: 'System Design', proficiency: Math.min(85, 42 + hashVal(8)), marketDemand: 94 },
      { subject: 'Cloud (AWS)', proficiency: Math.min(88, 48 + hashVal(9)), marketDemand: 90 },
      { subject: 'Testing', proficiency: Math.min(82, 50 + hashVal(10)), marketDemand: 82 }
    ];
  }

  // 2. DYNAMIC SCORE GROWTH HISTORY (Monthly progress matching image)
  const baseGrowth = Math.max(45, overallReadiness - 22);
  const scoreGrowthHistory: GrowthHistoryPoint[] = [
    { month: 'Jan', score: baseGrowth, atsScore: Math.max(40, atsScore - 25) },
    { month: 'Feb', score: baseGrowth + 5, atsScore: Math.max(45, atsScore - 18) },
    { month: 'Mar', score: baseGrowth + 10, atsScore: Math.max(52, atsScore - 12) },
    { month: 'Apr', score: baseGrowth + 16, atsScore: Math.max(65, atsScore - 6) },
    { month: 'May', score: overallReadiness, atsScore: atsScore }
  ];

  // 3. DYNAMIC COURSES DERIVED FROM RESUME MISSING SKILLS
  const dynamicCourses: DynamicCourseRecommendation[] = missingSkills.slice(0, 6).map((skill, idx) => {
    const platforms = ['Coursera', 'Udemy', 'NPTEL', 'YouTube', 'GeeksforGeeks', 'edX'];
    const platform = platforms[idx % platforms.length];
    const levels: ('Beginner' | 'Intermediate' | 'Advanced')[] = ['Intermediate', 'Advanced', 'Intermediate', 'Advanced', 'Beginner'];
    const hours = ['12 hrs', '24 hrs', '18 hrs', '30 hrs', '15 hrs'];

    return {
      id: `course-${idx}-${stringHash(skill)}`,
      title: `Mastering ${skill} for ${role} @ ${company}`,
      platform,
      skillTag: skill,
      estimatedHours: hours[idx % hours.length],
      level: levels[idx % levels.length],
      reasoning: `Identified as a critical gap in your resume for ${company}'s ${role} ATS evaluation.`,
      searchQuery: `${skill} ${role} ${company} complete course tutorial`
    };
  });

  // 4. DYNAMIC ROADMAP PHASES CUSTOMIZED TO RESUME & TARGET
  const roadmap: RoadmapPhase[] = [
    {
      phaseNumber: 1,
      title: `Phase 1: Resume Gap Bridge for ${role}`,
      subtitle: `Targeting ${missingSkills.slice(0, 2).join(' & ')}`,
      durationWeeks: 3,
      description: `Bridge your top resume gaps specifically required for ${role} positions at ${company}. Focus on hands-on proof of work in ${missingSkills[0] || 'Core Architecture'}.`,
      skillsToMaster: missingSkills.slice(0, 3),
      actionableTasks: [
        {
          id: 'task-1-1',
          text: `Complete deep-dive learning module on ${missingSkills[0] || 'System Design'} on Coursera/Udemy`,
          completed: false,
          type: 'course'
        },
        {
          id: 'task-1-2',
          text: `Implement practical prototype applying ${missingSkills[1] || 'Cloud Services'} and store on GitHub`,
          completed: false,
          type: 'project'
        },
        {
          id: 'task-1-3',
          text: `Refactor resume experience section with quantified metrics for ${matchedSkills[0] || 'Core Skills'}`,
          completed: false,
          type: 'resume'
        }
      ],
      keyMilestone: `Verified competency in ${missingSkills[0] || 'Core Skill Gap'}`
    },
    {
      phaseNumber: 2,
      title: `Phase 2: ${company}-Level Portfolio Build`,
      subtitle: `Building Production Architecture`,
      durationWeeks: 4,
      description: `Construct a production-ready application showcasing ${missingSkills.slice(2, 4).join(', ')} aligned with ${company}'s engineering benchmarks.`,
      skillsToMaster: missingSkills.slice(2, 5),
      actionableTasks: [
        {
          id: 'task-2-1',
          text: `Architect full-stack app featuring ${missingSkills[2] || 'Docker'} & ${missingSkills[3] || 'Microservices'}`,
          completed: false,
          type: 'project'
        },
        {
          id: 'task-2-2',
          text: `Set up automated CI/CD pipeline & live deployment URL with observability`,
          completed: false,
          type: 'project'
        },
        {
          id: 'task-2-3',
          text: `Publish open-source repository with comprehensive README and architectural diagrams`,
          completed: false,
          type: 'project'
        }
      ],
      keyMilestone: `Deployed live production portfolio project for ${company}`
    },
    {
      phaseNumber: 3,
      title: `Phase 3: ATS Resume Optimization & ${company} Keyword Match`,
      subtitle: `Targeting 85%+ ATS Compatibility`,
      durationWeeks: 2,
      description: `Fine-tune your resume layout, action verbs, and keyword density for ${company}'s automated applicant tracking systems.`,
      skillsToMaster: ['ATS Resume Formatting', 'STAR Method Bullet Points', 'Keyword Optimization'],
      actionableTasks: [
        {
          id: 'task-3-1',
          text: `Run EduBridge AI Resume Scanner against live ${company} ${role} job specifications`,
          completed: false,
          type: 'resume'
        },
        {
          id: 'task-3-2',
          text: `Eliminate layout formatting errors and integrate verified target keywords`,
          completed: false,
          type: 'resume'
        }
      ],
      keyMilestone: `Verified ${atsScore + 8}% ATS Compatibility Score`
    },
    {
      phaseNumber: 4,
      title: `Phase 4: ${company} Technical & Behavioral Mock Rounds`,
      subtitle: `Computer Vision Interview Readiness`,
      durationWeeks: 3,
      description: `Conduct simulated live technical and behavioral interviews tailored to ${company}'s hiring bar using Computer Vision depth scoring.`,
      skillsToMaster: ['Technical Problem Solving', 'System Design Communication', 'Behavioral STAR Method'],
      actionableTasks: [
        {
          id: 'task-4-1',
          text: `Complete 3 full AI Mock Interview rounds with real-time gaze & tone feedback`,
          completed: false,
          type: 'practice'
        },
        {
          id: 'task-4-2',
          text: `Review past interview questions & coding patterns frequently asked at ${company}`,
          completed: false,
          type: 'practice'
        }
      ],
      keyMilestone: `Ready for ${company} Onsite Interview`
    }
  ];

  // 5. DOMAIN COMPETENCY BREAKDOWN CHART DATA
  const domainCompetencyBreakdown: DomainCompetency[] = [
    {
      category: 'Core CS & DSA',
      matchedScore: Math.min(100, Math.max(40, technicalScore + 5)),
      gapScore: Math.max(10, 100 - (technicalScore + 5)),
      industryBenchmark: 88
    },
    {
      category: 'Frameworks & Tools',
      matchedScore: Math.min(100, Math.max(45, atsScore + 2)),
      gapScore: Math.max(10, 100 - (atsScore + 2)),
      industryBenchmark: 82
    },
    {
      category: 'Backend & Databases',
      matchedScore: Math.min(100, Math.max(35, overallReadiness - 4)),
      gapScore: Math.max(10, 100 - (overallReadiness - 4)),
      industryBenchmark: 85
    },
    {
      category: 'Cloud & DevOps',
      matchedScore: Math.min(100, Math.max(30, overallReadiness - 12)),
      gapScore: Math.max(10, 100 - (overallReadiness - 12)),
      industryBenchmark: 78
    },
    {
      category: 'System Architecture',
      matchedScore: Math.min(100, Math.max(35, projectPortfolioScore - 5)),
      gapScore: Math.max(10, 100 - (projectPortfolioScore - 5)),
      industryBenchmark: 80
    }
  ];

  // 6. TARGET COMPANY BENCHMARK COMPARISON CHART DATA
  const companyBenchmarkComparison: CompanyBenchmark[] = [
    {
      metric: 'ATS Match',
      candidateScore: atsScore,
      targetCompanyBar: Math.min(95, atsScore + 14),
      industryAvg: 62
    },
    {
      metric: 'Technical Depth',
      candidateScore: technicalScore,
      targetCompanyBar: Math.min(95, technicalScore + 12),
      industryAvg: 58
    },
    {
      metric: 'Portfolio Quality',
      candidateScore: projectPortfolioScore,
      targetCompanyBar: Math.min(95, projectPortfolioScore + 15),
      industryAvg: 54
    },
    {
      metric: 'Interview Prep',
      candidateScore: interviewReadinessScore,
      targetCompanyBar: Math.min(95, interviewReadinessScore + 18),
      industryAvg: 50
    },
    {
      metric: 'Overall Fit',
      candidateScore: overallReadiness,
      targetCompanyBar: Math.min(95, overallReadiness + 12),
      industryAvg: 60
    }
  ];

  // 7. WEEKLY RECOMMENDED STUDY HOURS ALLOCATION
  const weeklyStudyAllocation: WeeklyStudyAllocation[] = [
    {
      domain: 'DSA & Coding',
      hours: 8,
      progressPercent: 75,
      color: '#6366f1'
    },
    {
      domain: 'System Architecture',
      hours: 6,
      progressPercent: 60,
      color: '#38bdf8'
    },
    {
      domain: 'Cloud / DevOps / APIs',
      hours: 5,
      progressPercent: 45,
      color: '#ec4899'
    },
    {
      domain: 'Resume & Portfolio Build',
      hours: 4,
      progressPercent: 85,
      color: '#10b981'
    },
    {
      domain: 'AI Mock Interviews',
      hours: 3,
      progressPercent: 50,
      color: '#f59e0b'
    }
  ];

  return {
    atsScore,
    overallReadiness,
    technicalScore,
    projectPortfolioScore,
    atsCompatibilityScore: atsScore,
    interviewReadinessScore,
    matchedSkills,
    missingSkills,
    roadmap,
    branchSubjectsMatrix,
    scoreGrowthHistory,
    dynamicCourses,
    domainCompetencyBreakdown,
    companyBenchmarkComparison,
    weeklyStudyAllocation
  };
}
