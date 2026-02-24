/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCrazyEights } from './hooks/useCrazyEights';
import { Card } from './components/Card';
import { SuitPicker } from './components/SuitPicker';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, RotateCcw, Info, User, Cpu, Layers } from 'lucide-react';
import { isPlayable, getSuitSymbol, getSuitColor } from './constants';

export default function App() {
  const { state, playCard, drawCard, selectSuit, restartGame } = useCrazyEights();

  const topDiscard = state.discardPile[state.discardPile.length - 1];

  return (
    <div className="min-h-screen bg-[#1a2e1a] text-white font-sans selection:bg-emerald-500/30 overflow-hidden flex flex-col">
      {/* Header */}
      <header className="p-4 flex justify-between items-center border-b border-white/10 bg-black/20 backdrop-blur-md z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-900/20">
            <span className="text-xl font-bold">8</span>
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">Tony's Crazy 8s</h1>
            <p className="text-[10px] uppercase tracking-widest text-emerald-400/70 font-semibold">Standard Edition</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-full border border-white/10">
            <Layers size={14} className="text-emerald-400" />
            <span className="text-xs font-medium">{state.deck.length} Cards Left</span>
          </div>
          <button 
            onClick={restartGame}
            className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/70 hover:text-white"
            title="Restart Game"
          >
            <RotateCcw size={20} />
          </button>
        </div>
      </header>

      {/* Game Board */}
      <main className="flex-1 relative flex flex-col p-4 sm:p-8 max-w-7xl mx-auto w-full">
        
        {/* AI Hand */}
        <section className="flex flex-col items-center gap-2 mb-8">
          <div className="flex items-center gap-2 text-white/50 mb-2">
            <Cpu size={16} />
            <span className="text-xs font-bold uppercase tracking-widest">Opponent (AI)</span>
            <span className="ml-2 px-2 py-0.5 bg-white/10 rounded text-[10px]">{state.aiHand.length} cards</span>
          </div>
          <div className="flex -space-x-8 sm:-space-x-12">
            {state.aiHand.map((card, i) => (
              <Card key={card.id} card={card} isFaceDown className="z-0 hover:z-10 transition-[z-index]" />
            ))}
          </div>
        </section>

        {/* Center Area: Deck and Discard */}
        <section className="flex-1 flex items-center justify-center gap-8 sm:gap-16 my-4">
          {/* Draw Pile */}
          <div className="flex flex-col items-center gap-3">
            <div className="relative group">
              {state.deck.length > 0 ? (
                <button 
                  onClick={drawCard}
                  disabled={state.turn !== 'player' || state.status !== 'playing'}
                  className="relative transition-transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {/* Stack effect */}
                  <div className="absolute inset-0 translate-x-1 translate-y-1 bg-indigo-900 rounded-lg border-2 border-white/10 -z-10" />
                  <div className="absolute inset-0 translate-x-2 translate-y-2 bg-indigo-950 rounded-lg border-2 border-white/10 -z-20" />
                  <Card card={state.deck[0]} isFaceDown />
                </button>
              ) : (
                <div className="w-16 h-24 sm:w-24 sm:h-36 rounded-lg border-2 border-dashed border-white/20 flex items-center justify-center text-white/20">
                  Empty
                </div>
              )}
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-white/30">Draw Pile</span>
          </div>

          {/* Discard Pile */}
          <div className="flex flex-col items-center gap-3">
            <div className="relative">
              <AnimatePresence mode="popLayout">
                <Card 
                  key={topDiscard.id} 
                  card={topDiscard} 
                  className="shadow-2xl shadow-black/40"
                />
              </AnimatePresence>
              
              {/* Current Suit Indicator (for 8s) */}
              {state.currentRank === '8' && (
                <motion.div 
                  initial={{ scale: 0, rotate: -45 }}
                  animate={{ scale: 1, rotate: 0 }}
                  className="absolute -top-4 -right-4 w-10 h-10 sm:w-12 sm:h-12 bg-white rounded-full shadow-lg flex items-center justify-center border-2 border-emerald-500"
                >
                  <span className={`text-xl sm:text-2xl ${getSuitColor(state.currentSuit)}`}>
                    {getSuitSymbol(state.currentSuit)}
                  </span>
                </motion.div>
              )}
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-white/30">Discard Pile</span>
          </div>
        </section>

        {/* Status Message */}
        <div className="text-center mb-8">
          <motion.p 
            key={state.lastAction}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`text-sm sm:text-base font-medium ${state.turn === 'player' ? 'text-emerald-400' : 'text-white/70'}`}
          >
            {state.lastAction}
          </motion.p>
        </div>

        {/* Player Hand */}
        <section className="flex flex-col items-center gap-4">
          <div className="flex items-center gap-2 text-white/50">
            <User size={16} />
            <span className="text-xs font-bold uppercase tracking-widest">Your Hand</span>
            <span className="ml-2 px-2 py-0.5 bg-white/10 rounded text-[10px]">{state.playerHand.length} cards</span>
          </div>
          
          <div className="flex flex-wrap justify-center gap-2 sm:gap-4 max-w-full px-4">
            {state.playerHand.map((card) => (
              <Card 
                key={card.id} 
                card={card} 
                isPlayable={state.turn === 'player' && state.status === 'playing' && isPlayable(card, state.currentSuit, state.currentRank)}
                onClick={() => playCard(card)}
              />
            ))}
          </div>
        </section>
      </main>

      {/* Modals */}
      <AnimatePresence>
        {state.status === 'waiting_for_suit' && (
          <SuitPicker onSelect={selectSuit} />
        )}

        {(state.status === 'won' || state.status === 'lost') && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              className="bg-zinc-900 border border-white/10 p-8 sm:p-12 rounded-[2rem] shadow-2xl max-w-md w-full text-center"
            >
              <div className={`w-20 h-20 mx-auto rounded-3xl flex items-center justify-center mb-6 ${state.status === 'won' ? 'bg-emerald-500 shadow-lg shadow-emerald-500/20' : 'bg-red-500 shadow-lg shadow-red-500/20'}`}>
                {state.status === 'won' ? <Trophy size={40} /> : <Info size={40} />}
              </div>
              <h2 className="text-3xl font-bold mb-2">
                {state.status === 'won' ? 'Victory!' : 'Game Over'}
              </h2>
              <p className="text-zinc-400 mb-8">
                {state.status === 'won' 
                  ? 'You cleared all your cards and mastered the game!' 
                  : 'The AI was faster this time. Want to try again?'}
              </p>
              <button 
                onClick={restartGame}
                className="w-full py-4 bg-white text-black font-bold rounded-2xl hover:bg-emerald-400 transition-colors flex items-center justify-center gap-2"
              >
                <RotateCcw size={20} />
                Play Again
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer Info */}
      <footer className="p-4 text-center text-[10px] text-white/20 uppercase tracking-[0.2em] font-medium">
        Crazy Eights • Built with React & Tailwind
      </footer>
    </div>
  );
}
