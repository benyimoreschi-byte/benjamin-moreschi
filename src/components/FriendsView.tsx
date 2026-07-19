import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Friend, UserProgress } from '../types';
import AvatarSVG from './AvatarSVG';
import { Users, Trophy, UserPlus, Swords, Coins, Check } from 'lucide-react';

interface FriendsViewProps {
  userProgress: UserProgress;
  onAddFriend: (friend: Friend) => void;
  onWagerChallenge: (wagerAmount: number, description: string) => void;
  themeColor: string;
}

export default function FriendsView({ userProgress, onAddFriend, onWagerChallenge, themeColor }: FriendsViewProps) {
  const [newFriendName, setNewFriendName] = useState('');
  const [wagerAmount, setWagerAmount] = useState(50);
  const [wagerDesc, setWagerDesc] = useState('Estudiar matemáticas hoy');
  const [activeSubTab, setActiveSubTab] = useState<'ranking' | 'duelos'>('ranking');
  const [successMsg, setSuccessMsg] = useState('');

  // Assemble the private ranking list dynamically
  const userAsFriend: Friend = {
    id: 'user',
    name: `Tú (${userProgress.name})`,
    rank: userProgress.rank,
    level: userProgress.level,
    xp: userProgress.xp,
    avatar: userProgress.avatar,
    streak: Math.max(...userProgress.habits.map((h) => h.streak), 0),
    completedToday: userProgress.habits.some((h) => h.lastCompletedDate === new Date().toISOString().split('T')[0]),
    weeklyCompleted: userProgress.habits.reduce((acc, h) => acc + h.history.length, 0),
  };

  const allLeaderboard: Friend[] = [userAsFriend, ...userProgress.friends].sort((a, b) => b.xp - a.xp);

  const handleAddFriendSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFriendName.trim()) return;

    // Generate randomized avatar cosmetics
    const randomHair = ['hair_spiky', 'hair_long', 'hair_braids', 'hair_default'][Math.floor(Math.random() * 4)];
    const randomHairColor = ['#1e293b', '#b45309', '#fbbf24', '#ef4444', '#3b82f6'][Math.floor(Math.random() * 5)];
    const randomShirt = ['shirt_basic', 'shirt_warrior', 'shirt_robe'][Math.floor(Math.random() * 3)];
    const randomPants = ['pants_basic', 'pants_warrior'][Math.floor(Math.random() * 2)];
    const randomShoes = ['shoes_basic', 'shoes_boots'][Math.floor(Math.random() * 2)];
    const randomRank = ['Humano', 'Aprendiz', 'Guerrero', 'Campeón'][Math.floor(Math.random() * 4)] as any;

    const generatedFriend: Friend = {
      id: `f_${Date.now()}`,
      name: newFriendName.trim(),
      rank: randomRank,
      level: Math.floor(Math.random() * 6) + 1,
      xp: Math.floor(Math.random() * 200) + 20,
      avatar: {
        hair: randomHair,
        hairColor: randomHairColor,
        shirt: randomShirt,
        pants: randomPants,
        shoes: randomShoes,
        accessories: [],
        expression: 'neutral',
        backgroundColor: 'bg-slate-900',
      },
      streak: Math.floor(Math.random() * 5) + 1,
      completedToday: Math.random() > 0.4,
      weeklyCompleted: Math.floor(Math.random() * 8) + 1,
    };

    onAddFriend(generatedFriend);
    setNewFriendName('');
    setSuccessMsg(`¡Añadido ${generatedFriend.name} a tu Panteón Privado!`);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleCreateWager = (e: React.FormEvent) => {
    e.preventDefault();
    if (wagerAmount <= 0 || userProgress.gods < wagerAmount) return;
    onWagerChallenge(wagerAmount, wagerDesc);
    setSuccessMsg(`¡Duelo celestial iniciado! Meta: ${wagerDesc} por ${wagerAmount} Gods.`);
    setTimeout(() => setSuccessMsg(''), 3500);
  };

  return (
    <div className="w-full space-y-5">
      
      {/* Sub Tabs */}
      <div className="grid grid-cols-2 border-b border-slate-900 bg-slate-900/20 p-1 rounded-xl">
        <button
          onClick={() => setActiveSubTab('ranking')}
          className={`py-1.5 px-3 rounded-lg font-black text-xs transition-all flex items-center justify-center gap-1 ${
            activeSubTab === 'ranking'
              ? 'bg-slate-800 text-slate-100'
              : 'text-slate-400 hover:text-slate-300'
          }`}
        >
          <Trophy className="w-3.5 h-3.5 text-yellow-400" />
          Panteón Leaderboard
        </button>
        <button
          onClick={() => setActiveSubTab('duelos')}
          className={`py-1.5 px-3 rounded-lg font-black text-xs transition-all flex items-center justify-center gap-1 ${
            activeSubTab === 'duelos'
              ? 'bg-slate-800 text-slate-100'
              : 'text-slate-400 hover:text-slate-300'
          }`}
        >
          <Swords className="w-3.5 h-3.5 text-red-400" />
          Duelos de Dioses
        </button>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold text-xs rounded-xl text-center">
          {successMsg}
        </div>
      )}

      {activeSubTab === 'ranking' ? (
        <div className="space-y-4">
          
          {/* Add Friend Row Inline */}
          <form onSubmit={handleAddFriendSubmit} className="flex gap-2 p-3 bg-slate-900/40 border-2 border-slate-800 rounded-2xl items-center">
            <UserPlus className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              placeholder="Añadir rival de disciplina..."
              value={newFriendName}
              onChange={(e) => setNewFriendName(e.target.value)}
              className="flex-1 bg-transparent text-slate-100 placeholder-slate-500 focus:outline-none text-xs font-bold"
              maxLength={15}
            />
            <button
              type="submit"
              style={{ backgroundColor: themeColor }}
              className="px-3 py-1.5 rounded-xl text-slate-950 font-black text-[10px] uppercase shadow hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              Invocar
            </button>
          </form>

          {/* Ranking List */}
          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
            {allLeaderboard.map((f, idx) => (
              <div
                key={f.id}
                className={`p-3.5 rounded-2xl border-2 flex items-center justify-between transition-colors ${
                  f.id === 'user'
                    ? 'bg-slate-900/80 border-slate-700 shadow-md'
                    : 'bg-slate-900/40 border-slate-800/80'
                }`}
              >
                <div className="flex items-center gap-3">
                  {/* Position number */}
                  <span className={`w-5 text-center font-black text-xs font-mono ${
                    idx === 0 ? 'text-yellow-400 text-sm' : idx === 1 ? 'text-slate-400' : idx === 2 ? 'text-amber-600' : 'text-slate-500'
                  }`}>
                    {idx + 1}
                  </span>

                  {/* Tiny Avatar SVG Preview */}
                  <AvatarSVG avatar={f.avatar} size={42} animate={false} />

                  <div>
                    <h5 className="text-xs font-black text-slate-200">
                      {f.name} {f.id === 'user' && '👑'}
                    </h5>
                    <p className="text-[10px] text-slate-500 font-bold mt-0.5">
                      Rango {f.rank} · Niv. {f.level}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] font-bold text-yellow-500 flex items-center justify-end gap-0.5 font-mono">
                    🔥 {f.streak} días
                  </span>
                  <span className="text-xs font-black text-slate-300 block mt-0.5 font-mono">
                    {f.xp} XP
                  </span>
                </div>
              </div>
            ))}
          </div>

        </div>
      ) : (
        <div className="space-y-4">
          
          <div className="p-4 bg-slate-900/40 border-2 border-slate-800 rounded-3xl text-center max-w-[280px] mx-auto">
            <h4 className="text-xs font-black text-slate-200">Wager Duel: Apuesta de Disciplina</h4>
            <p className="text-[11px] text-slate-400 mt-1">
              Desafía a tus compañeros apostando Gods. Si completas tu objetivo seleccionado hoy, ¡te llevas el pozo duplicado!
            </p>
          </div>

          <form onSubmit={handleCreateWager} className="p-4 bg-slate-900/60 border-2 border-slate-800 rounded-3xl space-y-4">
            
            {/* Wager Objective description */}
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 font-mono">¿Qué meta vas a cumplir hoy?</label>
              <input
                type="text"
                value={wagerDesc}
                onChange={(e) => setWagerDesc(e.target.value)}
                placeholder="Ej. Entrenar 30 mins, Leer 10 páginas..."
                className="w-full bg-slate-950 border-2 border-slate-800 text-slate-100 py-2 px-3 rounded-xl focus:outline-none text-xs font-bold"
              />
            </div>

            {/* Wager amount */}
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 font-mono">Monto de la Apuesta:</label>
                <span className="text-xs font-black text-yellow-500 font-mono flex items-center gap-0.5">
                  <Coins className="w-3.5 h-3.5" />
                  {wagerAmount} Gods
                </span>
              </div>
              <input
                type="range"
                min={20}
                max={Math.min(userProgress.gods, 200)}
                step={10}
                value={wagerAmount}
                disabled={userProgress.gods < 20}
                onChange={(e) => setWagerAmount(parseInt(e.target.value))}
                className="w-full accent-yellow-500 bg-slate-800 h-1 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <button
              type="submit"
              disabled={userProgress.gods < wagerAmount || wagerAmount <= 0}
              style={{ backgroundColor: userProgress.gods >= wagerAmount ? themeColor : undefined }}
              className="w-full py-2.5 rounded-xl text-slate-950 font-black text-xs bg-slate-800 flex items-center justify-center gap-1 disabled:opacity-40 disabled:pointer-events-none active:scale-98 transition-all cursor-pointer"
            >
              Iniciar Desafío Celestial
            </button>
          </form>

        </div>
      )}

    </div>
  );
}
