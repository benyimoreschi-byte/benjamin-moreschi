import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProgress, Habit, CosmeticItem, Friend, Challenge } from './types';
import Onboarding from './components/Onboarding';
import HabitManager from './components/HabitManager';
import StatsView from './components/StatsView';
import AiAssistant from './components/AiAssistant';
import StoreChests, { COSMETICS_POOL } from './components/StoreChests';
import FriendsView from './components/FriendsView';
import ChallengesView from './components/ChallengesView';
import AvatarSVG from './components/AvatarSVG';
import { Flame, Coins, Award, Bell, ShieldAlert, LogOut, Check, CheckSquare, Square, RefreshCw, KeyRound, Lock, User, PlusCircle } from 'lucide-react';

// Rank configuration helper
const RANKS = [
  { name: 'Humano', minLevel: 1 },
  { name: 'Aprendiz', minLevel: 3 },
  { name: 'Guerrero', minLevel: 5 },
  { name: 'Campeón', minLevel: 8 },
  { name: 'Guardián', minLevel: 12 },
  { name: 'Semidiós', minLevel: 17 },
  { name: 'Dios', minLevel: 23 },
  { name: 'Titán', minLevel: 30 },
  { name: 'Ascendido', minLevel: 40 },
  { name: 'Trascendente', minLevel: 55 }
] as const;

