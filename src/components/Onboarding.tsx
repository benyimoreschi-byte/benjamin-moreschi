import React, { useState } from 'react';
import { motion } from 'motion/react';
import { UserProgress, Avatar } from '../types';
import AvatarSVG from './AvatarSVG';
import { Sparkles, Trophy, Check } from 'lucide-react';

interface OnboardingProps {
  onComplete: (progress: UserProgress) => void;
}

const GOALS = [
  { id: 'Estudiar', title: 'Estudiar y Aprender', desc: 'Mejorar concentración y notas escolares', icon: '📚' },
  { id: 'Hacer ejercicio', title: 'Hacer Ejercicio', desc: 'Desarrollar fuerza, energía y vitalidad', icon: '💪' },
  { id: 'Dormir mejor', title: 'Dormir Mejor', desc: 'Establecer ritmos de sueño reparadores', icon: '🌙' },
  { id: 'Leer', title: 'Leer Libros', desc: 'Expandir conocimiento y vocabulario', icon: '📖' },
  { id: 'Ser más disciplinado', title: 'Ser más Disciplinado', desc: 'Vencer la procrastinación en el día a día', icon: '🔥' },
];

const COLORS = [
  { name: 'Azul Eléctrico', hex: '#3b82f6', bg: 'bg-blue-600 hover:bg-blue-500' },
  { name: 'Dorado Divino', hex: '#fbbf24', bg: 'bg-amber-500 hover:bg-amber-400' },
  { name: 'Rojo Fuego', hex: '#ef4444', bg: 'bg-red-600 hover:bg-red-500' },
  { name: 'Púrpura Cósmico', hex: '#a855f7', bg: 'bg-purple-600 hover:bg-purple-500' },
  { name: 'Verde Esmeralda', hex: '#10b981', bg: 'bg-emerald-600 hover:bg-emerald-500' },
];

const HAIRSTYLES = [
  { id: 'hair_default', name: 'Corto Clásico' },
  { id: 'hair_spiky', name: 'Picos de Guerrero' },
  { id: 'hair_long', name: 'Melena Libre' },
  { id: 'hair_braids', name: 'Trenzas del Olimpo' },
];

