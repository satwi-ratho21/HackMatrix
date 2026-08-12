import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Living3DWorld } from './components/Living3DWorld';
import { CinematicIntro } from './components/CinematicIntro';
import { AuthPage } from './components/AuthPage';
import { OnboardingFlow } from './components/OnboardingFlow';
import { Navigation } from './components/Navigation';
import { Dashboard } from './components/Dashboard';
import { DreamDestination } from './components/DreamDestination';
import { ResumeIntelligenceFlow } from './components/ResumeIntelligenceFlow';
import { SkillGapScene } from './components/SkillGapScene';
import { RoadmapScene } from './components/RoadmapScene';
import { ProjectBuilder } from './components/ProjectBuilder';
import { OpportunityBridge } from './components/OpportunityBridge';
import { VoiceMentor } from './components/VoiceMentor';
import { InterviewCoach } from './components/InterviewCoach';
import { VisualInterviewCoach } from './components/VisualInterviewCoach';
import { JourneySelector } from './components/JourneySelector';
import { Footer } from './components/Footer';
import { ResumeAnalyzer } from './components/ResumeAnalyzer';
import { AIMentorFloatingWidget } from './components/AIMentorFloatingWidget';
import { CareerCategory, UserProfile } from './types';

type ViewMode =
  | 'intro'
  | 'auth'
  | 'onboarding'
  | 'dashboard'
  | 'destination'
  | 'resume-analyzer'
  | 'skill-gap'
  | 'roadmap'
  | 'projects'
  | 'opportunities'
  | 'mentor'
  | 'interview'
  | 'visual-coach'
  | 'journey';

