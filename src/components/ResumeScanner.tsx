import React from 'react';
import { UserProfile } from '../types';
import { ResumeReadinessAnalyzer } from './ResumeReadinessAnalyzer';

interface ResumeScannerProps {
  profile: UserProfile;
  isScanning?: boolean;
  onNavigateToMentor?: () => void;
  onNavigateToProjects?: () => void;
}

export const ResumeScanner: React.FC<ResumeScannerProps> = ({
  profile,
  onNavigateToMentor,
  onNavigateToProjects
}) => {
  return (
    <section id="resume-scan" className="relative py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <ResumeReadinessAnalyzer
        profile={profile}
        onNavigateToMentor={onNavigateToMentor}
        onNavigateToProjects={onNavigateToProjects}
      />
    </section>
  );
};

