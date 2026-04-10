import { useGameStore } from '../store/gameStore';
import type { ActionCard, TikiId } from '../store/gameStore';

export interface AIAction {
  card: ActionCard;
  targetTikiId?: TikiId;
}

export function calculateBestMove(playerId: string): AIAction | null {
  const { players, tikis } = useGameStore.getState();
  const bot = players.find(p => p.id === playerId);
  if (!bot || bot.hand.length === 0) return null;

  const validCards = Array.from(new Set(bot.hand)); // Unique cards available to speed up
  
  let bestScore = -Infinity;
  let bestMove: AIAction | null = null;

  for (const card of validCards) {
    if (card === 'TOAST') {
      const simulatedTikis = [...tikis];
      simulatedTikis.pop();
      const score = evaluateBoard(simulatedTikis, bot.secretCard);
      if (score > bestScore) {
        bestScore = score;
        bestMove = { card };
      }
    } else {
      // UP_X or TOPPLE require targeting a specific Tiki
      // You cannot UP the top tiki, wait, rules: UP1 on pos 0 clamps to 0, which is useless but valid. 
      // But let's just evaluate all.
      for (let i = 0; i < tikis.length; i++) {
        const targetId = tikis[i];
        
        // Minor optimization: don't Topple the bottom tiki, it doesn't move.
        if (card === 'TOPPLE' && i === tikis.length - 1) continue;
        // Don't UP the top tiki
        if (card.startsWith('UP') && i === 0) continue;

        const simulatedTikis = simulateMove(tikis, card, targetId);
        const score = evaluateBoard(simulatedTikis, bot.secretCard);
        
        // Add minimal random noise to break ties naturally
        const noise = Math.random() * 0.1;
        
        if (score + noise > bestScore) {
          bestScore = score + noise;
          bestMove = { card, targetTikiId: targetId };
        }
      }
    }
  }

  // Fallback if something went wrong
  if (!bestMove) {
     return { card: validCards[0], targetTikiId: tikis[0] };
  }

  return bestMove;
}

function simulateMove(tikis: TikiId[], card: ActionCard, targetId: TikiId): TikiId[] {
  const newTikis = [...tikis];
  const idx = newTikis.indexOf(targetId);
  if (idx === -1) return newTikis;

  const t = newTikis.splice(idx, 1)[0];
  
  if (card === 'TOPPLE') {
    newTikis.push(t);
  } else {
    const steps = card === 'UP_3' ? 3 : card === 'UP_2' ? 2 : 1;
    newTikis.splice(Math.max(0, idx - steps), 0, t);
  }
  return newTikis;
}

function evaluateBoard(tikis: TikiId[], secret: { top: string, middle: string, bottom: string }): number {
  let score = 0;
  
  const topIdx = tikis.indexOf(secret.top as TikiId);
  const midIdx = tikis.indexOf(secret.middle as TikiId);
  const botIdx = tikis.indexOf(secret.bottom as TikiId);

  // We want to evaluate continuous continuous positional goodness, not just binary END evaluation.
  // Because if we only score when they are strictly in pos 0, it won't know how to "step" towards the goal.
  
  // Positional reward matrix:
  // We heavily reward being at or near the exact requirements.
  
  if (topIdx === -1) score -= 50; // BURNED
  else {
    if (topIdx === 0) score += 90;
    else score -= topIdx * 5; // Closer to 0 is better
  }

  if (midIdx === -1) score -= 50;
  else {
    if (midIdx === 0 || midIdx === 1) score += 50;
    else score -= Math.abs(midIdx - 1) * 3;
  }

  if (botIdx === -1) score -= 50;
  else {
    if (botIdx === 0 || botIdx === 1 || botIdx === 2) score += 20;
    else score -= Math.abs(botIdx - 2) * 1;
  }

  return score;
}
