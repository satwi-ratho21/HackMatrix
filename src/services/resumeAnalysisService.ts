import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, doc, setDoc } from 'firebase/firestore';

export interface ResumeAnalysisResult {
  id: string;
  atsMatchScore: number;
  profileFit: {
    level: 'Strong Match' | 'Moderate Fit' | 'Needs Optimization' | 'Low Alignment';
    summary: string;
    categoryTier: string;
    scoreBreakdown: {
      keywordDensityScore: number;
      skillsMatchScore: number;
      formattingAtsScore: number;
      experienceRelevanceScore: number;
    };
  };
  missingKeywords: {
    keyword: string;
    importance: 'High' | 'Medium' | 'Essential';
    category: 'Architecture' | 'Tools' | 'Language' | 'Methodology';
  }[];
  missingSkills: {
    skill: string;
    severity: 'Critical' | 'High Priority' | 'Recommended';
    reason: string;
  }[];
  resumeStrengths: {
    title: string;
    description: string;
  }[];
  improvementSuggestions: {
    section: 'Experience' | 'Projects' | 'Summary' | 'Formatting';
    action: string;
    example: string;
  }[];
}

export interface UploadedResumeMetadata {
  id: string;
  userId: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  uploadedAt: string;
  targetCompany: string;
  targetRole: string;
  atsMatchScore: number;
  profileFit: string;
  missingKeywords: string[];
  missingSkills: string[];
  resumeStrengths: string[];
  improvementSuggestions: string[];
}

/**
 * Service function to store resume analysis & metadata into Firestore
 */
export async function saveResumeMetadataToFirestore(
  userId: string,
  fileName: string,
  fileSize: number,
  fileType: string,
  targetCompany: string,
  targetRole: string,
  analysis: ResumeAnalysisResult
): Promise<string> {
  const docId = `resume_${userId || 'guest'}_${Date.now()}`;
  
  const payload: UploadedResumeMetadata = {
    id: docId,
    userId: userId || 'guest',
    fileName,
    fileSize,
    fileType,
    uploadedAt: new Date().toISOString(),
    targetCompany,
    targetRole,
    atsMatchScore: analysis.atsMatchScore,
    profileFit: analysis.profileFit.level,
    missingKeywords: analysis.missingKeywords.map(k => k.keyword),
    missingSkills: analysis.missingSkills.map(s => s.skill),
    resumeStrengths: analysis.resumeStrengths.map(s => s.title),
    improvementSuggestions: analysis.improvementSuggestions.map(i => i.action)
  };

  try {
    const resumeRef = doc(collection(db, 'resumes'), docId);
    await setDoc(resumeRef, payload);
    console.log('Saved resume metadata to Firestore with ID:', docId);
    return docId;
  } catch (error) {
    console.error('Error saving resume metadata to Firestore:', error);
    handleFirestoreError(error, OperationType.WRITE, `resumes/${docId}`);
    return docId;
  }
}

/**
 * Generate analysis results for the resume.
 * Designed to be swapped seamlessly with Gemini API in subsequent steps.
 */
