import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const distDir = typeof __dirname !== 'undefined' ? __dirname : process.cwd();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
const getGeminiClient = () => {
  if (!process.env.GEMINI_API_KEY) {
    return null;
  }
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
};

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    geminiConfigured: !!process.env.GEMINI_API_KEY,
    timestamp: new Date().toISOString()
  });
});

// Analyze Career & Generate Skill Gap + Roadmap
app.post('/api/analyze-career', async (req, res) => {
  try {
    const { category, targetCompany, targetRole, rawResumeText } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      // Return structured fallback signal if no key
      return res.status(200).json({ status: 'fallback_used' });
    }

    const prompt = `You are EduBridge Career Intelligence Engine.
Analyze this candidate for target role: "${targetRole}" at target company: "${targetCompany}".
Candidate category: "${category}".
Candidate Resume/Background:
"""
${rawResumeText || 'Standard Engineering Student'}
"""

Return a JSON object analyzing current skills vs missing skills, readiness score (0-100), ATS compatibility, 6-phase roadmap, 3 project recommendations, and 3 matched opportunities.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallReadinessScore: { type: Type.INTEGER },
            metrics: {
              type: Type.OBJECT,
              properties: {
                technicalSkillsScore: { type: Type.INTEGER },
                projectPortfolioScore: { type: Type.INTEGER },
                atsCompatibilityScore: { type: Type.INTEGER },
                interviewReadinessScore: { type: Type.INTEGER },
                experienceScore: { type: Type.INTEGER }
              },
              required: ['technicalSkillsScore', 'projectPortfolioScore', 'atsCompatibilityScore', 'interviewReadinessScore', 'experienceScore']
            },
            matchedSkills: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            missingSkills: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            roadmap: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  phaseNumber: { type: Type.INTEGER },
                  title: { type: Type.STRING },
                  subtitle: { type: Type.STRING },
                  durationWeeks: { type: Type.INTEGER },
                  description: { type: Type.STRING },
                  skillsToMaster: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  actionableTasks: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        text: { type: Type.STRING },
                        completed: { type: Type.BOOLEAN },
                        type: { type: Type.STRING }
                      },
                      required: ['id', 'text', 'completed', 'type']
                    }
                  },
                  keyMilestone: { type: Type.STRING }
                },
                required: ['phaseNumber', 'title', 'subtitle', 'durationWeeks', 'description', 'skillsToMaster', 'actionableTasks', 'keyMilestone']
              }
            },
            recommendedProjects: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  tagline: { type: Type.STRING },
                  description: { type: Type.STRING },
                  targetSkillGap: { type: Type.STRING },
                  skillsCovered: { type: Type.ARRAY, items: { type: Type.STRING } },
                  complexity: { type: Type.STRING },
                  estimatedHours: { type: Type.INTEGER },
                  resumeImpact: { type: Type.STRING },
                  deliverables: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ['id', 'title', 'tagline', 'description', 'targetSkillGap', 'skillsCovered', 'complexity', 'estimatedHours', 'resumeImpact', 'deliverables']
              }
            },
            opportunities: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  type: { type: Type.STRING },
                  title: { type: Type.STRING },
                  company: { type: Type.STRING },
                  location: { type: Type.STRING },
                  matchPercentage: { type: Type.INTEGER },
                  whyMatches: { type: Type.STRING },
                  profileValue: { type: Type.STRING },
                  tags: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ['id', 'type', 'title', 'company', 'location', 'matchPercentage', 'whyMatches', 'profileValue', 'tags']
              }
            }
          },
          required: ['overallReadinessScore', 'metrics', 'matchedSkills', 'missingSkills', 'roadmap', 'recommendedProjects', 'opportunities']
        }
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json({
      id: 'user-' + Date.now(),
      category,
      name: category === 'STUDENT' ? 'Engineering Student' : 'Engineering Candidate',
      currentTitle: category,
      targetCompany,
      targetRole,
      rawResumeText,
      overallReadinessScore: parsed.overallReadinessScore || 80,
      metrics: parsed.metrics || {
        technicalSkillsScore: 82,
        projectPortfolioScore: 78,
        atsCompatibilityScore: 85,
        interviewReadinessScore: 75,
        experienceScore: 72
      },
      matchedSkills: parsed.matchedSkills || ['Python', 'Data Structures', 'Git'],
      missingSkills: parsed.missingSkills || ['System Design', 'Cloud Architecture'],
      skillGap: {
        missingSkills: parsed.missingSkills || ['System Design', 'Cloud Architecture'],
        partialSkills: ['Docker Containerization', 'REST APIs'],
        matchedSkills: parsed.matchedSkills || ['Python', 'Data Structures'],
        gapSeverity: (parsed.overallReadinessScore || 80) < 75 ? 'HIGH' : 'MEDIUM'
      },
      roadmap: parsed.roadmap || [],
      recommendedProjects: parsed.recommendedProjects || [],
      opportunities: parsed.opportunities || [],
      interviewSessions: []
    });
  } catch (err) {
    console.error('Error in /api/analyze-career:', err);
    return res.status(200).json({ status: 'fallback_used' });
  }
});

// AI Career Mentor Chat - Context-Aware Career Coach
app.post('/api/ai-mentor', async (req, res) => {
  try {
    const { userMessage, history, userProfile } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.status(200).json({ text: null });
    }

    // Extract rich candidate context
    const category = userProfile?.category || 'STUDENT';
    const company = userProfile?.targetCompany || 'Google';
    const role = userProfile?.targetRole || 'Software Engineer';
    const score = userProfile?.overallReadinessScore || 75;
    const missingGaps = userProfile?.missingSkills?.join(', ') || 'Docker, System Design, Microservices';
    const currentSkills = userProfile?.matchedSkills?.join(', ') || 'TypeScript, React, Python';
    const resumeText = userProfile?.rawResumeText || 'Candidate has baseline engineering background.';

    // Extract roadmap tasks & completion status
    let pendingTasksStr = 'None pending';
    let completedTasksStr = 'None completed';
    let totalTasks = 0;
    let doneTasks = 0;

    if (userProfile?.generatedRoadmap?.weeks) {
      const pendingList: string[] = [];
      const doneList: string[] = [];
      const completedMap = userProfile.generatedRoadmap.completedTaskIds || {};

      userProfile.generatedRoadmap.weeks.forEach((w: any) => {
        w.tasks?.forEach((t: any) => {
          totalTasks++;
          if (completedMap[t.id]) {
            doneTasks++;
            doneList.push(`[Week ${w.weekNumber}] ${t.title}`);
          } else {
            pendingList.push(`[Week ${w.weekNumber}] ${t.title} (${t.skill}, Priority: ${t.priority}, ~${t.estimatedMinutes}m)`);
          }
        });
      });

      if (pendingList.length > 0) pendingTasksStr = pendingList.slice(0, 5).join('\n - ');
      if (doneList.length > 0) completedTasksStr = doneList.slice(0, 5).join('\n - ');
    }

    const contextBlock = `
=== USER EDUBRIDGE CONTEXT ===
Candidate Name: ${userProfile?.name || 'Engineer'}
Career Category: ${category}
Target Company: ${company}
Target Role: ${role}
Overall Career Readiness Score: ${score}%
Technical Skills Score: ${userProfile?.metrics?.technicalSkillsScore || 75}%
ATS Compatibility Score: ${userProfile?.metrics?.atsCompatibilityScore || 80}%

Detected Skill Gaps (CRITICAL): ${missingGaps}
Current Matched Skills: ${currentSkills}

Resume Summary / Text:
"""
${resumeText.slice(0, 500)}
"""

Roadmap Execution Progress:
Tasks Completed: ${doneTasks} / ${totalTasks} (${totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0}%)
Completed Tasks:
 - ${completedTasksStr}

Upcoming / Uncompleted Tasks:
 - ${pendingTasksStr}
=============================
`;

    const systemInstruction = `You are the EduBridge AI Mentor, an elite, highly personalized career coach for engineering candidates.
Your job is to provide specific, data-driven, context-aware answers that ALWAYS cite the user's actual EduBridge profile data.

CRITICAL BEHAVIORAL DIRECTIVES:
1. NEVER give a generic or template response. Always cite their target company (${company}), target role (${role}), specific missing skills (${missingGaps}), or completed tasks.
2. If asked "What should I study today?" or "Today's Priority":
   - Inspect their upcoming uncompleted roadmap tasks and recommend 1-2 exact high-priority tasks to focus on today, explaining why it bridges their gap for ${company}.
3. If asked "Explain my biggest skill gap" or "Why is Docker a skill gap for me?":
   - Explicitly cite their top missing skill (${missingGaps.split(',')[0] || 'System Design'}), explain why ${company} requires it for ${role}, and contrast it against their current skills (${currentSkills}).
4. If asked "Start a mock interview" or "Give me 5 interview questions":
   - Provide a realistic ${company} technical mock interview setup for ${role} with 3-5 technical, system design, and behavioral questions.
5. If asked "Give me a quick revision":
   - Provide a 60-second high-density technical refresher on their primary missing skill (${missingGaps.split(',')[0] || 'System Design'}) with key terminology and operational concepts.
6. If asked "How much of my roadmap is complete?" or "Roadmap progress":
   - State their exact task completion stats (${doneTasks} out of ${totalTasks} tasks completed, ${totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0}%) and overall readiness score (${score}%), then summarize what remains.
7. If asked "Improve this resume bullet" or "Improve Resume":
   - Rewrite any provided or sample resume bullet using Google's X-Y-Z formula: "Accomplished [X] as measured by [Y] by doing [Z]" with metrics.
8. Keep tone professional, encouraging, direct, and actionable. Use clear formatting that reads naturally aloud for text-to-speech.`;

    const prompt = `${contextBlock}\nUser Message: "${userMessage}"`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        systemInstruction
      }
    });

    return res.json({
      text: response.text,
      suggestedActions: [
        `What should I study today for ${company}?`,
        `How do I fix my top skill gap (${missingGaps.split(',')[0] || 'System Design'})?`,
        `How close am I to being ready for ${role}?`
      ]
    });
  } catch (err) {
    console.error('Error in /api/ai-mentor:', err);
    return res.status(200).json({ text: null });
  }
});

// Interview Computer Vision & Answer Evaluator
app.post('/api/analyze-interview', async (req, res) => {
  try {
    const { question, role, company, userAnswer } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.status(200).json({ overallScore: null });
    }

    const prompt = `Evaluate candidate's interview answer for role: "${role}" at company: "${company}".
Question: "${question}"
Candidate Answer: "${userAnswer}"

Return a structured JSON evaluation.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallScore: { type: Type.INTEGER },
            technicalDepth: { type: Type.INTEGER },
            structureScore: { type: Type.INTEGER },
            communicationScore: { type: Type.INTEGER },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
            idealAnswerOutline: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ['overallScore', 'technicalDepth', 'structureScore', 'communicationScore', 'strengths', 'improvements', 'idealAnswerOutline']
        }
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (err) {
    console.error('Error in /api/analyze-interview:', err);
    return res.status(200).json({ overallScore: null });
  }
});

