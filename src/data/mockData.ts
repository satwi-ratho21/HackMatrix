import { UserProfile, ProjectRecommendation, Opportunity, RoadmapPhase } from '../types';

export const SAMPLE_RESUMES = {
  STUDENT: `Alex Rivera
Computer Science & Engineering Student | Class of 2026
Skills: Python, C++, JavaScript, React, HTML/CSS, SQL, Data Structures & Algorithms, Git
Projects: 
- Campus Event Finder: React app for students to discover club events using Google Maps API.
- Basic Sentiment Analyzer: Python script using NLTK for movie review sentiment analysis.
Experience:
- Computer Science Club Web Lead: Maintained club website and organized 2 coding hackathons.
Education:
- B.S. in Computer Science & Engineering, State Tech University (GPA: 3.7/4.0)`,

  GRADUATE: `Jordan Chen
Recent Computer Engineering Graduate (2025)
Skills: Java, Python, TypeScript, Node.js, Express, Docker, PostgreSQL, REST APIs, System Design basics, AWS (S3, EC2)
Projects:
- Microservices E-Commerce Platform: Built product catalog and order processing with Node.js and PostgreSQL, deployed on AWS EC2.
- Real-time Code Collaboration Tool: WebSockets + React collaborative text editor.
Experience:
- Software Engineering Intern at TechCorp (6 months): Optimized API endpoints reducing latency by 25%.
Education:
- B.S. in Computer Engineering, Tech Institute (GPA: 3.8/4.0)`,

  WORKING_PROFESSIONAL: `Samira Patel
Software Engineer (2+ Years Experience)
Skills: Python, Go, Kubernetes, Docker, AWS, PostgreSQL, Redis, Microservices, CI/CD, Kafka, Prometheus
Experience:
- Software Engineer at Enterprise Systems Inc (2023 - Present): Engineered event-driven backend pipelines handling 2M daily API requests.
- Associate Developer at CloudWorks (2022 - 2023): Containerized legacy applications using Docker & Kubernetes.
Education:
- B.Tech in Information Technology`,

  CAREER_SWITCHER: `David Miller
Electrical Engineer switching to AI & Machine Learning Engineering
Skills: Python, MATLAB, C/C++, Linear Algebra, Multivariable Calculus, NumPy, Pandas, Scikit-learn, SQL, PyTorch basics
Projects:
- Signal Processing for Acoustic Sensors: Developed custom noise filter algorithms in Python/NumPy.
- Predictive Maintenance Model: Scikit-learn random forest classifier predicting equipment failures.
Experience:
- Senior Electrical Hardware Engineer (4 years): Designed high-speed PCB layouts and embedded firmware.
Education:
- B.S. in Electrical Engineering`
};

export const DREAM_COMPANIES = [
  { name: 'Microsoft', logo: '💻', tag: 'Big Tech', focus: 'AI Systems, Cloud Infrastructure, Azure & Enterprise ML' },
  { name: 'Google', logo: '🌐', tag: 'FAANG', focus: 'Large Language Models, Distributed Systems, Search & Android' },
  { name: 'Nvidia', logo: '⚡', tag: 'AI & Hardware', focus: 'CUDA, Accelerated Computing, Deep Learning & Autonomous Systems' },
  { name: 'Amazon', logo: '📦', tag: 'Cloud Leader', focus: 'AWS Architecture, Distributed Databases, Microservices' },
  { name: 'OpenAI', logo: '🧠', tag: 'AI Pioneer', focus: 'Frontier LLMs, Transformer Optimization, Fine-tuning & Agents' },
  { name: 'Tesla', logo: '🚗', tag: 'Autonomy', focus: 'Real-time Computer Vision, Embedded Linux & Robotics' },
  { name: 'Infosys / TCS', logo: '🏢', tag: 'Global Services', focus: 'Full Stack Java/Python, Enterprise Cloud & Software Testing' },
  { name: 'High-Growth Startup', logo: '🚀', tag: 'Unicorn', focus: 'Full Stack AI, Fast Prototyping, Next.js & Vector DBs' }
];

