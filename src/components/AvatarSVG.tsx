import React from 'react';
import { motion } from 'motion/react';
import { Avatar } from '../types';

interface AvatarSVGProps {
  avatar: Avatar;
  size?: number;
  animate?: boolean;
}

export default function AvatarSVG({ avatar, size = 150, animate = true }: AvatarSVGProps) {
  const { hair, hairColor, shirt, pants, shoes, accessories, expression, backgroundColor } = avatar;

  // Render glowing aura background if any aura accessory is active
  const hasAuraBlue = accessories.includes('aura_blue');
  const hasAuraGold = accessories.includes('aura_gold');
  const hasAuraRainbow = accessories.includes('aura_rainbow');
  const hasCrown = accessories.includes('accessory_crown');
  const hasHalo = accessories.includes('accessory_halo');
  const hasWings = accessories.includes('accessory_wings');

  // Face elements depending on expression
  const renderFace = () => {
    switch (expression) {
      case 'motivated':
        return (
          <>
            {/* Eyes */}
            <circle cx="43" cy="48" r="4.5" fill="#ffffff" />
            <circle cx="57" cy="48" r="4.5" fill="#ffffff" />
            <circle cx="43" cy="48" r="2" fill="#3b82f6" />
            <circle cx="57" cy="48" r="2" fill="#3b82f6" />
            {/* Eyebrows */}
            <path d="M 38 42 Q 43 40 47 43" stroke="#2d3748" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <path d="M 62 42 Q 57 40 53 43" stroke="#2d3748" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            {/* Mouth */}
            <path d="M 44 58 Q 50 63 56 58" stroke="#1a202c" strokeWidth="3" fill="#ef4444" strokeLinecap="round" />
            {/* Blush */}
            <ellipse cx="38" cy="53" rx="3" ry="1.5" fill="#f87171" opacity="0.6" />
            <ellipse cx="62" cy="53" rx="3" ry="1.5" fill="#f87171" opacity="0.6" />
          </>
        );
      case 'focus':
        return (
          <>
            {/* Eyes */}
            <path d="M 38 48 L 46 48" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
            <path d="M 54 48 L 62 48" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
            {/* Eyebrows (Serious) */}
            <path d="M 37 43 L 47 46" stroke="#2d3748" strokeWidth="3" strokeLinecap="round" />
            <path d="M 63 43 L 53 46" stroke="#2d3748" strokeWidth="3" strokeLinecap="round" />
            {/* Mouth (Determined line) */}
            <line x1="46" y1="58" x2="54" y2="58" stroke="#1a202c" strokeWidth="2.5" strokeLinecap="round" />
          </>
        );
      case 'sleeping':
        return (
          <>
            {/* Sleeping curved eyes */}
            <path d="M 38 48 Q 42 52 46 48" stroke="#ffffff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <path d="M 54 48 Q 58 52 62 48" stroke="#ffffff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            {/* Mouth (O shape sleeping) */}
            <circle cx="50" cy="58" r="3" fill="#1a202c" />
            {/* Zzz text bubbles anim */}
            {animate && (
              <g>
                <motion.text
                  x="70"
                  y="30"
                  fill="#60a5fa"
                  fontSize="8"
                  fontFamily="monospace"
                  fontWeight="bold"
                  animate={{ y: [30, 20], opacity: [0, 1, 0] }}
                  transition={{ repeat: Infinity, duration: 2, delay: 0 }}
                >
                  z
                </motion.text>
                <motion.text
                  x="76"
                  y="22"
                  fill="#3b82f6"
                  fontSize="11"
                  fontFamily="monospace"
                  fontWeight="bold"
                  animate={{ y: [22, 10], opacity: [0, 1, 0] }}
                  transition={{ repeat: Infinity, duration: 2, delay: 0.7 }}
                >
                  Z
                </motion.text>
              </g>
            )}
          </>
        );
      case 'god-mode':
        return (
          <>
            {/* Glowing pure light eyes */}
            <ellipse cx="43" cy="48" rx="5" ry="4" fill="#fbbf24" />
            <ellipse cx="57" cy="48" rx="5" ry="4" fill="#fbbf24" />
            <ellipse cx="43" cy="48" rx="2" ry="1.5" fill="#ffffff" />
            <ellipse cx="57" cy="48" rx="2" ry="1.5" fill="#ffffff" />
            {/* Sharp Epic Eyebrows */}
            <path d="M 37 41 L 47 43" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
            <path d="M 63 41 L 53 43" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
            {/* Confident Smile */}
            <path d="M 44 57 Q 50 62 56 57" stroke="#fbbf24" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          </>
        );
      case 'neutral':
      default:
        return (
          <>
            {/* Simple dot eyes */}
            <circle cx="43" cy="48" r="3.5" fill="#1a202c" />
            <circle cx="57" cy="48" r="3.5" fill="#1a202c" />
            <circle cx="44.5" cy="46.5" r="1.2" fill="#ffffff" />
            <circle cx="58.5" cy="46.5" r="1.2" fill="#ffffff" />
            {/* Neutral smile */}
            <path d="M 44 57 Q 50 61 56 57" stroke="#1a202c" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          </>
        );
    }
  };

  // Rendering clothing
  const renderShirt = () => {
    switch (shirt) {
      case 'shirt_warrior':
        return (
          <g>
            {/* Warrior robe */}
            <path d="M 30 74 L 70 74 L 74 100 L 26 100 Z" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="2" />
            {/* Golden cross sash */}
            <path d="M 31 74 L 69 98 L 73 98 L 35 74 Z" fill="#fbbf24" />
            <path d="M 69 74 L 31 98 L 27 98 L 65 74 Z" fill="#fbbf24" />
            {/* Steel shoulder pads */}
            <path d="M 24 73 C 24 67, 33 67, 34 74 Z" fill="#94a3b8" stroke="#475569" strokeWidth="1.5" />
            <path d="M 76 73 C 76 67, 67 67, 66 74 Z" fill="#94a3b8" stroke="#475569" strokeWidth="1.5" />
          </g>
        );
      case 'shirt_godly':
        return (
          <g>
            {/* Cosmic golden breastplate */}
            <path d="M 30 74 L 70 74 L 74 100 L 26 100 Z" fill="#d97706" stroke="#fbbf24" strokeWidth="2.5" />
            {/* Glowing gem in center */}
            <polygon points="50,78 54,84 50,90 46,84" fill="#60a5fa" stroke="#ffffff" strokeWidth="1" />
            {/* Side divine engravings */}
            <path d="M 32 82 Q 40 85 40 95" stroke="#fbbf24" strokeWidth="1.5" fill="none" />
            <path d="M 68 82 Q 60 85 60 95" stroke="#fbbf24" strokeWidth="1.5" fill="none" />
          </g>
        );
      case 'shirt_robe':
        return (
          <g>
            {/* Sorcerer robe */}
            <path d="M 30 74 L 70 74 L 74 100 L 26 100 Z" fill="#6d28d9" stroke="#4c1d95" strokeWidth="2" />
            {/* Golden collar trim */}
            <path d="M 30 74 L 50 88 L 70 74" fill="none" stroke="#fbbf24" strokeWidth="2.5" />
          </g>
        );
      case 'shirt_basic':
      default:
        return (
          <g>
            {/* Simple t-shirt with logo */}
            <path d="M 30 74 L 70 74 L 74 100 L 26 100 Z" fill="#2563eb" stroke="#1d4ed8" strokeWidth="2" />
            {/* Lightning bolt / flame mini logo */}
            <path d="M 48 80 L 53 80 L 47 88 L 52 88 L 48 94" stroke="#fbbf24" strokeWidth="1.5" fill="none" />
          </g>
        );
    }
  };

  const renderPants = () => {
    switch (pants) {
      case 'pants_warrior':
        return (
          <g>
            {/* Dark metal greaves/pants */}
            <path d="M 28 100 L 72 100 L 75 125 L 63 125 L 61 106 L 50 106 L 48 106 L 37 125 L 25 125 Z" fill="#334155" stroke="#1e293b" strokeWidth="2" />
            {/* Red belt sash */}
            <rect x="27" y="100" width="46" height="5" fill="#ef4444" />
          </g>
        );
      case 'pants_godly':
        return (
          <g>
            {/* Divine white and gold wraps */}
            <path d="M 28 100 L 72 100 L 75 125 L 63 125 L 61 106 L 50 106 L 48 106 L 37 125 L 25 125 Z" fill="#f8fafc" stroke="#fbbf24" strokeWidth="2" />
            {/* Radiant gems on wraps */}
            <circle cx="34" cy="112" r="2" fill="#38bdf8" />
            <circle cx="66" cy="112" r="2" fill="#38bdf8" />
          </g>
        );
      case 'pants_basic':
      default:
        return (
          <g>
            {/* Normal denim pants */}
            <path d="M 28 100 L 72 100 L 75 125 L 63 125 L 61 106 L 50 106 L 48 106 L 37 125 L 25 125 Z" fill="#1e3a8a" stroke="#172554" strokeWidth="1.8" />
          </g>
        );
    }
  };

  const renderShoes = () => {
    switch (shoes) {
      case 'shoes_boots':
        return (
          <g>
            <path d="M 23 125 L 38 125 L 39 133 L 20 133 Z" fill="#78350f" stroke="#451a03" strokeWidth="1.5" />
            <path d="M 77 125 L 62 125 L 61 133 L 80 133 Z" fill="#78350f" stroke="#451a03" strokeWidth="1.5" />
          </g>
        );
      case 'shoes_sandals':
        return (
          <g>
            {/* Golden cloud sandals with wings */}
            <path d="M 23 125 L 38 125 L 39 131 L 20 131 Z" fill="#f59e0b" stroke="#ffffff" strokeWidth="1" />
            <path d="M 77 125 L 62 125 L 61 131 L 80 131 Z" fill="#f59e0b" stroke="#ffffff" strokeWidth="1" />
            {/* Tiny wings on shoes */}
            <path d="M 18 120 C 12 120, 15 128, 20 126 Z" fill="#ffffff" opacity="0.9" />
            <path d="M 82 120 C 88 120, 85 128, 80 126 Z" fill="#ffffff" opacity="0.9" />
          </g>
        );
      case 'shoes_basic':
      default:
        return (
          <g>
            <path d="M 23 125 L 38 125 L 39 131 L 22 131 Z" fill="#10b981" stroke="#047857" strokeWidth="1.5" />
            <path d="M 77 125 L 62 125 L 61 131 L 78 131 Z" fill="#10b981" stroke="#047857" strokeWidth="1.5" />
          </g>
        );
    }
  };

  const renderHair = () => {
    switch (hair) {
      case 'hair_spiky':
        return (
          <g fill={hairColor} stroke="#1e293b" strokeWidth="1.5">
            {/* Spiky cool hair */}
            <path d="M 28 42 L 32 25 L 39 31 L 46 15 L 50 25 L 57 15 L 61 31 L 68 25 L 72 42 L 70 48 L 30 48 Z" />
          </g>
        );
      case 'hair_long':
        return (
          <g fill={hairColor} stroke="#1e293b" strokeWidth="1.5">
            {/* Flowing long hair */}
            <path d="M 28 42 C 22 30, 78 30, 72 42 L 74 65 C 74 72, 68 70, 68 60 L 68 45 L 32 45 L 32 60 C 32 70, 26 72, 26 65 Z" />
          </g>
        );
      case 'hair_braids':
        return (
          <g fill={hairColor} stroke="#1e293b" strokeWidth="1.5">
            {/* Divine braids */}
            <path d="M 30 42 C 30 30, 70 30, 70 42 Z" />
            {/* Left braid */}
            <path d="M 28 42 Q 22 55 25 75 Q 28 85 24 95 Q 20 95 23 75 Z" />
            {/* Right braid */}
            <path d="M 72 42 Q 78 55 75 75 Q 72 85 76 95 Q 80 95 77 75 Z" />
          </g>
        );
      case 'hair_crown':
        return (
          <g fill={hairColor} stroke="#1e293b" strokeWidth="1.5">
            {/* Curly hair around crown */}
            <path d="M 28 42 C 28 35, 38 33, 44 38 C 50 33, 62 33, 72 42 L 71 49 L 29 49 Z" />
          </g>
        );
      case 'hair_default':
      default:
        return (
          <g fill={hairColor} stroke="#1e293b" strokeWidth="1.5">
            {/* Clean regular crop */}
            <path d="M 28 42 C 28 28, 72 28, 72 42 L 71 48 L 29 48 Z" />
          </g>
        );
    }
  };

  return (
    <div
      className={`relative rounded-2xl p-4 flex items-center justify-center overflow-hidden border-2 border-slate-700/50 shadow-xl transition-colors duration-500 ${backgroundColor}`}
      style={{ width: size, height: size }}
    >
      {/* Dynamic Animated Aura Glow Backgrounds */}
      {hasAuraBlue && animate && (
        <motion.div
          className="absolute inset-0 bg-blue-500/25 blur-xl rounded-full"
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
          transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
        />
      )}
      {hasAuraGold && animate && (
        <motion.div
          className="absolute inset-0 bg-yellow-500/30 blur-2xl rounded-full"
          animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0.7, 0.4] }}
          transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
        />
      )}
      {hasAuraRainbow && animate && (
        <motion.div
          className="absolute inset-0 bg-gradient-to-tr from-pink-500/20 via-blue-500/20 to-yellow-500/20 blur-2xl rounded-full"
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 6, ease: "linear" }}
        />
      )}

      {/* SVG Canvas */}
      <svg
        viewBox="0 0 100 140"
        className="w-full h-full relative z-10"
        style={{ maxWidth: '100%', maxHeight: '100%' }}
      >
        {/* Dynamic Wings Accessory */}
        {hasWings && (
          <g opacity="0.9">
            {/* Left wing */}
            <motion.path
              d="M 26 75 C 5 70, -2 40, 5 30 C 10 45, 12 60, 26 75 Z"
              fill="#ffffff"
              stroke="#cbd5e1"
              strokeWidth="1.5"
              animate={animate ? { rotate: [0, -5, 0] } : undefined}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
              style={{ transformOrigin: "26px 75px" }}
            />
            {/* Right wing */}
            <motion.path
              d="M 74 75 C 95 70, 102 40, 95 30 C 90 45, 88 60, 74 75 Z"
              fill="#ffffff"
              stroke="#cbd5e1"
              strokeWidth="1.5"
              animate={animate ? { rotate: [0, 5, 0] } : undefined}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
              style={{ transformOrigin: "74px 75px" }}
            />
          </g>
        )}

        {/* Aura Ring Particles (visual background aura rays) */}
        {hasAuraGold && animate && (
          <g opacity="0.6">
            <circle cx="50" cy="50" r="38" fill="none" stroke="#f59e0b" strokeWidth="1" strokeDasharray="4,8" />
            <motion.g animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 20, ease: "linear" }} style={{ transformOrigin: "50px 50px" }}>
              <circle cx="50" cy="12" r="1.5" fill="#fbbf24" />
              <circle cx="50" cy="88" r="1.5" fill="#fbbf24" />
              <circle cx="12" cy="50" r="1.5" fill="#fbbf24" />
              <circle cx="88" cy="50" r="1.5" fill="#fbbf24" />
            </motion.g>
          </g>
        )}

        {/* Body Base Shape */}
        <g id="body">
          {/* Shadow beneath character */}
          <ellipse cx="50" cy="132" rx="24" ry="4" fill="#000000" opacity="0.4" />

          {/* Neck */}
          <rect x="46" y="65" width="8" height="12" fill="#fed7aa" stroke="#fdba74" strokeWidth="1.5" />

          {/* Head */}
          <rect x="30" y="36" width="40" height="34" rx="10" fill="#fecdd3" stroke="#fda4af" strokeWidth="1.8" />

          {/* Ears */}
          <circle cx="28" cy="53" r="4.5" fill="#fecdd3" stroke="#fda4af" strokeWidth="1.5" />
          <circle cx="72" cy="53" r="4.5" fill="#fecdd3" stroke="#fda4af" strokeWidth="1.5" />
        </g>

        {/* Dynamic Expressions Render */}
        {renderFace()}

        {/* Hair Layer */}
        {renderHair()}

        {/* Shirt Layer */}
        {renderShirt()}

        {/* Pants Layer */}
        {renderPants()}

        {/* Shoes Layer */}
        {renderShoes()}

        {/* Crown Accessory */}
        {hasCrown && (
          <motion.g
            animate={animate ? { y: [0, -2, 0] } : undefined}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          >
            {/* Golden majestic crown */}
            <path d="M 33 34 L 30 20 L 40 26 L 50 14 L 60 26 L 70 20 L 67 34 Z" fill="#fbbf24" stroke="#d97706" strokeWidth="1.5" />
            <circle cx="50" cy="13" r="2.5" fill="#ef4444" />
            <circle cx="30" cy="19" r="1.5" fill="#3b82f6" />
            <circle cx="70" cy="19" r="1.5" fill="#3b82f6" />
          </motion.g>
        )}

        {/* Halo Accessory */}
        {hasHalo && (
          <motion.g
            animate={animate ? { y: [-2, 2, -2] } : undefined}
            transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
          >
            {/* Glowing Angel/Deity Halo */}
            <ellipse cx="50" cy="15" rx="18" ry="4" fill="none" stroke="#fbbf24" strokeWidth="3" opacity="0.9" filter="drop-shadow(0px 0px 4px #f59e0b)" />
            <ellipse cx="50" cy="15" rx="18" ry="4" fill="none" stroke="#ffffff" strokeWidth="1.2" opacity="1" />
          </motion.g>
        )}
      </svg>
    </div>
  );
}
