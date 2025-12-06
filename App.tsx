
import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutGrid, Calendar, Bot, Activity, Plus, MapPin, Mic, 
  Zap, Play, Clock, CheckCircle2, User as UserIcon, LogOut,
  Sparkles, X, ChevronRight, BrainCircuit, Send, Music,
  Pause, SkipForward, Disc, Headphones, Settings, Bell,
  Moon, Sun, Target, Trophy, Flame, BarChart3, ToggleLeft, ToggleRight, Trash2,
  Hexagon, Edit2, Upload, Coins, Save, Loader2
} from 'lucide-react';
import { GlassCard, Badge, IconButton, Avatar, playSuccessSound } from './components/Shared';
import { Task, TaskCategory, TaskPriority, ViewState, ChatMessage, Habit, User, MoodLog, MusicState } from './types';
import * as GeminiService from './services/geminiService';
import * as StorageService from './services/storageService';

declare global {
  interface Window {
    webkitSpeechRecognition: any;
  }
}

// Custom TechX Logo Component
const TechXLogo: React.FC<{ className?: string }> = ({ className = "" }) => (
  <div className={`relative flex items-center justify-center ${className}`}>
    <div className="absolute inset-0 bg-neon-purple/20 blur-xl rounded-full"></div>
    <Hexagon className="w-full h-full text-neon-purple fill-neon-purple/5" strokeWidth={1.5} />
    <div className="absolute inset-0 flex items-center justify-center">
        <Clock className="w-[45%] h-[45%] text-gray-900 dark:text-white" strokeWidth={2.5} />
    </div>
    <div className="absolute -bottom-1 -right-1 w-[40%] h-[40%] bg-black rounded-full flex items-center justify-center border border-neon-lime shadow-[0_0_10px_rgba(163,230,53,0.5)]">
        <Zap className="w-[60%] h-[60%] text-neon-lime fill-neon-lime" />
    </div>
  </div>
);

// --- SUB-COMPONENTS ---

