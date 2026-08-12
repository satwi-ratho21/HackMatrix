import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile, CareerCategory, GeneratedRoadmap, RoadmapWeek, RoadmapTask } from '../types';
import { useAuth } from '../context/AuthContext';
import { generateWeeklyRoadmapAPI } from '../services/aiService';
import { getPlatformSearchUrl, cleanSkillName } from '../lib/coursePlatformLinks';
import {
  Map,
  Sparkles,
  CheckSquare,
  Square,
  ChevronDown,
  ChevronUp,
  Clock,
  Trophy,
  ExternalLink,
  Zap,
  BookOpen,
  Target,
  Award,
  CheckCircle2,
  ListChecks,
  Flame,
  ArrowRight,
  RefreshCw,
  Sliders,
  AlertCircle
} from 'lucide-react';

interface RoadmapSceneProps {
  profile?: UserProfile | null;
  onNext?: () => void;
}

export const RoadmapScene: React.FC<RoadmapSceneProps> = ({ profile: propProfile, onNext }) => {
  const { userProfile, updateFullProfile, selectedCategory } = useAuth();
  const activeProfile = propProfile || userProfile;

  // Form State
  const [category, setCategory] = useState<CareerCategory>(
    (selectedCategory || activeProfile?.category || 'STUDENT') as CareerCategory
  );
  const [targetCompany, setTargetCompany] = useState<string>(activeProfile?.targetCompany || 'Google');
  const [targetRole, setTargetRole] = useState<string>(activeProfile?.targetRole || 'Software Engineer');
  const [jobDescription, setJobDescription] = useState<string>(
    'Proficiency in building scalable services, Docker containerization, system architecture, microservices, and automated CI/CD deployment pipelines.'
  );
  const [resumeText, setResumeText] = useState<string>(
    activeProfile?.rawResumeText || 'Extensive coursework in Data Structures, Algorithms, TypeScript, React, Node.js, and Web Development.'
  );
  const [skillGapsText, setSkillGapsText] = useState<string>(
    activeProfile?.missingSkills?.join(', ') || 'Docker Containerization, System Design, Redis Caching, Microservices'
  );
  const [currentSkillsText, setCurrentSkillsText] = useState<string>(
    activeProfile?.matchedSkills?.join(', ') || 'TypeScript, React, Python, Data Structures, Algorithms'
  );
  const [studyTime, setStudyTime] = useState<string>('10-12 hours/week');

  // Generator & UI state
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationStep, setGenerationStep] = useState<string>('');
  const [showForm, setShowForm] = useState<boolean>(!activeProfile?.generatedRoadmap);
  const [roadmap, setRoadmap] = useState<GeneratedRoadmap | null>(
    activeProfile?.generatedRoadmap || null
  );
  const [activeWeekNumber, setActiveWeekNumber] = useState<number>(1);
  const [completedTasksMap, setCompletedTasksMap] = useState<Record<string, boolean>>(
    activeProfile?.generatedRoadmap?.completedTaskIds || {}
  );

  // Synchronize state if userProfile changes
  useEffect(() => {
    if (activeProfile?.generatedRoadmap) {
      setRoadmap(activeProfile.generatedRoadmap);
      setCompletedTasksMap(activeProfile.generatedRoadmap.completedTaskIds || {});
    }
  }, [activeProfile]);

  // Duration label helper based on category
  const getCategoryDurationLabel = (cat: string) => {
    const catUpper = cat.toUpperCase();
    if (catUpper.includes('URGENT') || catUpper.includes('INTERVIEW')) return '1–2 weeks (Urgent Prep)';
    if (catUpper.includes('STUDENT')) return '4–6 weeks (Student)';
    if (catUpper.includes('GRADUATE')) return '4–6 weeks (Graduate)';
    if (catUpper.includes('WORKING') || catUpper.includes('PROFESSIONAL')) return '6–8 weeks (Working Pro)';
    if (catUpper.includes('SWITCHER')) return '8–12 weeks (Career Switcher)';
    return '4–6 weeks';
  };

  // Generate Roadmap Handler
  const handleGenerateRoadmap = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsGenerating(true);
    setGenerationStep('Extracting target role & company requirements...');

    try {
      const gapsArray = skillGapsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const skillsArray = currentSkillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      setTimeout(() => {
        setGenerationStep(`Analyzing skill gaps: ${gapsArray.slice(0, 2).join(', ')}...`);
      }, 700);

      setTimeout(() => {
        setGenerationStep(`Generating custom week-by-week plan for ${targetCompany}...`);
      }, 1400);

      const generated = await generateWeeklyRoadmapAPI({
        category,
        targetCompany,
        targetRole,
        jobDescription,
        resumeAnalysisText: resumeText,
        skillGaps: gapsArray.length > 0 ? gapsArray : ['Docker', 'System Design'],
        currentSkills: skillsArray.length > 0 ? skillsArray : ['TypeScript', 'React'],
        availableStudyTime: studyTime
      });

      // Preserve existing completed tasks if regenerating
      generated.completedTaskIds = completedTasksMap;

      setRoadmap(generated);
      setShowForm(false);
      setActiveWeekNumber(1);

      // Save to Firestore & update AuthContext
      await updateFullProfile({
        generatedRoadmap: generated,
        targetCompany,
        targetRole,
        missingSkills: gapsArray,
        matchedSkills: skillsArray
      });
    } catch (err) {
      console.error('Roadmap generation failed:', err);
    } finally {
      setIsGenerating(false);
      setGenerationStep('');
    }
  };

  // Toggle Task Completion State & Update Firestore/Dashboard
  const handleToggleTask = async (taskId: string) => {
    if (!roadmap) return;

    const newCompletedMap = {
      ...completedTasksMap,
      [taskId]: !completedTasksMap[taskId]
    };

    setCompletedTasksMap(newCompletedMap);

    const updatedRoadmap: GeneratedRoadmap = {
      ...roadmap,
      completedTaskIds: newCompletedMap,
      updatedAt: new Date().toISOString()
    };

    setRoadmap(updatedRoadmap);

    // Calculate total completed tasks across all weeks
    let totalTasksCount = 0;
    let completedCount = 0;

    roadmap.weeks.forEach((week) => {
      week.tasks.forEach((task) => {
        totalTasksCount++;
        if (newCompletedMap[task.id]) {
          completedCount++;
        }
      });
    });

    const completionRatio = totalTasksCount > 0 ? completedCount / totalTasksCount : 0;

    // Recalculate Career Readiness Score based on completed tasks!
    const baseScore = activeProfile?.overallReadinessScore || 70;
    const newReadinessScore = Math.min(98, Math.max(60, Math.round(70 + completionRatio * 28)));

    const newTechnicalScore = Math.min(98, Math.round(72 + completionRatio * 26));
    const newProjectScore = Math.min(98, Math.round(68 + completionRatio * 28));

    // Update Firestore via AuthContext
    await updateFullProfile({
      generatedRoadmap: updatedRoadmap,
      overallReadinessScore: newReadinessScore,
      metrics: {
        ...(activeProfile?.metrics || {
          technicalSkillsScore: 75,
          projectPortfolioScore: 70,
          atsCompatibilityScore: 82,
          interviewReadinessScore: 65,
          experienceScore: 70
        }),
        technicalSkillsScore: newTechnicalScore,
        projectPortfolioScore: newProjectScore
      }
    });
  };

  // Progress Calculations
  const getTotalTasks = (): number => {
    if (!roadmap) return 0;
    return roadmap.weeks.reduce((acc, week) => acc + week.tasks.length, 0);
  };

  const getCompletedTasksCount = (): number => {
    if (!roadmap) return 0;
    let count = 0;
    roadmap.weeks.forEach((week) => {
      week.tasks.forEach((t) => {
        if (completedTasksMap[t.id]) count++;
      });
    });
    return count;
  };

  const overallProgressPercentage = getTotalTasks() > 0 ? Math.round((getCompletedTasksCount() / getTotalTasks()) * 100) : 0;

  const getWeekProgress = (week: RoadmapWeek): number => {
    if (!week.tasks || week.tasks.length === 0) return 0;
    const done = week.tasks.filter((t) => completedTasksMap[t.id]).length;
    return Math.round((done / week.tasks.length) * 100);
  };

  return (
    <section id="roadmap" className="relative py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto text-white space-y-10">
      
      {/* HEADER SECTION */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-mono uppercase tracking-widest">
          <Map className="w-3.5 h-3.5 text-blue-400" />
          <span>EduBridge AI Career Roadmap Generator</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
          Your Personal Blueprint to {targetCompany || 'Top Tech Employers'}
        </h2>
        <p className="text-slate-400 text-sm sm:text-base font-light max-w-2xl mx-auto">
          Generated using your resume analysis, skill gaps, available study time, and live job requirements for <strong className="text-cyan-400">{targetRole}</strong>.
        </p>
      </div>

      {/* OVERVIEW PROGRESS BANNER (IF ROADMAP EXISTS) */}
      {roadmap && (
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-950/90 border border-slate-800 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-md bg-blue-500/20 border border-blue-500/30 text-blue-300 text-xs font-mono font-bold uppercase">
                {roadmap.durationWeeks}-Week Program
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-mono font-bold">
                {roadmap.availableStudyTime}
              </span>
            </div>
            <h3 className="text-xl font-bold text-white">
              Target Company: <span className="text-cyan-400">{roadmap.targetCompany}</span> • Role: <span className="text-indigo-400">{roadmap.targetRole}</span>
            </h3>
            <p className="text-xs text-slate-400">
              Directly addressing detected gaps: <strong className="text-amber-400">{roadmap.detectedSkillGaps.join(', ')}</strong>
            </p>
          </div>

          <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
            <div className="text-right space-y-1">
              <span className="text-xs font-mono text-slate-400 block uppercase">Overall Progress</span>
              <div className="text-2xl font-black font-mono text-emerald-400 flex items-center justify-end gap-1">
                <Flame className="w-5 h-5 text-emerald-400" />
                <span>{overallProgressPercentage}%</span>
              </div>
              <span className="text-[11px] font-mono text-slate-400 block">
                {getCompletedTasksCount()} of {getTotalTasks()} Tasks Completed
              </span>
            </div>

            <button
              onClick={() => setShowForm(!showForm)}
              className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-mono text-slate-300 hover:text-white transition-all flex items-center gap-2 cursor-pointer shrink-0"
            >
              <Sliders className="w-4 h-4 text-cyan-400" />
              <span>{showForm ? 'Hide Form' : 'Regenerate Settings'}</span>
            </button>
          </div>
        </div>
      )}

      {/* ROADMAP GENERATOR INPUT FORM / CONFIGURATION PANEL */}
      {(showForm || !roadmap) && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 sm:p-8 rounded-3xl bg-slate-950/95 border border-blue-500/30 shadow-2xl space-y-6 relative"
        >
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-cyan-400 animate-pulse" />
              <h3 className="text-xl font-bold text-white">Generate Custom Career Roadmap</h3>
            </div>
            <span className="text-xs font-mono text-slate-400">
              Duration: {getCategoryDurationLabel(category)}
            </span>
          </div>

          <form onSubmit={handleGenerateRoadmap} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* CAREER CATEGORY */}
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-300 block font-bold">
                  1. Career Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CareerCategory)}
                  className="w-full bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-2.5 text-xs text-white outline-none font-mono"
                >
                  <option value="STUDENT">Student (4–6 weeks)</option>
                  <option value="GRADUATE">Graduate (4–6 weeks)</option>
                  <option value="WORKING_PROFESSIONAL">Working Professional (6–8 weeks)</option>
                  <option value="CAREER_SWITCHER">Career Switcher (8–12 weeks)</option>
                </select>
              </div>

              {/* TARGET COMPANY */}
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-300 block font-bold">
                  2. Target Company
                </label>
                <input
                  type="text"
                  value={targetCompany}
                  onChange={(e) => setTargetCompany(e.target.value)}
                  placeholder="e.g. Google, Microsoft, Amazon, Meta"
                  className="w-full bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-2.5 text-xs text-white placeholder-slate-500 outline-none font-mono"
                  required
                />
              </div>

              {/* TARGET ROLE */}
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-300 block font-bold">
                  3. Target Role
                </label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="e.g. Full-Stack Engineer, AI Engineer"
                  className="w-full bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-2.5 text-xs text-white placeholder-slate-500 outline-none font-mono"
                  required
                />
              </div>

              {/* AVAILABLE STUDY TIME */}
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-300 block font-bold">
                  4. Weekly Study Time
                </label>
                <select
                  value={studyTime}
                  onChange={(e) => setStudyTime(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-2.5 text-xs text-white outline-none font-mono"
                >
                  <option value="5-7 hours/week">5–7 hours/week</option>
                  <option value="10-12 hours/week">10–12 hours/week</option>
                  <option value="15-18 hours/week">15–18 hours/week</option>
                  <option value="20+ hours/week">20+ hours/week (Intensive)</option>
                </select>
              </div>

            </div>

            {/* SKILL GAPS & CURRENT SKILLS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-300 block font-bold flex items-center justify-between">
                  <span>Detected Skill Gaps (Must be directly addressed)</span>
                  <span className="text-amber-400 text-[10px]">High Priority</span>
                </label>
                <input
                  type="text"
                  value={skillGapsText}
                  onChange={(e) => setSkillGapsText(e.target.value)}
                  placeholder="e.g. Docker, System Design, Redis, Microservices"
                  className="w-full bg-slate-900 border border-amber-500/30 focus:border-amber-400 rounded-xl px-3 py-2.5 text-xs text-amber-200 placeholder-slate-500 outline-none font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-300 block font-bold">
                  Current Skills
                </label>
                <input
                  type="text"
                  value={currentSkillsText}
                  onChange={(e) => setCurrentSkillsText(e.target.value)}
                  placeholder="e.g. TypeScript, React, Python, Data Structures"
                  className="w-full bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-2.5 text-xs text-emerald-300 placeholder-slate-500 outline-none font-mono"
                />
              </div>
            </div>

            {/* JOB DESCRIPTION */}
            <div className="space-y-1.5">
              <label className="text-xs font-mono text-slate-300 block font-bold">
                Target Role Job Description / Focus Requirements
              </label>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                rows={2}
                placeholder="Paste key responsibilities or required technologies from the job posting..."
                className="w-full bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-xl p-3 text-xs text-white placeholder-slate-500 outline-none font-mono"
              />
            </div>

            {/* SUBMIT BUTTON */}
            <div className="pt-2 text-center">
              <button
                type="submit"
                disabled={isGenerating}
                className="w-full sm:w-auto px-10 py-4 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold text-sm uppercase tracking-wider shadow-xl shadow-blue-500/25 transition-all inline-flex items-center justify-center gap-3 cursor-pointer disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin text-cyan-300" />
                    <span>{generationStep || 'Generating My Roadmap...'}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 text-cyan-300 animate-pulse" />
                    <span>Generate My Roadmap</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* WEEK-BY-WEEK ROADMAP PRESENTATION */}
      {roadmap && roadmap.weeks && roadmap.weeks.length > 0 && (
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-2">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <ListChecks className="w-5 h-5 text-emerald-400" />
              <span>Weekly Execution Plan ({roadmap.weeks.length} Weeks)</span>
            </h3>
            <span className="text-xs font-mono text-slate-400">
              Click any week to view tasks &amp; learning resources
            </span>
          </div>

          {roadmap.weeks.map((week) => {
            const isOpen = activeWeekNumber === week.weekNumber;
            const weekProgress = getWeekProgress(week);

            return (
              <div
                key={week.weekNumber}
                className={`rounded-3xl border transition-all duration-300 overflow-hidden backdrop-blur-xl ${
                  isOpen
                    ? 'bg-slate-950/90 border-blue-500/40 shadow-2xl shadow-blue-500/10'
                    : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
                }`}
              >
                {/* WEEK HEADER */}
                <div
                  onClick={() => setActiveWeekNumber(isOpen ? 0 : week.weekNumber)}
                  className="p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 cursor-pointer select-none"
                >
                  <div className="flex items-start sm:items-center space-x-4">
                    <div className="flex flex-col items-center justify-center w-12 h-12 rounded-2xl bg-slate-900 border border-slate-800 text-cyan-400 font-bold font-mono text-base shrink-0">
                      W{week.weekNumber}
                    </div>

                    <div>
                      <div className="flex items-center gap-2 text-xs font-mono text-blue-400 uppercase tracking-wider">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Week {week.weekNumber} • {week.skills.join(', ')}</span>
                      </div>
                      <h3 className="text-xl sm:text-2xl font-bold text-white mt-1">
                        {week.weekTitle}
                      </h3>
                      <p className="text-slate-400 text-xs sm:text-sm font-light mt-0.5">
                        {week.objective}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4 w-full sm:w-auto justify-between sm:justify-end">
                    <div className="text-right">
                      <span className="text-xs font-mono text-slate-400 block">Week Progress</span>
                      <span className="text-sm font-bold font-mono text-emerald-400">{weekProgress}%</span>
                    </div>

                    <div className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400">
                      {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </div>
                  </div>
                </div>

                {/* EXPANDABLE WEEK CONTENT */}
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="px-6 pb-8 sm:px-8 border-t border-slate-800/80 space-y-6 pt-6"
                    >
                      {/* SKILLS ADDRESSED */}
                      <div>
                        <span className="text-xs font-mono uppercase tracking-wider text-slate-400 block mb-2">
                          Target Skills Addressed:
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {week.skills.map((s) => (
                            <span
                              key={s}
                              className="px-3 py-1 rounded-xl bg-cyan-950/40 border border-cyan-500/30 text-cyan-300 text-xs font-mono font-bold"
                            >
                              ⚡ {s}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* ACTIONABLE TASKS CHECKLIST */}
                      <div className="space-y-3">
                        <span className="text-xs font-mono uppercase tracking-wider text-slate-400 block">
                          Actionable Task Checklist (Completing updates Firestore &amp; Career Readiness Score):
                        </span>

                        <div className="space-y-2.5">
                          {week.tasks.map((task) => {
                            const isDone = Boolean(completedTasksMap[task.id]);

                            return (
                              <div
                                key={task.id}
                                className={`p-4 rounded-2xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-3 ${
                                  isDone
                                    ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-200'
                                    : 'bg-slate-900/60 border-slate-800 text-slate-200 hover:border-slate-700'
                                }`}
                              >
                                <div
                                  onClick={() => handleToggleTask(task.id)}
                                  className="flex items-center space-x-3 cursor-pointer select-none flex-grow"
                                >
                                  {isDone ? (
                                    <CheckSquare className="w-5 h-5 text-emerald-400 shrink-0" />
                                  ) : (
                                    <Square className="w-5 h-5 text-slate-500 shrink-0" />
                                  )}
                                  <div className="space-y-1">
                                    <span className={`text-xs sm:text-sm font-medium block ${isDone ? 'line-through text-emerald-300/70' : 'text-slate-100'}`}>
                                      {task.title}
                                    </span>
                                    <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400">
                                      <span className="text-cyan-400 font-bold">Skill: {task.skill}</span>
                                      <span>•</span>
                                      <span>⏱️ {task.estimatedMinutes} mins</span>
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                  <span
                                    className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold uppercase ${
                                      task.priority === 'High'
                                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                    }`}
                                  >
                                    {task.priority} Priority
                                  </span>

                                  <a
                                    href={getPlatformSearchUrl('Udemy', task.skill)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-mono text-cyan-300 flex items-center gap-1 transition-colors"
                                  >
                                    <span>Learn {task.skill}</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* LEARNING RESOURCES */}
                      {week.learningResources && week.learningResources.length > 0 && (
                        <div className="space-y-2">
                          <span className="text-xs font-mono uppercase tracking-wider text-slate-400 block">
                            Curated Learning Resources:
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {week.learningResources.map((res, idx) => (
                              <a
                                key={idx}
                                href={res.url || getPlatformSearchUrl(res.platform, res.title)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-cyan-500/40 text-xs font-mono flex items-center justify-between text-slate-300 hover:text-white transition-all group"
                              >
                                <div className="space-y-0.5">
                                  <span className="text-[10px] font-bold text-cyan-400 block">{res.platform}</span>
                                  <span className="font-medium block">{res.title}</span>
                                </div>
                                <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-cyan-300 group-hover:translate-x-0.5 transition-all" />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* PRACTICE ACTIVITY & WEEKLY PROJECT */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1.5">
                          <span className="text-[10px] font-mono uppercase text-indigo-400 font-bold block">
                            🧪 Hands-on Practice Activity
                          </span>
                          <p className="text-xs text-slate-300 leading-relaxed font-light">
                            {week.practiceActivity}
                          </p>
                        </div>

                        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1.5">
                          <span className="text-[10px] font-mono uppercase text-cyan-400 font-bold block">
                            🛠️ Weekly Project Deliverable
                          </span>
                          <p className="text-xs text-slate-300 leading-relaxed font-light">
                            {week.project}
                          </p>
                        </div>
                      </div>

                      {/* INTERVIEW PREPARATION */}
                      <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-950/40 via-indigo-950/40 to-slate-950 border border-purple-500/20 flex items-center gap-3">
                        <Trophy className="w-5 h-5 text-amber-400 shrink-0" />
                        <div>
                          <span className="text-[10px] uppercase font-mono text-amber-300 tracking-wider block font-bold">
                            Target Company ({roadmap.targetCompany}) Technical Interview Prep
                          </span>
                          <p className="text-xs text-slate-200 font-medium mt-0.5">
                            {week.interviewPreparation}
                          </p>
                        </div>
                      </div>

                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}

      {/* PROCEED TO NEXT SECTION BUTTON */}
      {onNext && (
        <div className="pt-6 text-center">
          <button
            onClick={onNext}
            className="px-8 py-4 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white font-bold text-xs uppercase tracking-wider shadow-xl shadow-blue-500/20 hover:opacity-95 transition-all inline-flex items-center gap-2 cursor-pointer"
          >
            <span>Proceed To Portfolio Project Recommendations →</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

    </section>
  );
};
