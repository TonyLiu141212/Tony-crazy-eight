import React from 'react';
import { Card as CardType, Suit } from '../types';
import { getSuitSymbol, getSuitColor } from '../constants';
import { motion } from 'motion/react';

interface CardProps {
  card: CardType;
  isFaceDown?: boolean;
  onClick?: () => void;
  isPlayable?: boolean;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ 
  card, 
  isFaceDown = false, 
  onClick, 
  isPlayable = false,
  className = ""
}) => {
  const symbol = getSuitSymbol(card.suit);
  const colorClass = getSuitColor(card.suit);

  if (isFaceDown) {
    return (
      <motion.div
        layout
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className={`relative w-16 h-24 sm:w-24 sm:h-36 bg-indigo-800 rounded-lg border-2 border-white/20 shadow-lg flex items-center justify-center overflow-hidden ${className}`}
      >
        <div className="absolute inset-0 opacity-10 flex flex-wrap gap-1 p-1">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="w-2 h-2 bg-white rounded-full" />
          ))}
        </div>
        <div className="w-10 h-16 sm:w-16 sm:h-24 border border-white/20 rounded flex items-center justify-center">
          <div className="text-white/30 text-2xl font-bold">T</div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      layout
      initial={{ scale: 0.8, opacity: 0, y: 20 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      whileHover={onClick && isPlayable ? { y: -10, scale: 1.05 } : {}}
      onClick={isPlayable ? onClick : undefined}
      className={`relative w-16 h-24 sm:w-24 sm:h-36 bg-white rounded-lg border-2 shadow-xl flex flex-col p-1 sm:p-2 cursor-pointer select-none transition-colors
        ${isPlayable ? 'border-emerald-400 ring-2 ring-emerald-400/20' : 'border-zinc-200'}
        ${!isPlayable && onClick ? 'opacity-60 grayscale-[0.5]' : ''}
        ${className}
      `}
    >
      <div className={`flex flex-col items-start leading-none ${colorClass}`}>
        <span className="text-sm sm:text-lg font-bold">{card.rank}</span>
        <span className="text-xs sm:text-sm">{symbol}</span>
      </div>
      
      <div className={`flex-1 flex items-center justify-center text-2xl sm:text-4xl ${colorClass}`}>
        {symbol}
      </div>

      <div className={`flex flex-col items-end leading-none rotate-180 ${colorClass}`}>
        <span className="text-sm sm:text-lg font-bold">{card.rank}</span>
        <span className="text-xs sm:text-sm">{symbol}</span>
      </div>
    </motion.div>
  );
};