export async function runResumeAnalysis(
  resumeText: string,
  targetRole: string,
  targetCompany: string
): Promise<ResumeAnalysisResult> {
  // Simulate processing delay for AI parsing
  await new Promise(resolve => setTimeout(resolve, 1200));

  const roleLower = targetRole.toLowerCase();
  const companyLower = targetCompany.toLowerCase();
  const textLower = resumeText.toLowerCase();

  const isAI = roleLower.includes('ai') || roleLower.includes('ml') || companyLower.includes('openai') || companyLower.includes('nvidia');
  const isBackend = roleLower.includes('backend') || roleLower.includes('cloud') || roleLower.includes('devops') || companyLower.includes('amazon');

  let baseAts = 82;
  if (textLower.length > 500) baseAts += 5;
  if (textLower.includes('metrics') || textLower.includes('%') || textLower.includes('increased')) baseAts += 4;

  const atsScore = Math.min(96, Math.max(68, baseAts));

  const missingKeywords = isAI
    ? [
        { keyword: 'RAG Architecture', importance: 'Essential' as const, category: 'Architecture' as const },
        { keyword: 'Vector Database (Pinecone/Chroma)', importance: 'High' as const, category: 'Tools' as const },
        { keyword: 'PyTorch / HuggingFace', importance: 'Essential' as const, category: 'Language' as const },
        { keyword: 'Model Deployment & Latency', importance: 'Medium' as const, category: 'Methodology' as const },
        { keyword: 'Prompt Engineering & Benchmarks', importance: 'High' as const, category: 'Methodology' as const }
      ]
    : isBackend
    ? [
        { keyword: 'Kubernetes & Helm', importance: 'Essential' as const, category: 'Tools' as const },
        { keyword: 'Microservices & gRPC', importance: 'High' as const, category: 'Architecture' as const },
        { keyword: 'Redis Caching Layer', importance: 'High' as const, category: 'Architecture' as const },
        { keyword: 'CI/CD Pipeline Automation', importance: 'Essential' as const, category: 'Methodology' as const },
        { keyword: 'PostgreSQL Query Optimization', importance: 'Medium' as const, category: 'Tools' as const }
      ]
    : [
        { keyword: 'System Design Patterns', importance: 'Essential' as const, category: 'Architecture' as const },
        { keyword: 'TypeScript / Modern ES6+', importance: 'Essential' as const, category: 'Language' as const },
        { keyword: 'Unit Testing & Jest/Vitest', importance: 'High' as const, category: 'Methodology' as const },
        { keyword: 'Docker Containerization', importance: 'High' as const, category: 'Tools' as const },
        { keyword: 'Agile & Code Reviews', importance: 'Medium' as const, category: 'Methodology' as const }
      ];

  const missingSkills = isAI
    ? [
        { skill: 'Vector Search & Embeddings', severity: 'Critical' as const, reason: 'Required for indexing knowledge bases in production AI applications.' },
        { skill: 'LLM Fine-tuning & Evaluation', severity: 'High Priority' as const, reason: 'Key differentiator for candidate evaluation at ' + targetCompany + '.' },
        { skill: 'Distributed Model Inference', severity: 'Recommended' as const, reason: 'Helpful for optimizing model response latency.' }
      ]
    : [
        { skill: 'Kubernetes Container Orchestration', severity: 'Critical' as const, reason: 'Core requirement for modern cloud backend roles at ' + targetCompany + '.' },
        { skill: 'System Design & Distributed State', severity: 'High Priority' as const, reason: 'Essential for technical interview rounds and architecture questions.' },
        { skill: 'Event-Driven Streaming (Kafka/RabbitMQ)', severity: 'Recommended' as const, reason: 'Standard paradigm for high-throughput microservices.' }
      ];

  return {
    id: `analysis_${Date.now()}`,
    atsMatchScore: atsScore,
    profileFit: {
      level: atsScore > 85 ? 'Strong Match' : atsScore > 75 ? 'Moderate Fit' : 'Needs Optimization',
      summary: `Your experience and technical skillset demonstrate solid foundational alignment with the ${targetRole} role at ${targetCompany}. Addressing key ATS keyword gaps will elevate your resume into the top candidate tier.`,
      categoryTier: 'Tier 1 Candidate Potential',
      scoreBreakdown: {
        keywordDensityScore: Math.round(atsScore * 0.92),
        skillsMatchScore: Math.round(atsScore * 0.95),
        formattingAtsScore: 94,
        experienceRelevanceScore: Math.round(atsScore * 0.88)
      }
    },
    missingKeywords,
    missingSkills,
    resumeStrengths: [
      {
        title: 'Clear Technical Project Demonstrations',
        description: 'Projects highlight hands-on development with concrete frameworks and clear technical responsibilities.'
      },
      {
        title: 'Solid Core Computer Science Foundation',
        description: 'Strong evidence of programming languages, data structures, and database principles.'
      },
      {
        title: 'Quantifiable Metric Orientations',
        description: 'Bullet points mention measurable performance improvements and active engineering tasks.'
      }
    ],
    improvementSuggestions: [
      {
        section: 'Summary',
        action: `Incorporate the exact phrase "${targetRole}" directly in your headline or professional summary section.`,
        example: `Headline: "Software Engineer specializing in Full-Stack Web Applications, Distributed Systems & ${targetRole} Architectures."`
      },
      {
        section: 'Experience',
        action: `Explicitly mention cloud tools and containerization frameworks (e.g. Docker, AWS, CI/CD) under past projects.`,
        example: `"Containerized full-stack services using Docker & GitHub Actions, automating test deployment pipelines."`
      },
      {
        section: 'Projects',
        action: `Add a dedicated 'Technologies Used' bullet for each major project to maximize ATS parser keyword density.`,
        example: `"Technologies: React, TypeScript, Node.js, Express, PostgreSQL, Tailwind CSS"`
      }
    ]
  };
}