const MusicAuthModal: React.FC<{ isOpen: boolean; onClose: () => void; onConnect: () => void }> = ({ isOpen, onClose, onConnect }) => {
    const [step, setStep] = useState(0);

    useEffect(() => {
        if (isOpen) {
            setStep(0);
            const t1 = setTimeout(() => setStep(1), 1500); // Connecting...
            const t2 = setTimeout(() => setStep(2), 3500); // Success
            const t3 = setTimeout(() => {
                onConnect();
                onClose();
            }, 4500);
            return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
        }
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 backdrop-blur-md p-6">
            <div className="bg-white dark:bg-[#121215] rounded-3xl p-8 w-full max-w-xs text-center border border-gray-200 dark:border-white/10 shadow-2xl relative overflow-hidden">
                {step === 0 && (
                    <div className="animate-fade-in space-y-4">
                        <div className="w-16 h-16 bg-green-500 rounded-full mx-auto flex items-center justify-center shadow-lg shadow-green-500/30">
                            <Music className="text-white" size={32} />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">Spotify</h3>
                        <p className="text-gray-500 text-sm">Authenticating securely via TechX...</p>
                        <Loader2 className="animate-spin mx-auto text-green-500 mt-4" />
                    </div>
                )}
                {step === 1 && (
                     <div className="animate-fade-in space-y-4">
                        <div className="w-16 h-16 bg-gray-800 rounded-full mx-auto flex items-center justify-center">
                           <Zap className="text-neon-purple animate-pulse" size={32} />
                        </div>
                         <h3 className="text-xl font-bold text-gray-900 dark:text-white">Connecting</h3>
                         <p className="text-gray-500 text-sm">Syncing libraries & playlists...</p>
                     </div>
                )}
                {step === 2 && (
                    <div className="animate-scale-in space-y-4">
                         <div className="w-16 h-16 bg-neon-lime rounded-full mx-auto flex items-center justify-center shadow-lg shadow-neon-lime/30">
                            <CheckCircle2 className="text-black" size={32} />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">Linked!</h3>
                        <p className="text-gray-500 text-sm">Music system online.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

const Profile3DModal: React.FC<{ 
    isOpen: boolean; 
    onClose: () => void; 
    user: User; 
    onUpdateUser: (updatedUser: User) => void;
    musicState: MusicState;
    onConnectMusic: () => void;
    onTogglePlay: () => void;
    toggleTheme: () => void;
    isDarkMode: boolean;
}> = ({ isOpen, onClose, user, onUpdateUser, musicState, onConnectMusic, onTogglePlay, toggleTheme, isDarkMode }) => {
    const [activeTab, setActiveTab] = useState<'overview' | 'stats' | 'system'>('overview');
    const [isEditing, setIsEditing] = useState(false);
    
    // Edit Form State
    const [editName, setEditName] = useState(user.name);
    const [editUsername, setEditUsername] = useState(user.username || '');
    const [editBio, setEditBio] = useState(user.bio || '');
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if(isOpen) {
            setEditName(user.name);
            setEditUsername(user.username || '');
            setEditBio(user.bio || '');
        }
    }, [isOpen, user]);

    const handleSaveProfile = () => {
        const updated = StorageService.updateUser({
            name: editName,
            username: editUsername,
            bio: editBio
        });
        onUpdateUser(updated);
        setIsEditing(false);
    };

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = reader.result as string;
                const updated = StorageService.updateUser({ avatar: base64String });
                onUpdateUser(updated);
            };
            reader.readAsDataURL(file);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 dark:bg-black/80 backdrop-blur-xl p-4 animate-fade-in" onClick={onClose}>
            <div 
                className="relative w-full max-w-[360px] animate-scale-in"
                onClick={e => e.stopPropagation()}
            >
                {/* Main Profile Card Container */}
                <div className="relative bg-gradient-to-br from-[#f0f0f5] to-[#e0e0e5] dark:from-[#1a1b4b] dark:to-[#0a0a0f] rounded-[40px] p-1 shadow-2xl dark:shadow-[0_0_50px_-10px_rgba(76,29,149,0.5)] border border-white/40 dark:border-white/10 overflow-hidden">
                    
                    {/* Inner Content Area */}
                    <div className="bg-white/50 dark:bg-[#0a0a0f]/50 backdrop-blur-sm rounded-[36px] p-5 h-full flex flex-col items-center relative z-10">

                        {/* Top Bar: Edit Button & Rank Badge */}
                        <div className="w-full flex justify-between items-center mb-4">
                            <div className="bg-gray-200 dark:bg-[#2d2f6b]/80 px-3 py-1 rounded-full border border-gray-300 dark:border-neon-purple/30">
                                <span className="text-[10px] font-bold text-gray-700 dark:text-neon-lavender uppercase tracking-widest">{user.stats.rank}</span>
                            </div>
                            <button 
                                onClick={() => setIsEditing(!isEditing)} 
                                className={`p-2 rounded-full transition-colors ${isEditing ? 'bg-neon-lime text-black' : 'bg-gray-200 dark:bg-white/10 text-gray-700 dark:text-white hover:bg-gray-300 dark:hover:bg-white/20'}`}
                            >
                                {isEditing ? <Save size={14} /> : <Edit2 size={14} />}
                            </button>
                        </div>

                        {/* Profile Info Section */}
                        <div className="flex flex-col items-center mb-6 w-full">
                            {/* Large Square Avatar */}
                            <div className="relative group mb-3">
                                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-neon-purple to-[#2d2f6b] p-0.5 shadow-xl shadow-neon-purple/20">
                                    <div className="w-full h-full rounded-2xl overflow-hidden bg-black relative">
                                        <img src={user.avatar} className="w-full h-full object-cover" alt="Profile" />
                                        {isEditing && (
                                            <div 
                                                className="absolute inset-0 bg-black/60 flex items-center justify-center cursor-pointer hover:bg-black/40 transition-colors"
                                                onClick={() => fileInputRef.current?.click()}
                                            >
                                                <Upload size={20} className="text-white" />
                                            </div>
                                        )}
                                        <input type="file" ref={fileInputRef} onChange={handleAvatarChange} className="hidden" accept="image/*"/>
                                    </div>
                                </div>
                                {/* Status Indicator */}
                                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-white dark:bg-black rounded-lg flex items-center justify-center border border-gray-200 dark:border-neon-lime shadow-lg">
                                     <Zap size={12} className="text-neon-lime fill-neon-lime" />
                                </div>
                            </div>

                            {/* Name & Bio - Conditional Rendering */}
                            {isEditing ? (
                                <div className="w-full space-y-2 text-center">
                                    <input 
                                        value={editName} 
                                        onChange={e => setEditName(e.target.value)} 
                                        className="bg-white/50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg px-3 py-1 w-full text-center text-sm font-bold text-gray-900 dark:text-white outline-none focus:border-neon-purple"
                                    />
                                    <input 
                                        value={editUsername} 
                                        onChange={e => setEditUsername(e.target.value)} 
                                        placeholder="@username"
                                        className="bg-transparent border-none w-full text-center text-xs text-neon-purple outline-none"
                                    />
                                    <textarea 
                                        value={editBio} 
                                        onChange={e => setEditBio(e.target.value)} 
                                        placeholder="Short bio..."
                                        className="bg-white/50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg px-3 py-1 w-full text-xs text-gray-600 dark:text-gray-400 outline-none focus:border-neon-purple resize-none"
                                        rows={2}
                                    />
                                    <button onClick={handleSaveProfile} className="text-[10px] bg-neon-purple/20 text-neon-purple px-3 py-1 rounded-full hover:bg-neon-purple/40">
                                        Save Changes
                                    </button>
                                </div>
                            ) : (
                                <div className="text-center">
                                    <h2 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">{user.name}</h2>
                                    <p className="text-xs text-neon-purple font-mono mb-2">{user.username}</p>
                                    <p className="text-[11px] text-gray-500 dark:text-gray-400 max-w-[200px] leading-relaxed line-clamp-2">{user.bio}</p>
                                </div>
                            )}
                        </div>

                        {/* Horizontal Stats Bar (Level, XP, Coins) */}
                        <div className="w-full flex justify-between gap-2 mb-6 px-1">
                            <div className="flex-1 bg-white dark:bg-[#15162e] rounded-xl p-2.5 border border-gray-200 dark:border-white/5 flex flex-col items-center shadow-sm">
                                <span className="text-[9px] text-gray-500 uppercase font-bold tracking-wider">Level</span>
                                <span className="text-lg font-bold text-gray-900 dark:text-white">{user.stats.level}</span>
                            </div>
                            <div className="flex-1 bg-white dark:bg-[#15162e] rounded-xl p-2.5 border border-gray-200 dark:border-white/5 flex flex-col items-center shadow-sm">
                                <span className="text-[9px] text-gray-500 uppercase font-bold tracking-wider">XP</span>
                                <span className="text-lg font-bold text-neon-purple">{user.stats.xp}</span>
                            </div>
                            <div className="flex-1 bg-white dark:bg-[#15162e] rounded-xl p-2.5 border border-gray-200 dark:border-white/5 flex flex-col items-center shadow-sm">
                                <span className="text-[9px] text-gray-500 uppercase font-bold tracking-wider">Coins</span>
                                <div className="flex items-center gap-1">
                                    <span className="text-lg font-bold text-yellow-500 dark:text-yellow-400">{user.stats.coins}</span>
                                </div>
                            </div>
                        </div>

                        {/* Tabs */}
                        <div className="w-full bg-gray-100 dark:bg-black/40 p-1 rounded-xl mb-5 border border-gray-200 dark:border-white/5 flex relative">
                            {['overview', 'stats', 'system'].map((tab) => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab as any)}
                                    className={`flex-1 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all relative z-10 ${activeTab === tab ? 'text-gray-900 dark:text-white' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
                                >
                                    {tab}
                                </button>
                            ))}
                            {/* Sliding Background for Tab */}
                            <div 
                                className="absolute top-1 bottom-1 bg-white dark:bg-white/10 rounded-lg shadow-sm transition-all duration-300 ease-out"
                                style={{
                                    left: activeTab === 'overview' ? '4px' : activeTab === 'stats' ? '33.3%' : '66.6%',
                                    width: 'calc(33.3% - 4px)'
                                }}
                            />
                        </div>

                        {/* Tab Content Area */}
                        <div className="w-full min-h-[160px]">
                            {activeTab === 'overview' && (
                                <div className="space-y-4 animate-fade-in">
                                    {/* Productivity Score Bar */}
                                    <div className="space-y-2">
                                        <div className="flex justify-between items-end">
                                            <span className="text-xs font-bold text-gray-900 dark:text-white">Productivity Score</span>
                                            <span className="text-sm font-bold text-neon-lime">{user.gamification.productivityScore}%</span>
                                        </div>
                                        <div className="h-2.5 w-full bg-gray-200 dark:bg-[#1a1b2e] rounded-full overflow-hidden flex">
                                            {/* Dynamic widths based on distribution */}
                                            <div style={{ width: `${user.gamification.distribution.work}%` }} className="h-full bg-neon-purple"></div>
                                            <div style={{ width: `${user.gamification.distribution.health}%` }} className="h-full bg-neon-lime"></div>
                                            <div style={{ width: `${user.gamification.distribution.creative}%` }} className="h-full bg-neon-lavender"></div>
                                        </div>
                                        <div className="flex justify-between text-[9px] text-gray-500 pt-1">
                                            <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-neon-purple"></div> Work</span>
                                            <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-neon-lime"></div> Health</span>
                                            <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-neon-lavender"></div> Art</span>
                                        </div>
                                    </div>

                                    {/* Currently Playing Music Card */}
                                    <div className="mt-4 bg-gray-100 dark:bg-gradient-to-r dark:from-[#15162e] dark:to-black rounded-2xl p-3 border border-gray-200 dark:border-white/5 relative overflow-hidden group">
                                        {!musicState.connected ? (
                                            <div onClick={onConnectMusic} className="flex items-center gap-3 cursor-pointer">
                                                <div className="w-10 h-10 bg-white dark:bg-white/5 rounded-xl flex items-center justify-center group-hover:bg-neon-lime group-hover:text-black transition-colors shadow-sm">
                                                    <Music size={18} className="text-gray-400 group-hover:text-black" />
                                                </div>
                                                <div>
                                                    <p className="text-xs font-bold text-gray-900 dark:text-white">Connect Music</p>
                                                    <p className="text-[9px] text-gray-500">Tap to sync Spotify</p>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-3">
                                                 <div className="relative w-10 h-10 rounded-lg overflow-hidden shrink-0 shadow-lg">
                                                      <img src={musicState.currentTrack?.cover} className={`w-full h-full object-cover ${musicState.currentTrack?.isPlaying ? 'animate-spin-slow' : ''}`} />
                                                 </div>
                                                 <div className="flex-1 min-w-0">
                                                     <div className="flex items-center gap-2">
                                                         <div className="w-2 h-2">
                                                             <div className={`w-1.5 h-1.5 bg-neon-lime rounded-full ${musicState.currentTrack?.isPlaying ? 'animate-pulse' : ''}`}></div>
                                                         </div>
                                                         <h4 className="text-[10px] font-bold text-gray-900 dark:text-white truncate">{musicState.currentTrack?.title}</h4>
                                                     </div>
                                                     <p className="text-[9px] text-gray-500 truncate pl-4">{musicState.currentTrack?.artist}</p>
                                                 </div>
                                                 <button onClick={(e) => { e.stopPropagation(); onTogglePlay(); }} className="p-2 rounded-full bg-white dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 transition-colors shadow-sm">
                                                     {musicState.currentTrack?.isPlaying ? <Pause size={12} className="text-gray-900 dark:text-white" /> : <Play size={12} className="text-gray-900 dark:text-white" />}
                                                 </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {activeTab === 'stats' && (
                                <div className="grid grid-cols-2 gap-3 animate-fade-in">
                                     <div className="bg-white dark:bg-[#15162e] p-3 rounded-2xl border border-gray-200 dark:border-white/5 shadow-sm">
                                         <p className="text-[9px] text-gray-500 uppercase mb-1">Total Focus</p>
                                         <div className="flex items-baseline gap-1">
                                             <span className="text-lg font-bold text-gray-900 dark:text-white">{Math.floor(user.stats.focusMinutes / 60)}</span>
                                             <span className="text-[10px] text-gray-500">hrs</span>
                                         </div>
                                     </div>
                                     <div className="bg-white dark:bg-[#15162e] p-3 rounded-2xl border border-gray-200 dark:border-white/5 shadow-sm">
                                         <p className="text-[9px] text-gray-500 uppercase mb-1">Tasks Done</p>
                                         <span className="text-lg font-bold text-gray-900 dark:text-white">{user.stats.totalTasksCompleted}</span>
                                     </div>
                                     <div className="col-span-2 bg-white dark:bg-[#15162e] p-3 rounded-2xl border border-gray-200 dark:border-white/5 flex justify-between items-center shadow-sm">
                                         <div>
                                             <p className="text-[9px] text-gray-500 uppercase mb-0.5">Current Streak</p>
                                             <span className="text-lg font-bold text-neon-lime">{user.stats.currentStreak} Days</span>
                                         </div>
                                         <Flame size={20} className="text-orange-500 fill-orange-500" />
                                     </div>
                                </div>
                            )}

                            {activeTab === 'system' && (
                                <div className="space-y-3 animate-fade-in">
                                     <div className="flex justify-between items-center p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-white/5 transition-colors cursor-pointer">
                                         <div className="flex items-center gap-3">
                                             <Bell size={14} className="text-gray-400" />
                                             <span className="text-xs text-gray-700 dark:text-gray-200">Notifications</span>
                                         </div>
                                         <ToggleRight size={20} className={user.preferences.notifications ? "text-neon-lime" : "text-gray-400"} />
                                     </div>
                                     <div className="flex justify-between items-center p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-white/5 transition-colors cursor-pointer" onClick={toggleTheme}>
                                         <div className="flex items-center gap-3">
                                             {isDarkMode ? <Moon size={14} className="text-gray-400" /> : <Sun size={14} className="text-orange-400" />}
                                             <span className="text-xs text-gray-700 dark:text-gray-200">Dark Mode</span>
                                         </div>
                                         <div className={`relative w-8 h-4 rounded-full transition-colors ${isDarkMode ? 'bg-neon-lime' : 'bg-gray-300'}`}>
                                            <div className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-transform ${isDarkMode ? 'left-4.5' : 'left-0.5'}`} style={{ left: isDarkMode ? '18px' : '2px' }}></div>
                                         </div>
                                     </div>
                                     <div className="flex justify-between items-center p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-white/5 transition-colors cursor-pointer">
                                         <div className="flex items-center gap-3">
                                             <LogOut size={14} className="text-red-400" />
                                             <span className="text-xs text-red-400">Log Out</span>
                                         </div>
                                     </div>
                                </div>
                            )}
                        </div>

                    </div>
                </div>

                {/* Close Button */}
                <button onClick={onClose} className="absolute -bottom-14 left-1/2 -translate-x-1/2 p-3 bg-white/50 dark:bg-white/10 rounded-full text-gray-900 dark:text-white backdrop-blur-md hover:bg-white/80 dark:hover:bg-white/20 transition-colors border border-white/20 dark:border-white/5">
                    <X size={24} />
                </button>
            </div>
        </div>
    );
}

const HabitModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onSave: (title: string, color: string) => void;
}> = ({ isOpen, onClose, onSave }) => {
    const [title, setTitle] = useState('');
    const [color, setColor] = useState('purple');

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-white dark:bg-[#121215] border border-gray-200 dark:border-white/10 rounded-3xl p-6 w-full max-w-sm relative shadow-2xl">
                 <button onClick={onClose} className="absolute right-4 top-4 text-gray-400 hover:text-black dark:hover:text-white"><X size={20} /></button>
                 <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">New Habit Protocol</h2>
                 
                 <div className="space-y-4">
                    <div>
                        <label className="text-xs text-gray-500 uppercase tracking-wider mb-2 block">Habit Name</label>
                        <input 
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g. Read 10 pages"
                            className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl p-3 text-gray-900 dark:text-white focus:border-neon-purple outline-none"
                        />
                    </div>
                    
                    <div>
                        <label className="text-xs text-gray-500 uppercase tracking-wider mb-2 block">Color Code</label>
                        <div className="flex gap-3">
                            {['purple', 'lime', 'lavender', 'blue'].map(c => (
                                <button
                                    key={c}
                                    onClick={() => setColor(c)}
                                    className={`w-8 h-8 rounded-full border-2 transition-all ${color === c ? 'border-gray-900 dark:border-white scale-110' : 'border-transparent opacity-50'}`}
                                    style={{ backgroundColor: c === 'purple' ? '#A855F7' : c === 'lime' ? '#a3e635' : c === 'lavender' ? '#E879F9' : '#3b82f6' }}
                                />
                            ))}
                        </div>
                    </div>

                    <button 
                        onClick={() => {
                            if (title) {
                                onSave(title, color);
                                onClose();
                                setTitle('');
                            }
                        }}
                        className="w-full py-3 mt-2 bg-neon-purple text-white font-bold rounded-xl hover:bg-neon-lavender transition-all shadow-lg shadow-neon-purple/20"
                    >
                        Initialize Habit
                    </button>
                 </div>
            </div>
        </div>
    );
};