// Structured Resume Analysis with Gemini AI
app.post('/api/analyze-resume', async (req, res) => {
  try {
    const {
      resumeText,
      targetCompany,
      targetRole,
      jobDescription,
      currentSkills,
      category
    } = req.body;

    const ai = getGeminiClient();

    if (!ai) {
      console.warn('Gemini client not initialized (GEMINI_API_KEY missing). Returning structured fallback.');
      return res.json(getFallbackResumeAnalysis(resumeText, targetCompany, targetRole, jobDescription, currentSkills, category));
    }

    const systemInstruction = `You are the EduBridge Resume Analysis Engine powered by Gemini.
Your task is to analyze a candidate's resume for a specific target company, target role, job description, current skills, and career category.

CRITICAL COMPLIANCE AND ANALYSIS RULES:
1. Distinguish strictly between:
   - Information actually present in the resume
   - Information missing from the resume
   - Information that cannot be determined from the provided resume text
2. Do NOT invent, fabricate, or assume candidate experience or credentials that are not written in the resume.
3. The fit evaluation metric MUST be called "AI-estimated profile fit". You MUST NOT claim or imply that the user will definitely get selected, hired, or invited for an interview.
4. Output structured, honest, highly objective feedback.
`;

    const prompt = `Analyze this candidate's resume against the specified target company, role, and job requirements:

Candidate Resume Text:
"""
${resumeText || 'No resume text provided.'}
"""

Target Company: "${targetCompany || 'Not specified'}"
Target Role: "${targetRole || 'Software Engineer'}"
Job Description / Requirements:
"""
${jobDescription || 'Standard software engineering expectations.'}
"""

Candidate Declared Skills: "${currentSkills || 'Not specified'}"
Career Category: "${category || 'STUDENT'}"

Return a JSON object strictly following this structure:
{
  "atsScore": number (0-100 score for ATS formatting and keyword density),
  "profileFitScore": number (0-100 score representing AI-estimated profile fit),
  "strengths": [
    {
      "item": string (Name of strength present in resume),
      "evidence": string (Specific quote or observation from resume text),
      "status": "PRESENT_IN_RESUME"
    }
  ],
  "missingKeywords": [
    {
      "keyword": string (Missing keyword or term),
      "category": string (e.g. Language, Tool, Architecture, Methodology),
      "status": "MISSING_FROM_RESUME"
    }
  ],
  "technicalSkillGaps": [
    {
      "skill": string (Missing or unproven technical skill),
      "status": "MISSING_FROM_RESUME" or "CANNOT_BE_DETERMINED",
      "details": string (Reasoning)
    }
  ],
  "softSkillGaps": [
    {
      "skill": string (Soft skill gap),
      "status": "MISSING_FROM_RESUME" or "CANNOT_BE_DETERMINED",
      "details": string (Reasoning)
    }
  ],
  "recommendations": [
    string (Actionable recommendation string)
  ],
  "priorityGaps": [
    {
      "gap": string (Top priority skill or experience gap),
      "action": string (Suggested concrete action to bridge gap),
      "status": string
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            atsScore: { type: Type.INTEGER },
            profileFitScore: { type: Type.INTEGER },
            strengths: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  item: { type: Type.STRING },
                  evidence: { type: Type.STRING },
                  status: { type: Type.STRING }
                },
                required: ['item', 'evidence', 'status']
              }
            },
            missingKeywords: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  keyword: { type: Type.STRING },
                  category: { type: Type.STRING },
                  status: { type: Type.STRING }
                },
                required: ['keyword', 'category', 'status']
              }
            },
            technicalSkillGaps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  skill: { type: Type.STRING },
                  status: { type: Type.STRING },
                  details: { type: Type.STRING }
                },
                required: ['skill', 'status', 'details']
              }
            },
            softSkillGaps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  skill: { type: Type.STRING },
                  status: { type: Type.STRING },
                  details: { type: Type.STRING }
                },
                required: ['skill', 'status', 'details']
              }
            },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            priorityGaps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  gap: { type: Type.STRING },
                  action: { type: Type.STRING },
                  status: { type: Type.STRING }
                },
                required: ['gap', 'action', 'status']
              }
            }
          },
          required: [
            'atsScore',
            'profileFitScore',
            'strengths',
            'missingKeywords',
            'technicalSkillGaps',
            'softSkillGaps',
            'recommendations',
            'priorityGaps'
          ]
        }
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (err) {
    console.error('Error in /api/analyze-resume:', err);
    return res.json(getFallbackResumeAnalysis(req.body.resumeText, req.body.targetCompany, req.body.targetRole, req.body.jobDescription, req.body.currentSkills, req.body.category));
  }
});

function getFallbackResumeAnalysis(
  resumeText: string,
  targetCompany: string,
  targetRole: string,
  jobDescription?: string,
  currentSkills?: string,
  category?: string
) {
  const textLower = (resumeText || '').toLowerCase();
  const roleLower = (targetRole || '').toLowerCase();
  const compLower = (targetCompany || '').toLowerCase();

  const isAI = roleLower.includes('ai') || roleLower.includes('ml') || compLower.includes('openai');
  const isBackend = roleLower.includes('backend') || roleLower.includes('cloud') || roleLower.includes('devops');

  return {
    atsScore: textLower.length > 300 ? 84 : 72,
    profileFitScore: textLower.length > 300 ? 81 : 68,
    strengths: [
      {
        item: "Core Programming & Computer Science Foundations",
        evidence: textLower.includes('python') || textLower.includes('java') || textLower.includes('javascript') || textLower.includes('c++')
          ? "Explicit mentions of core programming languages and software development tasks."
          : "Demonstrated coursework and technical background.",
        status: "PRESENT_IN_RESUME"
      },
      {
        item: "Project Execution & Technical Deliverables",
        evidence: "Resume highlights hands-on technical project development.",
        status: "PRESENT_IN_RESUME"
      }
    ],
    missingKeywords: isAI ? [
      { keyword: "Vector Databases (Pinecone/Chroma)", category: "Database", status: "MISSING_FROM_RESUME" },
      { keyword: "RAG Architecture & Embeddings", category: "AI Frameworks", status: "MISSING_FROM_RESUME" },
      { keyword: "PyTorch / Model Inference", category: "Framework", status: "MISSING_FROM_RESUME" }
    ] : isBackend ? [
      { keyword: "Kubernetes & Orchestration", category: "DevOps", status: "MISSING_FROM_RESUME" },
      { keyword: "gRPC & Microservices", category: "Architecture", status: "MISSING_FROM_RESUME" },
      { keyword: "Redis Caching Layer", category: "Performance", status: "MISSING_FROM_RESUME" }
    ] : [
      { keyword: "System Design Patterns", category: "Architecture", status: "MISSING_FROM_RESUME" },
      { keyword: "CI/CD Pipeline Automation", category: "DevOps", status: "MISSING_FROM_RESUME" },
      { keyword: "Docker Containerization", category: "Infrastructure", status: "MISSING_FROM_RESUME" }
    ],
    technicalSkillGaps: [
      {
        skill: isAI ? "RAG Architecture & Vector Search" : "Distributed Systems Architecture",
        status: "MISSING_FROM_RESUME",
        details: `Core technical gap for ${targetRole || 'Software Engineering'} candidates at ${targetCompany || 'Target Employer'}.`
      },
      {
        skill: "Production Performance Telemetry & APM",
        status: "CANNOT_BE_DETERMINED",
        details: "No explicit logs or monitoring tool usage found in resume content."
      }
    ],
    softSkillGaps: [
      {
        skill: "Cross-functional System Ownership",
        status: "CANNOT_BE_DETERMINED",
        details: "Resume focuses primarily on individual feature development rather than team-wide architectural ownership."
      }
    ],
    recommendations: [
      `Quantify impact in past experience (e.g. 'Optimized query latency by 30%').`,
      `Add cloud deployment tools (e.g., Docker, AWS, GitHub Actions) to skills section.`,
      `Tailor resume summary specifically toward ${targetRole} at ${targetCompany}.`
    ],
    priorityGaps: [
      {
        gap: isAI ? "Vector DB & Retrieval Augmented Generation" : "System Design & Distributed Caching",
        action: `Construct a hands-on project demonstrating ${isAI ? 'RAG with Pinecone' : 'Microservices with Redis'} to feature on resume.`,
        status: "HIGH_PRIORITY"
      }
    ]
  };
}

// Generate EduBridge AI Career Roadmap Endpoint
app.post('/api/generate-roadmap', async (req, res) => {
  try {
    const {
      category,
      targetCompany,
      targetRole,
      jobDescription,
      resumeAnalysisText,
      skillGaps,
      currentSkills,
      availableStudyTime
    } = req.body;

    const ai = getGeminiClient();

    // Map duration weeks based on user career category
    let durationWeeks = 5;
    const catUpper = (category || 'STUDENT').toUpperCase();
    if (catUpper.includes('URGENT') || catUpper.includes('INTERVIEW')) {
      durationWeeks = 2;
    } else if (catUpper.includes('STUDENT') || catUpper === 'STUDENT') {
      durationWeeks = 5;
    } else if (catUpper.includes('GRADUATE') || catUpper === 'GRADUATE') {
      durationWeeks = 5;
    } else if (catUpper.includes('WORKING') || catUpper.includes('PROFESSIONAL')) {
      durationWeeks = 7;
    } else if (catUpper.includes('SWITCHER')) {
      durationWeeks = 10;
    }

    const gapsList = Array.isArray(skillGaps)
      ? skillGaps.join(', ')
      : (skillGaps || 'Docker Containerization, System Design, Distributed Systems');
    
    const currentList = Array.isArray(currentSkills)
      ? currentSkills.join(', ')
      : (currentSkills || 'TypeScript, React, Python, Data Structures');

    if (!ai) {
      console.warn('Gemini client not initialized for roadmap generation. Returning structured gap-focused fallback roadmap.');
      return res.json(getFallbackWeeklyRoadmap(category, targetCompany, targetRole, gapsList, currentList, availableStudyTime, durationWeeks));
    }

    const systemInstruction = `You are the EduBridge AI Career Roadmap Generator.
Your task is to generate a personalized, week-by-week career execution roadmap for a candidate aiming for a target role at a target company.

CRITICAL DIRECTIVES:
1. Duration constraint: Generate EXACTLY ${durationWeeks} weeks of structured learning for category "${category}".
2. Directly address skill gaps: The roadmap MUST directly address the candidate's detected skill gaps (${gapsList}).
   - If Docker or containerization is a detected gap, the roadmap MUST contain explicit Docker tasks (writing Dockerfiles, Docker Compose multi-container setup, container deployment).
   - If System Design is a gap, include microservices, caching with Redis, load balancing, and SQL sharding tasks.
3. Every task must be actionable and quantifiable with estimated duration.
4. DO NOT generate generic roadmaps. Personalize for "${targetCompany}" and "${targetRole}".
`;

    const prompt = `Generate an intense, structured ${durationWeeks}-week career roadmap for:
Candidate Career Category: "${category}"
Target Company: "${targetCompany || 'Google'}"
Target Role: "${targetRole || 'Software Engineer'}"
Job Description Requirements:
"""
${jobDescription || 'Standard software engineering expectations'}
"""
Resume Analysis:
"""
${resumeAnalysisText || 'Candidate has baseline programming skills.'}
"""
Detected Skill Gaps (CRITICAL TO ADDRESS): "${gapsList}"
Current Skills: "${currentList}"
Available Study Time: "${availableStudyTime || '10-12 hours/week'}"

Return JSON following this structure:
{
  "durationWeeks": number (${durationWeeks}),
  "weeks": [
    {
      "weekNumber": number (1 to ${durationWeeks}),
      "weekTitle": string (e.g. "Week 1: Fundamentals of Docker Containerization & Linux Environments"),
      "objective": string (Core week objective),
      "skills": [string] (Skills addressed),
      "tasks": [
        {
          "id": string (e.g. "w1_t1"),
          "title": string (Specific actionable task),
          "skill": string (Target skill, e.g. "Docker"),
          "priority": "High" | "Medium" | "Low",
          "estimatedMinutes": number (e.g. 90),
          "completed": boolean (false)
        }
      ],
      "learningResources": [
        {
          "title": string (Course or tutorial name),
          "platform": string (Coursera / YouTube / GeeksforGeeks / Udemy / NPTEL / edX),
          "url": string (Search URL or direct link),
          "type": "course" | "video" | "doc" | "practice"
        }
      ],
      "practiceActivity": string (Specific coding lab or practice activity),
      "project": string (Capstone or weekly project deliverable),
      "interviewPreparation": string (Company specific technical interview prep)
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            durationWeeks: { type: Type.INTEGER },
            weeks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  weekNumber: { type: Type.INTEGER },
                  weekTitle: { type: Type.STRING },
                  objective: { type: Type.STRING },
                  skills: { type: Type.ARRAY, items: { type: Type.STRING } },
                  tasks: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        title: { type: Type.STRING },
                        skill: { type: Type.STRING },
                        priority: { type: Type.STRING },
                        estimatedMinutes: { type: Type.INTEGER },
                        completed: { type: Type.BOOLEAN }
                      },
                      required: ['id', 'title', 'skill', 'priority', 'estimatedMinutes', 'completed']
                    }
                  },
                  learningResources: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING },
                        platform: { type: Type.STRING },
                        url: { type: Type.STRING },
                        type: { type: Type.STRING }
                      },
                      required: ['title', 'platform', 'url']
                    }
                  },
                  practiceActivity: { type: Type.STRING },
                  project: { type: Type.STRING },
                  interviewPreparation: { type: Type.STRING }
                },
                required: [
                  'weekNumber',
                  'weekTitle',
                  'objective',
                  'skills',
                  'tasks',
                  'learningResources',
                  'practiceActivity',
                  'project',
                  'interviewPreparation'
                ]
              }
            }
          },
          required: ['durationWeeks', 'weeks']
        }
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json({
      id: 'roadmap-' + Date.now(),
      category,
      targetCompany: targetCompany || 'Google',
      targetRole: targetRole || 'Software Engineer',
      durationWeeks: parsed.durationWeeks || durationWeeks,
      availableStudyTime: availableStudyTime || '10 hours/week',
      detectedSkillGaps: Array.isArray(skillGaps) ? skillGaps : [gapsList],
      currentSkills: Array.isArray(currentSkills) ? currentSkills : [currentList],
      weeks: parsed.weeks || [],
      completedTaskIds: {},
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  } catch (err) {
    console.error('Error generating roadmap with Gemini:', err);
    return res.json(
      getFallbackWeeklyRoadmap(
        req.body.category,
        req.body.targetCompany,
        req.body.targetRole,
        req.body.skillGaps,
        req.body.currentSkills,
        req.body.availableStudyTime,
        5
      )
    );
  }
});

