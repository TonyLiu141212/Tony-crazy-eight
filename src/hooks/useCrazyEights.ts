import { useState, useEffect, useCallback } from 'react';
import { Card, GameState, Suit, Rank, GameStatus } from '../types';
import { createDeck, isPlayable, shuffle } from '../constants';

export const useCrazyEights = () => {
  const [state, setState] = useState<GameState>(() => {
    const deck = createDeck();
    const playerHand = deck.splice(0, 10);
    const aiHand = deck.splice(0, 10);
    
    // Ensure the first discard is not an 8 for simplicity, or just handle it
    let firstDiscard = deck.pop()!;
    while (firstDiscard.rank === '8') {
      deck.unshift(firstDiscard);
      shuffle(deck);
      firstDiscard = deck.pop()!;
    }

    return {
      deck,
      playerHand,
      aiHand,
      discardPile: [firstDiscard],
      currentSuit: firstDiscard.suit,
      currentRank: firstDiscard.rank,
      turn: 'player',
      status: 'playing',
      lastAction: 'Game started! Your turn.',
    };
  });

  const [pendingEight, setPendingEight] = useState<Card | null>(null);

  const checkWinCondition = useCallback((newState: GameState) => {
    if (newState.playerHand.length === 0) {
      return { ...newState, status: 'won' as GameStatus, lastAction: 'Congratulations! You won!' };
    }
    if (newState.aiHand.length === 0) {
      return { ...newState, status: 'lost' as GameStatus, lastAction: 'AI won! Better luck next time.' };
    }
    return newState;
  }, []);

  const drawCard = useCallback(() => {
    if (state.status !== 'playing' || state.turn !== 'player') return;

    setState(prev => {
      if (prev.deck.length === 0) {
        // If deck is empty, skip turn
        return {
          ...prev,
          turn: 'ai',
          lastAction: 'Deck empty! Skipping to AI turn.'
        };
      }

      const newDeck = [...prev.deck];
      const drawnCard = newDeck.pop()!;
      const newHand = [...prev.playerHand, drawnCard];

      return {
        ...prev,
        deck: newDeck,
        playerHand: newHand,
        turn: 'ai',
        lastAction: `You drew a ${drawnCard.rank} of ${drawnCard.suit}.`
      };
    });
  }, [state.status, state.turn]);

  const playCard = useCallback((card: Card) => {
    if (state.status !== 'playing' || state.turn !== 'player') return;
    if (!isPlayable(card, state.currentSuit, state.currentRank)) return;

    if (card.rank === '8') {
      setPendingEight(card);
      setState(prev => ({ ...prev, status: 'waiting_for_suit' }));
      return;
    }

    setState(prev => {
      const newHand = prev.playerHand.filter(c => c.id !== card.id);
      const newState: GameState = {
        ...prev,
        playerHand: newHand,
        discardPile: [...prev.discardPile, card],
        currentSuit: card.suit,
        currentRank: card.rank,
        turn: 'ai',
        lastAction: `You played ${card.rank} of ${card.suit}.`
      };
      return checkWinCondition(newState);
    });
  }, [state, checkWinCondition]);

  const selectSuit = (suit: Suit) => {
    if (!pendingEight) return;

    setState(prev => {
      const newHand = prev.playerHand.filter(c => c.id !== pendingEight.id);
      const newState: GameState = {
        ...prev,
        playerHand: newHand,
        discardPile: [...prev.discardPile, pendingEight],
        currentSuit: suit,
        currentRank: '8',
        turn: 'ai',
        status: 'playing',
        lastAction: `You played an 8 and chose ${suit}.`
      };
      setPendingEight(null);
      return checkWinCondition(newState);
    });
  };

  // AI Logic
  useEffect(() => {
    if (state.status === 'playing' && state.turn === 'ai') {
      const timer = setTimeout(() => {
        setState(prev => {
          // Find playable cards
          const playable = prev.aiHand.filter(c => isPlayable(c, prev.currentSuit, prev.currentRank));
          
          if (playable.length > 0) {
            // Strategy: play non-8s first
            const nonEights = playable.filter(c => c.rank !== '8');
            const cardToPlay = nonEights.length > 0 
              ? nonEights[Math.floor(Math.random() * nonEights.length)]
              : playable[0];

            const newHand = prev.aiHand.filter(c => c.id !== cardToPlay.id);
            
            let nextSuit = cardToPlay.suit;
            let actionText = `AI played ${cardToPlay.rank} of ${cardToPlay.suit}.`;

            if (cardToPlay.rank === '8') {
              // AI picks its most frequent suit
              const suitCounts: Record<Suit, number> = { hearts: 0, diamonds: 0, clubs: 0, spades: 0 };
              newHand.forEach(c => suitCounts[c.suit]++);
              nextSuit = (Object.keys(suitCounts) as Suit[]).reduce((a, b) => suitCounts[a] > suitCounts[b] ? a : b);
              actionText = `AI played an 8 and chose ${nextSuit}.`;
            }

            const newState: GameState = {
              ...prev,
              aiHand: newHand,
              discardPile: [...prev.discardPile, cardToPlay],
              currentSuit: nextSuit,
              currentRank: cardToPlay.rank,
              turn: 'player',
              lastAction: actionText
            };
            return checkWinCondition(newState);
          } else {
            // Draw
            if (prev.deck.length > 0) {
              const newDeck = [...prev.deck];
              const drawn = newDeck.pop()!;
              return {
                ...prev,
                deck: newDeck,
                aiHand: [...prev.aiHand, drawn],
                turn: 'player',
                lastAction: 'AI had no moves and drew a card.'
              };
            } else {
              return {
                ...prev,
                turn: 'player',
                lastAction: 'AI had no moves and deck is empty. Your turn.'
              };
            }
          }
        });
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [state.turn, state.status, checkWinCondition]);

  const restartGame = useCallback(() => {
    const deck = createDeck();
    const playerHand = deck.splice(0, 10);
    const aiHand = deck.splice(0, 10);
    let firstDiscard = deck.pop()!;
    while (firstDiscard.rank === '8') {
      deck.unshift(firstDiscard);
      shuffle(deck);
      firstDiscard = deck.pop()!;
    }

    setState({
      deck,
      playerHand,
      aiHand,
      discardPile: [firstDiscard],
      currentSuit: firstDiscard.suit,
      currentRank: firstDiscard.rank,
      turn: 'player',
      status: 'playing',
      lastAction: 'New game started! Your turn.',
    });
  }, []);

  return {
    state,
    playCard,
    drawCard,
    selectSuit,
    restartGame
  };
};
