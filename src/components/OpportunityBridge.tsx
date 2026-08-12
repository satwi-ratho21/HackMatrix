import React, { useState } from 'react';
import { Opportunity, UserProfile } from '../types';
import { Briefcase, Trophy, GitPullRequest, GraduationCap, Sparkles, ExternalLink, ArrowRight } from 'lucide-react';

interface OpportunityBridgeProps {
  opportunities?: Opportunity[];
  targetCompany?: string;
  profile?: UserProfile | null;
  onNext?: () => void;
}

export const OpportunityBridge: React.FC<OpportunityBridgeProps> = ({
  opportunities: propOpportunities,
  targetCompany: propTargetCompany,
  profile,
  onNext
}) => {
  const [selectedType, setSelectedType] = useState<string>('ALL');

  const targetCompany = propTargetCompany || profile?.targetCompany || 'Microsoft';
  const opportunities: Opportunity[] = propOpportunities || profile?.opportunities || [];

  const filtered = selectedType === 'ALL'
    ? opportunities
    : opportunities.filter((o) => o.type === selectedType);

  const getTypeIcon = (type: Opportunity['type']) => {
    switch (type) {
      case 'INTERNSHIP':
      case 'ENTRY_JOB':
        return <Briefcase className="w-4 h-4 text-blue-400" />;
      case 'HACKATHON':
        return <Trophy className="w-4 h-4 text-yellow-400" />;
      case 'OPEN_SOURCE':
        return <GitPullRequest className="w-4 h-4 text-emerald-400" />;
      default:
        return <GraduationCap className="w-4 h-4 text-purple-400" />;
    }
  };

  return (
    <section id="opportunities" className="relative py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-white">
      <div className="text-center space-y-4 mb-12">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-mono uppercase tracking-widest">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Step 06 • Opportunity Matchmaking Engine</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
          Turn preparation into opportunity.
        </h2>
        <p className="text-slate-400 text-base sm:text-lg font-light max-w-2xl mx-auto">
          Matched openings, hackathons, and open-source roles verified to accelerate your readiness score for <span className="text-white font-medium">{targetCompany}</span>.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
        {['ALL', 'INTERNSHIP', 'ENTRY_JOB', 'HACKATHON', 'OPEN_SOURCE'].map((type) => (
          <button
            key={type}
            onClick={() => setSelectedType(type)}
            className={`px-4 py-2 rounded-xl text-xs font-mono transition-all cursor-pointer ${
              selectedType === type
                ? 'bg-blue-600 text-white font-semibold shadow-lg shadow-blue-600/20'
                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {type.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Opportunities Grid */}
      <div className="space-y-6">
        {filtered.map((opp) => (
          <div
            key={opp.id}
            className="p-6 sm:p-8 rounded-3xl bg-slate-950/80 border border-slate-800/80 shadow-2xl backdrop-blur-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:border-blue-500/40 transition-all duration-300"
          >
            <div className="space-y-3 max-w-3xl">
              <div className="flex flex-wrap items-center gap-3">
                <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                  {getTypeIcon(opp.type)}
                </div>
                <span className="px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-mono border border-blue-500/20 uppercase">
                  {opp.type.replace('_', ' ')}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  {opp.location}
                </span>
              </div>

              <div>
                <h3 className="text-xl font-bold text-white tracking-tight">
                  {opp.title} <span className="text-blue-400 font-normal">@ {opp.company}</span>
                </h3>
              </div>

              {/* WHY MATCHES & PROFILE VALUE */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80">
                  <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider block mb-1">
                    WHY THIS MATCHES YOU:
                  </span>
                  <p className="text-slate-300 text-xs font-light leading-relaxed">
                    {opp.whyMatches}
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80">
                  <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-wider block mb-1">
                    WHAT IT ADDS TO YOUR PROFILE:
                  </span>
                  <p className="text-slate-300 text-xs font-light leading-relaxed">
                    {opp.profileValue}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {opp.tags.map((t) => (
                  <span
                    key={t}
                    className="px-2.5 py-0.5 rounded bg-slate-900 text-slate-400 text-[10px] font-mono border border-slate-800"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            </div>

            {/* Match Rating & Apply CTA */}
            <div className="flex flex-col sm:flex-row md:flex-col items-end justify-between w-full md:w-auto gap-4 pt-4 md:pt-0 border-t md:border-t-0 border-slate-800 shrink-0">
              <div className="text-right">
                <span className="text-[10px] font-mono text-slate-400 block uppercase">
                  Match Score
                </span>
                <span className="text-2xl font-black font-mono text-emerald-400">
                  {opp.matchPercentage}%
                </span>
              </div>

              <button
                onClick={() => alert(`Applying to ${opp.title} at ${opp.company} via EduBridge Fast-Track!`)}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium text-xs tracking-wide shadow-lg shadow-blue-600/20 hover:shadow-blue-600/40 transition-all flex items-center space-x-2 cursor-pointer w-full sm:w-auto"
              >
                <span>Apply via EduBridge</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {onNext && (
        <div className="pt-10 text-center">
          <button
            onClick={onNext}
            className="px-8 py-4 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 text-white font-bold text-xs uppercase tracking-wider shadow-xl shadow-purple-500/20 hover:opacity-95 transition-all inline-flex items-center gap-2 cursor-pointer"
          >
            <span>Consult Interactive AI Voice Mentor →</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </section>
  );
};
