export interface CoursePlatform {
  id: string;
  name: string;
  shortName: string;
  color: string;
  bgColor: string;
  borderColor: string;
  hoverBg: string;
  iconLetter: string;
  getUrl: (skillQuery: string) => string;
}

export const COURSE_PLATFORMS: CoursePlatform[] = [
  {
    id: 'coursera',
    name: 'Coursera',
    shortName: 'Coursera',
    color: 'text-blue-600 dark:text-blue-400',
    bgColor: 'bg-blue-50 dark:bg-blue-950/50',
    borderColor: 'border-blue-200 dark:border-blue-800',
    hoverBg: 'hover:bg-blue-100 dark:hover:bg-blue-900/60',
    iconLetter: 'C',
    getUrl: (q: string) => `https://www.coursera.org/search?query=${encodeURIComponent(q)}`
  },
  {
    id: 'udemy',
    name: 'Udemy',
    shortName: 'Udemy',
    color: 'text-purple-600 dark:text-purple-400',
    bgColor: 'bg-purple-50 dark:bg-purple-950/50',
    borderColor: 'border-purple-200 dark:border-purple-800',
    hoverBg: 'hover:bg-purple-100 dark:hover:bg-purple-900/60',
    iconLetter: 'U',
    getUrl: (q: string) => `https://www.udemy.com/courses/search/?q=${encodeURIComponent(q)}`
  },
  {
    id: 'nptel',
    name: 'NPTEL',
    shortName: 'NPTEL',
    color: 'text-amber-600 dark:text-amber-400',
    bgColor: 'bg-amber-50 dark:bg-amber-950/50',
    borderColor: 'border-amber-200 dark:border-amber-800',
    hoverBg: 'hover:bg-amber-100 dark:hover:bg-amber-900/60',
    iconLetter: 'N',
    getUrl: (q: string) => `https://nptel.ac.in/courses?search=${encodeURIComponent(q)}`
  },
  {
    id: 'youtube',
    name: 'YouTube',
    shortName: 'YouTube',
    color: 'text-rose-600 dark:text-rose-400',
    bgColor: 'bg-rose-50 dark:bg-rose-950/50',
    borderColor: 'border-rose-200 dark:border-rose-800',
    hoverBg: 'hover:bg-rose-100 dark:hover:bg-rose-900/60',
    iconLetter: 'YT',
    getUrl: (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q + ' course tutorial')}`
  },
  {
    id: 'gfg',
    name: 'GeeksforGeeks',
    shortName: 'GFG',
    color: 'text-emerald-600 dark:text-emerald-400',
    bgColor: 'bg-emerald-50 dark:bg-emerald-950/50',
    borderColor: 'border-emerald-200 dark:border-emerald-800',
    hoverBg: 'hover:bg-emerald-100 dark:hover:bg-emerald-900/60',
    iconLetter: 'G',
    getUrl: (q: string) => `https://www.geeksforgeeks.org/search/#gsc.q=${encodeURIComponent(q)}`
  },
  {
    id: 'edx',
    name: 'edX',
    shortName: 'edX',
    color: 'text-indigo-600 dark:text-indigo-400',
    bgColor: 'bg-indigo-50 dark:bg-indigo-950/50',
    borderColor: 'border-indigo-200 dark:border-indigo-800',
    hoverBg: 'hover:bg-indigo-100 dark:hover:bg-indigo-900/60',
    iconLetter: 'X',
    getUrl: (q: string) => `https://www.edx.org/search?q=${encodeURIComponent(q)}`
  }
];

export function cleanSkillName(rawInput: string): string {
  if (!rawInput) return 'Software Engineering';

  // Remove sentence conversational prefixes
  let cleaned = rawInput
    .replace(/^(Mastering|Master|Learning|Learn|Build|Implement|Study|Understand|Explore|Practice|Complete|Develop)\s+/i, '')
    .replace(/\s+(for|at|in|with|using|course|tutorial|project|phase|basics|advanced)\s+.*$/i, '')
    .replace(/[^\w\s\+#\.-]/g, ' ')
    .trim();

  if (cleaned.length < 2) return rawInput.trim();
  return cleaned;
}

export function getBestPlatformForSkill(skillName: string): CoursePlatform {
  const skillLower = skillName.toLowerCase();

  // DSA & Coding Fundamentals -> GeeksforGeeks
  if (
    skillLower.includes('dsa') ||
    skillLower.includes('data structure') ||
    skillLower.includes('algorithm') ||
    skillLower.includes('leetcode') ||
    skillLower.includes('gfg') ||
    skillLower.includes('competitive')
  ) {
    return COURSE_PLATFORMS.find((p) => p.id === 'gfg') || COURSE_PLATFORMS[0];
  }

  // System Design, Machine Learning, AI, Data Science -> Coursera
  if (
    skillLower.includes('system design') ||
    skillLower.includes('machine learning') ||
    skillLower.includes('ai') ||
    skillLower.includes('data science') ||
    skillLower.includes('deep learning') ||
    skillLower.includes('architecture')
  ) {
    return COURSE_PLATFORMS.find((p) => p.id === 'coursera') || COURSE_PLATFORMS[0];
  }

  // Core CS / GATE / University Engineering Subjects -> NPTEL
  if (
    skillLower.includes('operating system') ||
    skillLower.includes('dbms') ||
    skillLower.includes('computer network') ||
    skillLower.includes('compiler') ||
    skillLower.includes('nptel') ||
    skillLower.includes('theory of computation')
  ) {
    return COURSE_PLATFORMS.find((p) => p.id === 'nptel') || COURSE_PLATFORMS[0];
  }

  // Docker, Kubernetes, Web Dev, React, Node, DevOps -> Udemy
  if (
    skillLower.includes('docker') ||
    skillLower.includes('kubernetes') ||
    skillLower.includes('react') ||
    skillLower.includes('node') ||
    skillLower.includes('devops') ||
    skillLower.includes('aws') ||
    skillLower.includes('cloud') ||
    skillLower.includes('full stack')
  ) {
    return COURSE_PLATFORMS.find((p) => p.id === 'udemy') || COURSE_PLATFORMS[0];
  }

  // Default to Coursera or Udemy
  return COURSE_PLATFORMS.find((p) => p.id === 'coursera') || COURSE_PLATFORMS[0];
}

export function getSkillRedirectDetails(skillInput: string, platformNameOrId?: string) {
  const cleanedSkill = cleanSkillName(skillInput);
  
  let platform: CoursePlatform | undefined;
  if (platformNameOrId) {
    const queryLower = platformNameOrId.toLowerCase();
    platform = COURSE_PLATFORMS.find(
      (p) => p.id.toLowerCase() === queryLower || p.name.toLowerCase() === queryLower || p.shortName.toLowerCase() === queryLower
    );
  }

  if (!platform) {
    platform = getBestPlatformForSkill(cleanedSkill);
  }

  const url = platform.getUrl(cleanedSkill);

  return {
    skillName: cleanedSkill,
    platform,
    url
  };
}

export function getPlatformSearchUrl(platformId: string, skill: string): string {
  const platform = COURSE_PLATFORMS.find((p) => p.id.toLowerCase() === platformId.toLowerCase()) || COURSE_PLATFORMS[0];
  const cleaned = cleanSkillName(skill);
  return platform.getUrl(cleaned);
}