const Onboarding: React.FC<{ onLogin: (name: string) => void }> = ({ onLogin }) => {
  const [name, setName] = useState('');
  
  return (
    <div className="flex flex-col items-center justify-center h-screen w-full px-6 text-center animate-fade-in bg-white dark:bg-[#050505]">
      <div className="w-32 h-32 mb-8 animate-float relative z-10">
         <TechXLogo className="w-full h-full drop-shadow-[0_0_20px_rgba(168,85,247,0.6)]" />
      </div>
      <h1 className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-neon-purple via-gray-800 dark:via-white to-neon-lime mb-3">
        TechX TimeOS
      </h1>
      <p className="text-gray-500 dark:text-gray-400 mb-12 tracking-wide text-sm uppercase">Neural Productivity System v2.0.26</p>
      
      <div className="w-full max-w-xs space-y-5">
        <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-neon-purple to-neon-lime opacity-20 blur-lg rounded-xl transition-opacity group-hover:opacity-40"></div>
            <input 
               type="text" 
               placeholder="Identify User" 
               value={name}
               onChange={e => setName(e.target.value)}
               className="relative w-full bg-white dark:bg-black/60 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-4 text-gray-900 dark:text-white text-center focus:border-neon-purple outline-none transition-colors backdrop-blur-xl"
            />
        </div>
        <button 
          onClick={() => name && onLogin(name)}
          className="w-full py-4 rounded-xl bg-neon-purple text-white font-bold shadow-[0_0_30px_rgba(168,85,247,0.3)] active:scale-95 transition-all hover:bg-neon-lavender"
        >
          Initialize System
        </button>
      </div>
    </div>
  );
};

const TaskModal: React.FC<{ 
  isOpen: boolean, 
  onClose: () => void, 
  onSave: (task: Partial<Task>) => void,
  initialData?: Partial<Task>
}> = ({ isOpen, onClose, onSave, initialData }) => {
  const [title, setTitle] = useState(initialData?.title || '');
  const [category, setCategory] = useState<TaskCategory>(initialData?.category || TaskCategory.WORK);
  const [startTime, setStartTime] = useState(initialData?.startTime || '09:00');
  const [duration, setDuration] = useState(initialData?.duration || 30);
  const [isListening, setIsListening] = useState(false);

  useEffect(() => {
    if(isOpen && initialData) {
        setTitle(initialData.title || '');
        setCategory(initialData.category || TaskCategory.WORK);
        setStartTime(initialData.startTime || '09:00');
        setDuration(initialData.duration || 30);
    }
  }, [isOpen, initialData]);

  const handleVoice = () => {
      if (!window.webkitSpeechRecognition) {
          alert("Voice not supported in this browser. Try Chrome.");
          return;
      }
      const recognition = new window.webkitSpeechRecognition();
      recognition.lang = 'en-US';
      setIsListening(true);
      
      recognition.onresult = async (event: any) => {
          const text = event.results[0][0].transcript;
          setIsListening(false);
          const parsed = await GeminiService.parseVoiceCommand(text);
          if (parsed) {
              setTitle(parsed.title || text);
              if (parsed.category) setCategory(parsed.category as TaskCategory);
              if (parsed.startTime) setStartTime(parsed.startTime);
              if (parsed.duration) setDuration(parsed.duration);
          } else {
              setTitle(text);
          }
      };
      recognition.onerror = () => setIsListening(false);
      recognition.start();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6 bg-black/50 dark:bg-black/90 backdrop-blur-md">
      <div className="w-full max-w-sm p-6 bg-white dark:bg-[#0a0a0f] border-t sm:border border-gray-200 dark:border-white/10 sm:rounded-3xl rounded-t-3xl shadow-2xl relative">
        <div className="flex justify-between items-center mb-6">
           <h2 className="text-xl font-bold text-gray-900 dark:text-white tracking-wide">New Directive</h2>
           <button onClick={onClose}><X size={20} className="text-gray-400" /></button>
        </div>

        <div className="space-y-5">
            <div className="relative">
                <input 
                   className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl p-4 text-gray-900 dark:text-white focus:border-neon-purple outline-none placeholder-gray-400 dark:placeholder-gray-600" 
                   placeholder="Task Title..."
                   value={title}
                   onChange={e => setTitle(e.target.value)}
                />
                <button 
                  onClick={handleVoice}
                  className={`absolute right-3 top-3 p-2 rounded-lg transition-all ${isListening ? 'bg-red-500 animate-pulse text-white' : 'bg-gray-100 dark:bg-white/5 text-gray-400'}`}
                >
                    <Mic size={18} />
                </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl p-3">
                    <label className="text-[10px] uppercase text-gray-500 block mb-1 tracking-wider">Start Time</label>
                    <input 
                       type="time" 
                       value={startTime} 
                       onChange={e => setStartTime(e.target.value)}
                       className="bg-transparent text-gray-900 dark:text-white w-full outline-none font-mono" 
                    />
                </div>
                <div className="bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl p-3">
                    <label className="text-[10px] uppercase text-gray-500 block mb-1 tracking-wider">Duration (min)</label>
                    <input 
                       type="number" 
                       value={duration} 
                       onChange={e => setDuration(Number(e.target.value))}
                       className="bg-transparent text-gray-900 dark:text-white w-full outline-none font-mono" 
                    />
                </div>
            </div>

            <div>
                <label className="text-[10px] uppercase text-gray-500 block mb-3 tracking-wider">Category Protocol</label>
                <div className="flex flex-wrap gap-2">
                    {Object.values(TaskCategory).filter(c => c !== 'All').map(c => (
                        <button 
                          key={c}
                          onClick={() => setCategory(c)}
                          className={`px-4 py-2 rounded-full text-xs font-medium border transition-all ${category === c ? 'bg-neon-purple border-neon-purple text-white shadow-lg shadow-neon-purple/20' : 'border-gray-200 dark:border-white/10 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5'}`}
                        >
                            {c}
                        </button>
                    ))}
                </div>
            </div>

            <button 
               onClick={() => {
                   onSave({ title, category, startTime, duration });
                   onClose();
               }}
               className="w-full py-4 mt-4 bg-gray-900 dark:bg-white text-white dark:text-black font-bold rounded-xl hover:bg-neon-lime hover:scale-[1.02] transition-all shadow-lg"
            >
                Execute
            </button>
        </div>
      </div>
    </div>
  );
};