const HAIR_COLORS = [
  { hex: '#1e293b', name: 'Negro Azabache' },
  { hex: '#b45309', name: 'Castaño Tierra' },
  { hex: '#fbbf24', name: 'Rubio Divino' },
  { hex: '#ef4444', name: 'Rojo Fuego' },
  { hex: '#3b82f6', name: 'Azul Eléctrico' },
];

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [favoriteColor, setFavoriteColor] = useState('#3b82f6');
  const [mainGoal, setMainGoal] = useState('Ser más disciplinado');

  // Avatar choices
  const [hair, setHair] = useState('hair_default');
  const [hairColor, setHairColor] = useState('#b45309');
  const [shirt, setShirt] = useState('shirt_basic');
  const [pants, setPants] = useState('pants_basic');
  const [shoes, setShoes] = useState('shoes_basic');

  const handleNext = () => {
    if (step === 1 && !name.trim()) return;
    setStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setStep((prev) => Math.max(1, prev - 1));
  };

  const handleFinish = () => {
    const avatarState: Avatar = {
      hair,
      hairColor,
      shirt,
      pants,
      shoes,
      accessories: [],
      expression: 'motivated',
      backgroundColor: 'bg-slate-900',
    };

    const initialProgress: UserProgress = {
      name: name.trim() || 'Héroe',
      avatar: avatarState,
      favoriteColor,
      mainGoal,
      gods: 100, // starting currency for first chest!
      xp: 0,
      level: 1,
      rank: 'Humano',
      habits: [
        {
          id: 'h_initial_1',
          name: 'Tender la cama',
          description: 'Tu primera victoria del día. Comienza con disciplina.',
          frequencyType: 'diario',
          frequencyValue: 1,
          startDate: new Date().toISOString().split('T')[0],
          streak: 0,
          history: [],
          category: 'disciplina',
        },
        {
          id: 'h_initial_2',
          name: 'Completar mi Meta Principal',
          description: `Concentrarme en: ${mainGoal}`,
          frequencyType: 'diario',
          frequencyValue: 1,
          startDate: new Date().toISOString().split('T')[0],
          streak: 0,
          history: [],
          category: mainGoal === 'Estudiar' ? 'estudiar' : mainGoal === 'Hacer ejercicio' ? 'ejercicio' : mainGoal === 'Dormir mejor' ? 'dormir' : mainGoal === 'Leer' ? 'leer' : 'disciplina',
        }
      ],
      unlockedItems: [hair, 'shirt_basic', 'pants_basic', 'shoes_basic', 'hair_default'],
      challenges: [
        {
          id: 'c_daily_1',
          title: 'Despertar del Héroe',
          description: 'Completa tu primer hábito del día.',
          type: 'diario',
          targetCount: 1,
          currentCount: 0,
          rewardGods: 25,
          rewardXp: 15,
          completed: false,
          claimed: false,
        },
        {
          id: 'c_weekly_1',
          title: 'Ascenso del Olimpo',
          description: 'Completa 5 hábitos esta semana.',
          type: 'semanal',
          targetCount: 5,
          currentCount: 0,
          rewardGods: 80,
          rewardXp: 40,
          rewardChest: true,
          completed: false,
          claimed: false,
        },
      ],
      notifications: [
        {
          id: 'n_welcome',
          text: '¡Bienvenido a Disciplina de Dioses! Tu viaje de Humano a Deidad ha comenzado. Completa tus hábitos hoy para mantener tu racha.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          read: false,
          type: 'info',
        }
      ],
      friends: [], // Filled on server or client on init
      stats: {
        studyTime: 0,
        exerciseTime: 0,
        sleepHours: [8, 7.5, 8, 7, 8, 7.8, 8],
        totalCompleted: 0,
        completionHistory: [],
      },
    };

    onComplete(initialProgress);
  };

  const progressPercentage = (step / 4) * 100;

  return (
    <div className="w-full max-w-md bg-slate-950 border-2 border-slate-800 rounded-3xl p-6 shadow-2xl flex flex-col items-center">
      
      {/* Duolingo style progress bar */}
      <div className="w-full bg-slate-800 h-3 rounded-full mb-8 relative overflow-hidden border border-slate-700">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: favoriteColor }}
          initial={{ width: 0 }}
          animate={{ width: `${progressPercentage}%` }}
          transition={{ duration: 0.4 }}
        />
      </div>

      <div className="w-full min-h-[360px] flex flex-col justify-between">
        
        {step === 1 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col items-center"
          >
            <div className="w-16 h-16 bg-blue-500/20 text-blue-400 rounded-2xl flex items-center justify-center text-3xl mb-4 border-2 border-blue-500/30">
              ⚡
            </div>
            <h2 className="text-2xl font-black text-center text-slate-100 tracking-tight leading-tight mb-2 font-sans">
              ¿Cuál es tu nombre, <span className="text-yellow-400">Guerrero</span>?
            </h2>
            <p className="text-slate-400 text-sm text-center mb-6">
              Cada dios del Olimpo de la Disciplina comenzó con una simple identidad terrenal.
            </p>

            <input
              type="text"
              placeholder="Introduce tu nombre o apodo..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-900 border-2 border-slate-700 text-slate-100 placeholder-slate-500 rounded-2xl py-3.5 px-4 text-center text-lg font-bold focus:outline-none focus:border-blue-500 transition-colors"
              maxLength={18}
              autoFocus
            />

            <div className="mt-8 text-center text-xs text-slate-500 font-mono italic max-w-[280px]">
              "El principal obstáculo de la vida es la expectativa, que nos atrae al mañana y nos hace perder el hoy."
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col"
          >
            <h2 className="text-xl font-black text-center text-slate-100 tracking-tight mb-1">
              ¿Cuál es tu <span className="text-blue-400">meta de crecimiento</span>?
            </h2>
            <p className="text-slate-400 text-xs text-center mb-5">
              Tu asistente de IA adaptará tus retos y consejos a este camino sagrado.
            </p>

            <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
              {GOALS.map((g) => (
                <button
                  key={g.id}
                  onClick={() => setMainGoal(g.id)}
                  className={`w-full flex items-center p-3 rounded-2xl border-2 text-left transition-all ${
                    mainGoal === g.id
                      ? 'bg-slate-900 border-blue-500 shadow-lg shadow-blue-500/10'
                      : 'bg-slate-900/40 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <span className="text-3xl mr-4">{g.icon}</span>
                  <div>
                    <h4 className="font-bold text-slate-200 text-sm">{g.title}</h4>
                    <p className="text-slate-400 text-xs mt-0.5">{g.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col items-center"
          >
            <h2 className="text-xl font-black text-center text-slate-100 tracking-tight mb-1">
              Elige tu <span className="text-amber-400">aura protectora</span>
            </h2>
            <p className="text-slate-400 text-xs text-center mb-5">
              Este color de energía te acompañará en botones, barras e interfaces.
            </p>

            <div className="grid grid-cols-5 gap-3 w-full max-w-[280px] mb-8">
              {COLORS.map((c) => (
                <button
                  key={c.hex}
                  onClick={() => setFavoriteColor(c.hex)}
                  className="relative aspect-square rounded-2xl flex items-center justify-center transition-transform hover:scale-110 active:scale-95"
                  style={{ backgroundColor: c.hex }}
                >
                  {favoriteColor === c.hex && (
                    <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center shadow">
                      <Check className="w-4 h-4 text-slate-950 stroke-[3]" />
                    </div>
                  )}
                </button>
              ))}
            </div>

            <div
              className="text-center font-bold text-sm px-4 py-2 rounded-xl border-2 border-dashed bg-slate-900/60 transition-colors duration-300"
              style={{ borderColor: favoriteColor, color: favoriteColor }}
            >
              ¡Has canalizado el poder de la disciplina!
            </div>
          </motion.div>
        )}

        {step === 4 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col items-center"
          >
            <h2 className="text-xl font-black text-center text-slate-100 tracking-tight mb-4">
              Crea tu <span className="text-pink-400">avatar inicial</span>
            </h2>

            <div className="flex gap-6 items-center mb-4">
              {/* Avatar SVG preview in real-time */}
              <AvatarSVG
                avatar={{
                  hair,
                  hairColor,
                  shirt,
                  pants,
                  shoes,
                  accessories: [],
                  expression: 'motivated',
                  backgroundColor: 'bg-slate-900',
                }}
                size={140}
              />

              {/* Quick Customizer controls */}
              <div className="flex-1 space-y-3.5">
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Peinado</label>
                  <select
                    value={hair}
                    onChange={(e) => setHair(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs font-bold py-1.5 px-2 rounded-lg focus:outline-none"
                  >
                    {HAIRSTYLES.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Color de Pelo</label>
                  <div className="flex gap-1.5 flex-wrap">
                    {HAIR_COLORS.map((hc) => (
                      <button
                        key={hc.hex}
                        onClick={() => setHairColor(hc.hex)}
                        className={`w-5 h-5 rounded-full border ${
                          hairColor === hc.hex ? 'border-white scale-110' : 'border-slate-800'
                        }`}
                        style={{ backgroundColor: hc.hex }}
                        title={hc.name}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <p className="text-slate-500 text-[11px] text-center max-w-[280px]">
              ¡Desbloquearás capas majestuosas, coronas de oro, auras mágicas y ropajes épicos en los cofres de Gods!
            </p>
          </motion.div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3 mt-8 w-full">
          {step > 1 && (
            <button
              onClick={handleBack}
              className="px-6 py-3.5 rounded-2xl font-bold bg-slate-900 hover:bg-slate-800 text-slate-300 border-2 border-slate-800 hover:border-slate-700 transition-all text-sm active:scale-95"
            >
              Atrás
            </button>
          )}

          {step < 4 ? (
            <button
              onClick={handleNext}
              style={{ backgroundColor: favoriteColor }}
              disabled={step === 1 && !name.trim()}
              className="flex-1 py-3.5 rounded-2xl font-black text-slate-950 text-sm shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
            >
              Siguiente
              <Sparkles className="w-4 h-4 text-slate-950" />
            </button>
          ) : (
            <button
              onClick={handleFinish}
              style={{ backgroundColor: favoriteColor }}
              className="flex-1 py-3.5 rounded-2xl font-black text-slate-950 text-sm shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              ¡Ascender en Disciplina!
              <Trophy className="w-4 h-4 text-slate-950" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
