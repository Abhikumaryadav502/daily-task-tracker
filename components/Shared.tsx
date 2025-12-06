
import React from 'react';
import { LucideIcon } from 'lucide-react';

export const GlassCard: React.FC<{ children: React.ReactNode; className?: string; onClick?: () => void; isSelected?: boolean }> = ({ children, className = '', onClick, isSelected }) => (
  <div 
    onClick={onClick}
    className={`
      glass-card rounded-3xl p-4 transition-all duration-300 relative overflow-hidden
      ${isSelected 
        ? 'border-neon-purple/50 neon-glow bg-neon-purple/5 dark:bg-neon-purple/10' 
        : 'hover:bg-gray-100 dark:hover:bg-white/5 border-gray-200 dark:border-white/10'}
      ${className}
    `}
  >
    {isSelected && (
      <div className="absolute top-0 right-0 w-20 h-20 bg-neon-purple/20 blur-2xl rounded-full -mr-10 -mt-10 pointer-events-none" />
    )}
    {children}
  </div>
);

export const Badge: React.FC<{ text: string; active?: boolean; onClick?: () => void }> = ({ text, active, onClick }) => (
  <button
    onClick={onClick}
    className={`
      px-5 py-2 rounded-full text-sm font-semibold transition-all duration-300 backdrop-blur-md
      ${active 
        ? 'bg-gradient-to-r from-neon-purple to-neon-lavender text-white shadow-lg shadow-neon-purple/30' 
        : 'bg-gray-100 dark:bg-white/5 text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-white/10 hover:bg-gray-200 dark:hover:bg-white/10'}
    `}
  >
    {text}
  </button>
);

export const IconButton: React.FC<{ Icon: LucideIcon; size?: number; active?: boolean; onClick: () => void }> = ({ Icon, size = 24, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`
      p-3 rounded-full transition-all duration-300
      ${active 
        ? 'text-neon-lime neon-glow bg-gray-900 dark:bg-white/5' 
        : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}
    `}
  >
    <Icon size={size} />
  </button>
);

export const Avatar: React.FC<{ src: string }> = ({ src }) => (
  <div className="w-10 h-10 rounded-full border-2 border-white/20 overflow-hidden relative shadow-lg">
    <img src={src} alt="User" className="w-full h-full object-cover" />
  </div>
);

// --- Sound Effects ---

export const playSuccessSound = () => {
  try {
    // Futuristic "Success" Chime using Web Audio API
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    // Sine wave for clean "digital" sound
    osc.type = 'sine';
    
    // Frequency Sweep (Upward inflection = Positive feedback)
    // Start at 880Hz (A5) go to 1760Hz (A6) quickly
    osc.frequency.setValueAtTime(880, ctx.currentTime); 
    osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.1);
    
    // Envelope (Short attack, quick decay)
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 0.02); // Attack
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5); // Decay
    
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } catch (e) {
    console.error("Audio play error", e);
  }
};