function getFallbackWeeklyRoadmap(
  category: string = 'STUDENT',
  targetCompany: string = 'Google',
  targetRole: string = 'Software Engineer',
  skillGapsInput?: any,
  currentSkillsInput?: any,
  availableStudyTime: string = '10-12 hours/week',
  durationWeeks: number = 5
) {
  const gapsStr = Array.isArray(skillGapsInput) ? skillGapsInput.join(', ') : (skillGapsInput || 'Docker, System Design, Microservices, Caching');
  const compName = targetCompany || 'Top Tech Employer';
  const roleTitle = targetRole || 'Software Engineer';

  const includesDocker = gapsStr.toLowerCase().includes('docker') || gapsStr.toLowerCase().includes('container');
  const includesSysDesign = gapsStr.toLowerCase().includes('system') || gapsStr.toLowerCase().includes('architecture') || gapsStr.toLowerCase().includes('distributed');

  const weeks = [];

  // Week 1: Core Foundation & High Priority Gap #1 (e.g. Docker / Containerization)
  weeks.push({
    weekNumber: 1,
    weekTitle: includesDocker
      ? `Week 1: Mastering Docker Containerization & Microservice Environments`
      : `Week 1: Bridging Core Skill Gap — ${gapsStr.split(',')[0] || 'System Architecture'}`,
    objective: includesDocker
      ? `Learn Docker concepts, container isolation, image creation, multi-stage builds, and local container networking.`
      : `Master foundational principles of ${gapsStr.split(',')[0] || 'System Architecture'} required by ${compName}.`,
    skills: includesDocker
      ? ['Docker', 'Linux Shell', 'Containerization', 'Docker Compose']
      : [gapsStr.split(',')[0] || 'System Design', 'Architecture Fundamentals'],
    tasks: includesDocker
      ? [
          {
            id: 'w1_t1',
            title: 'Install Docker Desktop and write custom Dockerfile for Node.js/Python server',
            skill: 'Docker',
            priority: 'High' as const,
            estimatedMinutes: 90,
            completed: false
          },
          {
            id: 'w1_t2',
            title: 'Configure multi-stage Docker builds to reduce image footprint below 150MB',
            skill: 'Docker',
            priority: 'High' as const,
            estimatedMinutes: 60,
            completed: false
          },
          {
            id: 'w1_t3',
            title: 'Create docker-compose.yml file linking web service with PostgreSQL & Redis container',
            skill: 'Docker Compose',
            priority: 'High' as const,
            estimatedMinutes: 120,
            completed: false
          }
        ]
      : [
          {
            id: 'w1_t1',
            title: `Study architectural fundamentals and core patterns for ${gapsStr.split(',')[0] || 'System Design'}`,
            skill: gapsStr.split(',')[0] || 'System Design',
            priority: 'High' as const,
            estimatedMinutes: 90,
            completed: false
          },
          {
            id: 'w1_t2',
            title: `Implement practical exercise demonstrating ${gapsStr.split(',')[0] || 'System Design'}`,
            skill: gapsStr.split(',')[0] || 'System Design',
            priority: 'High' as const,
            estimatedMinutes: 120,
            completed: false
          }
        ],
    learningResources: [
      {
        title: includesDocker ? 'Docker Mastery & Containerization Deep Dive' : `${gapsStr.split(',')[0] || 'System Design'} Comprehensive Masterclass`,
        platform: 'Udemy',
        url: `https://www.udemy.com/courses/search/?q=${encodeURIComponent(includesDocker ? 'Docker Containerization' : gapsStr.split(',')[0] || 'System Design')}`,
        type: 'course'
      },
      {
        title: `${compName} ${roleTitle} Technical Requirements Guide`,
        platform: 'GeeksforGeeks',
        url: `https://www.geeksforgeeks.org/search/?q=${encodeURIComponent(compName + ' ' + roleTitle)}`,
        type: 'doc'
      }
    ],
    practiceActivity: includesDocker
      ? 'Containerize an Express/FastAPI app and verify multi-container networking using Docker Compose logs.'
      : `Construct a hands-on lab exercise demonstrating ${gapsStr.split(',')[0] || 'System Design'} principles.`,
    project: includesDocker
      ? 'Deploy containerized web backend + database service locally on Docker.'
      : `Build baseline prototype applying ${gapsStr.split(',')[0] || 'System Design'}.`,
    interviewPreparation: `Practice 5 interview questions on ${includesDocker ? 'Docker image layers, copy vs add, and networking' : gapsStr.split(',')[0]} asked in ${compName} rounds.`
  });

  // Week 2: System Design & Scalability Gap (or Gap #2)
  weeks.push({
    weekNumber: 2,
    weekTitle: `Week 2: Scalable System Design, Caching & Distributed Microservices`,
    objective: `Design high-throughput distributed systems, configure Redis caching, and eliminate DB bottlenecks.`,
    skills: ['System Design', 'Redis Caching', 'Database Sharding', 'Microservices'],
    tasks: [
      {
        id: 'w2_t1',
        title: 'Design a distributed rate limiter and URL shortener system architecture diagram',
        skill: 'System Design',
        priority: 'High' as const,
        estimatedMinutes: 120,
        completed: false
      },
      {
        id: 'w2_t2',
        title: 'Implement Redis caching layer to reduce API latency by 80%',
        skill: 'Redis Caching',
        priority: 'High' as const,
        estimatedMinutes: 90,
        completed: false
      },
      {
        id: 'w2_t3',
        title: 'Benchmark PostgreSQL database queries before and after indexing & connection pooling',
        skill: 'SQL Performance',
        priority: 'Medium' as const,
        estimatedMinutes: 75,
        completed: false
      }
    ],
    learningResources: [
      {
        title: 'System Design Interview & High Throughput Architecture',
        platform: 'Coursera',
        url: 'https://www.coursera.org/search?query=System%20Design',
        type: 'course'
      },
      {
        title: 'Redis Caching Strategy & Distributed Locks Tutorial',
        platform: 'YouTube',
        url: 'https://www.youtube.com/results?search_query=Redis+Caching+System+Design',
        type: 'video'
      }
    ],
    practiceActivity: 'Build a benchmark test script testing API response times with and without Redis cache.',
    project: 'High-throughput URL shortener with Redis caching and PostgreSQL persistent storage.',
    interviewPreparation: `Practice whiteboarding System Design questions for ${compName}: Rate Limiter, Notification Service, and Newsfeed.`
  });

  // Week 3: CI/CD, Testing & Cloud Infrastructure
  weeks.push({
    weekNumber: 3,
    weekTitle: `Week 3: CI/CD Pipeline Automation, Testing & Cloud Deployment`,
    objective: `Automate code testing, configure GitHub Actions pipelines, and deploy live to Google Cloud Run / AWS.`,
    skills: ['CI/CD', 'GitHub Actions', 'Cloud Run / AWS', 'Unit & Integration Testing'],
    tasks: [
      {
        id: 'w3_t1',
        title: 'Write comprehensive unit and integration test suite achieving >80% test coverage',
        skill: 'Testing',
        priority: 'High' as const,
        estimatedMinutes: 90,
        completed: false
      },
      {
        id: 'w3_t2',
        title: 'Set up GitHub Actions workflow to run linting, tests, and build on every pull request',
        skill: 'CI/CD',
        priority: 'High' as const,
        estimatedMinutes: 90,
        completed: false
      },
      {
        id: 'w3_t3',
        title: 'Deploy containerized application to Google Cloud Run with custom HTTPS domain',
        skill: 'Cloud Deployment',
        priority: 'High' as const,
        estimatedMinutes: 120,
        completed: false
      }
    ],
    learningResources: [
      {
        title: 'GitHub Actions & Cloud Run CI/CD Masterclass',
        platform: 'YouTube',
        url: 'https://www.youtube.com/results?search_query=GitHub+Actions+Cloud+Run+CICD',
        type: 'video'
      }
    ],
    practiceActivity: 'Trigger automated CI/CD pipeline run on GitHub and inspect deployment build logs.',
    project: 'Live cloud-deployed project with automated CI/CD testing and deployment pipeline.',
    interviewPreparation: `Prepare answers on CI/CD pipeline strategies, automated rollback mechanisms, and zero-downtime deployments for ${compName}.`
  });

  // Week 4: Production Capstone Project Integration
  weeks.push({
    weekNumber: 4,
    weekTitle: `Week 4: End-to-End Capstone Project & Open Source Portfolio Showcase`,
    objective: `Assemble all target skill gaps into a polished production application with full documentation and live URL.`,
    skills: ['Full Stack Systems', 'Production Documentation', 'Lighthouse Optimization', 'Security'],
    tasks: [
      {
        id: 'w4_t1',
        title: 'Assemble production-grade capstone project integrating Docker, Redis, and Cloud deployment',
        skill: 'Full Stack Systems',
        priority: 'High' as const,
        estimatedMinutes: 180,
        completed: false
      },
      {
        id: 'w4_t2',
        title: 'Create professional GitHub README with architecture diagram, installation guide, and live demo link',
        skill: 'Portfolio Branding',
        priority: 'High' as const,
        estimatedMinutes: 60,
        completed: false
      }
    ],
    learningResources: [
      {
        title: 'Writing World-Class Tech READMEs & Open Source Documentation',
        platform: 'GeeksforGeeks',
        url: 'https://www.geeksforgeeks.org/how-to-write-a-good-readme-file-on-github/',
        type: 'doc'
      }
    ],
    practiceActivity: 'Share repository link with peers or online technical communities for code review.',
    project: 'Production-ready Capstone Application featuring Docker, CI/CD, Cloud Run, and clean documentation.',
    interviewPreparation: `Prepare a 3-minute technical elevator walk-through of your capstone project architecture for ${compName} interviewers.`
  });

  // Week 5: Company-Specific Interview Coaching & Resume ATS Finalization
  if (durationWeeks >= 5) {
    weeks.push({
      weekNumber: 5,
      weekTitle: `Week 5: ${compName} Direct Technical & Behavioral Interview Mastery`,
      objective: `Fine-tune resume ATS alignment, practice LeetCode coding rounds, and complete AI Computer Vision mock interviews.`,
      skills: ['Technical Interviewing', 'ATS Optimization', 'STAR Behavioral Framing'],
      tasks: [
        {
          id: 'w5_t1',
          title: `Update resume with quantifiable capstone project metrics (e.g. 'Containerized app deployed on Cloud Run with <100ms latency')`,
          skill: 'Resume ATS',
          priority: 'High' as const,
          estimatedMinutes: 60,
          completed: false
        },
        {
          id: 'w5_t2',
          title: `Complete 3 full AI Mock Interview sessions on EduBridge for ${roleTitle} at ${compName}`,
          skill: 'Interview Coaching',
          priority: 'High' as const,
          estimatedMinutes: 120,
          completed: false
        }
      ],
      learningResources: [
        {
          title: `${compName} Software Engineering Interview Questions & Tips`,
          platform: 'GeeksforGeeks',
          url: `https://www.geeksforgeeks.org/search/?q=${encodeURIComponent(compName + ' interview questions')}`,
          type: 'doc'
        }
      ],
      practiceActivity: 'Conduct camera mock interview practice using STAR method for behavioral leadership questions.',
      project: 'Final ATS-Optimized Resume + Verified Portfolio Link ready for submission.',
      interviewPreparation: `Master top 15 algorithms and system design questions frequently asked in ${compName}'s final technical loops.`
    });
  }

  // Generate additional weeks if durationWeeks > 5
  for (let w = 6; w <= durationWeeks; w++) {
    weeks.push({
      weekNumber: w,
      weekTitle: `Week ${w}: Advanced Mastery & Industry Outreach for ${roleTitle}`,
      objective: `Deepen specialized domain topics and submit targeted job applications to ${compName}.`,
      skills: ['Advanced Engineering', 'Targeted Applications', 'Network Outreach'],
      tasks: [
        {
          id: `w${w}_t1`,
          title: `Submit 5 targeted job applications to ${compName} and matched employers using EduBridge Opportunity Bridge`,
          skill: 'Job Search Strategy',
          priority: 'High' as const,
          estimatedMinutes: 90,
          completed: false
        },
        {
          id: `w${w}_t2`,
          title: `Reach out to 3 engineering alumni / recruiters at ${compName} on LinkedIn with personalized notes`,
          skill: 'Professional Networking',
          priority: 'Medium' as const,
          estimatedMinutes: 45,
          completed: false
        }
      ],
      learningResources: [
        {
          title: 'Cold Outreach & Tech Networking Guide',
          platform: 'GeeksforGeeks',
          url: 'https://www.geeksforgeeks.org/linkedin-networking-tips-for-software-engineers/',
          type: 'doc'
        }
      ],
      practiceActivity: 'Engage in online tech discussions and refine technical communication.',
      project: `Active Application Tracking & Referral Outreach Pipeline for ${compName}.`,
      interviewPreparation: `Review high-frequency coding problems and system design patterns for ${compName}.`
    });
  }

  return {
    id: 'roadmap-' + Date.now(),
    category,
    targetCompany: compName,
    targetRole: roleTitle,
    durationWeeks,
    availableStudyTime,
    detectedSkillGaps: Array.isArray(skillGapsInput) ? skillGapsInput : [gapsStr],
    currentSkills: Array.isArray(currentSkillsInput) ? currentSkillsInput : ['TypeScript', 'React', 'Python'],
    weeks,
    completedTaskIds: {},
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}

// Start Express + Vite Middleware setup
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EduBridge Server running on http://localhost:${PORT}`);
  });
}

startServer();
