import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { CareerCategory } from '../types';
import {
  AcademicCapIcon,
  RocketIcon,
  BriefcaseIcon,
  RefreshIcon
} from './Icons';
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
  ArrowRight,
  Shield,
  Check,
  AlertCircle,
  Sparkles,
  ArrowLeft,
  Briefcase,
  GraduationCap,
  Building,
  Target
} from 'lucide-react';

interface AuthPageProps {
  initialCategory?: CareerCategory | null;
  onBackToIntro?: () => void;
  onAuthSuccess?: (category: CareerCategory) => void;
}

const CATEGORIES: {
  id: CareerCategory;
  title: string;
  subtitle: string;
  icon: React.FC<{ className?: string }>;
  badge: string;
  description: string;
}[] = [
  {
    id: 'STUDENT',
    title: 'Student',
    subtitle: 'Campus Placements & Internships',
    icon: GraduationCap,
    badge: 'STAGE 01',
    description: 'Campus Placements & Internships'
  },
  {
    id: 'GRADUATE',
    title: 'Graduate',
    subtitle: 'Entry-Level Jobs',
    icon: AcademicCapIcon,
    badge: 'STAGE 02',
    description: 'Entry-Level Jobs'
  },
  {
    id: 'WORKING_PROFESSIONAL',
    title: 'Working Professional',
    subtitle: 'Career Growth & Promotions',
    icon: Briefcase,
    badge: 'STAGE 03',
    description: 'Career Growth & Promotions'
  },
  {
    id: 'CAREER_SWITCHER',
    title: 'Career Switcher',
    subtitle: 'Transition to a New Field',
    icon: RefreshIcon,
    badge: 'STAGE 04',
    description: 'Transition to a New Field'
  }
];

