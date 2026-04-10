import { useState } from 'react';
import { useGameStore, ALL_COLORS, TIKI_COLORS } from '../store/gameStore';
import type { TikiId } from '../store/gameStore';
import { motion } from 'framer-motion';

export const Lobby: React.FC = () => {
  const [playerCount, setPlayerCount] = useState(2);
  const [players, setPlayers] = useState([
    { name: 'P1', color: ALL_COLORS[0], isAI: false },
    { name: 'Bot', color: ALL_COLORS[1], isAI: true }, 
    { name: 'P3', color: ALL_COLORS[2], isAI: false },
    { name: 'P4', color: ALL_COLORS[3], isAI: false },
  ]);

  const initGame = useGameStore(s => s.initializeGame);
  const startNextRound = useGameStore(s => s.startNextRound);

  const handleStart = () => {
    initGame(players.slice(0, playerCount).map(p => ({
      name: p.name + (p.isAI ? ' (AI)' : ''),
      color: p.color,
      isAI: p.isAI
    })));
    startNextRound();
  };

  // Fixed layout matching the Cover Art Grid precisely
  const gridTokens: TikiId[] = ['red', 'green', 'yellow', 'teal', 'pink', 'blue', 'orange', 'darkred', 'purple'];

  return (
    <div className="flex flex-col items-center justify-center p-4 relative" style={{ minHeight: '100vh', width: '100%', overflowY: 'auto' }}>
      
      {/* 
        COVER ART MIMIC (Image 1):
        Massive grey statue with gaping mouth showing 9 flat tikis.
      */}
      <motion.div 
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        style={{ 
          display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 10,
          marginTop: '20px'
        }}>
        
        {/* Title Logo purely CSS mimicking the irregular red text */}
        <h1 className="title-glow" style={{ fontSize: '6rem', margin: '0 0 1rem 0', fontFamily: 'Milonga' }}>
          Tiki Topple
        </h1>

        {/* The Head */}
        <div style={{
          width: '400px', height: '150px', background: '#9aa0a6',
          borderRadius: '200px 200px 20px 20px',
          border: '6px solid #4a4e54', borderBottom: 'none',
          position: 'relative', display: 'flex', justifyContent: 'center'
        }}>
          {/* Decorative Eyebrows */}
          <div style={{ position: 'absolute', top: '30px', width: '250px', display: 'flex', justifyContent: 'space-between' }}>
             <div style={{ width: '100px', height: '20px', background: '#5f6368', borderRadius: '10px', transform: 'rotate(5deg)' }} />
             <div style={{ width: '100px', height: '20px', background: '#5f6368', borderRadius: '10px', transform: 'rotate(-5deg)' }} />
          </div>
          {/* Eyes */}
          <div style={{ position: 'absolute', top: '60px', width: '200px', display: 'flex', justifyContent: 'space-between' }}>
             <div style={{ width: '70px', height: '30px', background: '#3c4043', borderRadius: '40px 40px 10px 10px', display: 'flex', justifyContent: 'center', alignItems: 'flex-end', paddingBottom: '5px' }}>
                <div style={{ width: '40px', height: '10px', background: '#111', borderRadius: '5px' }} />
             </div>
             <div style={{ width: '70px', height: '30px', background: '#3c4043', borderRadius: '40px 40px 10px 10px', display: 'flex', justifyContent: 'center', alignItems: 'flex-end', paddingBottom: '5px' }}>
                <div style={{ width: '40px', height: '10px', background: '#111', borderRadius: '5px' }} />
             </div>
          </div>
          {/* Nose */}
          <div style={{ position: 'absolute', top: '65px', width: '50px', height: '70px', background: '#7e8389', border: '3px solid #4a4e54', borderRadius: '10px 10px 30px 30px' }} />
        </div>

        {/* The Open Mouth / Grid Box */}
        <div style={{
           width: '420px', background: '#9aa0a6', border: '6px solid #4a4e54', borderTop: 'none',
           borderBottom: '10px solid #4a4e54', borderRadius: '0 0 20px 20px',
           padding: '0 20px 20px 20px'
        }}>
           <div style={{ 
              background: '#151515', width: '100%', height: '400px',
              borderRadius: '20px 20px 10px 10px', boxShadow: 'inset 0 20px 40px #000',
              display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px', padding: '20px'
           }}>
              {gridTokens.map(id => (
                <div key={id} style={{
                  background: TIKI_COLORS[id],
                  width: '100%', height: '100%', borderRadius: '12px',
                  position: 'relative', border: '3px solid #000'
                }}>
                  <div className="tiki-face-art" />
                </div>
              ))}
           </div>
        </div>

        {/* Player Setup Panel overlaid securely below */}
        <div className="glass-panel" style={{ width: '100%', maxWidth: '500px', padding: '2rem', marginTop: '2rem' }}>
          
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <label style={{ fontWeight: 800, color: 'var(--text-muted)' }}>PLAYERS</label>
              <div className="flex gap-2">
                {[2, 3, 4].map(num => (
                  <button 
                    key={num}
                    className={playerCount === num ? 'primary' : ''}
                    style={{ flex: 1, padding: '0.8rem' }}
                    onClick={() => setPlayerCount(num)}
                  >
                    {num} P
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              {players.slice(0, playerCount).map((p, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <div style={{ width: '20px', height: '20px', background: p.color, borderRadius: '4px' }}/>
                  <input 
                    value={p.name}
                    onChange={e => { const np = [...players]; np[i].name = e.target.value; setPlayers(np); }}
                    style={{ flex: 1, padding: '0.5rem', background: '#fff', border: '2px solid #ccc' }}
                  />
                  <button 
                    style={{ background: p.isAI ? '#ff5722' : '#ececec', color: p.isAI ? 'white' : '#333' }}
                    onClick={() => { const np = [...players]; np[i].isAI = !np[i].isAI; setPlayers(np); }}
                  >
                    {p.isAI ? 'BOT' : 'HUMAN'}
                  </button>
                </div>
              ))}
            </div>

            <button className="primary" style={{ padding: '1.2rem', fontSize: '1.4rem' }} onClick={handleStart}>
              START GAME
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
