import { create } from 'zustand';

export type TikiId = 'red' | 'green' | 'yellow' | 'blue' | 'pink' | 'purple' | 'teal' | 'orange' | 'darkred';
export type ActionCard = 'UP_1' | 'UP_2' | 'UP_3' | 'TOPPLE' | 'TOAST';
export type SecretCard = { top: TikiId; middle: TikiId; bottom: TikiId };

export interface Player {
  id: string;
  name: string;
  isAI: boolean;
  color: string;
  score: number;
  hand: ActionCard[];
  secretCard: SecretCard;
}

export type GameStatus = 'LOBBY' | 'PLAYING' | 'ROUND_END' | 'GAME_END';

export const BASE_HAND: ActionCard[] = ['UP_3', 'UP_2', 'UP_2', 'UP_1', 'UP_1', 'TOPPLE', 'TOAST'];

const ALL_TIKIS: TikiId[] = ['red', 'green', 'yellow', 'blue', 'pink', 'purple', 'teal', 'orange', 'darkred'];

// We store literal color mapping for the UI
export const TIKI_COLORS: Record<TikiId, string> = {
  red: '#e91e63',
  green: '#8bc34a',
  yellow: '#ffeb3b',
  blue: '#2196f3',
  pink: '#ff94c2',
  purple: '#9c27b0',
  teal: '#00bcd4',
  orange: '#ff9800',
  darkred: '#b71c1c'
};

export const ALL_COLORS = ['#e91e63', '#2196f3', '#8bc34a', '#ffeb3b'];

interface GameState {
  status: GameStatus;
  players: Player[];
  tikis: TikiId[]; // Index 0 is TOP, Index Length-1 is BOTTOM
  currentPlayerId: string | null;
  round: number;
  maxRounds: number;
  history: { id: string; playerId: string; description: string }[];
  
  // Actions
  addPlayer: (name: string, isAI: boolean) => void;
  removePlayer: (id: string) => void;
  initializeGame: (players: {name: string, color: string, isAI: boolean}[]) => void;
  startGame: () => void;
  playCard: (playerId: string, card: ActionCard, targetTikiId?: TikiId) => void;
  startNextRound: () => void;
  resetGame: () => void;
}