export const DREAM_ROLES = [
  'AI Engineer',
  'Software Engineer (Backend)',
  'Full Stack AI Developer',
  'Data Scientist & ML Specialist',
  'Cloud & DevOps Engineer',
  'Embedded Systems Engineer',
  'System Architect / Infrastructure Lead'
];

export function getPresetProfile(category: 'STUDENT' | 'GRADUATE' | 'WORKING_PROFESSIONAL' | 'CAREER_SWITCHER', targetCompany: string = 'Microsoft', targetRole: string = 'AI Engineer'): UserProfile {
  const isAI = targetRole.toLowerCase().includes('ai') || targetRole.toLowerCase().includes('ml') || targetCompany === 'OpenAI' || targetCompany === 'Nvidia';
  const isCloud = targetRole.toLowerCase().includes('cloud') || targetRole.toLowerCase().includes('backend') || targetCompany === 'Amazon';

  const missingSkills = isAI
    ? ['PyTorch', 'Large Language Models (LLMs)', 'RAG & Vector Databases', 'Model Deployment (Triton/vLLM)', 'Distributed System Design', 'MLOps & Weights & Biases']
    : isCloud
    ? ['Kubernetes', 'Microservices Design', 'Kafka Event Streaming', 'AWS Lambda & DynamoDB', 'Distributed Caching (Redis)', 'CI/CD Pipelines']
    : ['System Design & Scalability', 'Docker & Containerization', 'GraphQL & RESTful Architecture', 'Advanced Data Structures & Algorithms', 'Performance Profiling'];

  const matchedSkills = category === 'STUDENT'
    ? ['Python', 'JavaScript/React', 'Data Structures & Algorithms', 'SQL Basics', 'Git']
    : category === 'GRADUATE'
    ? ['Java/Python', 'Node.js Express', 'REST APIs', 'PostgreSQL', 'AWS Basics', 'Docker Fundamentals']
    : category === 'WORKING_PROFESSIONAL'
    ? ['Python', 'Go', 'Docker', 'PostgreSQL', 'Microservices', 'REST APIs', 'Git', 'Linux']
    : ['Python', 'Linear Algebra & Calculus', 'NumPy & Pandas', 'Scikit-learn', 'C++'];

  const readinessScore = category === 'STUDENT' ? 74 : category === 'GRADUATE' ? 82 : category === 'WORKING_PROFESSIONAL' ? 88 : 71;

  const defaultRoadmap: RoadmapPhase[] = [
    {
      phaseNumber: 1,
      title: 'Foundation & Core Alignment',
      subtitle: 'Close core conceptual gaps required by ' + targetCompany,
      durationWeeks: 3,
      description: `Establish a rock-solid grasp of core mathematical and engineering concepts expected for the ${targetRole} role.`,
      skillsToMaster: [matchedSkills[0], matchedSkills[1] || 'Core CS Principles', missingSkills[0]],
      actionableTasks: [
        { id: 't1', text: `Review ${targetCompany}'s engineering blog on ${targetRole} architectures`, completed: true, type: 'course' },
        { id: 't2', text: `Complete 15 target LeetCode Medium algorithms focused on arrays, trees & graphs`, completed: false, type: 'practice' },
        { id: 't3', text: `Set up local environment with ${missingSkills[0]} and Docker`, completed: false, type: 'project' }
      ],
      keyMilestone: `Demonstrate mastery of ${missingSkills[0]} fundamentals and standard DS&A.`
    },
    {
      phaseNumber: 2,
      title: 'Targeted Skill Acquisition',
      subtitle: 'Build depth in high-value missing technical areas',
      durationWeeks: 4,
      description: `Focus exclusively on bridging the top missing skills identified by EduBridge AI.`,
      skillsToMaster: [missingSkills[0], missingSkills[1], missingSkills[2] || 'APIs'],
      actionableTasks: [
        { id: 't4', text: `Build a mini micro-service using ${missingSkills[0]} and ${missingSkills[1]}`, completed: false, type: 'project' },
        { id: 't5', text: `Implement asynchronous message queues and state persistence`, completed: false, type: 'project' },
        { id: 't6', text: `Write unit tests achieving >80% code coverage`, completed: false, type: 'practice' }
      ],
      keyMilestone: `Functional prototype using ${missingSkills[0]} & ${missingSkills[1]}.`
    },
    {
      phaseNumber: 3,
      title: 'Production-Grade Capstone Project',
      subtitle: 'Build a high-impact portfolio piece tailored for ' + targetCompany,
      durationWeeks: 5,
      description: `Create a resume-worthy project that proves you can build production system software required at ${targetCompany}.`,
      skillsToMaster: missingSkills.slice(0, 4),
      actionableTasks: [
        { id: 't7', text: `Design system architecture diagram for multi-node deployment`, completed: false, type: 'project' },
        { id: 't8', text: `Implement CI/CD workflow with GitHub Actions and Docker Hub`, completed: false, type: 'project' },
        { id: 't9', text: `Deploy application live to AWS/GCP with custom domain & latency benchmarking`, completed: false, type: 'project' }
      ],
      keyMilestone: `Live deployed production application with open-source GitHub repository.`
    },
    {
      phaseNumber: 4,
      title: 'Industry Experience & Opportunities',
      subtitle: 'Apply skills in hackathons, open source, or targeted internships',
      durationWeeks: 3,
      description: `Gain verified real-world signal through hackathon participation and open-source contributions.`,
      skillsToMaster: ['Open Source Collaboration', 'System Optimization', 'Agile Engineering'],
      actionableTasks: [
        { id: 't10', text: `Submit pull request to a top open-source framework repository`, completed: false, type: 'project' },
        { id: 't11', text: `Participate in an upcoming AI/Cloud Hackathon matching your journey`, completed: false, type: 'practice' },
        { id: 't12', text: `Apply to curated internships matching your ${readinessScore}% readiness score`, completed: false, type: 'resume' }
      ],
      keyMilestone: `Verified open-source pull request or top hackathon submission.`
    },
    {
      phaseNumber: 5,
      title: 'Company-Specific Interview Mastery',
      subtitle: `Master ${targetCompany}'s technical interview format`,
      durationWeeks: 3,
      description: `Practice live technical interviews, system design whiteboarding, and behavioral STAR stories.`,
      skillsToMaster: ['System Design Whiteboarding', 'Mock Interview Execution', 'STAR Behavioral Protocol'],
      actionableTasks: [
        { id: 't13', text: `Complete 3 sessions with EduBridge AI Computer Vision Interview Coach`, completed: false, type: 'practice' },
        { id: 't14', text: `Draft 5 STAR method behavioral stories aligned with ${targetCompany}'s leadership principles`, completed: false, type: 'resume' },
        { id: 't15', text: `Solve 10 company-tagged high-frequency interview questions`, completed: false, type: 'practice' }
      ],
      keyMilestone: `Simulated interview score exceeding 85% in EduBridge Coach.`
    },
    {
      phaseNumber: 6,
      title: 'Job Readiness & Placement Launch',
      subtitle: `Optimize ATS resume and launch targeted referral outreach`,
      durationWeeks: 2,
      description: `Final resume polish, portfolio highlight reel, and direct recruiter positioning.`,
      skillsToMaster: ['ATS Resume Optimization', 'Recruiter Outreach Strategy', 'Offer Negotiation'],
      actionableTasks: [
        { id: 't16', text: `Re-run EduBridge Resume Scanner to confirm >90% ATS match`, completed: false, type: 'resume' },
        { id: 't17', text: `Reach out to 5 engineers at ${targetCompany} using EduBridge networking templates`, completed: false, type: 'resume' },
        { id: 't18', text: `Submit official application for ${targetRole} position`, completed: false, type: 'resume' }
      ],
      keyMilestone: `Direct interview invitation or referral at ${targetCompany}.`
    }
  ];

  const recommendedProjects: ProjectRecommendation[] = [
    {
      id: 'p1',
      title: isAI ? 'Multi-Modal RAG & Neural Search Engine' : 'Distributed Event-Driven Cloud Pipeline',
      tagline: isAI ? 'Production vector database + LLM orchestration with evaluation pipeline' : 'High-throughput Kafka streaming pipeline with Kubernetes deployment',
      description: isAI 
        ? `Build an enterprise-grade Retrieval-Augmented Generation system using PyTorch, Qdrant/Pinecone, and LangChain/LlamaIndex. Features semantic chunking, hybrid keyword/vector search, and latency benchmarking.`
        : `Architect a scalable backend processing system capable of handling 10k+ requests/sec using Go/Node.js, Apache Kafka, Redis caching, and Kubernetes autoscale nodes.`,
      targetSkillGap: missingSkills[0] || 'Distributed Systems',
      skillsCovered: isAI ? ['Python', 'PyTorch', 'Vector DBs', 'RAG', 'Docker', 'FastAPI'] : ['Go/Node.js', 'Kafka', 'Kubernetes', 'Redis', 'Docker', 'CI/CD'],
      complexity: 'Advanced',
      estimatedHours: 40,
      resumeImpact: 'GAME CHANGER',
      deliverables: ['Live Cloud URL', 'GitHub Repo with Architecture Diagram', 'Performance Benchmark Report'],
      githubTemplateUrl: 'https://github.com/edubridge-templates/ai-rag-pipeline'
    },
    {
      id: 'p2',
      title: 'AI-Powered Resume ATS Optimization Engine',
      tagline: 'Semantic parser + LLM resume scanner with match score visualizer',
      description: 'Develop a full-stack web application that parses candidate PDF resumes, compares vector embeddings against job descriptions, and highlights skill gaps with interactive visual charts.',
      targetSkillGap: missingSkills[1] || 'Full Stack Integration',
      skillsCovered: ['React', 'TypeScript', 'Tailwind CSS', 'Python/FastAPI', 'Embedding APIs', 'Docker'],
      complexity: 'Intermediate',
      estimatedHours: 25,
      resumeImpact: 'VERY HIGH',
      deliverables: ['Interactive Web App', 'REST API documentation', 'Docker Container'],
      githubTemplateUrl: 'https://github.com/edubridge-templates/resume-ats-analyzer'
    },
    {
      id: 'p3',
      title: isAI ? 'Autonomous AI Coding Agent Platform' : 'Microservices Observability & Logging Stack',
      tagline: isAI ? 'Multi-agent orchestration loop with sandboxed code execution' : 'Distributed tracing with Prometheus, Grafana, and OpenTelemetry',
      description: isAI
        ? 'Create an autonomous agent framework that takes natural language specs, plans file edits, runs unit tests in Docker, and fixes errors automatically.'
        : 'Implement end-to-end telemetry across 4 independent microservices using OpenTelemetry, logging into Elasticsearch and Grafana dashboard.',
      targetSkillGap: missingSkills[2] || 'System Engineering',
      skillsCovered: isAI ? ['Python', 'LLM Function Calling', 'Docker SDK', 'AsyncIO', 'Streamlit/React'] : ['Docker', 'Prometheus', 'Grafana', 'OpenTelemetry', 'Golang'],
      complexity: 'Advanced',
      estimatedHours: 35,
      resumeImpact: 'VERY HIGH',
      deliverables: ['System Architecture Walkthrough Video', 'Open-Source GitHub Repository'],
      githubTemplateUrl: 'https://github.com/edubridge-templates/agent-platform'
    }
  ];

  const opportunities: Opportunity[] = [
    {
      id: 'o1',
      type: category === 'STUDENT' || category === 'GRADUATE' ? 'INTERNSHIP' : 'ENTRY_JOB',
      title: category === 'STUDENT' ? `Software Engineering Intern - ${targetRole}` : `${targetRole} - Early Career`,
      company: targetCompany,
      location: 'Redmond, WA / Remote',
      matchPercentage: readinessScore,
      whyMatches: `Your background in ${matchedSkills.slice(0, 2).join(', ')} aligns 85% with ${targetCompany}'s requirements. Completing Phase 3 of your EduBridge roadmap bridges remaining gaps.`,
      profileValue: `Direct pipeline to ${targetCompany} full-time engineering offers with mentorship from Senior Principal Engineers.`,
      deadline: 'Rolling Applications (Apply via EduBridge)',
      applyUrl: '#',
      tags: [targetRole, 'Top Tech', 'Hybrid/Remote']
    },
    {
      id: 'o2',
      type: 'HACKATHON',
      title: 'Global AI & Cloud Acceleration Hackathon 2026',
      company: 'Microsoft Azure & OpenAI',
      location: 'Virtual / Worldwide',
      matchPercentage: 94,
      whyMatches: 'Perfect match for testing your newly acquired PyTorch & RAG skills while competing for $50,000 in cloud credits and direct recruiter fast-tracks.',
      profileValue: 'Winning project badge placed directly at the top of your resume and guaranteed recruiter screening.',
      deadline: 'Ends in 12 Days',
      applyUrl: '#',
      tags: ['Hackathon', '$50k Prizes', 'Recruiter Fast-Track']
    },
    {
      id: 'o3',
      type: 'OPEN_SOURCE',
      title: 'Core Contributor - Distributed AI Inference Engine',
      company: 'OpenSource ML Foundation',
      location: 'Remote',
      matchPercentage: 88,
      whyMatches: 'Looking for developers with strong Python/C++ skills to optimize CUDA kernel bindings and REST API layers.',
      profileValue: 'Demonstrates real production pull requests reviewed by top staff engineers in Silicon Valley.',
      deadline: 'Ongoing',
      applyUrl: '#',
      tags: ['Open Source', 'GitHub Stars 15k+', 'C++ / Python']
    }
  ];

  return {
    id: 'user-' + Date.now(),
    category,
    name: category === 'STUDENT' ? 'Alex Rivera' : category === 'GRADUATE' ? 'Jordan Chen' : category === 'WORKING_PROFESSIONAL' ? 'Samira Patel' : 'David Miller',
    currentTitle: category === 'STUDENT' ? 'Computer Science Student' : category === 'GRADUATE' ? 'Computer Engineering Graduate' : category === 'WORKING_PROFESSIONAL' ? 'Software Engineer' : 'Electrical Engineer',
    targetCompany,
    targetRole,
    rawResumeText: SAMPLE_RESUMES[category],
    overallReadinessScore: readinessScore,
    metrics: {
      technicalSkillsScore: readinessScore + 5,
      projectPortfolioScore: readinessScore - 4,
      atsCompatibilityScore: 86,
      interviewReadinessScore: readinessScore - 8,
      experienceScore: category === 'WORKING_PROFESSIONAL' ? 90 : 72
    },
    matchedSkills,
    missingSkills,
    skillGap: {
      missingSkills,
      partialSkills: ['Docker & Containerization', 'REST API Testing', 'Git Branching Strategy'],
      matchedSkills,
      gapSeverity: readinessScore < 75 ? 'HIGH' : 'MEDIUM'
    },
    roadmap: defaultRoadmap,
    recommendedProjects,
    opportunities,
    interviewSessions: [
      {
        role: targetRole,
        company: targetCompany,
        question: `How would you design a scalable microservices backend for ${targetCompany}'s ${targetRole} team handling 100,000 concurrent requests?`,
        category: 'System Design',
        userAnswer: 'I would decouple services using an asynchronous message queue like Apache Kafka, deploy containers using Kubernetes with auto-scaling triggers, and use Redis for distributed caching.',
        cvMetrics: {
          faceDetected: true,
          eyeContactScore: 88,
          postureScore: 92,
          confidenceScore: 84,
          engagementScore: 90,
          lightingQuality: 'EXCELLENT'
        },
        feedback: {
          overallScore: 86,
          technicalDepth: 88,
          structureScore: 85,
          communicationScore: 85,
          strengths: ['Clear identification of message queues (Kafka)', 'Mentioned auto-scaling & caching'],
          improvements: ['Elaborate on database sharding and rate limiting mechanisms', 'Mention failover strategy for Redis cache stampede'],
          idealAnswerOutline: [
            '1. Functional Requirements & Scale Estimation (QPS, Memory)',
            '2. API Gateway & Load Balancer setup (Layer 7 routing)',
            '3. Core Microservices breakdown + Kafka event bus',
            '4. Storage Tier (PostgreSQL sharding + Redis caching strategy)',
            '5. Observability (Prometheus / OpenTelemetry)'
          ]
        }
      }
    ]
  };
}
