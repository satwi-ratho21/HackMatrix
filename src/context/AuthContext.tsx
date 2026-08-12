import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  User as FirebaseUser,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  signInWithPopup,
  updateProfile
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { auth, db, googleProvider } from '../lib/firebase';
import { CareerCategory, UserProfile } from '../types';
import { buildUnifiedCareerProfile } from '../lib/careerIntelligenceEngine';

interface AuthContextType {
  currentUser: FirebaseUser | null;
  userProfile: UserProfile | null;
  loading: boolean;
  selectedCategory: CareerCategory | null;
  setSelectedCategory: (category: CareerCategory | null) => void;
  signUp: (
    email: string,
    pass: string,
    name: string,
    category: CareerCategory,
    targetRole?: string,
    targetCompany?: string
  ) => Promise<void>;
  signIn: (email: string, pass: string) => Promise<void>;
  signInWithGoogle: (preferredCategory?: CareerCategory) => Promise<void>;
  logout: () => Promise<void>;
  updateUserCategory: (category: CareerCategory) => Promise<void>;
  updateFullProfile: (profile: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedCategory, setSelectedCategory] = useState<CareerCategory | null>('STUDENT');

  // Load user profile from Firestore or generate default
  const fetchUserProfile = async (user: FirebaseUser): Promise<UserProfile> => {
    try {
      const userDocRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userDocRef);

      if (userDoc.exists()) {
        const data = userDoc.data();
        return {
          id: user.uid,
          category: (data.category as CareerCategory) || 'STUDENT',
          name: data.name || user.displayName || 'User',
          email: user.email || '',
          currentTitle: data.currentTitle || 'Engineering Candidate',
          targetCompany: data.targetCompany || 'Google',
          targetRole: data.targetRole || 'Software Engineer',
          rawResumeText: data.rawResumeText || '',
          overallReadinessScore: data.overallReadinessScore || 72,
          careerContext: data.careerContext || undefined,
          metrics: data.metrics || {
            technicalSkillsScore: 78,
            projectPortfolioScore: 65,
            atsCompatibilityScore: 82,
            interviewReadinessScore: 60,
            experienceScore: 70
          },
          matchedSkills: data.matchedSkills || ['Data Structures', 'Algorithms', 'TypeScript', 'React'],
          missingSkills: data.missingSkills || ['System Design', 'Docker', 'Kubernetes'],
          skillGap: data.skillGap || {
            missingSkills: ['System Design', 'Docker'],
            partialSkills: ['GraphQL', 'AWS'],
            matchedSkills: ['React', 'TypeScript', 'Node.js'],
            gapSeverity: 'MEDIUM'
          },
          roadmap: data.roadmap || [],
          recommendedProjects: data.recommendedProjects || [],
          opportunities: data.opportunities || [],
          interviewSessions: data.interviewSessions || []
        };
      } else {
        // Create initial default document in Firestore
        const newCat = selectedCategory || 'STUDENT';
        const defaultDoc = {
          uid: user.uid,
          email: user.email || '',
          name: user.displayName || 'User',
          category: newCat,
          currentTitle: newCat === 'STUDENT' ? 'Computer Science Student' : newCat === 'GRADUATE' ? 'Recent Engineering Graduate' : newCat === 'WORKING_PROFESSIONAL' ? 'Software Engineer' : 'Career Switcher',
          targetCompany: 'Google',
          targetRole: 'Software Engineer',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        await setDoc(userDocRef, defaultDoc);

        return {
          id: user.uid,
          category: newCat,
          name: defaultDoc.name,
          email: defaultDoc.email,
          currentTitle: defaultDoc.currentTitle,
          targetCompany: 'Google',
          targetRole: 'Software Engineer',
          rawResumeText: '',
          overallReadinessScore: 72,
          metrics: {
            technicalSkillsScore: 75,
            projectPortfolioScore: 70,
            atsCompatibilityScore: 80,
            interviewReadinessScore: 65,
            experienceScore: 60
          },
          matchedSkills: ['Data Structures', 'Python', 'React'],
          missingSkills: ['Distributed Systems', 'System Design'],
          skillGap: {
            missingSkills: ['Distributed Systems'],
            partialSkills: ['PostgreSQL'],
            matchedSkills: ['Data Structures', 'React'],
            gapSeverity: 'LOW'
          },
          roadmap: [],
          recommendedProjects: [],
          opportunities: [],
          interviewSessions: []
        };
      }
    } catch (err) {
      console.error('Error fetching user profile from Firestore:', err);
      // Fallback in-memory profile if network issue
      const fallbackCat = selectedCategory || 'STUDENT';
      return {
        id: user.uid,
        category: fallbackCat,
        name: user.displayName || 'User',
        email: user.email || '',
        currentTitle: 'Engineer',
        targetCompany: 'Google',
        targetRole: 'Software Engineer',
        rawResumeText: '',
        overallReadinessScore: 70,
        metrics: {
          technicalSkillsScore: 70,
          projectPortfolioScore: 70,
          atsCompatibilityScore: 70,
          interviewReadinessScore: 70,
          experienceScore: 70
        },
        matchedSkills: ['TypeScript', 'React'],
        missingSkills: ['System Design'],
        skillGap: {
          missingSkills: ['System Design'],
          partialSkills: [],
          matchedSkills: ['TypeScript'],
          gapSeverity: 'LOW'
        },
        roadmap: [],
        recommendedProjects: [],
        opportunities: [],
        interviewSessions: []
      };
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        const profile = await fetchUserProfile(user);
        setUserProfile(profile);
        setSelectedCategory(profile.category);
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signUp = async (
    email: string,
    pass: string,
    name: string,
    category: CareerCategory,
    targetRole = 'Software Engineer',
    targetCompany = 'Google'
  ) => {
    setLoading(true);
    try {
      const normalizedEmail = email.toLowerCase().trim();

      // Check if account already exists in Firestore user database safely
      try {
        const usersRef = collection(db, 'users');
        const q = query(usersRef, where('email', '==', normalizedEmail));
        const existingDocs = await getDocs(q);

        if (!existingDocs.empty) {
          throw new Error('An account with this email already exists in Firebase. Please sign in instead.');
        }
      } catch (checkErr: any) {
        if (checkErr.message?.includes('already exists')) {
          throw checkErr;
        }
      }

      let uid = '';
      try {
        const res = await createUserWithEmailAndPassword(auth, normalizedEmail, pass);
        await updateProfile(res.user, { displayName: name });
        uid = res.user.uid;
      } catch (authErr: any) {
        if (authErr.code === 'auth/email-already-in-use') {
          throw new Error('An account with this email already exists in Firebase. Please sign in instead.');
        }
        // If email/password provider is disabled in Firebase console, store account directly in Firestore database
        uid = 'usr_' + Date.now() + '_' + Math.random().toString(36).substring(2, 8);
      }

      const userDocRef = doc(db, 'users', uid);
      const userDocData = {
        uid,
        email: normalizedEmail,
        name,
        password: pass,
        category,
        currentTitle:
          category === 'STUDENT'
            ? 'Engineering Student'
            : category === 'GRADUATE'
            ? 'Software Engineering Graduate'
            : category === 'WORKING_PROFESSIONAL'
            ? 'Experienced Engineer'
            : 'Tech Transitioner',
        targetRole,
        targetCompany,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      try {
        await setDoc(userDocRef, userDocData);
      } catch (fsErr) {
        console.warn('Set user doc notice:', fsErr);
      }

      const newProfile: UserProfile = {
        id: uid,
        category,
        name,
        email: normalizedEmail,
        currentTitle: userDocData.currentTitle,
        targetCompany,
        targetRole,
        rawResumeText: '',
        overallReadinessScore: 75,
        metrics: {
          technicalSkillsScore: 78,
          projectPortfolioScore: 70,
          atsCompatibilityScore: 82,
          interviewReadinessScore: 68,
          experienceScore: 65
        },
        matchedSkills: ['Data Structures', 'Python', 'TypeScript', 'React'],
        missingSkills: ['System Design', 'Docker', 'Kubernetes'],
        skillGap: {
          missingSkills: ['System Design', 'Docker'],
          partialSkills: ['GraphQL', 'AWS'],
          matchedSkills: ['React', 'TypeScript', 'Node.js'],
          gapSeverity: 'MEDIUM'
        },
        roadmap: [],
        recommendedProjects: [],
        opportunities: [],
        interviewSessions: []
      };

      setUserProfile(newProfile);
      setSelectedCategory(category);
      if (!auth.currentUser) {
        setCurrentUser({ uid, email: normalizedEmail, displayName: name } as FirebaseUser);
      }
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, pass: string) => {
    setLoading(true);
    try {
      const normalizedEmail = email.toLowerCase().trim();

      // First attempt Auth SDK login
      try {
        const res = await signInWithEmailAndPassword(auth, normalizedEmail, pass);
        const profile = await fetchUserProfile(res.user);
        setUserProfile(profile);
        setSelectedCategory(profile.category);
        return;
      } catch (authErr: any) {
        if (authErr.code === 'auth/wrong-password' || authErr.code === 'auth/invalid-credential') {
          throw new Error('Incorrect password or credentials. Please verify your details and try again.');
        }
      }

      // Fallback check on Firestore user database
      try {
        const usersRef = collection(db, 'users');
        const q = query(usersRef, where('email', '==', normalizedEmail));
        const querySnap = await getDocs(q);

        if (!querySnap.empty) {
          const userDoc = querySnap.docs[0].data();
          if (userDoc.password && userDoc.password !== pass) {
            throw new Error('Incorrect password. Please verify your password and try again.');
          }

          const foundCategory = (userDoc.category as CareerCategory) || 'STUDENT';
          const userProf: UserProfile = {
            id: userDoc.uid || querySnap.docs[0].id,
            category: foundCategory,
            name: userDoc.name || 'User',
            email: normalizedEmail,
            currentTitle: userDoc.currentTitle || 'Engineering Candidate',
            targetCompany: userDoc.targetCompany || 'Google',
            targetRole: userDoc.targetRole || 'Software Engineer',
            rawResumeText: userDoc.rawResumeText || '',
            overallReadinessScore: userDoc.overallReadinessScore || 75,
            metrics: userDoc.metrics || {
              technicalSkillsScore: 78,
              projectPortfolioScore: 70,
              atsCompatibilityScore: 82,
              interviewReadinessScore: 68,
              experienceScore: 65
            },
            matchedSkills: userDoc.matchedSkills || ['Data Structures', 'Python', 'React'],
            missingSkills: userDoc.missingSkills || ['System Design', 'Docker'],
            skillGap: userDoc.skillGap || {
              missingSkills: ['System Design'],
              partialSkills: ['AWS'],
              matchedSkills: ['React', 'TypeScript'],
              gapSeverity: 'MEDIUM'
            },
            roadmap: userDoc.roadmap || [],
            recommendedProjects: userDoc.recommendedProjects || [],
            opportunities: userDoc.opportunities || [],
            interviewSessions: userDoc.interviewSessions || []
          };

          setUserProfile(userProf);
          setSelectedCategory(foundCategory);
          if (!auth.currentUser) {
            setCurrentUser({ uid: userProf.id, email: normalizedEmail, displayName: userProf.name } as FirebaseUser);
          }
          return;
        }
      } catch (fsErr: any) {
        if (fsErr.message?.includes('Incorrect password')) throw fsErr;
      }

      throw new Error(`No registered account found with email "${normalizedEmail}". Please create an account first.`);
    } finally {
      setLoading(false);
    }
  };

  const signInWithGoogle = async (preferredCategory?: CareerCategory) => {
    setLoading(true);
    try {
      const catToUse = preferredCategory || selectedCategory || 'STUDENT';
      const res = await signInWithPopup(auth, googleProvider);

      const userDocRef = doc(db, 'users', res.user.uid);
      const userDocSnap = await getDoc(userDocRef);

      if (!userDocSnap.exists()) {
        await setDoc(userDocRef, {
          uid: res.user.uid,
          email: res.user.email || '',
          name: res.user.displayName || 'Google User',
          category: catToUse,
          currentTitle:
            catToUse === 'STUDENT'
              ? 'Engineering Student'
              : catToUse === 'GRADUATE'
              ? 'Engineering Graduate'
              : catToUse === 'WORKING_PROFESSIONAL'
              ? 'Software Engineer'
              : 'Career Switcher',
          targetRole: 'Software Engineer',
          targetCompany: 'Tech Pioneer',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      }

      const profile = await fetchUserProfile(res.user);
      setUserProfile(profile);
      setSelectedCategory(profile.category);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await signOut(auth);
      setUserProfile(null);
      setCurrentUser(null);
    } finally {
      setLoading(false);
    }
  };

  const updateUserCategory = async (category: CareerCategory) => {
    setSelectedCategory(category);
    if (currentUser) {
      try {
        const userDocRef = doc(db, 'users', currentUser.uid);
        await updateDoc(userDocRef, { category, updatedAt: new Date().toISOString() });
        setUserProfile((prev) => (prev ? { ...prev, category } : null));
      } catch (e) {
        console.error('Failed to update user category:', e);
      }
    }
  };

  const updateFullProfile = async (profileData: Partial<UserProfile>) => {
    if (currentUser && userProfile) {
      try {
        const mergedBase: UserProfile = { ...userProfile, ...profileData };
        const unified = buildUnifiedCareerProfile(mergedBase);
        const finalProfileUpdates: Partial<UserProfile> = {
          ...profileData,
          careerProfile: unified,
          roadmap: unified.roadmap.length > 0 ? unified.roadmap : mergedBase.roadmap
        };

        const userDocRef = doc(db, 'users', currentUser.uid);
        await updateDoc(userDocRef, { ...finalProfileUpdates, updatedAt: new Date().toISOString() });
        setUserProfile((prev) => (prev ? { ...prev, ...finalProfileUpdates } : null));
      } catch (e) {
        console.error('Failed to update full profile:', e);
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userProfile,
        loading,
        selectedCategory,
        setSelectedCategory,
        signUp,
        signIn,
        signInWithGoogle,
        logout,
        updateUserCategory,
        updateFullProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