export default function App() {
  const [username, setUsername] = useState<string | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [activeTab, setActiveTab] = useState<'habitos' | 'metas' | 'stats' | 'oraculo' | 'tienda' | 'panteon' | 'retos'>('habitos');
  const [showNotifications, setShowNotifications] = useState(false);

  // Auth screen state
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'recover' | null>(null);
  const [authUsername, setAuthUsername] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [refreshingChallenges, setRefreshingChallenges] = useState(false);

  // Load state on mount from local storage fallback
  useEffect(() => {
    const savedUser = localStorage.getItem('disciplina_username');
    const savedProgress = localStorage.getItem('disciplina_progress');
    const savedIsGuest = localStorage.getItem('disciplina_is_guest');

    if (savedProgress) {
      setProgress(JSON.parse(savedProgress));
    }
    if (savedUser) {
      setUsername(savedUser);
    }
    if (savedIsGuest === 'true') {
      setIsGuest(true);
    } else if (!savedUser && !savedProgress) {
      // Show landing authentication selection by default
      setAuthMode('login');
    }
  }, []);

  // Sync / autosave progress to server or local storage whenever progress changes
  useEffect(() => {
    if (!progress) return;

    localStorage.setItem('disciplina_progress', JSON.stringify(progress));

    // Server-side cloud sync if not a local-only guest
    if (username && !isGuest) {
      const timer = setTimeout(async () => {
        try {
          await fetch('/api/auth/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, progress }),
          });
        } catch (err) {
          console.warn("Autosave cloud sync failed:", err);
        }
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [progress, username, isGuest]);

  // Synthetic audio synthesizer beep helper for rewarding feedback!
  const playSynthesizedChime = (type: 'complete' | 'levelUp' | 'chest' | 'click') => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const playTone = (freq: number, oscType: OscillatorType, duration: number, delay: number) => {
        setTimeout(() => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = oscType;
          osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
          gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.005, audioCtx.currentTime + duration);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start();
          osc.stop(audioCtx.currentTime + duration);
        }, delay * 1000);
      };

      if (type === 'complete') {
        // C major ascending interval
        playTone(523.25, 'sine', 0.12, 0); // C5
        playTone(659.25, 'sine', 0.15, 0.08); // E5
        playTone(783.99, 'sine', 0.2, 0.16); // G5
      } else if (type === 'levelUp') {
        // Majestic triad sweep
        playTone(523.25, 'triangle', 0.15, 0);
        playTone(659.25, 'triangle', 0.15, 0.08);
        playTone(783.99, 'triangle', 0.15, 0.16);
        playTone(1046.50, 'triangle', 0.35, 0.24); // C6
      } else if (type === 'chest') {
        // Shaking / retro coin chime
        playTone(880.00, 'square', 0.05, 0);
        playTone(987.77, 'square', 0.05, 0.05);
        playTone(1046.50, 'square', 0.25, 0.1);
      } else if (type === 'click') {
        playTone(600, 'sine', 0.04, 0);
      }
    } catch (e) {
      // Browser audio blocks gracefully
    }
  };

  // Helper to trigger custom push-style in-app notification
  const triggerInAppNotification = (text: string, type: 'info' | 'streak' | 'level' | 'challenge' = 'info') => {
    if (!progress) return;
    const newNotif = {
      id: `n_${Date.now()}`,
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
      type
    };
    setProgress((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        notifications: [newNotif, ...prev.notifications]
      };
    });
  };

  // Level & Rank calculations
  const awardXP = (xpAmount: number, progressState: UserProgress): UserProgress => {
    let currentXp = progressState.xp + xpAmount;
    let currentLevel = progressState.level;
    let xpNeeded = currentLevel * 100;

    let leveledUp = false;
    while (currentXp >= xpNeeded) {
      currentXp -= xpNeeded;
      currentLevel += 1;
      xpNeeded = currentLevel * 100;
      leveledUp = true;
    }

    // Recalculate Rank
    let currentRank = progressState.rank;
    for (const rank of RANKS) {
      if (currentLevel >= rank.minLevel) {
        currentRank = rank.name;
      }
    }

    if (leveledUp) {
      playSynthesizedChime('levelUp');
      triggerInAppNotification(`¡Felicidades! Subiste al Nivel ${currentLevel} y alcanzaste el rango de ${currentRank}.`, 'level');
    }

    return {
      ...progressState,
      xp: currentXp,
      level: currentLevel,
      rank: currentRank
    };
  };

  // Complete a habit
  const handleToggleHabitComplete = (habitId: string) => {
    if (!progress) return;
    playSynthesizedChime('complete');

    const todayStr = new Date().toISOString().split('T')[0];

    const updatedHabits = progress.habits.map((h) => {
      if (h.id !== habitId) return h;

      const isAlreadyCompletedToday = h.lastCompletedDate === todayStr;
      if (isAlreadyCompletedToday) return h; // Prevent double completion in same day

      const newHistory = [...h.history, todayStr];
      const newStreak = h.streak + 1;

      return {
        ...h,
        streak: newStreak,
        lastCompletedDate: todayStr,
        history: newHistory,
      };
    });

    // Award rewards
    const xpReward = 15;
    const godsReward = 10;

    let updatedProgress = {
      ...progress,
      habits: updatedHabits,
      gods: progress.gods + godsReward,
    };

    // Update statistics completed count
    updatedProgress.stats.totalCompleted += 1;

    // Check challenges
    const updatedChallenges = progress.challenges.map((c) => {
      if (c.type === 'diario' && c.id === 'c_daily_1') {
        return { ...c, currentCount: Math.min(c.currentCount + 1, c.targetCount), completed: c.currentCount + 1 >= c.targetCount };
      }
      if (c.type === 'semanal' && c.id === 'c_weekly_1') {
        return { ...c, currentCount: Math.min(c.currentCount + 1, c.targetCount), completed: c.currentCount + 1 >= c.targetCount };
      }
      return c;
    });

    updatedProgress.challenges = updatedChallenges;

    // Award XP and recalculate
    updatedProgress = awardXP(xpReward, updatedProgress);

    setProgress(updatedProgress);
    triggerInAppNotification(`+${godsReward} Gods · +${xpReward} XP por completar tu meta.`, 'info');
  };

  // Add a brand new habit
  const handleAddHabit = (newHabit: Habit) => {
    if (!progress) return;
    setProgress({
      ...progress,
      habits: [newHabit, ...progress.habits],
    });
    triggerInAppNotification(`Nueva meta creada: "${newHabit.name}". ¡Vence al mañana!`, 'info');
  };

  // Edit existing habit
  const handleEditHabit = (editedHabit: Habit) => {
    if (!progress) return;
    const updated = progress.habits.map((h) => (h.id === editedHabit.id ? editedHabit : h));
    setProgress({
      ...progress,
      habits: updated,
    });
    triggerInAppNotification(`Meta "${editedHabit.name}" editada con éxito.`, 'info');
  };

  // Delete habit
  const handleDeleteHabit = (id: string) => {
    if (!progress) return;
    const filtered = progress.habits.filter((h) => h.id !== id);
    setProgress({
      ...progress,
      habits: filtered,
    });
  };

  // Open cosmetic chest with Gods coins
  const handleOpenChest = (item: CosmeticItem, cost: number) => {
    if (!progress || progress.gods < cost) return;
    playSynthesizedChime('chest');

    const alreadyUnlocked = progress.unlockedItems.includes(item.id);
    const updatedUnlocked = alreadyUnlocked ? progress.unlockedItems : [...progress.unlockedItems, item.id];
    
    // Refund 40 Gods if item is already unlocked
    const netGodsDeduction = cost - (alreadyUnlocked ? 40 : 0);

    setProgress({
      ...progress,
      gods: progress.gods - netGodsDeduction,
      unlockedItems: updatedUnlocked,
    });

    if (alreadyUnlocked) {
      triggerInAppNotification(`Cofre: ¡Duplicado! Reembolsados +40 Gods.`, 'info');
    } else {
      triggerInAppNotification(`¡Cofre Celestial abierto! Desbloqueaste: ${item.name}.`, 'challenge');
    }
  };

  // Claim completed challenge rewards
  const handleClaimChallenge = (challengeId: string) => {
    if (!progress) return;
    playSynthesizedChime('complete');

    const challenge = progress.challenges.find((c) => c.id === challengeId);
    if (!challenge || challenge.claimed) return;

    const updatedChallenges = progress.challenges.map((c) =>
      c.id === challengeId ? { ...c, claimed: true } : c
    );

    let updatedProgress = {
      ...progress,
      challenges: updatedChallenges,
      gods: progress.gods + challenge.rewardGods,
    };

    if (challenge.rewardChest) {
      // Award extra 100 gods to open a free chest!
      updatedProgress.gods += 100;
      triggerInAppNotification(`¡Reto completado! Reclamaste un cofre gratis (+100 Gods).`, 'challenge');
    }

    updatedProgress = awardXP(challenge.rewardXp, updatedProgress);
    setProgress(updatedProgress);

    triggerInAppNotification(`+${challenge.rewardGods} Gods · +${challenge.rewardXp} XP de recompensa del reto.`, 'challenge');
  };

  // Generate new daily challenges using server-side Gemini API
  const handleRefreshDailyChallenges = async () => {
    if (!progress || refreshingChallenges) return;
    setRefreshingChallenges(true);

    try {
      const response = await fetch('/api/gemini/generate-challenges', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userProgress: progress }),
      });
      const data = await response.json();
      if (data.challenges) {
        // Keep non-daily challenges
        const otherChallenges = progress.challenges.filter((c) => c.type !== 'diario');
        setProgress({
          ...progress,
          challenges: [...otherChallenges, ...data.challenges],
        });
        triggerInAppNotification(`¡El Oráculo Cósmico ha decretado nuevos retos diarios!`, 'challenge');
      }
    } catch (err) {
      console.error("Refresh challenges failed:", err);
    } finally {
      setRefreshingChallenges(false);
    }
  };

  // Log statistics metric
  const handleLogMetric = (type: 'study' | 'exercise' | 'sleep', value: number) => {
    if (!progress) return;
    setProgress((prev) => {
      if (!prev) return null;
      const updatedStats = { ...prev.stats };
      if (type === 'study') updatedStats.studyTime += value;
      if (type === 'exercise') updatedStats.exerciseTime += value;
      if (type === 'sleep') updatedStats.sleepHours = [value, ...updatedStats.sleepHours.slice(0, 6)];

      return {
        ...prev,
        stats: updatedStats,
      };
    });
  };

  // Add dynamic friend to list
  const handleAddFriend = (newFriend: Friend) => {
    if (!progress) return;
    setProgress({
      ...progress,
      friends: [newFriend, ...progress.friends],
    });
  };

  // Initiate friend wager wager duel
  const handleWagerChallenge = (wagerAmount: number, description: string) => {
    if (!progress || progress.gods < wagerAmount) return;

    // Create a temporary daily challenge representing the wager duel
    const wagerChallenge: Challenge = {
      id: `wager_${Date.now()}`,
      title: 'Duelo de Dioses ⚔️',
      description,
      type: 'diario',
      targetCount: 1,
      currentCount: 0,
      rewardGods: wagerAmount * 2, // doubles the wager
      rewardXp: 35,
      completed: false,
      claimed: false,
    };

    setProgress({
      ...progress,
      gods: progress.gods - wagerAmount,
      challenges: [wagerChallenge, ...progress.challenges],
    });
  };

  // Equip unlocked cosmetic items
  const handleEquipCosmetic = (category: string, itemId: string) => {
    if (!progress) return;
    setProgress((prev) => {
      if (!prev) return null;
      const updatedAvatar = { ...prev.avatar };
      if (category === 'hair') updatedAvatar.hair = itemId;
      if (category === 'shirt') updatedAvatar.shirt = itemId;
      if (category === 'pants') updatedAvatar.pants = itemId;
      if (category === 'shoes') updatedAvatar.shoes = itemId;
      if (category === 'accessory' || category === 'aura') {
        const hasIt = updatedAvatar.accessories.includes(itemId);
        updatedAvatar.accessories = hasIt
          ? updatedAvatar.accessories.filter((id) => id !== itemId)
          : [...updatedAvatar.accessories, itemId];
      }
      return {
        ...prev,
        avatar: updatedAvatar,
      };
    });
    playSynthesizedChime('click');
  };

  // --- REGISTRATION AND LOGIN handlers ---

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');

    if (!authUsername.trim() || !authPassword) {
      setAuthError('Escribe un usuario y contraseña válidos.');
      return;
    }

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: authUsername.trim(),
          password: authPassword,
          initialProgress: {
            name: authUsername.trim(),
            avatar: {
              hair: 'hair_default',
              hairColor: '#b45309',
              shirt: 'shirt_basic',
              pants: 'pants_basic',
              shoes: 'shoes_basic',
              accessories: [],
              expression: 'neutral',
              backgroundColor: 'bg-slate-900',
            },
            favoriteColor: '#3b82f6',
            mainGoal: 'Ser más disciplinado',
            gods: 150,
            xp: 0,
            level: 1,
            rank: 'Humano',
            habits: [],
            unlockedItems: ['hair_default', 'shirt_basic', 'pants_basic', 'shoes_basic'],
            challenges: [],
            notifications: [],
            friends: [],
            stats: {
              studyTime: 0,
              exerciseTime: 0,
              sleepHours: [8, 8, 8, 8, 8, 8, 8],
              totalCompleted: 0,
              completionHistory: [],
            }
          }
        }),
      });

      const data = await response.json();
      if (data.error) {
        setAuthError(data.error);
      } else {
        setAuthSuccess('¡Cuenta celestial creada! Continúa con el onboarding.');
        setUsername(authUsername.trim());
        setIsGuest(false);
        localStorage.setItem('disciplina_username', authUsername.trim());
        localStorage.setItem('disciplina_is_guest', 'false');
        setAuthMode(null); // Proceed to onboarding
      }
    } catch (err) {
      setAuthError('Error de red al conectar con el servidor.');
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');

    if (!authUsername.trim() || !authPassword) {
      setAuthError('Ingresa usuario y contraseña.');
      return;
    }

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: authUsername.trim(), password: authPassword }),
      });

      const data = await response.json();
      if (data.error) {
        setAuthError(data.error);
      } else {
        setUsername(authUsername.trim());
        setIsGuest(false);
        setProgress(data.progress);
        localStorage.setItem('disciplina_username', authUsername.trim());
        localStorage.setItem('disciplina_is_guest', 'false');
        localStorage.setItem('disciplina_progress', JSON.stringify(data.progress));
        setAuthMode(null);
      }
    } catch (err) {
      setAuthError('Error al conectar con el servidor.');
    }
  };

  const handleContinueAsGuest = () => {
    setIsGuest(true);
    setUsername('Invitado Celestial');
    localStorage.setItem('disciplina_is_guest', 'true');
    localStorage.setItem('disciplina_username', 'Invitado Celestial');
    setAuthMode(null); // Moves to onboarding to customize state
  };

  const handleRecoverPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    try {
      const response = await fetch('/api/auth/recover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: authUsername.trim() }),
      });
      const data = await response.json();
      if (data.error) {
        setAuthError(data.error);
      } else {
        setAuthSuccess(`Tu contraseña del Olimpo es: "${data.password}"`);
      }
    } catch (e) {
      setAuthError('Fallo al recuperar.');
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    setUsername(null);
    setProgress(null);
    setIsGuest(false);
    setAuthMode('login');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-2 md:p-6 select-none relative overflow-hidden font-sans">
      
      {/* Background radial celestial gradient */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-indigo-900/10 rounded-full blur-3xl pointer-events-none" />

      {/* Auth Screen View */}
      {authMode && (
        <div className="w-full max-w-md bg-slate-900/80 border-2 border-slate-800 rounded-3xl p-6 shadow-2xl relative z-10">
          <div className="text-center mb-6">
            <span className="text-4xl block mb-2">⚡</span>
            <h2 className="text-xl font-black text-slate-100 tracking-tight">Disciplina de Dioses</h2>
            <p className="text-xs text-slate-400 mt-1">Conviértete en deidad venciendo la procrastinación hoy.</p>
          </div>

          {authError && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-semibold flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" />
              {authError}
            </div>
          )}

          {authSuccess && (
            <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-xs font-semibold">
              {authSuccess}
            </div>
          )}

          {authMode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 flex items-center gap-1">
                  <User className="w-3.5 h-3.5" /> Nombre de Guerrero
                </label>
                <input
                  type="text"
                  required
                  placeholder="Introduce tu usuario..."
                  value={authUsername}
                  onChange={(e) => setAuthUsername(e.target.value)}
                  className="w-full bg-slate-950 border-2 border-slate-800 text-slate-100 py-2.5 px-3 rounded-xl focus:outline-none focus:border-blue-500 text-sm font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5" /> Contraseña del Olimpo
                </label>
                <input
                  type="password"
                  required
                  placeholder="Introduce tu contraseña..."
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full bg-slate-950 border-2 border-slate-800 text-slate-100 py-2.5 px-3 rounded-xl focus:outline-none focus:border-blue-500 text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-slate-950 font-black rounded-2xl text-xs shadow-lg shadow-blue-500/10 active:scale-95 transition-transform cursor-pointer"
              >
                Ingresar al Olimpo
              </button>

              <div className="flex justify-between items-center text-xs font-bold pt-2 text-slate-400">
                <button type="button" onClick={() => setAuthMode('recover')} className="hover:text-slate-300">¿Olvidaste Contraseña?</button>
                <button type="button" onClick={() => setAuthMode('register')} className="hover:text-slate-300 text-blue-400">Crear Cuenta</button>
              </div>

              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-slate-800"></div>
                <span className="flex-shrink mx-4 text-[10px] font-bold text-slate-500 font-mono">O</span>
                <div className="flex-grow border-t border-slate-800"></div>
              </div>

              <button
                type="button"
                onClick={handleContinueAsGuest}
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold rounded-2xl text-xs border border-slate-700/50 active:scale-95 transition-transform"
              >
                Continuar como Invitado
              </button>
            </form>
          )}

          {authMode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 flex items-center gap-1">
                  <User className="w-3.5 h-3.5" /> Elige tu Nombre de Guerrero
                </label>
                <input
                  type="text"
                  required
                  placeholder="Introduce tu nombre..."
                  value={authUsername}
                  onChange={(e) => setAuthUsername(e.target.value)}
                  className="w-full bg-slate-950 border-2 border-slate-800 text-slate-100 py-2.5 px-3 rounded-xl focus:outline-none focus:border-blue-500 text-sm font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5" /> Elige tu Contraseña del Olimpo
                </label>
                <input
                  type="password"
                  required
                  placeholder="Mínimo 4 caracteres..."
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full bg-slate-950 border-2 border-slate-800 text-slate-100 py-2.5 px-3 rounded-xl focus:outline-none focus:border-blue-500 text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-2xl text-xs shadow-lg active:scale-95 transition-transform cursor-pointer"
              >
                Crear Registro Celestial
              </button>

              <div className="text-center text-xs font-bold pt-2">
                <button type="button" onClick={() => setAuthMode('login')} className="text-slate-400 hover:text-slate-300">
                  ¿Ya tienes cuenta? <span className="text-blue-400">Inicia Sesión</span>
                </button>
              </div>
            </form>
          )}

          {authMode === 'recover' && (
            <form onSubmit={handleRecoverPassword} className="space-y-4">
              <h3 className="text-sm font-black text-slate-200 text-center mb-1">Recuperar Acceso Celestial</h3>
              <p className="text-[11px] text-slate-400 text-center leading-relaxed">
                Ingresa tu nombre de guerrero registrado para re-vincular tu clave de deidad.
              </p>
              
              <div className="space-y-1">
                <input
                  type="text"
                  required
                  placeholder="Escribe tu usuario..."
                  value={authUsername}
                  onChange={(e) => setAuthUsername(e.target.value)}
                  className="w-full bg-slate-950 border-2 border-slate-800 text-slate-100 py-2.5 px-3 rounded-xl focus:outline-none focus:border-blue-500 text-sm font-semibold"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-black rounded-xl text-xs cursor-pointer"
              >
                Recuperar Contraseña
              </button>

              <div className="text-center text-xs font-bold">
                <button type="button" onClick={() => setAuthMode('login')} className="text-slate-400 hover:text-slate-300">Volver al Login</button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Onboarding Setup view */}
      {!authMode && !progress && (
        <div className="relative z-10 w-full flex items-center justify-center">
          <Onboarding onComplete={(initialProgress) => setProgress(initialProgress)} />
        </div>
      )}

      {/* Main Core Gamified Frame */}
      {!authMode && progress && (
        <div className="w-full max-w-md bg-slate-950 md:border-4 md:border-slate-800 md:rounded-[40px] md:h-[780px] flex flex-col shadow-2xl relative overflow-hidden md:max-w-md">
          
          {/* TOP PANEL NAVIGATION (XP, Coins, Streaks, Notifications) */}
          <div className="shrink-0 bg-slate-900/60 border-b-2 border-slate-800/80 p-4 space-y-3 relative z-20">
            <div className="flex justify-between items-center">
              
              {/* Level, Rank & XP Bar */}
              <div className="flex gap-2.5 items-center">
                <AvatarSVG avatar={progress.avatar} size={44} animate={false} />
                <div>
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] font-black bg-yellow-500/10 text-yellow-500 px-1.5 py-0.5 rounded-md border border-yellow-500/20 font-mono">
                      Nivel {progress.level}
                    </span>
                    <span className="text-xs font-bold text-slate-200">
                      {progress.rank}
                    </span>
                  </div>
                  
                  {/* XP Bar */}
                  <div className="w-28 bg-slate-950 h-2 rounded-full overflow-hidden mt-1 border border-slate-800 relative">
                    <div
                      className="bg-blue-500 h-full rounded-full transition-all duration-300"
                      style={{ width: `${(progress.xp / (progress.level * 100)) * 100}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Economy Counters & Streak Flame (Duolingo style) */}
              <div className="flex items-center gap-3">
                
                {/* Max streak among active habits */}
                <div className="flex items-center gap-1 text-red-500 font-mono font-bold text-xs" title="Racha Máxima Activa">
                  <Flame className="w-4.5 h-4.5 text-red-500 fill-red-500/20" />
                  <span>{Math.max(...progress.habits.map((h) => h.streak), 0)}</span>
                </div>

                <div className="flex items-center gap-1 text-yellow-500 font-mono font-bold text-xs" title="Gods (Ofrendas)">
                  <Coins className="w-4.5 h-4.5 text-yellow-500" />
                  <span>{progress.gods}</span>
                </div>

                <div className="relative">
                  <button
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="p-2 bg-slate-800 hover:bg-slate-750 rounded-xl relative cursor-pointer"
                  >
                    <Bell className="w-4 h-4 text-slate-300" />
                    {progress.notifications.some((n) => !n.read) && (
                      <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500" />
                    )}
                  </button>
                </div>

              </div>

            </div>
          </div>

          {/* In-app Notifications Dropdown overlay */}
          <AnimatePresence>
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute top-[65px] inset-x-4 bg-slate-900 border-2 border-slate-800 rounded-2xl p-4 shadow-2xl z-40 max-h-[220px] overflow-y-auto"
              >
                <div className="flex justify-between items-center mb-3">
                  <h4 className="text-xs font-black text-slate-300">Notificaciones Divinas</h4>
                  <button
                    onClick={() => {
                      setProgress({
                        ...progress,
                        notifications: progress.notifications.map((n) => ({ ...n, read: true })),
                      });
                      setShowNotifications(false);
                    }}
                    className="text-[10px] font-bold text-blue-400 hover:text-blue-300"
                  >
                    Leídas todas
                  </button>
                </div>
                <div className="space-y-2">
                  {progress.notifications.length === 0 ? (
                    <p className="text-[11px] text-slate-500 text-center py-2">No hay notificaciones.</p>
                  ) : (
                    progress.notifications.map((n) => (
                      <div key={n.id} className="p-2 bg-slate-950/60 rounded-xl border border-slate-800 flex justify-between items-start">
                        <p className="text-[10px] text-slate-300 leading-normal flex-1 pr-2">{n.text}</p>
                        <span className="text-[8px] font-mono font-bold text-slate-500">{n.timestamp}</span>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* MAIN CONTAINER CONTENT */}
          <div className="flex-1 overflow-y-auto p-4 md:p-5 relative min-h-0 scrollbar-thin">
            
            {activeTab === 'habitos' && (
              <div className="space-y-5">
                <div className="p-4 bg-slate-900/40 border-2 border-slate-800 rounded-3xl text-center flex flex-col items-center">
                  <div className="text-2xl mb-1.5">🕊️</div>
                  <h3 className="text-sm font-black text-slate-200">El Camino del Hoy</h3>
                  <p className="text-xs text-slate-400 max-w-[280px] mt-0.5 leading-relaxed font-sans">
                    "El principal obstáculo de la vida es la expectativa, que nos atrae al mañana y nos hace perder el hoy." Focus únicamente en el presente.
                  </p>
                </div>

                <div className="space-y-3.5">
                  <h3 className="text-xs font-black uppercase text-slate-500 font-mono tracking-wider">Tus Tareas del Hoy</h3>
                  
                  {progress.habits.length === 0 ? (
                    <div className="p-8 text-center bg-slate-900/30 border-2 border-dashed border-slate-800 rounded-2xl">
                      <p className="text-slate-400 text-xs font-bold">No tienes metas configuradas para hoy.</p>
                      <button
                        onClick={() => setActiveTab('metas')}
                        className="mt-3 text-xs font-black text-slate-950 bg-blue-500 px-3.5 py-1.5 rounded-xl cursor-pointer"
                      >
                        Crear Mi Primer Hábito
                      </button>
                    </div>
                  ) : (
                    progress.habits.map((habit) => {
                      const completedToday = habit.lastCompletedDate === new Date().toISOString().split('T')[0];
                      return (
                        <div
                          key={habit.id}
                          className={`p-3.5 bg-slate-900/60 border-2 rounded-2xl flex items-center justify-between transition-all ${
                            completedToday ? 'border-emerald-500/50 bg-emerald-950/5' : 'border-slate-800 hover:border-slate-750'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            {/* Duolingo style cartoon checkbox */}
                            <button
                              onClick={() => !completedToday && handleToggleHabitComplete(habit.id)}
                              disabled={completedToday}
                              className={`p-1 rounded-xl transition-all ${
                                completedToday
                                  ? 'text-emerald-400 bg-emerald-500/25 cursor-default'
                                  : 'text-slate-500 hover:text-slate-300 cursor-pointer'
                              }`}
                            >
                              {completedToday ? (
                                <CheckSquare className="w-6 h-6 stroke-[2.5]" />
                              ) : (
                                <Square className="w-6 h-6 stroke-[2]" />
                              )}
                            </button>

                            <div>
                              <h4 className={`text-sm font-black transition-all ${completedToday ? 'text-slate-400 line-through' : 'text-slate-200'}`}>
                                {habit.name}
                              </h4>
                              <p className="text-slate-400 text-[11px] line-clamp-1 mt-0.5">{habit.description}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 text-red-500 font-mono font-bold text-xs" title="Racha activa">
                            <Flame className="w-4 h-4 fill-red-500/10 text-red-500" />
                            <span>{habit.streak} d</span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Profile quick editor equip view inside habits screen to show character immediately */}
                <div className="p-4 bg-slate-900/60 border-2 border-slate-800 rounded-3xl space-y-3.5">
                  <h4 className="text-xs font-black text-slate-200 flex items-center gap-1">
                    👑 Equipamiento de tu Personaje
                  </h4>
                  
                  <div className="flex gap-4 items-center">
                    <AvatarSVG avatar={progress.avatar} size={110} />
                    
                    <div className="flex-1 space-y-1">
                      <p className="text-xs font-bold text-slate-300">Ofrendas para cofres:</p>
                      <p className="text-[11px] text-slate-500">
                        Cada cofre cuesta 100 Gods. ¡Desbloquea cosméticos de guerrero o deidad para potenciar tu aspecto cósmico!
                      </p>
                      <button
                        onClick={() => setActiveTab('tienda')}
                        className="px-3 py-1.5 rounded-lg bg-yellow-500 text-slate-950 font-black text-[10px] uppercase cursor-pointer"
                      >
                        Ir a la Tienda 📦
                      </button>
                    </div>
                  </div>

                  {/* Equipped Cosmetics Selector buttons inside panel */}
                  {progress.unlockedItems.length > 4 && (
                    <div className="pt-2 border-t border-slate-800">
                      <label className="text-[10px] font-black uppercase text-slate-500 font-mono tracking-wider block mb-1.5">Equipar Desbloqueados:</label>
                      <div className="flex gap-1.5 overflow-x-auto pb-1 font-bold scrollbar-thin">
                        {progress.unlockedItems.map((itemId) => {
                          const itemDef = COSMETICS_POOL.find((item) => item.id === itemId);
                          if (!itemDef) return null;
                          const isEquipped = progress.avatar.hair === itemId ||
                            progress.avatar.shirt === itemId ||
                            progress.avatar.pants === itemId ||
                            progress.avatar.shoes === itemId ||
                            progress.avatar.accessories.includes(itemId);

                          return (
                            <button
                              key={itemId}
                              onClick={() => handleEquipCosmetic(itemDef.category, itemId)}
                              className={`whitespace-nowrap py-1 px-2.5 rounded-lg border text-[10px] uppercase font-black cursor-pointer transition-colors ${
                                isEquipped
                                  ? 'bg-blue-600 border-blue-500 text-slate-950'
                                  : 'bg-slate-800 border-slate-700/60 text-slate-300 hover:bg-slate-750'
                              }`}
                            >
                              {itemDef.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-3 justify-center text-slate-500 font-mono font-bold text-[10px] uppercase tracking-wider">
                  <button onClick={handleLogout} className="flex items-center gap-1 hover:text-slate-300">
                    <LogOut className="w-3.5 h-3.5 text-red-500" />
                    Cerrar Sesión Celestial
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'metas' && (
              <HabitManager
                habits={progress.habits}
                onAddHabit={handleAddHabit}
                onEditHabit={handleEditHabit}
                onDeleteHabit={handleDeleteHabit}
                themeColor={progress.favoriteColor}
              />
            )}

            {activeTab === 'stats' && (
              <StatsView
                stats={progress.stats}
                habits={progress.habits}
                onLogMetric={handleLogMetric}
                themeColor={progress.favoriteColor}
              />
            )}

            {activeTab === 'oraculo' && (
              <AiAssistant
                userProgress={progress}
                themeColor={progress.favoriteColor}
              />
            )}

            {activeTab === 'tienda' && (
              <StoreChests
                gods={progress.gods}
                unlockedItems={progress.unlockedItems}
                onOpenChest={handleOpenChest}
                themeColor={progress.favoriteColor}
              />
            )}

            {activeTab === 'panteon' && (
              <FriendsView
                userProgress={progress}
                onAddFriend={handleAddFriend}
                onWagerChallenge={handleWagerChallenge}
                themeColor={progress.favoriteColor}
              />
            )}

            {activeTab === 'retos' && (
              <ChallengesView
                challenges={progress.challenges}
                onClaimChallenge={handleClaimChallenge}
                onRefreshDailyChallenges={handleRefreshDailyChallenges}
                refreshing={refreshingChallenges}
                themeColor={progress.favoriteColor}
              />
            )}

          </div>

          {/* BOTTOM NAVIGATION TAB BAR (Duolingo Style Layout) */}
          <div className="shrink-0 bg-slate-900/90 border-t-2 border-slate-800 p-2 grid grid-cols-7 gap-1 relative z-30">
            {[
              { id: 'habitos', label: 'Hoy', icon: '📋' },
              { id: 'metas', label: 'Metas', icon: '🏋️' },
              { id: 'stats', label: 'Stats', icon: '📊' },
              { id: 'oraculo', label: 'IA', icon: '🔮' },
              { id: 'tienda', label: 'Tienda', icon: '📦' },
              { id: 'panteon', label: 'Panteón', icon: '👥' },
              { id: 'retos', label: 'Retos', icon: '🏆' },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id as any);
                    playSynthesizedChime('click');
                  }}
                  className={`flex flex-col items-center justify-center py-1 rounded-xl transition-all cursor-pointer ${
                    isActive ? 'bg-slate-800 border border-slate-700/60 shadow-lg scale-105' : 'hover:bg-slate-800/30'
                  }`}
                >
                  <span className="text-xl">{tab.icon}</span>
                  <span
                    className="text-[8px] font-black uppercase mt-0.5"
                    style={{ color: isActive ? progress.favoriteColor : '#94a3b8' }}
                  >
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>

        </div>
      )}

    </div>
  );
}
