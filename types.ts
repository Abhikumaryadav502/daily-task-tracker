
export enum TaskCategory {
  ALL = 'All',
  WORK = 'Work',
  PERSONAL = 'Personal',
  HEALTH = 'Health',
  CREATIVE = 'Creative',
  ERRANDS = 'Errands'
}

export enum TaskPriority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High'
}

export interface MusicState {
  connected: boolean;
  service?: 'Spotify' | 'Apple Music' | 'YouTube';
  currentTrack?: {
    title: string;
    artist: string;
    cover: string;
    duration: number; // seconds
    progress: number; // seconds
    isPlaying: boolean;
  };
}

export interface User {
  id: string;
  name: string;
  username: string; // Added for profile display
  bio: string;      // Added for profile display
  email: string;
  avatar: string;
  preferences: {
    theme: 'light' | 'dark';
    notifications: boolean;
    workHoursStart: number; // 0-23
    workHoursEnd: number; // 0-23
  };
  stats: {
    totalTasksCompleted: number;
    currentStreak: number;
    focusMinutes: number;
    xp: number;
    level: number;
    coins: number; // Added coins
    rank: string; 
  };
  music?: MusicState;
  gamification: {
    productivityScore: number; // 0-100
    distribution: {
      work: number; // percentage
      health: number;
      creative: number;
    }
  }
}

export interface Task {
  id: string;
  title: string;
  category: TaskCategory;
  startTime: string; // HH:mm
  duration: number; // in minutes
  priority: TaskPriority;
  completed: boolean;
  location?: string;
  description?: string;
  energyLevel?: 'High' | 'Medium' | 'Low';
  isRecurring?: boolean;
  lockedTime?: boolean; // If true, AI won't move this
  date: string; // YYYY-MM-DD
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isThinking?: boolean;
}

export interface Habit {
  id: string;
  title: string;
  streak: number;
  completedToday: boolean;
  history: Record<string, boolean>; // 'YYYY-MM-DD': true
  frequency: 'daily' | 'weekly';
  color: string;
}

export interface MoodLog {
  id: string;
  date: string; // ISO
  mood: 'Energetic' | 'Calm' | 'Tired' | 'Stressed' | 'Focused';
  note?: string;
}

export enum ViewState {
  ONBOARDING = 'Onboarding',
  DASHBOARD = 'Dashboard',
  PLANNING = 'Planning',
  ASSISTANT = 'Assistant',
  HABITS = 'Habits',
  CALENDAR = 'Calendar'
}