export const useGameStore = create<GameState>((set) => ({
  status: 'LOBBY',
  players: [
    { id: '1', name: 'Player 1', isAI: false, color: ALL_COLORS[0], score: 0, hand: [], secretCard: {top:'red', middle:'blue', bottom:'green'} },
    { id: '2', name: 'Tiki Bot (AI)', isAI: true, color: ALL_COLORS[1], score: 0, hand: [], secretCard: {top:'teal', middle:'orange', bottom:'darkred'} },
  ],
  tikis: [...ALL_TIKIS],
  currentPlayerId: null,
  round: 1,
  maxRounds: 4,
  history: [],

  addPlayer: (name, isAI) => set((state) => {
    if (state.players.length >= 4) return state;
    const newId = (state.players.length + 1).toString();
    const color = ALL_COLORS[state.players.length];
    return {
      players: [...state.players, {
        id: newId, name, isAI, color, score: 0, hand: [], 
        secretCard: {top:'red', middle:'red', bottom:'red'}
      }]
    };
  }),

  removePlayer: (id) => set((state) => ({
    players: state.players.filter(p => p.id !== id)
  })),

  initializeGame: (playerDefs) => set((state) => {
     const newPlayers = playerDefs.map((p, i) => ({
        id: (i + 1).toString(),
        name: p.name,
        color: p.color,
        isAI: p.isAI,
        score: 0,
        hand: [],
        secretCard: {top:'red' as TikiId, middle:'red' as TikiId, bottom:'red' as TikiId}
     }));
     
     const pc = newPlayers.length;
     const maxRounds = pc <= 3 ? 3 : 4;

     return {
       ...state,
       players: newPlayers,
       maxRounds,
       round: 0,
       history: [],
       status: 'PLAYING'
     };
  }),

  startGame: () => set((state) => {
    return state;
  }),

  playCard: (playerId, card, targetTikiId) => set((state) => {
    if (state.status !== 'PLAYING') return state;
    if (state.currentPlayerId !== playerId) return state;

    const playerIndex = state.players.findIndex(p => p.id === playerId);
    const player = state.players[playerIndex];

    // Validate card
    const cardHandIdx = player.hand.indexOf(card);
    if (cardHandIdx === -1) return state;

    let newTikis = [...state.tikis];
    let actionDesc = '';

    if (card === 'TOAST') {
      const toasted = newTikis.pop();
      actionDesc = `played TOAST, burning ${toasted} permanently!`;
    } else {
      if (!targetTikiId) return state; // targeting required
      const tIdx = newTikis.indexOf(targetTikiId);
      if (tIdx === -1) return state; // target must exist
      
      const tiki = newTikis.splice(tIdx, 1)[0];

      if (card === 'TOPPLE') {
        newTikis.push(tiki);
        actionDesc = `TOPPLED ${tiki} to the bottom of the stack!`;
      } else {
        // UP cards
        const steps = card === 'UP_3' ? 3 : card === 'UP_2' ? 2 : 1;
        // Clamp to index 0 minimum
        const newPos = Math.max(0, tIdx - steps);
        newTikis.splice(newPos, 0, tiki);
        actionDesc = `moved ${tiki} UP by ${steps}!`;
      }
    }

    // Remove played card
    const newHand = [...player.hand];
    newHand.splice(cardHandIdx, 1);

    const newPlayers = [...state.players];
    newPlayers[playerIndex] = { ...player, hand: newHand };

    const newHistory = [{
      id: Date.now().toString() + Math.random(),
      playerId,
      description: actionDesc
    }, ...state.history].slice(0, 50);

    // Check Round END conditions
    const tikisLeft = newTikis.length;
    const allHandsEmpty = newPlayers.every(p => p.hand.length === 0);

    if (tikisLeft <= 3 || allHandsEmpty) {
      // Calculate Scores immediately
      const scoredPlayers = newPlayers.map(p => {
        let earned = 0;
        const topIdx = newTikis.indexOf(p.secretCard.top);
        const midIdx = newTikis.indexOf(p.secretCard.middle);
        const botIdx = newTikis.indexOf(p.secretCard.bottom);

        if (topIdx === 0) earned += 9;
        if (midIdx === 0 || midIdx === 1) earned += 5;
        if (botIdx === 0 || botIdx === 1 || botIdx === 2) earned += 2;

        return { ...p, score: p.score + earned };
      });

      return {
        tikis: newTikis,
        players: scoredPlayers,
        history: [{ id: Date.now().toString(), playerId: '', description: 'Round Concluded! Scores tallied.' }, ...newHistory],
        status: state.round >= state.maxRounds ? 'GAME_END' : 'ROUND_END'
      };
    }

    // Pass turn clockwise
    const nextPlayerIndex = (playerIndex + 1) % state.players.length;
    return {
      tikis: newTikis,
      players: newPlayers,
      history: newHistory,
      currentPlayerId: state.players[nextPlayerIndex].id
    };
  }),

  startNextRound: () => set((state) => {
    // Shuffle Tikis
    const sfTikis = [...ALL_TIKIS].sort(() => Math.random() - 0.5);
    
    // Generate Secret Cards
    // In real game there are 27 secret cards, we will just procedurally select 3 random unique tikis per player
    const getSecret = () => {
       const mix = [...ALL_TIKIS].sort(() => Math.random() - 0.5);
       return { top: mix[0], middle: mix[1], bottom: mix[2] };
    };

    const newPlayers = state.players.map(p => ({
      ...p,
      hand: [...BASE_HAND],
      secretCard: getSecret()
    }));

    return {
      status: 'PLAYING',
      tikis: sfTikis,
      players: newPlayers,
      round: state.round + 1,
      // The player with the lowest score goes first? The rules vary, we'll just pick Player 1 to start or round robin
      currentPlayerId: state.players[(state.round) % state.players.length].id,
      history: [{ id: Date.now().toString(), playerId: '', description: `Round ${state.round + 1} has begun! Secret Gods assigned.` }, ...state.history]
    };
  }),

  resetGame: () => set((state) => ({
    status: 'LOBBY',
    players: state.players.map(p => ({ ...p, score: 0, hand: [] })),
    history: [],
    tikis: [...ALL_TIKIS]
  }))
}));