export const AuthPage: React.FC<AuthPageProps> = ({
  initialCategory,
  onBackToIntro,
  onAuthSuccess
}) => {
  const {
    signIn,
    signUp,
    signInWithGoogle,
    selectedCategory,
    setSelectedCategory,
    currentUser
  } = useAuth();

  const [mode, setMode] = useState<'signup' | 'signin'>('signup');
  const [activeCategory, setActiveCategory] = useState<CareerCategory>(
    initialCategory || selectedCategory || 'STUDENT'
  );

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // UI State
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    if (initialCategory) {
      setActiveCategory(initialCategory);
      setSelectedCategory(initialCategory);
    }
  }, [initialCategory]);

  const triggerAuthTransition = (cat: CareerCategory) => {
    setIsTransitioning(true);
    setTimeout(() => {
      if (onAuthSuccess) {
        onAuthSuccess(cat);
      }
    }, 1800);
  };

  // Validation Logic
  const getPasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, label: '', color: '' };
    if (pass.length < 6) return { score: 1, label: 'Too short (min 6 chars)', color: 'bg-red-500' };

    let score = 1;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass) && /[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;

    if (score === 1 || score === 2) return { score: 2, label: 'Moderate', color: 'bg-amber-500' };
    return { score: 3, label: 'Strong', color: 'bg-emerald-500' };
  };

  const strength = getPasswordStrength(password);

  const validateForm = () => {
    setError(null);

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email)) {
      setError('Please enter a valid email address.');
      return false;
    }

    // Password length constraint
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return false;
    }

    if (mode === 'signup') {
      if (!name.trim() || name.trim().length < 2) {
        setError('Please enter your full name (at least 2 characters).');
        return false;
      }

      if (password !== confirmPassword) {
        setError('Passwords do not match. Please verify your password confirmation.');
        return false;
      }

      if (!activeCategory) {
        setError('Please select a career stage.');
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    setError(null);

    try {
      if (mode === 'signup') {
        await signUp(
          email.trim(),
          password,
          name.trim(),
          activeCategory
        );
      } else {
        await signIn(email.trim(), password);
      }

      triggerAuthTransition(activeCategory);
    } catch (err: any) {
      console.error('Firebase Auth Error:', err);
      let msg = 'Authentication failed. Please check your credentials and try again.';
      if (err.code === 'auth/email-already-in-use') {
        msg = 'An account with this email already exists. Please sign in instead.';
      } else if (err.code === 'auth/operation-not-allowed') {
        msg = 'Email/Password authentication is disabled in this Firebase project configuration. Please use "Google Account" sign-in or "Continue as Guest" below.';
      } else if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        msg = 'Invalid email or password. Please try again.';
      } else if (err.code === 'auth/user-not-found') {
        msg = 'No account found with this email. Please create an account first.';
      } else if (err.code === 'auth/weak-password') {
        msg = 'Password is too weak. Please use at least 6 characters.';
      } else if (err.message) {
        msg = err.message.replace('Firebase: ', '');
      }
      setError(msg);
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsSubmitting(true);
    setError(null);
    try {
      await signInWithGoogle(activeCategory);
      triggerAuthTransition(activeCategory);
    } catch (err: any) {
      console.error('Google Sign-In Error:', err);
      if (err.code !== 'auth/popup-closed-by-user') {
        setError(err.message || 'Google Sign-In failed. Please try again.');
      }
      setIsSubmitting(false);
    }
  };

  if (isTransitioning) {
    const slug = activeCategory.toLowerCase().replace('_', '-');
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 font-sans relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-25 pointer-events-none" />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full p-8 rounded-3xl border border-cyan-500/40 bg-slate-900/90 backdrop-blur-2xl text-center space-y-6 shadow-2xl shadow-cyan-500/10 z-10 relative"
        >
          <div className="w-16 h-16 mx-auto rounded-2xl bg-cyan-500/10 border border-cyan-400/40 flex items-center justify-center text-cyan-400 shadow-inner">
            <Sparkles className="w-8 h-8 animate-pulse" />
          </div>

          <div className="space-y-2">
            <div className="inline-block px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/30 text-cyan-300 text-xs font-mono uppercase tracking-widest">
              CAREER STAGE: {activeCategory.replace('_', ' ')}
            </div>

            <h2 className="text-2xl font-extrabold text-white tracking-tight">
              Profile initialized.
            </h2>

            <p className="text-slate-300 text-sm font-light italic">
              "Let's understand where you want to go."
            </p>
          </div>

          <div className="space-y-2 pt-2">
            <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800 p-0.5">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 1.6, ease: 'easeInOut' }}
                className="h-full bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400 rounded-full"
              />
            </div>
            <p className="text-[11px] font-mono text-cyan-400/80">
              Routing to /onboarding/{slug}...
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between items-center py-10 px-4 font-sans relative overflow-hidden">
      {/* Background Subtle Minimalist Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-20 pointer-events-none" />

      {/* Top Header */}
      <div className="w-full max-w-5xl flex items-center justify-between z-10 mb-8">
        {onBackToIntro && (
          <button
            onClick={onBackToIntro}
            className="flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-white transition-colors py-2 px-3 rounded-lg border border-slate-800 bg-slate-900/60 backdrop-blur-md cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-cyan-400" />
            <span>RETURN TO 3D INTRO</span>
          </button>
        )}

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-800 bg-slate-900/80 text-xs font-mono text-slate-300 backdrop-blur-md shadow-sm ml-auto">
          <Shield className="w-3.5 h-3.5 text-cyan-400" />
          <span>FIREBASE SECURE AUTHENTICATION</span>
        </div>
      </div>

      {/* Main Container */}
      <div className="w-full max-w-4xl z-10 my-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Left Column: Category Selection Showcase */}
          <div className="lg:col-span-5 flex flex-col justify-between p-6 sm:p-8 rounded-3xl border border-slate-800/80 bg-slate-900/50 backdrop-blur-xl">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-cyan-950/60 border border-cyan-800/50 text-cyan-300 text-[11px] font-mono uppercase tracking-widest mb-4">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>Career Intelligence Path</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
                Choose Your <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
                  Engineering Universe
                </span>
              </h2>

              <p className="text-slate-400 text-xs sm:text-sm font-light mt-2 leading-relaxed">
                Select your status to personalize your resume scanner, AI roadmap, and interview coach:
              </p>

              {/* 4 Category Radio Options */}
              <div className="space-y-3 mt-6">
                {CATEGORIES.map((cat) => {
                  const isSelected = activeCategory === cat.id;
                  const Icon = cat.icon;

                  return (
                    <div
                      key={cat.id}
                      onClick={() => {
                        setActiveCategory(cat.id);
                        setSelectedCategory(cat.id);
                      }}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? 'bg-slate-800/90 border-cyan-500/80 shadow-md shadow-cyan-500/10'
                          : 'bg-slate-950/40 border-slate-800/80 hover:border-slate-700 text-slate-400'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`p-2 rounded-xl border ${
                            isSelected
                              ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-300'
                              : 'bg-slate-900 border-slate-800 text-slate-400'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-white flex items-center gap-2">
                            <span>{cat.title}</span>
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                              {cat.badge}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-400 line-clamp-1">
                            {cat.subtitle}
                          </div>
                        </div>
                      </div>

                      <div
                        className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                          isSelected
                            ? 'border-cyan-400 bg-cyan-500/20 text-cyan-400'
                            : 'border-slate-700 bg-slate-900'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-800/60 text-slate-500 text-[11px] font-mono flex items-center justify-between">
              <span>EDUBRIDGE AUTH 2.0</span>
              <span className="text-emerald-400">● REAL-TIME SYNC</span>
            </div>
          </div>

          {/* Right Column: Realistic & Minimalist Form */}
          <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl border border-slate-800 bg-slate-900/90 backdrop-blur-xl shadow-2xl flex flex-col justify-between">
            <div>
              {/* Tab Selector for Sign In vs Sign Up */}
              <div className="flex items-center p-1 rounded-2xl bg-slate-950 border border-slate-800 mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError(null);
                  }}
                  className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                    mode === 'signup'
                      ? 'bg-slate-800 text-white shadow border border-slate-700'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Create Account
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setError(null);
                  }}
                  className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                    mode === 'signin'
                      ? 'bg-slate-800 text-white shadow border border-slate-700'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Sign In
                </button>
              </div>

              {/* Title & Badge */}
              <div className="mb-6 space-y-1">
                <h3 className="text-xl font-bold text-white tracking-tight">
                  {mode === 'signup' ? 'Create Your Account' : 'Welcome Back'}
                </h3>
                <p className="text-xs text-slate-400">
                  {mode === 'signup'
                    ? `Registering as a ${activeCategory.replace('_', ' ')} candidate.`
                    : 'Sign in to access your personalized career roadmap and dashboard.'}
                </p>
              </div>

              {/* Error Alert Banner */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="p-3.5 mb-5 rounded-2xl bg-red-950/60 border border-red-500/40 text-red-300 text-xs flex items-start gap-3 backdrop-blur-md"
                  >
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{error}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Form Controls */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Full Name (Sign Up only) */}
                {mode === 'signup' && (
                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1.5 uppercase tracking-wider">
                      Full Name <span className="text-cyan-400">*</span>
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Sarah Jenkins"
                        required={mode === 'signup'}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all font-sans"
                      />
                    </div>
                  </div>
                )}

                {/* Email Address */}
                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1.5 uppercase tracking-wider">
                    Email Address <span className="text-cyan-400">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@gmail.com, name@university.edu, or company email"
                      required
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all font-sans"
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1.5 uppercase tracking-wider">
                    Password <span className="text-cyan-400">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      required
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all font-sans"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-3 text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Password Strength Meter for Sign Up */}
                  {mode === 'signup' && password.length > 0 && (
                    <div className="mt-2 space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-slate-400">Strength Constraint:</span>
                        <span className="text-slate-200">{strength.label}</span>
                      </div>
                      <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden flex gap-1">
                        <div
                          className={`h-full transition-all duration-300 ${
                            strength.score >= 1 ? strength.color : 'bg-transparent'
                          } w-1/3`}
                        />
                        <div
                          className={`h-full transition-all duration-300 ${
                            strength.score >= 2 ? strength.color : 'bg-transparent'
                          } w-1/3`}
                        />
                        <div
                          className={`h-full transition-all duration-300 ${
                            strength.score >= 3 ? strength.color : 'bg-transparent'
                          } w-1/3`}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Confirm Password (Sign Up only) */}
                {mode === 'signup' && (
                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1.5 uppercase tracking-wider">
                      Confirm Password <span className="text-cyan-400">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        required={mode === 'signup'}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all font-sans"
                      />
                    </div>
                  </div>
                )}



                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 text-white font-bold text-sm tracking-wide shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 hover:opacity-95 transition-all cursor-pointer flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-2 font-mono text-xs">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Processing Auth Request...
                    </span>
                  ) : (
                    <>
                      <span>{mode === 'signup' ? 'Create Account & Enter' : 'Sign In To Dashboard'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Divider */}
              <div className="relative my-6 flex items-center justify-center">
                <div className="w-full border-t border-slate-800" />
                <span className="absolute bg-slate-900 px-3 text-[11px] font-mono text-slate-500 uppercase">
                  OR CONTINUE WITH
                </span>
              </div>

              {/* Google Sign-In & Guest Candidate Buttons */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isSubmitting}
                  className="w-full py-3 px-4 rounded-xl border border-slate-700 bg-slate-950 hover:bg-slate-800/80 text-slate-200 text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#EA4335"
                      d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.1 9 5 12 5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.9 7.3C.7 9.7 0 12.3 0 15s.7 5.3 1.9 7.7l3.7-2.9c-.8-1.5-.8-3.5 0-5z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.1-6.4-5.2L1.9 16c1.8 3.7 5.6 7 10.1 7z"
                    />
                  </svg>
                  <span>Google Account</span>
                </button>

                <button
                  type="button"
                  onClick={() => triggerAuthTransition(activeCategory)}
                  disabled={isSubmitting}
                  className="w-full py-2.5 px-4 rounded-xl border border-cyan-500/30 bg-cyan-950/30 hover:bg-cyan-900/40 text-cyan-300 text-xs font-mono font-medium transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Continue as Guest ({activeCategory.replace('_', ' ')})</span>
                </button>
              </div>
            </div>

            {/* Bottom Footer Disclaimer */}
            <p className="text-[11px] text-slate-500 font-light text-center mt-6">
              By continuing, you agree to EduBridge terms of service and career data privacy policy.
            </p>
          </div>
        </div>
      </div>

      {/* Subtle Bottom Brand Watermark */}
      <div className="z-10 text-center text-xs font-mono text-slate-600 mt-6">
        EduBridge Career Intelligence Platform • Powered by Gemini &amp; Firebase Auth
      </div>
    </div>
  );
};