const Dashboard: React.FC<{ 
  user: User,
  tasks: Task[], 
  onAddTask: () => void,
  onToggleTask: (id: string) => void,
  refresh: () => void,
  onOpenProfile: () => void
}> = ({ user, tasks, onAddTask, onToggleTask, refresh, onOpenProfile }) => {
  const [activeCategory, setActiveCategory] = useState<TaskCategory>(TaskCategory.ALL);
  const [mood, setMood] = useState<MoodLog['mood']>('Energetic');
  const [aiTip, setAiTip] = useState<string>('');

  useEffect(() => {
     GeminiService.generatePlanSuggestion(tasks.slice(0,3), mood).then(setAiTip);
  }, [mood]); 

  const filteredTasks = activeCategory === TaskCategory.ALL 
    ? tasks 
    : tasks.filter(t => t.category === activeCategory);

  const handleMoodChange = (m: MoodLog['mood']) => {
      setMood(m);
      StorageService.logMood(m);
      refresh(); 
  };

  const todayDate = new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric' });

  return (
    <div className="space-y-8 pb-24 animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-center pt-4">
        <div className="flex items-center gap-4">
            <TechXLogo className="w-12 h-12" />
            <div>
              <h2 className="text-xs text-neon-purple font-bold uppercase tracking-widest mb-1">TechX OS</h2>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{todayDate}</h1>
            </div>
        </div>
        <div className="flex items-center gap-4">
            <div className="flex flex-col items-end">
                <span className="text-[10px] text-gray-400 uppercase tracking-wider">Streak</span>
                <span className="text-neon-lime font-bold font-mono text-lg">{user.stats.currentStreak} <span className="text-sm">DAYS</span></span>
            </div>
           <div onClick={onOpenProfile} className="cursor-pointer transition-transform active:scale-95">
               <Avatar src={user.avatar} />
           </div>
        </div>
      </div>

      {/* Mood Selector & AI Insight */}
      <div className="bg-white dark:bg-gradient-to-br dark:from-[#1a1a2e] dark:to-black border border-gray-200 dark:border-white/10 rounded-3xl p-5 relative overflow-hidden shadow-xl dark:shadow-2xl">
        <div className="relative z-10">
            <div className="flex justify-between items-center mb-4">
                <span className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-widest">Energy Status</span>
                <div className="flex bg-gray-100 dark:bg-black/40 rounded-full p-1 border border-gray-200 dark:border-white/5">
                    {['Energetic', 'Focused', 'Tired'].map((m) => (
                        <button 
                            key={m} 
                            onClick={() => handleMoodChange(m as any)}
                            className={`p-2 rounded-full transition-all ${mood === m ? 'bg-neon-lime text-black shadow-[0_0_10px_rgba(163,230,53,0.4)]' : 'text-gray-400 hover:text-gray-600 dark:hover:text-white'}`}
                        >
                            <Zap size={14} fill={mood === m ? "currentColor" : "none"} />
                        </button>
                    ))}
                </div>
            </div>
            <div className="flex items-start gap-4 p-3 bg-gray-50 dark:bg-white/5 rounded-2xl border border-gray-200 dark:border-white/5 backdrop-blur-sm">
                <div className="bg-neon-purple/10 dark:bg-neon-purple/20 p-2 rounded-xl">
                    <Bot size={20} className="text-neon-purple" />
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-200 leading-relaxed font-light">
                   {aiTip || "Calibrating day..."}
                </p>
            </div>
        </div>
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-neon-purple/5 dark:bg-neon-purple/10 blur-3xl rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-neon-purple via-transparent to-transparent opacity-50" />
      </div>

      {/* Category Chips */}
      <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
        {Object.values(TaskCategory).map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`
              px-6 py-2.5 rounded-full text-sm font-medium transition-all whitespace-nowrap
              ${activeCategory === cat 
                ? 'bg-gray-900 dark:bg-white text-white dark:text-black shadow-lg' 
                : 'bg-white dark:bg-white/5 text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-white/10 hover:bg-gray-100 dark:hover:bg-white/10'}
            `}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Task Cards */}
      <div className="space-y-4">
        {filteredTasks.length === 0 && (
            <div className="text-center py-12 border border-dashed border-gray-200 dark:border-white/10 rounded-3xl bg-white/30 dark:bg-white/5">
                <p className="text-gray-400 dark:text-gray-500">No directives found.</p>
                <button onClick={onAddTask} className="mt-2 text-neon-purple text-sm font-bold">Initialize Task +</button>
            </div>
        )}
        {filteredTasks.map(task => (
          <GlassCard 
            key={task.id} 
            className={`flex items-center gap-5 group border-l-4 ${task.completed ? 'border-l-neon-lime opacity-60' : 'border-l-neon-purple'} hover:bg-gray-50 dark:hover:bg-white/10`}
            onClick={() => onToggleTask(task.id)}
          >
            <div className="flex flex-col items-center gap-1 min-w-[3rem]">
               <span className="text-sm font-bold text-gray-900 dark:text-white">{task.startTime}</span>
               <div className="h-8 w-[1px] bg-gray-200 dark:bg-white/10"></div>
            </div>

            <div className="flex-1">
              <h3 className={`font-semibold text-lg transition-all ${task.completed ? 'line-through text-gray-400 dark:text-gray-500' : 'text-gray-900 dark:text-white'}`}>{task.title}</h3>
              <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mt-1.5">
                <div className="flex items-center gap-1 bg-gray-100 dark:bg-white/5 px-2 py-0.5 rounded-md">
                   <Clock size={10} />
                   <span>{task.duration}m</span>
                </div>
                {task.location && (
                    <div className="flex items-center gap-1 text-neon-lavender">
                        <MapPin size={10} /> {task.location}
                    </div>
                )}
              </div>
            </div>

            <div className={`
               w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all duration-300
               ${task.completed ? 'bg-neon-lime border-neon-lime text-black shadow-[0_0_15px_rgba(163,230,53,0.5)]' : 'border-gray-200 dark:border-white/20 text-transparent hover:border-neon-purple dark:hover:border-white/50'}
            `}>
              <CheckCircle2 size={16} strokeWidth={3} />
            </div>
          </GlassCard>
        ))}
        
        <button onClick={onAddTask} className="w-full py-4 border border-dashed border-gray-300 dark:border-white/10 bg-white/30 dark:bg-white/5 rounded-3xl text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-white/10 transition-all flex items-center justify-center gap-2 group">
           <div className="bg-gray-200 dark:bg-white/10 p-1 rounded-full group-hover:bg-neon-purple group-hover:text-white transition-colors">
              <Plus size={18} />
           </div>
           <span className="text-sm font-medium">Quick Add Directive</span>
        </button>
      </div>
    </div>
  );
};