function MainAppContent() {
  const { currentUser, userProfile, selectedCategory, setSelectedCategory, logout } = useAuth();
  
  // Initialize viewMode from URL path
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname;
      if (path === '/resume-analyzer') return 'resume-analyzer';
      if (path === '/interview/visual-coach' || path === '/interview') return 'visual-coach';
    }
    return 'intro';
  });

  const [introScene, setIntroScene] = useState<number>(1);
  const [authCategory, setAuthCategory] = useState<CareerCategory | null>('STUDENT');
  const [onboardingCategory, setOnboardingCategory] = useState<CareerCategory>('STUDENT');
  const [theme, setTheme] = useState<'dark' | 'vibrant'>('dark');

  // Sync window.history on route view change
  useEffect(() => {
    if (viewMode === 'resume-analyzer') {
      try {
        window.history.pushState(null, '', '/resume-analyzer');
      } catch (e) {
        // ignore
      }
    } else if (viewMode === 'visual-coach' || viewMode === 'interview') {
      try {
        window.history.pushState(null, '', '/interview/visual-coach');
      } catch (e) {
        // ignore
      }
    }
  }, [viewMode]);

  const handleToggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'vibrant' : 'dark');
  };

  // Trigger Auth Page with selected category
  const handleSelectCategoryAndLogin = (cat: CareerCategory) => {
    setSelectedCategory(cat);
    setAuthCategory(cat);
    setViewMode('auth');
  };

  const handleOpenAuth = () => {
    setAuthCategory(selectedCategory || 'STUDENT');
    setViewMode('auth');
  };

  // Called after successful signup/login
  const handleAuthSuccess = (cat?: CareerCategory) => {
    const finalCat = cat || selectedCategory || userProfile?.category || 'STUDENT';
    setOnboardingCategory(finalCat);
    const slug = finalCat.toLowerCase().replace('_', '-');
    
    // Push route state to /onboarding/[career-stage]
    try {
      window.history.pushState({ stage: finalCat }, '', `/onboarding/${slug}`);
    } catch (e) {
      console.log('History API state pushed');
    }

    setViewMode('onboarding');
  };

  const handleNavigateSection = (sectionId: string) => {
    if (sectionId === 'journey') {
      setViewMode('intro');
    } else if (sectionId === 'auth') {
      setViewMode('auth');
    } else {
      setViewMode(sectionId as ViewMode);
    }
  };

  // Default fallback user profile if rendering guest features
  const defaultGuestProfile: UserProfile = {
    id: 'guest',
    category: selectedCategory || 'STUDENT',
    name: 'Candidate',
    currentTitle: 'Engineering Candidate',
    targetCompany: 'Google',
    targetRole: 'Software Engineer',
    rawResumeText: '',
    overallReadinessScore: 72,
    metrics: {
      technicalSkillsScore: 75,
      projectPortfolioScore: 68,
      atsCompatibilityScore: 80,
      interviewReadinessScore: 65,
      experienceScore: 70
    },
    matchedSkills: ['Data Structures', 'Python', 'React', 'TypeScript'],
    missingSkills: ['System Design', 'Distributed Systems', 'Docker'],
    skillGap: {
      missingSkills: ['System Design', 'Distributed Systems'],
      partialSkills: ['Kubernetes', 'GraphQL'],
      matchedSkills: ['React', 'TypeScript', 'Data Structures'],
      gapSeverity: 'MEDIUM'
    },
    roadmap: [],
    recommendedProjects: [],
    opportunities: [],
    interviewSessions: []
  };

  const activeProfile = userProfile || defaultGuestProfile;

  return (
    <div className={`min-h-screen font-sans selection:bg-cyan-500 selection:text-black relative overflow-x-hidden ${
      theme === 'vibrant' && viewMode !== 'intro'
        ? 'theme-vibrant'
        : 'bg-slate-950 text-white'
    }`}>
      {/* Universal Floating Navigation Header (Theme Toggle displayed only after 3D Intro) */}
      <Navigation
        viewMode={viewMode}
        setViewMode={setViewMode}
        currentUser={currentUser}
        onOpenAuth={handleOpenAuth}
        onLogout={logout}
        selectedCategory={selectedCategory}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      {/* VIEWMODE 1: 3D CINEMATIC INTRO EXPERIENCE */}
      {viewMode === 'intro' && (
        <div className="relative min-h-screen">
          <Living3DWorld
            sceneMode="intro"
            introScene={introScene}
          />
          <CinematicIntro
            onSceneChange={(sceneNum) => setIntroScene(sceneNum)}
            onSelectCategoryAndLogin={handleSelectCategoryAndLogin}
            onOpenAuth={handleOpenAuth}
          />
        </div>
      )}

      {/* VIEWMODE 2: REALISTIC & MINIMALISTIC AUTH PAGE (Firebase) */}
      {viewMode === 'auth' && (
        <AuthPage
          initialCategory={authCategory}
          onBackToIntro={() => setViewMode('intro')}
          onAuthSuccess={handleAuthSuccess}
        />
      )}

      {/* VIEWMODE 2.5: CATEGORY-SPECIFIC ONBOARDING FLOW (/onboarding/[career-stage]) */}
      {viewMode === 'onboarding' && (
        <main className="pt-20 pb-16 min-h-screen">
          <OnboardingFlow
            category={onboardingCategory}
            onComplete={(destination = 'destination') => {
              try {
                if (destination === 'destination') {
                  window.history.pushState(null, '', '/profile/resume-analysis');
                  setViewMode('destination');
                } else {
                  window.history.pushState(null, '', '/dashboard');
                  setViewMode('dashboard');
                }
              } catch (e) {
                setViewMode('destination');
              }
            }}
          />
        </main>
      )}

      {/* VIEWMODE 3+: AUTHENTICATED DASHBOARD & INTERACTIVE SECTIONS */}
      {viewMode !== 'intro' && viewMode !== 'auth' && viewMode !== 'onboarding' && (
        <main className="pt-24 pb-16 min-h-screen">
          {viewMode === 'dashboard' && (
            <Dashboard
              profile={activeProfile}
              onNavigate={handleNavigateSection}
            />
          )}

          {viewMode === 'journey' && (
            <div className="space-y-12">
              <JourneySelector
                selectedCategory={selectedCategory}
                onSelectCategory={handleSelectCategoryAndLogin}
              />
            </div>
          )}

          {(viewMode === 'resume-analyzer' || viewMode === 'destination') && (
            <ResumeAnalyzer
              onNavigateNext={(dest) => {
                if (dest) {
                  setViewMode(dest as ViewMode);
                } else {
                  setViewMode('skill-gap');
                }
              }}
            />
          )}

          {viewMode === 'skill-gap' && (
            <SkillGapScene
              profile={activeProfile}
              onNext={() => setViewMode('roadmap')}
            />
          )}

          {viewMode === 'roadmap' && (
            <RoadmapScene
              profile={activeProfile}
              onNext={() => setViewMode('projects')}
            />
          )}

          {viewMode === 'projects' && (
            <ProjectBuilder
              profile={activeProfile}
              onNext={() => setViewMode('opportunities')}
            />
          )}

          {viewMode === 'opportunities' && (
            <OpportunityBridge
              profile={activeProfile}
              onNext={() => setViewMode('mentor')}
            />
          )}

          {viewMode === 'mentor' && (
            <VoiceMentor
              profile={activeProfile}
            />
          )}

          {(viewMode === 'interview' || viewMode === 'visual-coach') && (
            <VisualInterviewCoach
              profile={activeProfile}
              onNavigate={handleNavigateSection}
              onUpdateProfile={(updated) => {
                // If user profile is logged in, pass updates
              }}
            />
          )}

          <Footer onNavigate={handleNavigateSection} />
        </main>
      )}

      {/* PERSISTENT FLOATING AI MENTOR WIDGET */}
      {viewMode !== 'intro' && viewMode !== 'auth' && (
        <AIMentorFloatingWidget
          profile={activeProfile}
          onNavigate={handleNavigateSection}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainAppContent />
    </AuthProvider>
  );
}
