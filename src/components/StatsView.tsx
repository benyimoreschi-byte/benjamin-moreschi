import React, { useState } from 'react';
import { motion } from 'motion/react';
import { UserStats, Habit } from '../types';
import { BarChart, TrendingUp, BookOpen, Dumbbell, Moon, Plus, Check } from 'lucide-react';

interface StatsViewProps {
  stats: UserStats;
  habits: Habit[];
  onLogMetric: (type: 'study' | 'exercise' | 'sleep', value: number) => void;
  themeColor: string;
}

const WEEK_DAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

export default function StatsView({ stats, habits, onLogMetric, themeColor }: StatsViewProps) {
  const [logType, setLogType] = useState<'study' | 'exercise' | 'sleep'>('study');
  const [logValue, setLogValue] = useState<number>(30);
  const [successMsg, setSuccessMsg] = useState(false);

  // Generate simulated weekly completions
  const completionByDay = [3, 4, 2, 5, 4, 3, 4]; // Completed tasks per day
  const maxDayValue = Math.max(...completionByDay, 1);

  const handleLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (logValue <= 0) return;
    onLogMetric(logType, logValue);
    setSuccessMsg(true);
    setTimeout(() => setSuccessMsg(false), 2000);
  };

  const totalMinutes = stats.studyTime + stats.exerciseTime;
  const averageSleep = (stats.sleepHours.reduce((a, b) => a + b, 0) / Math.max(stats.sleepHours.length, 1)).toFixed(1);

  return (
    <div className="w-full space-y-6">
      
      {/* Overview Cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-3 bg-slate-900/60 border-2 border-slate-800 rounded-2xl text-center">
          <BookOpen className="w-5 h-5 text-blue-400 mx-auto mb-1" />
          <h5 className="text-[10px] font-black uppercase tracking-wider text-slate-500">Estudio</h5>
          <p className="text-sm font-black text-slate-200 mt-0.5">{stats.studyTime} min</p>
        </div>
        <div className="p-3 bg-slate-900/60 border-2 border-slate-800 rounded-2xl text-center">
          <Dumbbell className="w-5 h-5 text-red-400 mx-auto mb-1" />
          <h5 className="text-[10px] font-black uppercase tracking-wider text-slate-500">Ejercicio</h5>
          <p className="text-sm font-black text-slate-200 mt-0.5">{stats.exerciseTime} min</p>
        </div>
        <div className="p-3 bg-slate-900/60 border-2 border-slate-800 rounded-2xl text-center">
          <Moon className="w-5 h-5 text-purple-400 mx-auto mb-1" />
          <h5 className="text-[10px] font-black uppercase tracking-wider text-slate-500">Sueño Prom.</h5>
          <p className="text-sm font-black text-slate-200 mt-0.5">{averageSleep} h</p>
        </div>
      </div>

      {/* Habits Completion - Custom SVG Bar Chart */}
      <div className="p-5 bg-slate-900/60 border-2 border-slate-800 rounded-3xl">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="text-sm font-black text-slate-200 flex items-center gap-1.5">
              <BarChart className="w-4 h-4" style={{ color: themeColor }} />
              Rendimiento Semanal
            </h3>
            <p className="text-[11px] text-slate-400">Objetivos completados los últimos 7 días</p>
          </div>
          <span className="text-xs font-bold text-slate-400 bg-slate-800 px-2 py-1 rounded-lg">
            🔥 Prom: {(completionByDay.reduce((a, b) => a + b, 0) / 7).toFixed(1)} / día
          </span>
        </div>

        {/* Custom SVG Bar Chart */}
        <div className="w-full h-32 flex items-end justify-between px-2 pt-4">
          {completionByDay.map((val, idx) => {
            const heightPercent = (val / maxDayValue) * 80; // scale bars
            return (
              <div key={idx} className="flex flex-col items-center flex-1 group">
                {/* Popover count */}
                <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-slate-950 text-[10px] text-slate-300 font-bold px-1.5 py-0.5 rounded-md mb-1 border border-slate-800">
                  {val}
                </span>
                
                {/* Visual Bar */}
                <div className="w-6 bg-slate-800 rounded-t-lg overflow-hidden relative" style={{ height: '70px' }}>
                  <motion.div
                    className="absolute bottom-0 inset-x-0 rounded-t-lg"
                    style={{ backgroundColor: themeColor, height: `${heightPercent}%` }}
                    initial={{ height: 0 }}
                    animate={{ height: `${heightPercent}%` }}
                    transition={{ delay: idx * 0.05, duration: 0.6 }}
                  />
                </div>
                
                {/* Day label */}
                <span className="text-[10px] font-bold text-slate-500 mt-2 font-mono">
                  {WEEK_DAYS[idx]}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* AI Performance insight */}
      <div className="p-4 bg-slate-900/30 border-2 border-slate-800 rounded-3xl flex gap-3.5 items-center">
        <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center text-xl shrink-0">
          📈
        </div>
        <div>
          <h4 className="text-xs font-black text-slate-200">Mejora Semanal</h4>
          <p className="text-xs text-slate-400 mt-0.5">
            "Esta semana completaste un <span className="text-emerald-400 font-bold">25% más de hábitos</span> que la semana pasada. ¡Tu disciplina de deidad se está fortaleciendo!"
          </p>
        </div>
      </div>

      {/* Log Activity Form */}
      <div className="p-5 bg-slate-900/60 border-2 border-slate-800 rounded-3xl">
        <h3 className="text-sm font-black text-slate-200 mb-3 flex items-center gap-1.5">
          <Plus className="w-4 h-4 text-slate-400" />
          Registrar Esfuerzo Diario
        </h3>

        <form onSubmit={handleLogSubmit} className="space-y-4">
          {/* Selector Type */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'study', label: 'Estudio', icon: BookOpen, color: 'text-blue-400 bg-blue-500/10' },
              { id: 'exercise', label: 'Ejercicio', icon: Dumbbell, color: 'text-red-400 bg-red-500/10' },
              { id: 'sleep', label: 'Sueño', icon: Moon, color: 'text-purple-400 bg-purple-500/10' },
            ].map((type) => (
              <button
                key={type.id}
                type="button"
                onClick={() => {
                  setLogType(type.id as any);
                  setLogValue(type.id === 'sleep' ? 8 : 30);
                }}
                className={`py-2 px-3 rounded-xl border-2 flex items-center justify-center gap-1 text-xs font-bold transition-all ${
                  logType === type.id
                    ? 'border-slate-400 bg-slate-800 text-slate-200 shadow-md'
                    : 'border-slate-800/60 bg-slate-900/40 text-slate-400'
                }`}
              >
                <type.icon className="w-3.5 h-3.5" />
                {type.label}
              </button>
            ))}
          </div>

          {/* Amount slider or input */}
          <div className="bg-slate-950 p-4 rounded-2xl border-2 border-slate-800">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs font-bold text-slate-400">Cantidad</span>
              <span className="text-sm font-black text-slate-200">
                {logValue} {logType === 'sleep' ? 'Horas' : 'Minutos'}
              </span>
            </div>
            
            <input
              type="range"
              min={logType === 'sleep' ? 1 : 5}
              max={logType === 'sleep' ? 16 : 180}
              step={logType === 'sleep' ? 0.5 : 5}
              value={logValue}
              onChange={(e) => setLogValue(parseFloat(e.target.value))}
              className="w-full accent-blue-500 bg-slate-800 h-1.5 rounded-lg appearance-none cursor-pointer mt-2"
            />
          </div>

          <button
            type="submit"
            style={{ backgroundColor: themeColor }}
            className="w-full py-3 rounded-2xl text-slate-950 font-black text-xs shadow-xl active:scale-95 transition-transform flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {successMsg ? (
              <>
                <Check className="w-4 h-4 stroke-[3]" />
                ¡Registrado con Éxito!
              </>
            ) : (
              <>
                Guardar Registro
              </>
            )}
          </button>
        </form>
      </div>

    </div>
  );
}
