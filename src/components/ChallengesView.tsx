import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Challenge } from '../types';
import { Award, CheckCircle, Gift, Compass, Flame } from 'lucide-react';

interface ChallengesViewProps {
  challenges: Challenge[];
  onClaimChallenge: (id: string) => void;
  onRefreshDailyChallenges: () => void;
  refreshing: boolean;
  themeColor: string;
}

export default function ChallengesView({ challenges, onClaimChallenge, onRefreshDailyChallenges, refreshing, themeColor }: ChallengesViewProps) {
  
  const getBadgeClass = (type: string) => {
    switch (type) {
      case 'especial':
        return 'bg-pink-500/10 text-pink-400 border-pink-500/20';
      case 'semanal':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'diario':
      default:
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
    }
  };

  return (
    <div className="w-full space-y-4">
      
      {/* Header and refresh */}
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-xl font-black text-slate-100 tracking-tight flex items-center gap-1.5">
            <Award className="w-5 h-5 text-yellow-400" />
            Retos Celestes
          </h2>
          <p className="text-xs text-slate-400">Demuestra tu temple y reclama ofrendas cósmicas.</p>
        </div>
        <button
          onClick={onRefreshDailyChallenges}
          disabled={refreshing}
          className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 text-xs font-bold flex items-center gap-1 cursor-pointer"
        >
          {refreshing ? 'Generando...' : 'Pedir Retos IA 🔮'}
        </button>
      </div>

      <div className="space-y-3">
        {challenges.map((c) => {
          const isDone = c.currentCount >= c.targetCount;
          const progressPercent = Math.min((c.currentCount / c.targetCount) * 100, 100);

          return (
            <div
              key={c.id}
              className={`p-4 bg-slate-900/60 border-2 rounded-2xl flex flex-col justify-between transition-all ${
                c.claimed
                  ? 'border-slate-800/40 opacity-60'
                  : isDone
                  ? 'border-emerald-500/50 bg-emerald-950/5'
                  : 'border-slate-800 hover:border-slate-750'
              }`}
            >
              <div className="flex justify-between items-start mb-2.5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider border ${getBadgeClass(c.type)}`}>
                      {c.type === 'diario' ? 'Diario' : c.type === 'semanal' ? 'Semanal' : 'Especial'}
                    </span>
                    <h4 className="font-black text-slate-200 text-sm">{c.title}</h4>
                  </div>
                  <p className="text-slate-400 text-xs mt-1 leading-relaxed">{c.description}</p>
                </div>
                
                {/* Visual state icon */}
                {c.claimed ? (
                  <CheckCircle className="w-5 h-5 text-emerald-400 fill-emerald-500/10 shrink-0" />
                ) : isDone ? (
                  <Gift className="w-5 h-5 text-yellow-400 animate-bounce shrink-0" />
                ) : (
                  <Compass className="w-5 h-5 text-slate-500 shrink-0" />
                )}
              </div>

              {/* Progress Bar & Rewards */}
              <div className="space-y-2.5 mt-2">
                <div className="flex justify-between items-center text-[10px] font-mono font-bold text-slate-500">
                  <span>Progreso</span>
                  <span>{c.currentCount} / {c.targetCount}</span>
                </div>
                
                {/* Horizontal Bar */}
                <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-900">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${progressPercent}%`,
                      backgroundColor: c.claimed ? '#475569' : isDone ? '#10b981' : themeColor,
                    }}
                  />
                </div>

                {/* Rewards and claim triggers */}
                <div className="flex justify-between items-center pt-1">
                  <div className="flex gap-2 text-[10px] font-mono font-bold text-slate-400">
                    <span className="text-yellow-500 flex items-center gap-0.5">🪙 {c.rewardGods} Gods</span>
                    <span className="text-blue-400 flex items-center gap-0.5">⭐ {c.rewardXp} XP</span>
                    {c.rewardChest && <span className="text-purple-400 flex items-center gap-0.5">📦 Cofre</span>}
                  </div>

                  {!c.claimed && isDone && (
                    <button
                      onClick={() => onClaimChallenge(c.id)}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-[10px] uppercase tracking-wider shadow-lg shadow-emerald-500/10 active:scale-95 transition-all cursor-pointer"
                    >
                      Reclamar
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}
