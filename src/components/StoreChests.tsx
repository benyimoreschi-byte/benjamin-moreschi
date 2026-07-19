import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CosmeticItem } from '../types';
import { Sparkles, Key, ShoppingBag, Coins, Gift, Check } from 'lucide-react';

interface StoreChestsProps {
  gods: number;
  unlockedItems: string[];
  onOpenChest: (item: CosmeticItem, cost: number) => void;
  themeColor: string;
}

// Pool of cool cosmetic items that can be opened in chests
export const COSMETICS_POOL: CosmeticItem[] = [
  // Hair styles
  { id: 'hair_spiky', name: 'Picos de Guerrero', category: 'hair', rarity: 'raro', cost: 150 },
  { id: 'hair_long', name: 'Melena Salvaje', category: 'hair', rarity: 'raro', cost: 150 },
  { id: 'hair_braids', name: 'Trenzas de Olimpo', category: 'hair', rarity: 'epico', cost: 300 },
  { id: 'hair_crown', name: 'Rizos Reales', category: 'hair', rarity: 'epico', cost: 300 },

  // Shirts
  { id: 'shirt_warrior', name: 'Túnica de Guerrero', category: 'shirt', rarity: 'raro', cost: 200 },
  { id: 'shirt_robe', name: 'Ropaje de Convocador', category: 'shirt', rarity: 'epico', cost: 400 },
  { id: 'shirt_godly', name: 'Coraza del Sol Invencible', category: 'shirt', rarity: 'legendario', cost: 800 },

  // Pants
  { id: 'pants_warrior', name: 'Pantalón Acorazado', category: 'pants', rarity: 'raro', cost: 150 },
  { id: 'pants_godly', name: 'Quilt Celestial', category: 'pants', rarity: 'legendario', cost: 600 },

  // Shoes
  { id: 'shoes_boots', name: 'Botas del Errante', category: 'shoes', rarity: 'raro', cost: 150 },
  { id: 'shoes_sandals', name: 'Sandalias del Mensajero Hermes', category: 'shoes', rarity: 'legendario', cost: 500 },

  // Accessories / Auras
  { id: 'aura_blue', name: 'Aura de Rayo Eléctrico', category: 'aura', rarity: 'epico', cost: 400 },
  { id: 'aura_gold', name: 'Aura de Trascendencia Solar', category: 'aura', rarity: 'legendario', cost: 800 },
  { id: 'aura_rainbow', name: 'Aura Prismática Cósmica', category: 'aura', rarity: 'deidad', cost: 1500 },
  { id: 'accessory_crown', name: 'Corona de Laurel de Oro', category: 'accessory', rarity: 'epico', cost: 500 },
  { id: 'accessory_halo', name: 'Aureola del Foco Puro', category: 'accessory', rarity: 'legendario', cost: 900 },
  { id: 'accessory_wings', name: 'Alas de Querubín de Acero', category: 'accessory', rarity: 'deidad', cost: 1600 },
];

