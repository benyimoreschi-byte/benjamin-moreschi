export interface Avatar {
  hair: string;
  hairColor: string;
  shirt: string;
  pants: string;
  shoes: string;
  accessories: string[];
  expression: 'neutral' | 'motivated' | 'focus' | 'sleeping' | 'god-mode';
  backgroundColor: string;
}

export interface CosmeticItem {
  id: string;
  name: string;
  category: 'hair' | 'shirt' | 'pants' | 'shoes' | 'accessory' | 'aura' | 'background';
  rarity: 'comun' | 'raro' | 'epico' | 'legendario' | 'deidad';
  cost: number;
  previewColor?: string;
  asset?: string; // Icon or style properties
}

export interface Habit {
  id: string;
  name: string;
  description: string;
  frequencyType: 'diario' | 'semanal' | 'personalizado';
  frequencyValue: number; // e.g. 3 times a week or once a day
  startDate: string;
  endDate?: string;
  streak: number;
  lastCompletedDate?: string; // YYYY-MM-DD
  history: string[]; // List of YYYY-MM-DD dates completed
  category: 'estudiar' | 'ejercicio' | 'dormir' | 'leer' | 'disciplina';
  timeValue?: number; // e.g. minutes studied or slept
}

export type DeityRank =
  | 'Humano'
  | 'Aprendiz'
  | 'Guerrero'
  | 'Campeón'
  | 'Guardián'
  | 'Semidiós'
  | 'Dios'
  | 'Titán'
  | 'Ascendido'
  | 'Trascendente';

export interface Friend {
  id: string;
  name: string;
  rank: DeityRank;
  level: number;
  xp: number;
  avatar: Avatar;
  streak: number;
  completedToday: boolean;
  weeklyCompleted: number;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  type: 'diario' | 'semanal' | 'mensual' | 'especial';
  targetCount: number;
  currentCount: number;
  rewardGods: number;
  rewardXp: number;
  rewardChest?: boolean;
  completed: boolean;
  claimed: boolean;
}

export interface Notification {
  id: string;
  text: string;
  timestamp: string;
  read: boolean;
  type: 'info' | 'streak' | 'level' | 'challenge';
}

export interface UserStats {
  studyTime: number; // in minutes
  exerciseTime: number; // in minutes
  sleepHours: number[]; // sleep logs for the last 7 days
  totalCompleted: number;
  completionHistory: { date: string; count: number }[];
}

export interface UserProgress {
  name: string;
  avatar: Avatar;
  favoriteColor: string;
  mainGoal: string;
  gods: number;
  xp: number;
  level: number;
  rank: DeityRank;
  habits: Habit[];
  unlockedItems: string[];
  challenges: Challenge[];
  notifications: Notification[];
  friends: Friend[];
  stats: UserStats;
}
