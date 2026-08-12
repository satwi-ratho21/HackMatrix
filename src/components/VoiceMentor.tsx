import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile, MentorMessage } from '../types';
import { sendMentorMessageAPI } from '../services/aiService';
import {
  Mic,
  MicOff,
  Send,
  Bot,
  User,
  Sparkles,
  Target,
  Zap,
  FileText,
  Video,
  Map,
  Flame,
  Volume2,
  VolumeX,
  BookOpen
} from 'lucide-react';

interface VoiceMentorProps {
  userProfile?: UserProfile;
  profile?: UserProfile;
}

type VoiceState = 'idle' | 'listening' | 'processing' | 'speaking';

export const VoiceMentor: React.FC<VoiceMentorProps> = ({ userProfile: propUserProfile, profile: propProfile }) => {
  const activeProfile = propUserProfile || propProfile;
  const company = activeProfile?.targetCompany || 'Google';
  const role = activeProfile?.targetRole || 'Software Engineer';
  const missingSkill = activeProfile?.missingSkills?.[0] || 'Docker Containerization';

  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [inputText, setInputText] = useState('');

  const [messages, setMessages] = useState<MentorMessage[]>([
    {
      id: 'm-1',
      sender: 'ai',
      text: `Hello ${activeProfile?.name || 'Engineer'}! 👋 I am your EduBridge AI Voice & Text Mentor.

I am synced with your active targets:
• Target: **${role}** @ **${company}**
• Category: **${activeProfile?.category || 'Student'}**
• Career Readiness: **${activeProfile?.overallReadinessScore || 78}%**
• Primary Skill Gap: **${missingSkill}**

How can I assist you today? Speak using the central Orb microphone or try one of the voice commands below!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      suggestedActions: [
        'What should I study today?',
        'Explain my biggest skill gap.',
        'Start a mock interview.',
        'Give me a quick revision.',
        'How much of my roadmap is complete?'
      ]
    }
  ]);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, voiceState]);

  // Clean markdown for Text-to-Speech
  const cleanTextForSpeech = (rawText: string): string => {
    return rawText
      .replace(/\*\*/g, '')
      .replace(/#/g, '')
      .replace(/`/g, '')
      .replace(/\[.*?\]\(.*?\)/g, '')
      .replace(/[^\w\s.,?!:'"-]/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  };

  // Speak AI response via SpeechSynthesis
  const speakAIResponse = (textToSpeak: string) => {
    if (!('speechSynthesis' in window)) {
      console.warn('Speech synthesis not supported in this browser.');
      setVoiceState('idle');
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const cleaned = cleanTextForSpeech(textToSpeak);
      if (!cleaned) {
        setVoiceState('idle');
        return;
      }

      const utterance = new SpeechSynthesisUtterance(cleaned);
      utterance.lang = 'en-US';
      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      utterance.onstart = () => setVoiceState('speaking');
      utterance.onend = () => setVoiceState('idle');
      utterance.onerror = (e) => {
        console.warn('TTS error:', e);
        setVoiceState('idle');
      };

      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.error('TTS execution error:', err);
      setVoiceState('idle');
    }
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setVoiceState('idle');
  };

  // Microphone permission & Speech-To-Text (STT)
  const startListening = async () => {
    setVoiceError(null);
    stopSpeaking();

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceError('Speech recognition is not supported in this browser window. Please type your query below.');
      return;
    }

    // Explicit Microphone Permission Handling
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        await navigator.mediaDevices.getUserMedia({ audio: true });
      }
    } catch (permErr) {
      console.warn('Microphone permission denied:', permErr);
      setVoiceError('Microphone permission was denied. Please allow microphone access in your browser bar.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setVoiceState('listening');
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results?.[0]?.[0]?.transcript;
        if (transcript) {
          setInputText(transcript);
          handleSend(transcript, true); // trigger voice TTS response
        } else {
          setVoiceState('idle');
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        if (event.error !== 'no-speech') {
          setVoiceError(`Voice error: ${event.error || 'Unable to recognize speech'}.`);
        }
        setVoiceState('idle');
      };

      recognition.onend = () => {
        setVoiceState((prev) => (prev === 'listening' ? 'idle' : prev));
      };

      recognition.start();
    } catch (err) {
      console.error('Error starting STT:', err);
      setVoiceError('Failed to launch voice recognition.');
      setVoiceState('idle');
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // ignore
      }
    }
    setVoiceState('idle');
  };

  const handleSend = async (textToSend?: string, triggerVoiceTTS: boolean = false) => {
    const query = textToSend || inputText;
    if (!query.trim()) return;

    stopSpeaking();
    stopListening();

    const userMsg: MentorMessage = {
      id: 'usr-' + Date.now(),
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setVoiceState('processing');

    const aiMsg = await sendMentorMessageAPI({
      userMessage: query,
      history: messages,
      userProfile: activeProfile
    });

    setMessages((prev) => [...prev, aiMsg]);

    if (triggerVoiceTTS || voiceState === 'listening' || voiceState === 'processing') {
      speakAIResponse(aiMsg.text);
    } else {
      setVoiceState('idle');
    }
  };

  // Required Voice Commands
  const voiceCommands = [
    { label: "What should I study today?", icon: Target, prompt: "What should I study today?" },
    { label: "Explain my biggest skill gap.", icon: Zap, prompt: "Explain my biggest skill gap." },
    { label: "Start a mock interview.", icon: Video, prompt: "Start a mock interview." },
    { label: "Give me a quick revision.", icon: BookOpen, prompt: "Give me a quick revision." },
    { label: "How much of my roadmap is complete?", icon: Map, prompt: "How much of my roadmap is complete?" }
  ];

  return (
    <section id="mentor" className="relative py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-white">
      <div className="text-center space-y-3 mb-8">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-mono uppercase tracking-widest">
          <Bot className="w-3.5 h-3.5" />
          <span>EduBridge AI Voice &amp; Contextual Mentor</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
          Personalized Voice &amp; Text Coaching
        </h2>
        <p className="text-slate-400 text-base sm:text-lg font-light max-w-xl mx-auto">
          Speak to your mentor naturally. Context-aware of your resume, detected skill gaps, roadmap tasks, and target company standards.
        </p>
      </div>

      {/* Central Interactive Orb & Chat Panel */}
      <div className="relative p-6 sm:p-8 rounded-3xl bg-slate-950/90 border border-purple-500/30 shadow-2xl backdrop-blur-2xl overflow-hidden space-y-6">
        
        {/* ORB HEADER */}
        <div className="flex flex-col items-center justify-center space-y-4 pt-2">
          <div className="relative flex items-center justify-center">
            <motion.div
              animate={{
                scale: voiceState === 'listening' ? [1, 1.3, 1.1, 1.35, 1] : voiceState === 'speaking' ? [1, 1.15, 1.05, 1.2, 1] : [1, 1.08, 1],
                rotate: [0, 180, 360]
              }}
              transition={{
                duration: voiceState === 'listening' ? 1.2 : voiceState === 'speaking' ? 2 : 6,
                repeat: Infinity,
                ease: 'easeInOut'
              }}
              className={`w-28 h-28 rounded-full blur-md opacity-80 transition-all ${
                voiceState === 'listening'
                  ? 'bg-gradient-to-tr from-rose-600 via-pink-600 to-amber-500 shadow-[0_0_60px_rgba(225,29,72,0.8)]'
                  : voiceState === 'speaking'
                  ? 'bg-gradient-to-tr from-cyan-500 via-teal-500 to-indigo-600 shadow-[0_0_60px_rgba(6,182,212,0.8)]'
                  : 'bg-gradient-to-tr from-blue-600 via-purple-600 to-indigo-500 shadow-[0_0_50px_rgba(147,51,234,0.6)]'
              }`}
            />

            <button
              onClick={voiceState === 'listening' ? stopListening : startListening}
              className={`absolute p-6 rounded-full border shadow-2xl transition-all cursor-pointer flex items-center justify-center ${
                voiceState === 'listening'
                  ? 'bg-rose-600 border-rose-400 text-white animate-pulse shadow-rose-500/50'
                  : voiceState === 'speaking'
                  ? 'bg-cyan-600 border-cyan-400 text-white animate-bounce shadow-cyan-500/50'
                  : 'bg-slate-900/90 border-purple-500/40 text-purple-300 hover:text-white hover:scale-105'
              }`}
              title={
                voiceState === 'listening'
                  ? 'Listening... click to cancel'
                  : voiceState === 'speaking'
                  ? 'Speaking response... click to stop'
                  : 'Click orb or mic to speak to AI Mentor'
              }
            >
              {voiceState === 'listening' ? (
                <MicOff className="w-8 h-8" />
              ) : voiceState === 'speaking' ? (
                <Volume2 className="w-8 h-8 text-white" />
              ) : (
                <Mic className="w-8 h-8" />
              )}
            </button>
          </div>

          <div className="text-center space-y-1">
            <div className="flex items-center justify-center gap-2">
              <span className={`inline-block w-2.5 h-2.5 rounded-full ${
                voiceState === 'listening' ? 'bg-rose-500 animate-ping' : voiceState === 'processing' ? 'bg-purple-400 animate-spin' : voiceState === 'speaking' ? 'bg-cyan-400 animate-pulse' : 'bg-emerald-400'
              }`} />
              <p className="text-xs font-mono uppercase tracking-widest text-purple-300 font-bold">
                {voiceState === 'listening' && 'Listening... Speak your command now'}
                {voiceState === 'processing' && 'Processing context with Gemini AI...'}
                {voiceState === 'speaking' && 'Speaking AI Response...'}
                {voiceState === 'idle' && 'CLICK ORB TO SPEAK • OR CHOOSE A VOICE COMMAND'}
              </p>
            </div>

            <p className="text-slate-400 text-xs font-light">
              Synced with <strong className="text-cyan-400">{company}</strong> ({role}) • Readiness: <strong className="text-emerald-400">{activeProfile?.overallReadinessScore || 78}%</strong>
            </p>
          </div>
        </div>

        {/* VOICE ERROR ALERT */}
        {voiceError && (
          <div className="p-3 bg-amber-950/60 border border-amber-500/40 rounded-2xl text-amber-300 text-xs font-mono flex items-center justify-between">
            <span>⚠️ {voiceError}</span>
            <button onClick={() => setVoiceError(null)} className="text-amber-400 hover:text-white font-bold ml-2">
              ✕
            </button>
          </div>
        )}

        {/* VOICE COMMAND CHIPS */}
        <div className="space-y-2">
          <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider text-center">
            Voice Commands:
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {voiceCommands.map((cmd, idx) => {
              const IconComp = cmd.icon;
              return (
                <button
                  key={idx}
                  onClick={() => handleSend(cmd.prompt, true)}
                  className="px-3.5 py-2 rounded-2xl bg-slate-900 hover:bg-purple-950/60 border border-slate-800 hover:border-purple-500/40 text-xs font-mono text-slate-200 hover:text-white transition-all flex items-center gap-2 cursor-pointer shadow-lg hover:scale-102"
                >
                  <IconComp className="w-4 h-4 text-cyan-400" />
                  <span>"{cmd.label}"</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Chat History Messages Stream */}
        <div className="max-h-96 overflow-y-auto space-y-4 pr-2 text-xs sm:text-sm font-sans pt-2 border-t border-slate-800">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex items-start space-x-3 ${
                m.sender === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {m.sender === 'ai' && (
                <div className="p-2 rounded-xl bg-purple-950/60 border border-purple-500/30 text-purple-300 shrink-0 mt-1">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-xl p-4 rounded-2xl border space-y-2 ${
                  m.sender === 'user'
                    ? 'bg-blue-600/20 border-blue-500/30 text-slate-100 rounded-tr-none'
                    : 'bg-slate-900/80 border-slate-800 text-slate-200 rounded-tl-none'
                }`}
              >
                <div className="whitespace-pre-line leading-relaxed font-light">{m.text}</div>
                
                <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono pt-1">
                  {m.sender === 'ai' ? (
                    <button
                      onClick={() => speakAIResponse(m.text)}
                      className="hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
                      title="Read aloud"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Listen</span>
                    </button>
                  ) : (
                    <span />
                  )}
                  <span>{m.timestamp}</span>
                </div>

                {m.suggestedActions && m.suggestedActions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-800">
                    {m.suggestedActions.map((action, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSend(action, true)}
                        className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 hover:border-purple-500/40 text-purple-300 text-[11px] font-mono transition-colors cursor-pointer"
                      >
                        💡 {action}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {m.sender === 'user' && (
                <div className="p-2 rounded-xl bg-blue-950/60 border border-blue-500/30 text-blue-300 shrink-0 mt-1">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {voiceState === 'processing' && (
            <div className="flex items-center space-x-2 text-slate-400 text-xs font-mono pl-11">
              <Sparkles className="w-4 h-4 text-purple-400 animate-spin" />
              <span>EduBridge Mentor is analyzing your context and generating response...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="flex items-center space-x-2 pt-2">
          <button
            onClick={voiceState === 'listening' ? stopListening : startListening}
            className={`p-3 rounded-2xl border transition-all cursor-pointer ${
              voiceState === 'listening'
                ? 'bg-rose-600 border-rose-400 text-white animate-pulse'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
            }`}
            title={voiceState === 'listening' ? 'Click to cancel listening' : 'Start microphone listening'}
          >
            {voiceState === 'listening' ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5 text-purple-400" />}
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend(undefined, false)}
            placeholder={`Ask or speak about your ${company} career plan...`}
            className="flex-1 px-4 py-3 rounded-2xl bg-slate-900 border border-slate-800 text-white placeholder-slate-500 text-xs sm:text-sm focus:outline-none focus:border-purple-500 font-mono"
          />

          <button
            onClick={() => handleSend(undefined, false)}
            disabled={!inputText.trim() || voiceState === 'processing'}
            className="p-3 rounded-2xl bg-purple-600 text-white disabled:opacity-40 hover:bg-purple-500 transition-colors cursor-pointer shrink-0"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