export default function StoreChests({ gods, unlockedItems, onOpenChest, themeColor }: StoreChestsProps) {
  const [chestOpeningState, setChestOpeningState] = useState<'idle' | 'shaking' | 'reveal'>('idle');
  const [rewardItem, setRewardItem] = useState<CosmeticItem | null>(null);
  const [duplicateRefund, setDuplicateRefund] = useState(false);

  const handleOpenChest = () => {
    if (gods < 100 || chestOpeningState !== 'idle') return;

    setChestOpeningState('shaking');

    // Determine reward item with weighted rarity probability
    setTimeout(() => {
      // Shuffled selection weighted loosely by rarity
      const roll = Math.random() * 100;
      let targetRarity: 'comun' | 'raro' | 'epico' | 'legendario' | 'deidad' = 'raro';
      if (roll < 45) targetRarity = 'raro';
      else if (roll < 75) targetRarity = 'epico';
      else if (roll < 95) targetRarity = 'legendario';
      else targetRarity = 'deidad';

      const filteredPool = COSMETICS_POOL.filter((item) => item.rarity === targetRarity);
      const chosenItem = filteredPool.length > 0
        ? filteredPool[Math.floor(Math.random() * filteredPool.length)]
        : COSMETICS_POOL[Math.floor(Math.random() * COSMETICS_POOL.length)];

      const isAlreadyUnlocked = unlockedItems.includes(chosenItem.id);
      setRewardItem(chosenItem);
      setDuplicateRefund(isAlreadyUnlocked);
      setChestOpeningState('reveal');

      // Sync state back with the parent handler
      onOpenChest(chosenItem, 100);
    }, 1600);
  };

  const closeReveal = () => {
    setChestOpeningState('idle');
    setRewardItem(null);
    setDuplicateRefund(false);
  };

  const getRarityClass = (rarity: string) => {
    switch (rarity) {
      case 'deidad':
        return { text: 'text-pink-400', border: 'border-pink-500/50', bg: 'bg-pink-950/25', name: 'Deidad Creadora' };
      case 'legendario':
        return { text: 'text-amber-400', border: 'border-amber-500/50', bg: 'bg-amber-950/25', name: 'Mítico/Legendario' };
      case 'epico':
        return { text: 'text-purple-400', border: 'border-purple-500/50', bg: 'bg-purple-950/25', name: 'Épico Divino' };
      case 'raro':
      default:
        return { text: 'text-blue-400', border: 'border-blue-500/50', bg: 'bg-blue-950/25', name: 'Guerrero Raro' };
    }
  };

  return (
    <div className="w-full space-y-6">
      
      {/* Economy Overview */}
      <div className="flex justify-between items-center bg-slate-900/60 border-2 border-slate-800 p-4 rounded-2xl">
        <div className="flex items-center gap-2">
          <Coins className="w-5 h-5 text-yellow-400" />
          <div>
            <h4 className="text-xs font-black text-slate-300">Tus Ofrendas Divine</h4>
            <p className="text-sm font-black text-yellow-400 mt-0.5">{gods} Gods</p>
          </div>
        </div>
        <div className="text-[10px] font-bold text-slate-500 font-mono">100 GODS POR COFRE</div>
      </div>

      {/* Chest Opening Stage */}
      <div className="p-6 bg-slate-900/40 border-2 border-slate-800 rounded-3xl flex flex-col items-center relative overflow-hidden min-h-[300px] justify-center">
        
        {chestOpeningState === 'idle' && (
          <div className="text-center space-y-4">
            {/* Massive Chest Icon */}
            <motion.div
              className="text-7xl cursor-pointer filter drop-shadow-[0px_0px_20px_rgba(251,191,36,0.2)] select-none"
              whileHover={{ scale: 1.05 }}
              onClick={handleOpenChest}
            >
              📦
            </motion.div>
            <div>
              <h3 className="text-sm font-black text-slate-200">Cofre Cósmico de Gods</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-[260px] mx-auto">
                Desbloquea peinados, auras divinas, alas, coronas y vestimenta del panteón para personalizar tu personaje.
              </p>
            </div>

            <button
              onClick={handleOpenChest}
              disabled={gods < 100}
              style={{ backgroundColor: gods >= 100 ? themeColor : undefined }}
              className="px-6 py-3 rounded-2xl text-slate-950 font-black text-xs shadow-lg transition-all active:scale-95 disabled:opacity-40 disabled:bg-slate-800 disabled:text-slate-500 cursor-pointer flex items-center justify-center gap-1.5 mx-auto"
            >
              <Key className="w-4 h-4 stroke-[3]" />
              Abrir Cofre (100 Gods)
            </button>
          </div>
        )}

        {chestOpeningState === 'shaking' && (
          <div className="text-center space-y-4">
            <motion.div
              className="text-7xl select-none"
              animate={{
                rotate: [-4, 4, -4, 4, 0, -6, 6, 0],
                y: [0, -5, 0, -5, 0, -8, 0],
              }}
              transition={{
                duration: 1.4,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              📦
            </motion.div>
            <div>
              <h3 className="text-sm font-black text-yellow-400 animate-pulse flex items-center gap-1 justify-center">
                <Sparkles className="w-4 h-4 animate-spin text-yellow-400" />
                Invocando recompensa celestial...
              </h3>
              <p className="text-xs text-slate-400 mt-1 font-mono">El oráculo baraja los hilos cósmicos...</p>
            </div>
          </div>
        )}

        {chestOpeningState === 'reveal' && rewardItem && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center space-y-4 w-full max-w-[280px]"
          >
            {/* Glowing item wrapper card */}
            <div className={`p-4 border-2 rounded-2xl ${getRarityClass(rewardItem.rarity).border} ${getRarityClass(rewardItem.rarity).bg} relative overflow-hidden shadow-2xl`}>
              <span className="text-5xl block mb-2">
                {rewardItem.category === 'hair' ? '💇' : rewardItem.category === 'shirt' ? '👕' : rewardItem.category === 'pants' ? '👖' : rewardItem.category === 'shoes' ? '👟' : '✨'}
              </span>
              
              <h4 className={`text-sm font-black ${getRarityClass(rewardItem.rarity).text}`}>{rewardItem.name}</h4>
              <p className="text-[10px] font-bold text-slate-500 font-mono uppercase tracking-wider mt-1">
                {getRarityClass(rewardItem.rarity).name}
              </p>

              {duplicateRefund && (
                <div className="mt-3 text-[10px] text-yellow-500 font-black bg-yellow-500/10 border border-yellow-500/20 py-1 px-2 rounded-lg">
                  ¡Duplicado! Reembolsado +40 Gods
                </div>
              )}
            </div>

            <button
              onClick={closeReveal}
              style={{ backgroundColor: themeColor }}
              className="w-full py-2.5 rounded-xl text-slate-950 font-black text-xs active:scale-95 transition-transform"
            >
              Recibir Recompensa
            </button>
          </motion.div>
        )}

      </div>

      {/* Item Pool Previews */}
      <div className="space-y-3">
        <h4 className="text-xs font-black text-slate-300 flex items-center gap-1">
          <ShoppingBag className="w-4 h-4 text-slate-400" />
          Cosas que puedes encontrar en el cofre:
        </h4>
        <div className="grid grid-cols-2 gap-2 max-h-[200px] overflow-y-auto pr-1">
          {COSMETICS_POOL.slice(0, 10).map((item) => (
            <div
              key={item.id}
              className="p-2.5 bg-slate-900/60 border border-slate-800/80 rounded-xl flex items-center gap-2.5 justify-between"
            >
              <div className="flex items-center gap-2">
                <span className="text-lg">
                  {item.category === 'hair' ? '💇' : item.category === 'shirt' ? '👕' : item.category === 'accessory' ? '👑' : '✨'}
                </span>
                <div>
                  <h5 className="text-[11px] font-bold text-slate-200 truncate max-w-[100px]">{item.name}</h5>
                  <p className={`text-[9px] font-bold font-mono uppercase ${getRarityClass(item.rarity).text}`}>
                    {item.rarity}
                  </p>
                </div>
              </div>
              
              {unlockedItems.includes(item.id) && (
                <span className="p-0.5 bg-emerald-500/20 text-emerald-400 rounded-md text-[9px] font-black uppercase">
                  Tuyo
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
