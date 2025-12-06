
import { Task, Habit, User, MoodLog, TaskCategory, TaskPriority } from '../types';

// Keys
const KEYS = {
  USER: 'techx_user',
  TASKS: 'techx_tasks',
  HABITS: 'techx_habits',
  MOODS: 'techx_moods',
};

// Mock Initial Data
const SEED_TASKS: Task[] = [
  { id: '1', title: 'Deep Work: Project X', category: TaskCategory.WORK, startTime: '09:00', duration: 120, priority: TaskPriority.HIGH, completed: false, energyLevel: 'High', date: new Date().toISOString().split('T')[0] },
  { id: '2', title: 'Gym Session', category: TaskCategory.HEALTH, startTime: '13:00', duration: 60, priority: TaskPriority.MEDIUM, completed: false, energyLevel: 'High', location: 'Iron Paradise', date: new Date().toISOString().split('T')[0] },
  { id: '3', title: 'Review Designs', category: TaskCategory.CREATIVE, startTime: '15:30', duration: 45, priority: TaskPriority.MEDIUM, completed: false, energyLevel: 'Medium', date: new Date().toISOString().split('T')[0] },
];

const SEED_HABITS: Habit[] = [
  { id: 'h1', title: 'Meditation', streak: 12, completedToday: false, history: {}, frequency: 'daily', color: 'purple' },
  { id: 'h2', title: 'Reading', streak: 5, completedToday: false, history: {}, frequency: 'daily', color: 'lime' },
];

// --- User Auth & Profile ---

export const getUser = (): User | null => {
  const data = localStorage.getItem(KEYS.USER);
  if (!data) return null;
  
  const user = JSON.parse(data);
  // Ensure we always return the latest calculated stats
  return refreshUserStats(user);
};

export const updateUser = (updatedFields: Partial<User>): User => {
    let user = getUser();
    if (!user) throw new Error("No user found");
    
    user = { ...user, ...updatedFields };
    localStorage.setItem(KEYS.USER, JSON.stringify(user));
    return user;
};

// Helper: Calculate stats based on actual task history
const refreshUserStats = (user: User): User => {
    const allTasks: Task[] = JSON.parse(localStorage.getItem(KEYS.TASKS) || '[]');
    
    // 1. Calculate Totals
    const completedTasks = allTasks.filter(t => t.completed);
    const totalCompleted = completedTasks.length;
    const focusMinutes = completedTasks.reduce((acc, t) => acc + t.duration, 0);
    
    // 2. Calculate Distribution
    const workCount = completedTasks.filter(t => t.category === TaskCategory.WORK).length;
    const healthCount = completedTasks.filter(t => t.category === TaskCategory.HEALTH).length;
    const creativeCount = completedTasks.filter(t => t.category === TaskCategory.CREATIVE).length;
    
    const totalForDist = workCount + healthCount + creativeCount || 1; // avoid divide by zero
    
    const distribution = {
        work: Math.round((workCount / totalForDist) * 100),
        health: Math.round((healthCount / totalForDist) * 100),
        creative: Math.round((creativeCount / totalForDist) * 100)
    };
    
    // 3. Calculate Gamification
    // Basic formula: 100 XP per task + 1 XP per minute of focus
    const calculatedXP = (totalCompleted * 100) + focusMinutes;
    const level = Math.floor(calculatedXP / 1000) + 1;
    const coins = Math.floor(calculatedXP * 0.5);
    
    // Productivity Score: Simply % of today's tasks completed (if any exist)
    const today = new Date().toISOString().split('T')[0];
    const todaysTasks = allTasks.filter(t => t.date === today);
    const todaysCompleted = todaysTasks.filter(t => t.completed).length;
    const prodScore = todaysTasks.length > 0 ? Math.round((todaysCompleted / todaysTasks.length) * 100) : 0;

    const updatedUser: User = {
        ...user,
        stats: {
            ...user.stats,
            totalTasksCompleted: totalCompleted,
            focusMinutes: focusMinutes,
            xp: calculatedXP,
            level: level,
            coins: coins,
            rank: level > 10 ? 'Time Lord' : level > 5 ? 'Chronos Master' : 'Time Walker'
        },
        gamification: {
            productivityScore: prodScore,
            distribution
        }
    };
    
    // Save computed stats silently to ensure persistence
    localStorage.setItem(KEYS.USER, JSON.stringify(updatedUser));
    return updatedUser;
};

