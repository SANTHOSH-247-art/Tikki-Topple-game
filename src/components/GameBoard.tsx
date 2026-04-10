import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore, TIKI_COLORS } from '../store/gameStore';
import type { TikiId, ActionCard } from '../store/gameStore';
import { calculateBestMove } from '../engine/ai';
import { playClack, playClick } from '../engine/sound';

export const GameBoard: React.FC = () => {
  const { 
    tikis, 
    players, 
    currentPlayerId, 
    round,
    maxRounds, 
    history,
    playCard
  } = useGameStore();

  const [selectedCard, setSelectedCard] = useState<ActionCard | null>(null);
  const [revealSecret, setRevealSecret] = useState(false);

  useEffect(() => {
    setRevealSecret(false);
  }, [currentPlayerId]);

  const currentPlayer = players.find(p => p.id === currentPlayerId)!;
  const isAI = currentPlayer.name.includes('(AI)');

  useEffect(() => {
    if (!currentPlayerId) return;
    if (isAI) {
      const timer = setTimeout(() => {
        const action = calculateBestMove(currentPlayerId);
        if (action) {
           playCard(currentPlayerId, action.card, action.targetTikiId);
           playClack();
        }
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [currentPlayerId, isAI, playCard]);

  const handleCardClick = (card: ActionCard) => {
    if (!currentPlayerId) return;
    if (isAI) return;
    if (card === 'TOAST') {
       playCard(currentPlayerId, card);
       playClack();
       setSelectedCard(null);
    } else {
       setSelectedCard(card === selectedCard ? null : card);
       playClick();
    }
  };

  const handleTikiClick = (tikiId: TikiId) => {
    if (!currentPlayerId) return;
    if (isAI || !selectedCard || selectedCard === 'TOAST') return;
    playCard(currentPlayerId, selectedCard, tikiId);
    playClack();
    setSelectedCard(null);
  };

  const getCardStyle = (card: ActionCard) => {
     switch (card) {
       case 'UP_3': return { bg: '#8bc34a', text: 'UP 3' };
       case 'UP_2': return { bg: '#2196f3', text: 'UP 2' };
       case 'UP_1': return { bg: '#ffeb3b', text: 'UP 1', color: '#333' };
       case 'TOPPLE': return { bg: '#e91e63', text: 'TOPPLE' };
       case 'TOAST': return { bg: '#333', text: '🔥 TOAST' };
     }
  };

  // Decorative Side Stones layout to match Image 2 exactly (1-35 track going down the right, curling up the left)
  // We'll generate arbitrary coordinates curving along the sides
  const generateStones = () => {
     const stones = [];
     for(let i=1; i<=35; i++) {
        const isRightDwn = i <= 15;
        // Basic decorative placement formula
        let t, l;
        if (isRightDwn) {
           t = 120 + ((i-1) * 45);
           l = 70 + Math.sin(i) * 10;
        } else {
           t = 120 + ((35-i) * 45);
           l = 15 + Math.sin(i) * 10;
        }
        stones.push({ id: i, top: t, left: l });
     }
     return stones;
  };

  const sideStones = generateStones();

  const renderTrack = () => {
    return (
      <div style={{ position: 'relative', width: '100%', height: '850px', display: 'flex', justifyContent: 'center' }}>
        
        {/* Background / Layout container */}
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: '40px', background: 'linear-gradient(to bottom, #7cb342, #fbc02d, #4dd0e1)' }}>
          
          {/* Top Tiki Head Cave directly mimicking Image 2 */}
          <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: '280px', height: '140px', background: '#9aa0a6', borderRadius: '0 0 20px 20px', display: 'flex', justifyContent: 'center', alignItems: 'flex-end', paddingBottom: '10px', boxShadow: '0 10px 20px rgba(0,0,0,0.5)', zIndex: 10 }}>
            <div style={{ width: '120px', height: '80px', background: '#111', borderRadius: '50px 50px 10px 10px', borderTop: '4px solid #333' }} />
          </div>

          {/* Central Track (Exactly 10 segments as in Image 2) */}
          <div style={{ position: 'absolute', top: '140px', bottom: '0', left: '50%', transform: 'translateX(-50%)', width: '90px', background: '#8a6c47', borderLeft: '3px solid #3e2723', borderRight: '3px solid #3e2723', display: 'flex', flexDirection: 'column' }}>
             {Array.from({length: 10}).map((_, s) => (
                <div key={s} style={{ flex: 1, borderTop: '2px solid rgba(0,0,0,0.4)', borderBottom: '1px solid rgba(255,255,255,0.1)' }} />
             ))}
          </div>

          {/* Torches matching Image 2 top positions */}
          {[1,2,3].map(pos => (
            <div key={`torch-L-${pos}`} style={{ position: 'absolute', top: 100 + (pos*70), left: '33%', width: '40px', height: '40px', background: '#5d4037', borderRadius: '5px', zIndex: 5, boxShadow: '0 5px 0 #3e2723', display:'flex', justifyContent:'center' }}>
               <span style={{ fontSize: '2rem', marginTop: '-25px' }}>🔥</span>
            </div>
          ))}
          {[1,2,3].map(pos => (
            <div key={`torch-R-${pos}`} style={{ position: 'absolute', top: 100 + (pos*70), right: '33%', width: '40px', height: '40px', background: '#5d4037', borderRadius: '5px', zIndex: 5, boxShadow: '0 5px 0 #3e2723', display:'flex', justifyContent:'center' }}>
               <span style={{ fontSize: '2rem', marginTop: '-25px' }}>🔥</span>
            </div>
          ))}

          {/* 35 Decorative Side Stones purely matching exact aesthetic requests */}
          {sideStones.map(st => (
             <div key={st.id} style={{
                position: 'absolute', top: `${st.top}px`, left: `${st.left}%`,
                width: '45px', height: '35px', background: '#7e8389', border: '3px solid #333',
                borderRadius: '8px', zIndex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center',
                color: 'white', fontWeight: 900, fontSize: '0.8rem', textShadow: '1px 1px 0 #000'
             }}>
                {st.id}
             </div>
          ))}

        </div>

        {/* Tokens Container Layer */}
        <div style={{ position: 'absolute', top: '150px', bottom: '0', pointerEvents: 'none', display: 'flex', justifyContent: 'center', width: '90px' }}>
           
           {/* TOKENS natively stack from index 0 -> tikis.length */}
           {/* Converting to absolutely Flat Tokens based on Image 3! */}
           {<AnimatePresence>
              {tikis.map((tikiId, index) => {
                const bodyColor = TIKI_COLORS[tikiId];
                return (
                  <motion.div
                    layout
                    key={tikiId}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1, y: index * (710 / 10) }}
                    exit={{ opacity: 0, scale: 0 }}
                    whileHover={!isAI && selectedCard ? { scale: 1.05 } : {}}
                    transition={{ type: 'spring', stiffness: 300, damping: 25, mass: 1 }}
                    style={{
                      position: 'absolute', top: 0, left: 0,
                      width: '100%', height: '65px',
                      background: bodyColor,
                      border: `4px solid #000`, // Pure flat rectangular look
                      zIndex: 100 - index,
                      pointerEvents: 'auto',
                      cursor: (!isAI && selectedCard) ? 'crosshair' : 'default',
                    }}
                    onClick={() => handleTikiClick(tikiId)}
                  >
                    {/* Native black face lineart matching the wooden block reference */}
                    <div className="tiki-face-art" />
                  </motion.div>
                );
              })}
           </AnimatePresence>}
        </div>
      </div>
    );
  };

  return (
    <div className="flex w-full gap-6 p-4 pt-8" style={{ minHeight: '100vh', paddingBottom: '2rem' }}>
      {/* HUD Sidebar */}
      <div className="flex flex-col gap-6" style={{ width: '340px', zIndex: 10 }}>
        
        {/* Tribe & Turn Block */}
        <AnimatePresence mode="wait">
          <motion.div 
            key={currentPlayer.id}
            initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
            className="glass-panel" style={{ padding: '1.5rem', position: 'relative' }}
          >
            <h2 style={{ fontSize: '1.8rem', marginBottom: '0.5rem', color: '#e53935' }}>Round {round} <span style={{ color: 'var(--text-muted)', fontSize: '1.2rem' }}>/ {maxRounds}</span></h2>
            <p className="text-muted" style={{ marginBottom: '1rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', fontSize: '0.9rem' }}>Current Player</p>
            <div className="flex items-center gap-4 p-2 rounded-xl" style={{ border: `3px solid ${currentPlayer.color}`, background: '#f5f5f5' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: currentPlayer.color, border: '3px solid #333' }} />
              <h3 style={{ fontSize: '1.4rem' }}>{currentPlayer.name}</h3>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* SECRET CARD UI */}
        <div className="glass-panel" style={{ padding: '1.5rem', background: '#ffe0b2', cursor: 'pointer', transition: 'all 0.2s' }} onClick={() => setRevealSecret(!revealSecret)}>
           <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
             <h3 style={{ fontSize: '1.3rem', color: '#e65100', margin: 0 }}>Secret Goal Card</h3>
             {!currentPlayer.isAI && (
               <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#e65100', opacity: 0.7 }}>
                 {revealSecret ? 'CLICK TO HIDE' : 'CLICK TO REVEAL'}
               </span>
             )}
           </div>
           {currentPlayer.isAI ? (
             <div style={{ display: 'flex', justifyContent: 'center', padding: '1rem', border: '3px dashed #d84315', borderRadius: '12px' }}>
                <span className="text-muted" style={{ fontWeight: 800 }}>[ HIDDEN FROM YOU ]</span>
             </div>
           ) : (
             <div className="flex flex-col gap-2 relative p-4" style={{ 
               background: '#fff', borderRadius: '12px', border: '4px solid #fff', 
               boxShadow: '0 10px 20px rgba(0,0,0,0.1)',
               filter: revealSecret ? 'none' : 'blur(10px)',
               transition: 'filter 0.3s ease',
               pointerEvents: revealSecret ? 'auto' : 'none'
             }}>
               {/* Pin graphic */}
               <div style={{ position: 'absolute', top: '-10px', left: '50%', marginLeft: '-8px', width: '16px', height: '16px', borderRadius: '50%', background: '#d32f2f', boxShadow: '0 2px 4px rgba(0,0,0,0.5)' }} />
               
               <div className="flex items-center gap-4 border-b border-gray-200 pb-2">
                 <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: TIKI_COLORS[currentPlayer.secretCard.top], border: '2px solid #333' }} />
                 <div className="flex flex-col">
                   <span style={{ fontWeight: 800, fontSize: '0.9rem' }}>1st Place</span>
                   <span style={{ color: '#8bc34a', fontWeight: 900, fontSize: '1.1rem' }}>+9 pts</span>
                 </div>
               </div>
               <div className="flex items-center gap-4 border-b border-gray-200 pb-2">
                 <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: TIKI_COLORS[currentPlayer.secretCard.middle], border: '2px solid #333' }} />
                 <div className="flex flex-col">
                   <span style={{ fontWeight: 800, fontSize: '0.9rem' }}>1st or 2nd</span>
                   <span style={{ color: '#8bc34a', fontWeight: 900, fontSize: '1.1rem' }}>+5 pts</span>
                 </div>
               </div>
               <div className="flex items-center gap-4">
                 <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: TIKI_COLORS[currentPlayer.secretCard.bottom], border: '2px solid #333' }} />
                 <div className="flex flex-col">
                   <span style={{ fontWeight: 800, fontSize: '0.9rem' }}>1st, 2nd, 3rd</span>
                   <span style={{ color: '#8bc34a', fontWeight: 900, fontSize: '1.1rem' }}>+2 pts</span>
                 </div>
               </div>
             </div>
           )}
        </div>

        {/* Action Log */}
        <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="glass-panel flex-col gap-2" style={{ padding: '1.5rem', flex: 1, overflowY: 'auto' }}>
           <h3 style={{ fontSize: '1.3rem', color: 'var(--primary)', marginBottom: '0.5rem' }}>History Book</h3>
           <AnimatePresence mode="popLayout">
              {history.slice(0, 7).map((log, i) => {
                const p = players.find(pl => pl.id === log.playerId);
                return (
                  <motion.div 
                    initial={{ opacity: 0, x: -10, height: 0 }} 
                    animate={{ opacity: 1, x: 0, height: 'auto' }}
                    key={log.id} 
                    style={{ fontSize: '0.95rem', padding: '0.6rem 0', borderBottom: '2px solid var(--panel-border)', opacity: i === 0 ? 1 : 0.6, lineHeight: 1.4, fontWeight: 700 }}
                  >
                    <span style={{ color: p?.color || '#333', fontWeight: 900 }}>{p ? p.name.split(' ')[0] : 'System'}</span> <span style={{ color: 'var(--text-muted)' }}>{log.description}</span>
                  </motion.div>
                )
              })}
           </AnimatePresence>
        </motion.div>
      </div>

      {/* Main Board Center Area */}
      <div className="flex flex-col gap-6" style={{ flex: 1, zIndex: 10 }}>
        
        {renderTrack()}

        {/* Player Hand Controls */}
        <div className="glass-panel flex flex-col gap-4" style={{ padding: '1.5rem', background: '#ffe0b2', border: '5px solid #ff9800' }}>
           <div className="flex justify-between items-end">
             <h3 style={{ color: '#e65100', fontSize: '1.5rem' }}>Your Hand</h3>
             <span style={{ fontWeight: 800, color: '#e65100' }}>
               {selectedCard && selectedCard !== 'TOAST' ? 'Select a Tiki on the board!' : (selectedCard === 'TOAST' ? 'Toast is hot.' : 'Choose a card to play')}
             </span>
           </div>
           
           <div className="flex gap-4 overflow-x-auto pb-2 pt-2">
             <AnimatePresence>
               {currentPlayer.hand.map((card, idx) => {
                  const s = getCardStyle(card);
                  const isSelected = selectedCard === card;
                  return (
                    <motion.button 
                      layout
                      initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                      disabled={isAI}
                      key={`${card}-${idx}`}
                      onClick={() => handleCardClick(card)}
                      style={{ 
                        flex: '0 0 auto',
                        background: s.bg, 
                        color: s.color || 'white',
                        height: '120px', width: '90px',
                        display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
                        padding: '1rem 0.5rem',
                        border: isSelected ? '4px solid #fff' : '4px solid #333',
                        boxShadow: isSelected ? '0 0 20px rgba(0,0,0,0.3), 0 10px 0 #333' : '0 6px 0 #333',
                        transform: isSelected ? 'translateY(-15px)' : 'none',
                      }}
                    >
                      <span style={{ fontSize: '1.2rem', fontFamily: 'Milonga', lineHeight: 1 }}>{s.text.split(' ')[0]}</span>
                      {s.text.split(' ')[1] && <span style={{ fontSize: '2rem', fontFamily: 'Signika' }}>{s.text.split(' ')[1]}</span>}
                      {card === 'TOPPLE' && <span style={{ fontSize: '2rem' }}>🔽</span>}
                    </motion.button>
                  );
               })}
             </AnimatePresence>
             {currentPlayer.hand.length === 0 && (
               <div style={{ padding: '2rem', textAlign: 'center', width: '100%', fontWeight: 800, color: 'var(--text-muted)' }}>
                 Hand is empty. Waiting for round to end.
               </div>
             )}
           </div>
        </div>

      </div>
    </div>
  );
};
