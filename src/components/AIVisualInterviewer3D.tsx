import React, { useEffect, useRef } from 'react';
import interviewerImgPath from '../assets/images/Screenshot 2026-08-12 171857.png';

export type AIInterviewerState =
  | 'IDLE'
  | 'ASKING'
  | 'LISTENING'
  | 'THINKING'
  | 'FEEDBACK'
  | 'NEXT_QUESTION';

interface AIVisualInterviewer3DProps {
  state: AIInterviewerState;
  subText?: string;
  interviewerPersonality?: string;
}

export const AIVisualInterviewer3D: React.FC<AIVisualInterviewer3DProps> = ({
  state,
  subText,
  interviewerPersonality = 'Technical'
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animFrameId: number;
    let isLoaded = false;

    // Offscreen Canvas for Image Edge Feathering & Blend Masking
    const offscreenCanvas = document.createElement('canvas');
    const offCtx = offscreenCanvas.getContext('2d');

    // Load High-Quality Realistic Male AI Interviewer Image
    const img = new Image();
    img.src = interviewerImgPath;
    img.onload = () => {
      isLoaded = true;
    };

    // Subtle Floating Cyan & Emerald Particles
    const particles = Array.from({ length: 42 }, () => ({
      x: Math.random(),
      y: Math.random(),
      radius: Math.random() * 2.0 + 0.5,
      vx: (Math.random() - 0.5) * 0.0003,
      vy: -Math.random() * 0.0005 - 0.0002,
      alpha: Math.random() * 0.5 + 0.2,
      pulseSpeed: Math.random() * 0.02 + 0.01
    }));

    let startTime = performance.now();
    let blinkTimer = 0;
    let isBlinking = false;
    let blinkProgress = 0;

    const render = (now: number) => {
      animFrameId = requestAnimationFrame(render);

      const parent = containerRef.current;
      if (!parent) return;

      const width = parent.clientWidth || 400;
      const height = parent.clientHeight || 480;

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      const elapsed = (now - startTime) / 1000;

      // 1. Clear Canvas with Deep Dark Navy Background
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, width, height);

      // 2. Minimal Digital Grid Backdrop
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.04)';
      ctx.lineWidth = 1;

      const gridSize = 36;
      const gridOffset = (elapsed * 6) % gridSize;

      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = gridOffset; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // 3. Holographic Atmospheric Radial Glow Aura behind Interviewer
      let glowColor = 'rgba(56, 189, 248, 0.22)'; // Default cyan-blue
      let rimColor = 'rgba(34, 211, 238, 0.5)';
      let waveformColor = '#38bdf8';

      if (state === 'LISTENING') {
        glowColor = 'rgba(52, 211, 153, 0.26)'; // Emerald Green
        rimColor = 'rgba(16, 185, 129, 0.6)';
        waveformColor = '#34d399';
      } else if (state === 'THINKING') {
        glowColor = 'rgba(168, 85, 247, 0.25)'; // Purple
        rimColor = 'rgba(192, 132, 252, 0.55)';
        waveformColor = '#c084fc';
      } else if (state === 'ASKING' || state === 'FEEDBACK') {
        glowColor = 'rgba(34, 211, 238, 0.32)'; // Vibrant Cyan
        rimColor = 'rgba(56, 189, 248, 0.7)';
        waveformColor = '#22d3ee';
      }

      const auraX = width / 2;
      const auraY = height * 0.42;
      const auraRad = Math.min(width, height) * 0.52;

      const auraGrad = ctx.createRadialGradient(auraX, auraY, 20, auraX, auraY, auraRad);
      auraGrad.addColorStop(0, glowColor);
      auraGrad.addColorStop(0.6, glowColor.replace(/[\d\.]+\)$/, '0.08)'));
      auraGrad.addColorStop(1, 'rgba(2, 6, 23, 0)');

      ctx.fillStyle = auraGrad;
      ctx.fillRect(0, 0, width, height);

      // 4. Floating Ambient Particles
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < 0) p.y = 1;
        if (p.x < 0) p.x = 1;
        if (p.x > 1) p.x = 0;

        const px = p.x * width;
        const py = p.y * height;
        const alpha = (Math.sin(elapsed * 2 + p.pulseSpeed * 10) * 0.3 + 0.7) * p.alpha;

        ctx.fillStyle = rimColor.replace(/[\d\.]+\)$/, `${alpha})`);
        ctx.beginPath();
        ctx.arc(px, py, p.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      // 5. Render Seamlessly Blended Male AI Interviewer
      if (isLoaded && img.complete && offCtx) {
        // Natural Breathing, Speech Micro-Nods & Head Posture Movements
        const isSpeaking = state === 'ASKING' || state === 'FEEDBACK';
        const isListening = state === 'LISTENING';

        // Organic breathing & posture rhythm
        const breathY = Math.sin(elapsed * 1.4) * 2.0;
        const breathScale = 1 + Math.sin(elapsed * 1.4) * 0.004;

        // Subtle realistic head sway
        const headSwayX = Math.sin(elapsed * 0.7) * 1.2;
        const headTilt = Math.sin(elapsed * 1.0) * 0.003;

        // Speech articulation gestures (slight rhythmic head movements while talking)
        const speechNodY = isSpeaking ? Math.sin(elapsed * 9) * 1.4 : 0;
        const speechNodX = isSpeaking ? Math.cos(elapsed * 6) * 0.8 : 0;

        // Size calculation so upper body fills ~70% height naturally
        const targetHeight = height * 0.88;
        const scale = (targetHeight / img.height) * breathScale;
        const drawW = Math.round(img.width * scale);
        const drawH = Math.round(img.height * scale);

        if (offscreenCanvas.width !== drawW || offscreenCanvas.height !== drawH) {
          offscreenCanvas.width = drawW;
          offscreenCanvas.height = drawH;
        }

        // Draw original portrait to offscreen canvas
        offCtx.clearRect(0, 0, drawW, drawH);
        offCtx.drawImage(img, 0, 0, drawW, drawH);

        // --- FEATHERING & MASKING GRADIENTS (ELIMINATES ALL RECTANGULAR BOX EDGES) ---
        offCtx.globalCompositeOperation = 'destination-in';

        // A. Radial Vignette Mask (Center 100% opaque, outer edges smooth 0% transparent)
        const radMask = offCtx.createRadialGradient(
          drawW * 0.5,
          drawH * 0.42,
          drawW * 0.22,
          drawW * 0.5,
          drawH * 0.42,
          drawW * 0.48
        );
        radMask.addColorStop(0, 'rgba(0, 0, 0, 1)');
        radMask.addColorStop(0.65, 'rgba(0, 0, 0, 1)');
        radMask.addColorStop(0.85, 'rgba(0, 0, 0, 0.5)');
        radMask.addColorStop(1, 'rgba(0, 0, 0, 0)');

        offCtx.fillStyle = radMask;
        offCtx.fillRect(0, 0, drawW, drawH);

        // B. Bottom Fade Mask (Blends suit chest smoothly into deep background)
        const bottomMask = offCtx.createLinearGradient(0, drawH * 0.5, 0, drawH);
        bottomMask.addColorStop(0, 'rgba(0, 0, 0, 1)');
        bottomMask.addColorStop(0.7, 'rgba(0, 0, 0, 0.6)');
        bottomMask.addColorStop(1, 'rgba(0, 0, 0, 0)');

        offCtx.fillStyle = bottomMask;
        offCtx.fillRect(0, 0, drawW, drawH);

        // C. Left & Right Edge Fade Mask
        const sideMask = offCtx.createLinearGradient(0, 0, drawW, 0);
        sideMask.addColorStop(0, 'rgba(0, 0, 0, 0)');
        sideMask.addColorStop(0.12, 'rgba(0, 0, 0, 1)');
        sideMask.addColorStop(0.88, 'rgba(0, 0, 0, 1)');
        sideMask.addColorStop(1, 'rgba(0, 0, 0, 0)');

        offCtx.fillStyle = sideMask;
        offCtx.fillRect(0, 0, drawW, drawH);

        // Reset blend mode
        offCtx.globalCompositeOperation = 'source-over';

        // Draw feathered avatar onto main canvas with natural micro-gestures
        ctx.save();
        const renderX = Math.round(width / 2 - drawW / 2 + headSwayX + speechNodX);
        const renderY = Math.round(height / 2 - drawH / 2 + breathY + speechNodY + height * 0.02);

        ctx.translate(width / 2, height / 2);
        ctx.rotate(headTilt);
        ctx.translate(-width / 2, -height / 2);

        ctx.drawImage(offscreenCanvas, renderX, renderY);
        ctx.restore();
      }

      // 6. Subtle Ambient Rim Edge Glow around Avatar
      const glowBarY = height * 0.88;
      const glowBarGrad = ctx.createLinearGradient(0, glowBarY - 30, 0, height);
      glowBarGrad.addColorStop(0, 'rgba(2, 6, 23, 0)');
      glowBarGrad.addColorStop(0.6, 'rgba(2, 6, 23, 0.85)');
      glowBarGrad.addColorStop(1, '#020617');

      ctx.fillStyle = glowBarGrad;
      ctx.fillRect(0, glowBarY - 30, width, height - glowBarY + 30);

      // 7. Animated Audio Waveform Bar (When Listening or Speaking)
      if (state === 'LISTENING' || state === 'ASKING' || state === 'FEEDBACK') {
        const barCount = 18;
        const barWidth = 3;
        const gap = 4;
        const totalW = barCount * (barWidth + gap);
        const startX = width / 2 - totalW / 2;
        const waveformY = height * 0.85;

        ctx.fillStyle = waveformColor;

        for (let i = 0; i < barCount; i++) {
          const animSpeed = state === 'LISTENING' ? 8 : 12;
          const barHeight = 4 + Math.sin(elapsed * animSpeed + i * 0.5) * 12 + Math.cos(elapsed * 4 + i) * 6;
          const bx = startX + i * (barWidth + gap);
          const by = waveformY - barHeight / 2;

          ctx.beginPath();
          ctx.roundRect(bx, by, barWidth, Math.max(3, barHeight), 2);
          ctx.fill();
        }
      }
    };

    animFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animFrameId);
    };
  }, [state]);

  // State Badges
  const getStateBadge = () => {
    switch (state) {
      case 'ASKING':
        return { label: 'ASKING QUESTION', color: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 animate-pulse' };
      case 'LISTENING':
        return { label: 'LISTENING TO ANSWER...', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 animate-pulse' };
      case 'THINKING':
        return { label: 'ANALYZING RESPONSE...', color: 'bg-purple-500/20 text-purple-300 border-purple-500/40 animate-pulse' };
      case 'FEEDBACK':
        return { label: 'SPEAKING EVALUATION FEEDBACK', color: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40 animate-pulse' };
      case 'NEXT_QUESTION':
        return { label: 'TRANSITIONING...', color: 'bg-amber-500/20 text-amber-300 border-amber-500/40' };
      case 'IDLE':
      default:
        return { label: 'READY WHEN YOU ARE', color: 'bg-slate-800 text-slate-300 border-slate-700' };
    }
  };

  const badge = getStateBadge();

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full min-h-[380px] sm:min-h-[460px] flex flex-col items-center justify-between p-4 sm:p-5 rounded-3xl bg-slate-950/90 border border-cyan-500/30 shadow-2xl overflow-hidden backdrop-blur-xl"
    >
      {/* Background Radial Glow */}
      <div
        className={`absolute inset-0 pointer-events-none transition-all duration-700 ${
          state === 'LISTENING'
            ? 'bg-radial from-emerald-600/20 via-transparent to-transparent'
            : state === 'THINKING'
            ? 'bg-radial from-purple-600/20 via-transparent to-transparent'
            : state === 'ASKING' || state === 'FEEDBACK'
            ? 'bg-radial from-cyan-600/25 via-transparent to-transparent'
            : 'bg-radial from-blue-600/15 via-transparent to-transparent'
        }`}
      />

      {/* Header Badge */}
      <div className="relative z-10 w-full flex items-center justify-between px-1 pt-0.5">
        <div className="flex items-center space-x-2">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping shrink-0" />
          <span className="text-xs font-mono font-bold tracking-wider text-slate-200 uppercase">
            TECHNICAL AI INTERVIEWER
          </span>
        </div>

        <div className={`px-3 py-1 rounded-full border text-[10px] font-mono font-bold uppercase tracking-widest ${badge.color}`}>
          {badge.label}
        </div>
      </div>

      {/* Main Canvas Area — Seamless Blended Male Human AI Interviewer */}
      <div className="relative z-0 w-full h-64 sm:h-80 my-auto flex items-center justify-center overflow-hidden">
        <canvas ref={canvasRef} className="w-full h-full block object-contain" />
      </div>

      {/* Subtext Prompt Banner with Audio Active Status */}
      <div className="relative z-10 w-full p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800/90 text-center text-xs font-mono backdrop-blur-md space-y-1">
        <div className="text-slate-400 block text-[10px] uppercase tracking-widest">
          AI INTERVIEWER STATUS
        </div>
        <div className="text-slate-100 font-medium flex items-center justify-center gap-2">
          {state === 'LISTENING' && <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />}
          {(state === 'ASKING' || state === 'FEEDBACK') && <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shrink-0" />}
          <span>{subText || (state === 'IDLE' ? 'Ready when you are.' : badge.label)}</span>
        </div>
      </div>
    </div>
  );
};
