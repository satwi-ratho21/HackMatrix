import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile, MentorMessage } from '../types';
import { sendMentorMessageAPI } from '../services/aiService';
import {
  Bot,
  X,
  Send,
  Mic,
  MicOff,
  Sparkles,
  User,
  Target,
  Zap,
  FileText,
  Video,
  Map,
  ChevronDown,
  Flame,
  Volume2,
  VolumeX,
  RefreshCw,
  HelpCircle,
  BookOpen
} from 'lucide-react';

interface AIMentorFloatingWidgetProps {
  profile?: UserProfile | null;
  onNavigate?: (view: string) => void;
}

type VoiceState = 'idle' | 'listening' | 'processing' | 'speaking';

export const AIMentorFloatingWidget: React.FC<AIMentorFloatingWidgetProps> = ({ profile, onNavigate }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [inputText, setInputText] = useState('');
  const [hasNewUnread, setHasNewUnread] = useState(false);

  const company = profile?.targetCompany || 'Google';
  const role = profile?.targetRole || 'Software Engineer';
  const score = profile?.overallReadinessScore || 75;
  const missingSkill = profile?.missingSkills?.[0] || 'Docker Containerization';

  // Task count calculation
  let totalTasks = 0;
  let doneTasks = 0;

  if (profile?.generatedRoadmap?.weeks) {
    const completedMap = profile.generatedRoadmap.completedTaskIds || {};
    profile.generatedRoadmap.weeks.forEach((w) => {
      w.tasks?.forEach((t) => {
        totalTasks++;
        if (completedMap[t.id]) doneTasks++;
      });
    });
  }

  const [messages, setMessages] = useState<MentorMessage[]>([
    {
      id: 'm-init',
      sender: 'ai',
      text: `Hello ${profile?.name || 'Engineer'}! 👋 I am your EduBridge AI Voice & Text Mentor.

I am synced with your data for **${role}** at **${company}**:
- **Readiness Score**: ${score}%
- **Top Skill Gap**: ${missingSkill}
- **Roadmap Progress**: ${doneTasks}/${totalTasks} Tasks Completed

How can I help you today? Speak using the mic button or choose a voice command!`,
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
    if (isOpen) {
      setHasNewUnread(false);
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, voiceState]);

  // Clean text for Text-to-Speech playback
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

  // Speak AI response using browser SpeechSynthesis
  const speakAIResponse = (textToSpeak: string) => {
    if (!('speechSynthesis' in window)) {
      console.warn('Speech synthesis not supported in this browser.');
      setVoiceState('idle');
      return;
    }

    try {
      window.speechSynthesis.cancel(); // stop any current speech
      const cleaned = cleanTextForSpeech(textToSpeak);
      if (!cleaned) {
        setVoiceState('idle');
        return;
      }

      const utterance = new SpeechSynthesisUtterance(cleaned);
      utterance.lang = 'en-US';
      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      utterance.onstart = () => {
        setVoiceState('speaking');
      };

      utterance.onend = () => {
        setVoiceState('idle');
      };

      utterance.onerror = (e) => {
        console.warn('Speech synthesis error:', e);
        setVoiceState('idle');
      };

      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.error('Error initiating text-to-speech:', err);
      setVoiceState('idle');
    }
  };

  // Stop TTS speech
  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setVoiceState('idle');
  };

  // Start Speech Recognition (STT) with Mic Permissions handling
  const startListening = async () => {
    setVoiceError(null);
    stopSpeaking();

    // Check browser support
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceError('Speech recognition is not supported in this browser window. Please type your message.');
      return;
    }

    // Request Microphone Permission explicitly
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        await navigator.mediaDevices.getUserMedia({ audio: true });
      }
    } catch (permErr) {
      console.warn('Microphone permission denied:', permErr);
      setVoiceError('Microphone permission was denied. Please enable microphone access in your browser settings.');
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
          handleSend(transcript, true); // true = trigger voice TTS response!
        } else {
          setVoiceState('idle');
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        if (event.error !== 'no-speech') {
          setVoiceError(`Voice error: ${event.error || 'Unable to record speech'}.`);
        }
        setVoiceState('idle');
      };

      recognition.onend = () => {
        // If it ended without producing a result and state is still listening
        setVoiceState((prev) => (prev === 'listening' ? 'idle' : prev));
      };

      recognition.start();
    } catch (err) {
      console.error('Error starting speech recognition:', err);
      setVoiceError('Could not launch voice recognition.');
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
      userProfile: profile || undefined
    });

    setMessages((prev) => [...prev, aiMsg]);

    if (!isOpen) {
      setHasNewUnread(true);
    }

    // If triggerVoiceTTS or voice mode was used, speak out response!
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
    <>
      {/* PERSISTENT FLOATING BUTTON */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
        {!isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/90 border border-purple-500/30 text-purple-300 text-xs font-mono shadow-xl backdrop-blur-md cursor-pointer pointer-events-auto"
            onClick={() => setIsOpen(true)}
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span>AI Voice Mentor Synced ({company})</span>
          </motion.div>
        )}

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            if (isOpen) {
              stopSpeaking();
              stopListening();
            }
            setIsOpen(!isOpen);
          }}
          className={`relative p-4 rounded-full shadow-2xl transition-all duration-300 cursor-pointer flex items-center justify-center ${
            isOpen
              ? 'bg-slate-900 border border-slate-700 text-slate-300'
              : 'bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-500 text-white border border-purple-400/40 shadow-purple-500/30'
          }`}
          aria-label="EduBridge AI Mentor"
        >
          {isOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <div className="relative">
              <Bot className="w-7 h-7" />
              {hasNewUnread && (
                <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-cyan-400 border-2 border-slate-900 animate-ping" />
              )}
            </div>
          )}
        </motion.button>
      </div>

      {/* EXPANDABLE CHAT PANEL OVERLAY */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[450px] h-[620px] max-h-[82vh] rounded-3xl bg-slate-950/95 border border-purple-500/30 shadow-2xl backdrop-blur-2xl flex flex-col overflow-hidden text-white"
          >
            {/* PANEL HEADER */}
            <div className="p-4 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between shrink-0">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="p-2 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 border border-purple-400/40 text-white">
                    <Bot className="w-5 h-5" />
                  </div>
                  <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border border-slate-900 ${
                    voiceState === 'speaking' ? 'bg-cyan-400 animate-ping' : voiceState === 'listening' ? 'bg-rose-500 animate-pulse' : 'bg-emerald-400'
                  }`} />
                </div>

                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-sm font-bold text-white">EduBridge Voice &amp; Text Mentor</h3>
                    <span className="px-2 py-0.5 rounded-md bg-purple-500/20 border border-purple-500/30 text-purple-300 text-[10px] font-mono">
                      SYNCED
                    </span>
                  </div>
                  <p className="text-[11px] font-mono text-slate-400">
                    {company} • {role}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <div className="px-2.5 py-1 rounded-xl bg-slate-800 border border-slate-700 text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                  <Flame className="w-3 h-3" />
                  <span>{score}% Ready</span>
                </div>

                <button
                  onClick={() => {
                    stopSpeaking();
                    stopListening();
                    setIsOpen(false);
                  }}
                  className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <ChevronDown className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* UI VOICE STATE BANNER */}
            <AnimatePresence>
              {voiceState !== 'idle' && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className={`px-4 py-2 border-b flex items-center justify-between text-xs font-mono shrink-0 ${
                    voiceState === 'listening'
                      ? 'bg-rose-950/60 border-rose-500/40 text-rose-300'
                      : voiceState === 'processing'
                      ? 'bg-purple-950/60 border-purple-500/40 text-purple-300'
                      : 'bg-cyan-950/60 border-cyan-500/40 text-cyan-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {voiceState === 'listening' && (
                      <>
                        <Mic className="w-4 h-4 text-rose-400 animate-pulse" />
                        <span className="font-bold">Listening... Speak your command</span>
                      </>
                    )}
                    {voiceState === 'processing' && (
                      <>
                        <Sparkles className="w-4 h-4 text-purple-400 animate-spin" />
                        <span>Processing context with Gemini AI...</span>
                      </>
                    )}
                    {voiceState === 'speaking' && (
                      <>
                        <Volume2 className="w-4 h-4 text-cyan-400 animate-bounce" />
                        <span>Speaking response...</span>
                      </>
                    )}
                  </div>

                  {voiceState === 'speaking' && (
                    <button
                      onClick={stopSpeaking}
                      className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 hover:border-slate-500 text-[10px] text-slate-300 flex items-center gap-1 cursor-pointer"
                    >
                      <VolumeX className="w-3 h-3 text-rose-400" />
                      <span>Stop</span>
                    </button>
                  )}
                  {voiceState === 'listening' && (
                    <button
                      onClick={stopListening}
                      className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 hover:border-slate-500 text-[10px] text-slate-300 flex items-center gap-1 cursor-pointer"
                    >
                      <MicOff className="w-3 h-3 text-rose-400" />
                      <span>Cancel</span>
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* VOICE ERROR BANNER */}
            {voiceError && (
              <div className="p-2.5 bg-amber-950/50 border-b border-amber-500/30 text-amber-300 text-[11px] font-mono flex items-center justify-between shrink-0">
                <span>⚠️ {voiceError}</span>
                <button
                  onClick={() => setVoiceError(null)}
                  className="text-amber-400 hover:text-white font-bold ml-2"
                >
                  ✕
                </button>
              </div>
            )}

            {/* QUICK VOICE COMMANDS BAR */}
            <div className="p-3 bg-slate-900/40 border-b border-slate-800/80 overflow-x-auto flex items-center gap-2 shrink-0 scrollbar-none">
              {voiceCommands.map((cmd, idx) => {
                const IconComponent = cmd.icon;
                return (
                  <button
                    key={idx}
                    onClick={() => handleSend(cmd.prompt, true)}
                    className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-purple-950/60 border border-slate-800 hover:border-purple-500/40 text-[11px] font-mono text-slate-300 hover:text-white whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <IconComponent className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{cmd.label}</span>
                  </button>
                );
              })}
            </div>

            {/* CHAT MESSAGES STREAM */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs font-sans">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex items-start space-x-2.5 ${
                    m.sender === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {m.sender === 'ai' && (
                    <div className="p-1.5 rounded-xl bg-purple-950/60 border border-purple-500/30 text-purple-300 shrink-0 mt-0.5">
                      <Bot className="w-3.5 h-3.5" />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] p-3.5 rounded-2xl border space-y-2 leading-relaxed ${
                      m.sender === 'user'
                        ? 'bg-blue-600/25 border-blue-500/30 text-slate-100 rounded-tr-none'
                        : 'bg-slate-900/90 border-slate-800 text-slate-200 rounded-tl-none'
                    }`}
                  >
                    <div className="whitespace-pre-line font-light">{m.text}</div>
                    <div className="flex items-center justify-between text-[9px] text-slate-500 font-mono pt-1">
                      {m.sender === 'ai' ? (
                        <button
                          onClick={() => speakAIResponse(m.text)}
                          className="hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
                          title="Read aloud"
                        >
                          <Volume2 className="w-3 h-3 text-cyan-400" />
                          <span>Listen</span>
                        </button>
                      ) : (
                        <span />
                      )}
                      <span>{m.timestamp}</span>
                    </div>

                    {m.suggestedActions && m.suggestedActions.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-2 border-t border-slate-800/80">
                        {m.suggestedActions.map((act, i) => (
                          <button
                            key={i}
                            onClick={() => handleSend(act, true)}
                            className="px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 hover:border-cyan-500/40 text-cyan-300 text-[10px] font-mono transition-colors text-left cursor-pointer"
                          >
                            💡 {act}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {m.sender === 'user' && (
                    <div className="p-1.5 rounded-xl bg-blue-950/60 border border-blue-500/30 text-blue-300 shrink-0 mt-0.5">
                      <User className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              ))}

              <div ref={messagesEndRef} />
            </div>

            {/* INPUT FOOTER */}
            <div className="p-3 bg-slate-900/90 border-t border-slate-800 flex items-center space-x-2 shrink-0">
              <button
                onClick={voiceState === 'listening' ? stopListening : startListening}
                className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                  voiceState === 'listening'
                    ? 'bg-rose-600 border-rose-400 text-white animate-pulse shadow-lg shadow-rose-500/30'
                    : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white hover:border-purple-500/50'
                }`}
                title={voiceState === 'listening' ? 'Listening... click to cancel' : 'Start Voice Interaction (Mic)'}
              >
                {voiceState === 'listening' ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4 text-purple-400" />}
              </button>

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend(undefined, false)}
                placeholder={`Ask or speak about ${company}...`}
                className="flex-1 px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-purple-500 font-mono"
              />

              <button
                onClick={() => handleSend(undefined, false)}
                disabled={!inputText.trim() || voiceState === 'processing'}
                className="p-2.5 rounded-xl bg-purple-600 text-white disabled:opacity-40 hover:bg-purple-500 transition-colors cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