export const createUser = (name: string): User => {
  const userId = Math.random().toString(36).substring(2, 8).toUpperCase();
  const user: User = {
    id: `TX-${userId}`,
    name,
    username: `@${name.toLowerCase().replace(/\s/g, '')}`,
    bio: "Digital Nomad & Productivity Enthusiast",
    email: `${name.toLowerCase().replace(/\s/g, '')}@techxtime.os`,
    avatar: `https://ui-avatars.com/api/?name=${name}&background=A855F7&color=fff`,
    preferences: { theme: 'dark', notifications: true, workHoursStart: 9, workHoursEnd: 17 },
    stats: { 
        totalTasksCompleted: 0, 
        currentStreak: 0, 
        focusMinutes: 0,
        xp: 0,
        level: 1,
        coins: 0,
        rank: 'Novice'
    },
    gamification: {
        productivityScore: 0,
        distribution: {
            work: 0,
            health: 0,
            creative: 0
        }
    },
    music: {
        connected: false
    }
  };
  localStorage.setItem(KEYS.USER, JSON.stringify(user));
  
  // Seed initial data for new user
  if (!localStorage.getItem(KEYS.TASKS)) {
    localStorage.setItem(KEYS.TASKS, JSON.stringify(SEED_TASKS));
    localStorage.setItem(KEYS.HABITS, JSON.stringify(SEED_HABITS));
  }
  
  // Immediately refresh stats to account for seeded tasks
  return refreshUserStats(user);
};

// --- Tasks CRUD ---

export const getTasks = (date: string): Task[] => {
  const allTasks: Task[] = JSON.parse(localStorage.getItem(KEYS.TASKS) || '[]');
  return allTasks.filter(t => t.date === date).sort((a, b) => a.startTime.localeCompare(b.startTime));
};

export const saveTask = (task: Task): void => {
  const allTasks: Task[] = JSON.parse(localStorage.getItem(KEYS.TASKS) || '[]');
  const existingIndex = allTasks.findIndex(t => t.id === task.id);
  
  if (existingIndex >= 0) {
    allTasks[existingIndex] = task;
  } else {
    allTasks.push(task);
  }
  
  localStorage.setItem(KEYS.TASKS, JSON.stringify(allTasks));
};

export const toggleTaskCompletion = (taskId: string): Task[] => {
  const allTasks: Task[] = JSON.parse(localStorage.getItem(KEYS.TASKS) || '[]');
  const task = allTasks.find(t => t.id === taskId);
  if (task) {
    task.completed = !task.completed;
    localStorage.setItem(KEYS.TASKS, JSON.stringify(allTasks));
    
    // Trigger user stat update via retrieval
    const user = getUser(); 
    if (user && task.completed) {
      // Basic streak logic could go here, but focusing on recalculation
      if (task.completed) {
         // Logic is now centralized in refreshUserStats called by getUser() next time
      }
    }
  }
  return allTasks.filter(t => t.date === new Date().toISOString().split('T')[0]);
};

export const deleteTasks = (taskId: string): void => {
    let allTasks: Task[] = JSON.parse(localStorage.getItem(KEYS.TASKS) || '[]');
    allTasks = allTasks.filter(t => t.id !== taskId);
    localStorage.setItem(KEYS.TASKS, JSON.stringify(allTasks));
}

// --- Habits CRUD ---

export const getHabits = (): Habit[] => {
  return JSON.parse(localStorage.getItem(KEYS.HABITS) || '[]');
};

export const createHabit = (title: string, color: string = 'purple'): Habit[] => {
  const habits: Habit[] = getHabits();
  const newHabit: Habit = {
    id: `h-${Date.now()}`,
    title,
    streak: 0,
    completedToday: false,
    history: {},
    frequency: 'daily',
    color
  };
  habits.push(newHabit);
  localStorage.setItem(KEYS.HABITS, JSON.stringify(habits));
  return habits;
};

export const deleteHabit = (id: string): Habit[] => {
  let habits: Habit[] = getHabits();
  habits = habits.filter(h => h.id !== id);
  localStorage.setItem(KEYS.HABITS, JSON.stringify(habits));
  return habits;
};

export const toggleHabit = (habitId: string, date: string): Habit[] => {
  const habits: Habit[] = getHabits();
  const habit = habits.find(h => h.id === habitId);
  
  if (habit) {
    const isDone = !!habit.history[date];
    if (isDone) {
      delete habit.history[date];
      habit.completedToday = false;
      // Simple streak logic: reduce if today removed
      if (date === new Date().toISOString().split('T')[0]) habit.streak = Math.max(0, habit.streak - 1);
    } else {
      habit.history[date] = true;
      habit.completedToday = true;
      if (date === new Date().toISOString().split('T')[0]) habit.streak += 1;
    }
    localStorage.setItem(KEYS.HABITS, JSON.stringify(habits));
    
    // Update streak in user stats if needed (simplified)
    const user = getUser();
    if (user) {
        user.stats.currentStreak = habits.reduce((acc, h) => acc + h.streak, 0); // Total streak sum for now
        localStorage.setItem(KEYS.USER, JSON.stringify(user));
    }
  }
  return habits;
};

// --- Mood Logs ---

export const logMood = (mood: MoodLog['mood']): void => {
    const logs: MoodLog[] = JSON.parse(localStorage.getItem(KEYS.MOODS) || '[]');
    logs.push({
        id: Date.now().toString(),
        date: new Date().toISOString(),
        mood
    });
    localStorage.setItem(KEYS.MOODS, JSON.stringify(logs));
};

export const getLastMood = (): MoodLog | undefined => {
    const logs: MoodLog[] = JSON.parse(localStorage.getItem(KEYS.MOODS) || '[]');
    return logs[logs.length - 1];
};
