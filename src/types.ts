/**
 * EduBridge Data Models & Types
 */

export type CareerCategory = 'STUDENT' | 'GRADUATE' | 'WORKING_PROFESSIONAL' | 'CAREER_SWITCHER';

export interface Skill {
  name: string;
  category: 'technical' | 'tools' | 'architecture' | 'soft';
  proficiency: number; // 0 - 100
  isMissing: boolean;
  relevanceScore: number;
}

export interface SkillGap {
  missingSkills: string[];
  partialSkills: string[];
  matchedSkills: string[];
  gapSeverity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

export interface RoadmapPhase {
  phaseNumber: number;
  title: string;
  subtitle: string;
  durationWeeks: number;
  description: string;
  skillsToMaster: string[];
  actionableTasks: {
    id: string;
    text: string;
    completed: boolean;
    type: 'project' | 'course' | 'practice' | 'resume';
  }[];
  keyMilestone: string;
}

export interface ProjectRecommendation {
  id: string;
  title: string;
  tagline: string;
  description: string;
  targetSkillGap: string;
  skillsCovered: string[];
  complexity: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedHours: number;
  resumeImpact: 'HIGH' | 'VERY HIGH' | 'GAME CHANGER';
  deliverables: string[];
  githubTemplateUrl?: string;
}

export interface Opportunity {
  id: string;
  type: 'INTERNSHIP' | 'ENTRY_JOB' | 'HACKATHON' | 'RESEARCH' | 'OPEN_SOURCE';
  title: string;
  company: string;
  location: string;
  matchPercentage: number;
  whyMatches: string;
  profileValue: string;
  deadline?: string;
  applyUrl?: string;
  tags: string[];
}

export interface ComputerVisionMetrics {
  faceDetected: boolean;
  eyeContactScore: number; // 0 - 100
  postureScore: number; // 0 - 100
  confidenceScore: number; // 0 - 100
  engagementScore: number; // 0 - 100
  lightingQuality: 'POOR' | 'GOOD' | 'EXCELLENT';
}

export interface InterviewSession {
  role: string;
  company: string;
  question: string;
  category: 'Technical' | 'System Design' | 'Behavioral' | 'Coding';
  userAnswer?: string;
  cvMetrics?: ComputerVisionMetrics;
  feedback?: {
    overallScore: number; // 0 - 100
    technicalDepth: number;
    structureScore: number;
    communicationScore: number;
    strengths: string[];
    improvements: string[];
    idealAnswerOutline: string[];
  };
}

export interface StudentEducationContext {
  degree: string;
  branch: string;
  college: string;
  currentYear?: string;
  graduationYear?: string;
}

export interface StudentCareerContext {
  education?: StudentEducationContext;
  preparingFor?: string[];
  currentSituation?: string;
  targetRole?: string;
  targetCompanyPreference?: 'specific' | 'multiple' | 'not_decided';
  targetCompanies?: string[];
  jobPreference?: string;
  readinessLevel?: string;
  interviewReadiness?: string;
  timeHorizon?: string;
  timeline?: string;
}

export interface ExtractedSkillItem {
  id: string;
  name: string;
  category: 'language' | 'framework' | 'database' | 'cloud' | 'aiml' | 'tools' | 'soft';
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Detected';
  confidence: number; // 0 - 100
  evidenceCount: number;
}

export interface ExtractedEducation {
  id: string;
  degree: string;
  branch: string;
  institution: string;
  graduationYear: string;
  gpa?: string;
}

export interface ExtractedExperience {
  id: string;
  title: string;
  company: string;
  duration: string;
  responsibilities: string[];
}

export interface ExtractedProject {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  impact: string;
  role: string;
}

export interface ExtractedAchievement {
  id: string;
  title: string;
  event: string;
  year?: string;
  details?: string;
}

export interface ExtractedCertification {
  id: string;
  name: string;
  issuer: string;
  date?: string;
}

export interface ExtractedInternship {
  id: string;
  company: string;
  role: string;
  duration: string;
  domain: string;
}

export interface ExtractedResumeProfile {
  identity: {
    name: string;
    email: string;
    phone?: string;
    location: string;
    linkedin?: string;
  };
  education: ExtractedEducation[];
  experience: ExtractedExperience[];
  technicalSkills: ExtractedSkillItem[];
  softSkills: string[];
  projects: ExtractedProject[];
  achievements: ExtractedAchievement[];
  certifications: ExtractedCertification[];
  internships: ExtractedInternship[];
  resumeStrengthScore: number;
}

export interface IdentityLayer {
  id: string;
  name: string;
  email: string;
  careerStage: CareerCategory; // STUDENT | GRADUATE | WORKING_PROFESSIONAL | CAREER_SWITCHER
}

export interface CareerContextLayer {
  currentSituation?: string;
  targetRole: string;
  targetCompanies: string[];
  companyPreference?: 'specific' | 'multiple' | 'not_decided';
  careerGoals?: string[];
  timeline?: string;
  jobPreference?: string;
  readinessLevel?: string;
  interviewReadiness?: string;
  preparingFor?: string[];
  careerMotivation?: string;
  education?: StudentEducationContext;
}

export interface DeepProfileLayer {
  education: ExtractedEducation[];
  experience: ExtractedExperience[];
  skills: ExtractedSkillItem[];
  projects: ExtractedProject[];
  certifications: ExtractedCertification[];
  achievements: ExtractedAchievement[];
  internships: ExtractedInternship[];
  technicalStrengths: string[];
  transferableSkills: string[];
  rawResumeText: string;
}

export interface TargetLayer {
  role: string;
  companies: string[];
  companyPreference: string;
  timeline: string;
}

export interface ReadinessLayer {
  overallScore: number;
  technicalScore: number;
  projectScore: number;
  atsCompatibilityScore: number;
  interviewScore: number;
  experienceScore: number;
}

export interface PartiallySatisfiedSkill {
  skill: string;
  currentProficiency: number;
  targetProficiency: number;
  note: string;
}

export interface GapsLayer {
  satisfiedSkills: string[];
  partiallySatisfiedSkills: PartiallySatisfiedSkill[];
  missingSkills: string[];
  experienceGaps: string[];
  projectGaps: string[];
  certificationGaps: string[];
  interviewGaps: string[];
}

export interface RecommendationTraceability {
  source: 'user_context' | 'resume_evidence' | 'target_role_requirements';
  detail: string;
}

export interface TraceableTask {
  id: string;
  text: string;
  completed: boolean;
  type: 'project' | 'course' | 'practice' | 'resume';
  traceability: RecommendationTraceability;
}

export interface EnhancedRoadmapPhase extends RoadmapPhase {
  actionableTasks: TraceableTask[];
  stageFocus: string;
}

export interface UnifiedCareerProfile {
  identity: IdentityLayer;
  careerStage: CareerCategory;
  context: CareerContextLayer;
  deepProfile: DeepProfileLayer;
  target: TargetLayer;
  readiness: ReadinessLayer;
  gaps: GapsLayer;
  roadmap: EnhancedRoadmapPhase[];
}

export interface RoadmapTask {
  id: string;
  title: string;
  skill: string;
  priority: 'High' | 'Medium' | 'Low';
  estimatedMinutes: number;
  completed: boolean;
}

export interface LearningResource {
  title: string;
  platform: string;
  url: string;
  type?: 'course' | 'video' | 'doc' | 'practice';
}

export interface RoadmapWeek {
  weekNumber: number;
  weekTitle: string;
  objective: string;
  skills: string[];
  tasks: RoadmapTask[];
  learningResources: LearningResource[];
  practiceActivity: string;
  project: string;
  interviewPreparation: string;
}

export interface GeneratedRoadmap {
  id: string;
  category: string;
  targetCompany: string;
  targetRole: string;
  durationWeeks: number;
  availableStudyTime: string;
  detectedSkillGaps: string[];
  currentSkills: string[];
  weeks: RoadmapWeek[];
  completedTaskIds: Record<string, boolean>;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  id: string;
  category: CareerCategory;
  name: string;
  email?: string;
  currentTitle: string;
  targetCompany: string;
  targetRole: string;
  rawResumeText: string;
  overallReadinessScore: number;
  careerContext?: StudentCareerContext;
  extractedResumeProfile?: ExtractedResumeProfile;
  careerProfile?: UnifiedCareerProfile;
  generatedRoadmap?: GeneratedRoadmap;
  metrics: {
    technicalSkillsScore: number;
    projectPortfolioScore: number;
    atsCompatibilityScore: number;
    interviewReadinessScore: number;
    experienceScore: number;
  };
  matchedSkills: string[];
  missingSkills: string[];
  skillGap: SkillGap;
  roadmap: RoadmapPhase[];
  recommendedProjects: ProjectRecommendation[];
  opportunities: Opportunity[];
  interviewSessions: InterviewSession[];
}

export interface MentorMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  suggestedActions?: string[];
}