const SmartPlanning: React.FC<{ tasks: Task[], onUpdateTasks: (tasks: Task[]) => void }> = ({ tasks, onUpdateTasks }) => {
  const [optimizing, setOptimizing] = useState(false);
  const hours = Array.from({ length: 15 }, (_, i) => i + 7); // 7am to 9pm

  const getTaskForHour = (hour: number) => {
      return tasks.find(t => {
          const h = parseInt(t.startTime.split(':')[0]);
          return h === hour;
      });
  };

  const handleOptimize = async () => {
      setOptimizing(true);
      const mood = StorageService.getLastMood()?.mood || 'Tired';
      const optimized = await GeminiService.optimizeSchedule(tasks, mood);
      onUpdateTasks(optimized);
      optimized.forEach(t => StorageService.saveTask(t));
      setOptimizing(false);
  };

  return (
    <div className="space-y-6 pb-24 h-full flex flex-col pt-4 animate-fade-in">
      <div className="flex justify-between items-center px-2">
        <div>
           <h2 className="text-xs text-neon-purple font-bold uppercase tracking-widest mb-1">Time Block</h2>
           <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Grid View</h1>
        </div>
        <button 
           onClick={!optimizing ? handleOptimize : undefined}
           className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all ${optimizing ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-wait' : 'bg-neon-purple text-white shadow-lg shadow-neon-purple/30 hover:scale-105'}`}
        >
            <Sparkles size={16} className={optimizing ? 'animate-spin' : ''} />
            {optimizing ? "Optimizing..." : "AI Auto-Plan"}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar">
        <p className="text-xs text-gray-500 mb-4 px-2 uppercase tracking-wider">07:00 - 21:00 Allocation</p>
        <div className="grid grid-cols-3 gap-3 p-1">
            {hours.map(hour => {
              const task = getTaskForHour(hour);
              let statusClass = 'bg-white dark:bg-[#121215] border-gray-200 dark:border-white/5 text-gray-400 dark:text-gray-600'; // Empty
              
              if (task) {
                  if (task.completed) {
                      statusClass = 'bg-gray-200 dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-500 dark:text-gray-400 opacity-50'; // Done
                  } else if (task.category === TaskCategory.WORK) {
                      statusClass = 'bg-neon-purple text-white shadow-[0_0_15px_rgba(168,85,247,0.4)] border-transparent'; // Work
                  } else if (task.category === TaskCategory.HEALTH) {
                      statusClass = 'bg-neon-lime text-black shadow-[0_0_15px_rgba(163,230,53,0.4)] border-transparent font-bold'; // Health
                  } else {
                      statusClass = 'bg-neon-lavender text-black shadow-[0_0_15px_rgba(232,121,249,0.4)] border-transparent'; // Other
                  }
              }

              return (
                <div 
                  key={hour}
                  className={`
                    aspect-square rounded-2xl border flex flex-col items-center justify-center transition-all duration-500 relative overflow-hidden group
                    ${statusClass}
                  `}
                >
                  <span className="absolute top-2 left-3 text-xs opacity-60 font-mono">{hour}:00</span>
                  {task ? (
                      <div className="text-center px-2 z-10">
                         <span className="text-[10px] uppercase tracking-wider line-clamp-2 leading-tight">{task.title}</span>
                      </div>
                  ) : (
                      <div className="w-2 h-2 rounded-full bg-gray-200 dark:bg-white/10 group-hover:bg-gray-300 dark:group-hover:bg-white/20" />
                  )}
                </div>
              );
            })}
        </div>
      </div>

      <div className="glass-card rounded-2xl p-5 shadow-2xl bg-white/90 dark:bg-[#121215]/90 border border-gray-200 dark:border-white/10">
        <div className="flex items-center justify-between">
           <div>
               <h3 className="text-gray-900 dark:text-white font-bold text-sm">Capacity</h3>
               <div className="flex items-center gap-2 mt-1">
                   <div className="h-1.5 w-24 bg-gray-300 dark:bg-gray-700 rounded-full overflow-hidden">
                       <div className="h-full bg-neon-purple w-2/3"></div>
                   </div>
                   <span className="text-[10px] text-gray-500 dark:text-gray-400">{Math.round((tasks.length / 15) * 100)}% Full</span>
               </div>
           </div>
           <button className="text-xs font-bold text-neon-purple bg-neon-purple/10 px-4 py-2 rounded-lg">
               Details
           </button>
        </div>
      </div>
    </div>
  );
};

const HabitTracker: React.FC = () => {
    const [habits, setHabits] = useState<Habit[]>(StorageService.getHabits());
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    const days = Array.from({length: 7}, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        return {
            dateStr: d.toISOString().split('T')[0],
            dayName: d.toLocaleDateString('en-US', { weekday: 'narrow' })
        };
    });

    const handleToggle = (id: string, date: string) => {
        const currentHabit = habits.find(h => h.id === id);
        const isCurrentlyDone = !!currentHabit?.history[date];
        
        const updated = StorageService.toggleHabit(id, date);
        setHabits(updated);

        if (!isCurrentlyDone) {
            playSuccessSound();
        }
    }

    const handleAddHabit = (title: string, color: string) => {
        const updated = StorageService.createHabit(title, color);
        setHabits(updated);
    }

    const handleDeleteHabit = (id: string) => {
      const updated = StorageService.deleteHabit(id);
      setHabits(updated);
    }

    return (
        <div className="space-y-6 pt-4 animate-fade-in pb-24 h-full flex flex-col">
            <div className="px-2">
                <h2 className="text-xs text-neon-lime font-bold uppercase tracking-widest mb-1">Consistency</h2>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Habit Matrix</h1>
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar space-y-6">
                {habits.map(habit => (
                    <div key={habit.id} className="bg-white dark:bg-white/5 border border-gray-200 dark:border-white/5 rounded-3xl p-5 relative group shadow-sm">
                        <div className="flex justify-between items-center mb-4">
                            <div className="flex items-center gap-3">
                                <div className={`w-3 h-10 rounded-full ${habit.color === 'purple' ? 'bg-neon-purple' : habit.color === 'lime' ? 'bg-neon-lime' : habit.color === 'lavender' ? 'bg-neon-lavender' : 'bg-blue-500'}`}></div>
                                <div>
                                    <h3 className="font-bold text-lg text-gray-900 dark:text-white">{habit.title}</h3>
                                    <p className="text-xs text-gray-500">Streak: {habit.streak} days</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full border-2 border-gray-100 dark:border-white/10 flex items-center justify-center">
                                    <span className="text-xs font-bold text-gray-700 dark:text-white">{Math.round((Object.keys(habit.history).length / 30) * 100)}%</span>
                                </div>
                                <button onClick={() => handleDeleteHabit(habit.id)} className="text-gray-400 hover:text-red-500 transition-colors">
                                  <Trash2 size={16} />
                                </button>
                            </div>
                        </div>

                        {/* Seat Grid for Habits */}
                        <div className="flex justify-between items-center gap-2">
                            {days.map((d, i) => {
                                const isDone = !!habit.history[d.dateStr];
                                const activeClass = habit.color === 'purple' 
                                    ? 'bg-neon-purple border-neon-purple shadow-[0_0_10px_rgba(168,85,247,0.5)]' 
                                    : habit.color === 'lime' 
                                        ? 'bg-neon-lime border-neon-lime shadow-[0_0_10px_rgba(163,230,53,0.5)]'
                                        : habit.color === 'lavender'
                                            ? 'bg-neon-lavender border-neon-lavender shadow-[0_0_10px_rgba(232,121,249,0.5)]'
                                            : 'bg-blue-500 border-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]';

                                return (
                                    <div key={i} className="flex flex-col items-center gap-2">
                                        <button 
                                            onClick={() => handleToggle(habit.id, d.dateStr)}
                                            className={`
                                                w-8 h-8 rounded-full border transition-all duration-300 flex items-center justify-center
                                                ${isDone 
                                                    ? activeClass
                                                    : 'bg-transparent border-gray-200 dark:border-white/10 hover:border-gray-400 dark:hover:border-white/30'}
                                            `}
                                        >
                                            {isDone && <CheckCircle2 size={14} className="text-black" />}
                                        </button>
                                        <span className={`text-[10px] ${d.dateStr === new Date().toISOString().split('T')[0] ? 'text-gray-900 dark:text-white font-bold' : 'text-gray-400 dark:text-gray-600'}`}>{d.dayName}</span>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                ))}

                <button 
                    onClick={() => setIsModalOpen(true)}
                    className="w-full py-4 border border-dashed border-gray-300 dark:border-white/10 rounded-3xl text-gray-400 hover:text-gray-900 dark:hover:text-white hover:border-gray-500 dark:hover:border-white/30 transition-all flex items-center justify-center gap-2"
                >
                    <Plus size={18} />
                    Track New Habit
                </button>
            </div>

            <HabitModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleAddHabit}
            />
        </div>
    );
}

const Assistant: React.FC = () => {
    const [messages, setMessages] = useState<ChatMessage[]>([
        { id: '1', role: 'model', text: 'Systems online. I am TechX. How can I optimize your workflow today?' }
    ]);
    const [input, setInput] = useState('');
    const [thinking, setThinking] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim()) return;
        const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setThinking(true);

        const response = await GeminiService.chatWithAI(messages, userMsg.text);
        setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), role: 'model', text: response }]);
        setThinking(false);
    };

    return (
        <div className="flex flex-col h-full pb-20 pt-4 animate-fade-in">
            <div className="flex items-center gap-3 mb-6 px-2">
                <div className="p-3 bg-neon-purple/10 rounded-2xl border border-neon-purple/20">
                    <Bot size={24} className="text-neon-purple" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">TechX AI</h1>
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">Online</span>
                    </div>
                </div>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto no-scrollbar space-y-4 px-2">
                {messages.map(msg => (
                    <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`
                            max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed
                            ${msg.role === 'user' 
                                ? 'bg-neon-purple text-white rounded-br-none shadow-lg shadow-neon-purple/10' 
                                : 'bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-200 rounded-bl-none'}
                        `}>
                            {msg.text}
                        </div>
                    </div>
                ))}
                {thinking && (
                    <div className="flex justify-start">
                        <div className="bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 p-4 rounded-2xl rounded-bl-none flex gap-1">
                            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></span>
                            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></span>
                        </div>
                    </div>
                )}
            </div>

            <div className="mt-4 relative">
                <input 
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSend()}
                    placeholder="Ask TechX..."
                    className="w-full bg-white dark:bg-black border border-gray-200 dark:border-white/10 rounded-full pl-5 pr-12 py-4 focus:border-neon-purple outline-none shadow-lg text-gray-900 dark:text-white"
                />
                <button 
                    onClick={handleSend}
                    className="absolute right-2 top-2 p-2 bg-neon-purple rounded-full text-white hover:bg-neon-lavender transition-colors"
                >
                    <Send size={18} />
                </button>
            </div>
        </div>
    );
};

// --- MAIN APP CONTAINER ---

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<ViewState>(ViewState.DASHBOARD);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isTaskModalOpen, setTaskModalOpen] = useState(false);
  const [isProfileOpen, setProfileOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Theme & Music State
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isMusicAuthOpen, setMusicAuthOpen] = useState(false);
  const [musicState, setMusicState] = useState<MusicState>({ connected: false });
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Initialize App Data
  useEffect(() => {
    const loadedUser = StorageService.getUser();
    if (loadedUser) {
        setUser(loadedUser);
        refreshData();
    }
    // Initialize Audio
    audioRef.current = new Audio();
    audioRef.current.onended = () => {
        setMusicState(prev => ({ 
            ...prev, 
            currentTrack: prev.currentTrack ? { ...prev.currentTrack, isPlaying: false } : undefined 
        }));
    };

    setLoading(false);
  }, []);

  // Theme Toggler
  useEffect(() => {
      const root = window.document.documentElement;
      if (isDarkMode) {
          root.classList.add('dark');
      } else {
          root.classList.remove('dark');
      }
  }, [isDarkMode]);

  const toggleTheme = () => {
      setIsDarkMode(prev => !prev);
  }

  const refreshData = () => {
      const today = new Date().toISOString().split('T')[0];
      setTasks(StorageService.getTasks(today));
      const currentUser = StorageService.getUser();
      if (currentUser) setUser(currentUser);
  };

  const handleLogin = (name: string) => {
      const newUser = StorageService.createUser(name);
      setUser(newUser);
      refreshData();
  };

  const handleSaveTask = (taskData: Partial<Task>) => {
      const newTask: Task = {
          id: Date.now().toString(),
          title: taskData.title || 'New Directive',
          category: taskData.category || TaskCategory.PERSONAL,
          startTime: taskData.startTime || '09:00',
          duration: taskData.duration || 30,
          priority: TaskPriority.MEDIUM,
          completed: false,
          date: new Date().toISOString().split('T')[0],
          ...taskData
      };
      StorageService.saveTask(newTask);
      refreshData();
  };

  const handleToggleTask = (id: string) => {
      StorageService.toggleTaskCompletion(id);
      refreshData();
  };

  // Music Logic
  const handleConnectMusic = () => {
      setMusicAuthOpen(true);
  };

  const handleMusicAuthSuccess = () => {
      const newState: MusicState = {
          connected: true,
          service: 'Spotify',
          currentTrack: {
              title: "Neon City Drive",
              artist: "Cyberwave Sync",
              cover: "https://picsum.photos/id/56/300/300",
              duration: 180,
              progress: 0,
              isPlaying: false
          }
      };
      setMusicState(newState);
      // Set Real Audio Source (Royalty Free Track for Demo)
      if (audioRef.current) {
          audioRef.current.src = "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3";
      }
  };

  const toggleMusicPlay = () => {
      if (!audioRef.current || !musicState.currentTrack) return;
      
      if (musicState.currentTrack.isPlaying) {
          audioRef.current.pause();
          setMusicState(prev => ({...prev, currentTrack: {...prev.currentTrack!, isPlaying: false}}));
      } else {
          audioRef.current.play().catch(e => console.error("Audio Play Error:", e));
          setMusicState(prev => ({...prev, currentTrack: {...prev.currentTrack!, isPlaying: true}}));
      }
  };


  if (loading) return null; 

  if (!user) {
      return (
        <>
            <div className="fixed inset-0 z-[-1] bg-white dark:bg-black transition-colors duration-500" />
            <Onboarding onLogin={handleLogin} />
        </>
      );
  }

  return (
    <div className="relative min-h-screen w-full overflow-hidden font-sans selection:bg-neon-purple selection:text-white text-gray-900 dark:text-white bg-gray-50 dark:bg-[#050505] transition-colors duration-500">
      {/* Background Gradient */}
      <div 
        className="fixed inset-0 z-[-1] opacity-50 dark:opacity-100 transition-opacity duration-500"
        style={{
          background: isDarkMode ? `
            radial-gradient(circle at 15% 15%, rgba(168, 85, 247, 0.08) 0%, transparent 40%),
            radial-gradient(circle at 85% 85%, rgba(163, 230, 53, 0.05) 0%, transparent 40%),
            radial-gradient(circle at 50% 50%, #050505 0%, #000000 100%)
          ` : `
            radial-gradient(circle at 50% 0%, rgba(168, 85, 247, 0.05) 0%, transparent 50%)
          `
        }}
      />
      
      <main className="max-w-md mx-auto h-screen relative flex flex-col px-6 pt-2 overflow-hidden">
        
        {/* View Router */}
        <div className="flex-1 overflow-y-auto no-scrollbar pt-2">
          {view === ViewState.DASHBOARD && (
            <Dashboard 
              user={user}
              tasks={tasks} 
              onAddTask={() => setTaskModalOpen(true)}
              onToggleTask={handleToggleTask}
              refresh={refreshData}
              onOpenProfile={() => setProfileOpen(true)}
            />
          )}
          {view === ViewState.PLANNING && (
             <SmartPlanning tasks={tasks} onUpdateTasks={setTasks} />
          )}
          {view === ViewState.HABITS && (
             <HabitTracker />
          )}
          {view === ViewState.ASSISTANT && (
             <Assistant />
          )}
        </div>

        {/* Bottom Nav */}
        <div className="absolute bottom-8 left-6 right-6 z-40">
          <div className="glass-card rounded-3xl px-1 py-3 flex justify-around items-center shadow-2xl shadow-gray-400/50 dark:shadow-black/80 bg-white/80 dark:bg-[#121215]/80 backdrop-blur-2xl border border-gray-200 dark:border-white/5">
            <IconButton Icon={LayoutGrid} active={view === ViewState.DASHBOARD} onClick={() => setView(ViewState.DASHBOARD)} />
            <IconButton Icon={Calendar} active={view === ViewState.PLANNING} onClick={() => setView(ViewState.PLANNING)} />
            
            <button 
              className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-neon-purple to-neon-lavender flex items-center justify-center -mt-8 shadow-[0_0_20px_rgba(168,85,247,0.4)] border-4 border-white dark:border-[#0a0a0f] hover:scale-105 transition-transform group"
              onClick={() => setTaskModalOpen(true)}
            >
              <Plus size={28} className="text-white group-hover:rotate-90 transition-transform duration-300" />
            </button>

            <IconButton Icon={Activity} active={view === ViewState.HABITS} onClick={() => setView(ViewState.HABITS)} />
            <IconButton Icon={Bot} active={view === ViewState.ASSISTANT} onClick={() => setView(ViewState.ASSISTANT)} />
          </div>
        </div>

        <TaskModal 
           isOpen={isTaskModalOpen} 
           onClose={() => setTaskModalOpen(false)} 
           onSave={handleSaveTask}
        />

        <Profile3DModal 
            isOpen={isProfileOpen}
            onClose={() => setProfileOpen(false)}
            user={user}
            onUpdateUser={setUser}
            musicState={musicState}
            onConnectMusic={handleConnectMusic}
            onTogglePlay={toggleMusicPlay}
            toggleTheme={toggleTheme}
            isDarkMode={isDarkMode}
        />

        <MusicAuthModal 
            isOpen={isMusicAuthOpen} 
            onClose={() => setMusicAuthOpen(false)} 
            onConnect={handleMusicAuthSuccess} 
        />

      </main>
    </div>
  );
};

export default App;