import { motion } from 'framer-motion';
import { useGameStore } from '../store/gameStore';
import { playClack } from '../engine/sound';
import { useEffect } from 'react';
import confetti from 'canvas-confetti';

export const EndScreen: React.FC = () => {
  const { players, status, resetGame, startNextRound, round, maxRounds } = useGameStore();

  const isGameOver = status === 'GAME_END';

  // Sort by score
  const scores = [...players].sort((a, b) => b.score - a.score);
  const winner = scores[0];

  useEffect(() => {
    if (isGameOver) {
      // Extensive confetti for the whole screen
      const end = Date.now() + 3 * 1000;
      const colors = ['#e91e63', '#2196f3', '#8bc34a', '#ffeb3b'];

      (function frame() {
        confetti({
          particleCount: 5,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: colors
        });
        confetti({
          particleCount: 5,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: colors
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      }());
    } else {
      playClack();
    }
  }, [isGameOver]);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.2, delayChildren: 0.3 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { type: 'spring' as const, bounce: 0.4 } }
  };

  return (
    <div className="flex flex-col items-center justify-center p-4" style={{ minHeight: '100vh', width: '100%' }}>
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="glass-panel flex-col items-center gap-6" 
        style={{ padding: '4rem', maxWidth: '600px', width: '100%', border: '4px solid #333' }}
      >
        
        {isGameOver ? (
          <>
            <motion.h1 variants={itemVariants} className="title-glow" style={{ fontSize: '4.5rem', marginBottom: '0' }}>Game Over!</motion.h1>
            <motion.div 
              variants={itemVariants}
              whileHover={{ scale: 1.02 }}
              className="flex flex-col items-center gap-2 relative" 
              style={{ 
                background: '#ffffff', 
                padding: '3rem', 
                borderRadius: '24px', 
                width: '100%',
                border: '5px solid #333',
                boxShadow: `0 15px 0 rgba(0,0,0,0.1), 0 20px 40px rgba(0,0,0,0.15)`
              }}
            >
              <span style={{ color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '6px', fontWeight: 900, fontSize: '0.85rem' }}>Grand Chief</span>
              <h2 style={{ color: winner?.color, fontSize: '5rem', margin: '0.5rem 0', fontFamily: 'Milonga', textShadow: `2px 2px 0 #333, -2px -2px 0 #333, 2px -2px 0 #333, -2px 2px 0 #333, 0 8px 0 #333` }}>{winner?.name}</h2>
              <span style={{ fontSize: '1.5rem', fontWeight: 900, color: 'white', background: winner?.color, border: '3px solid #333', padding: '0.8rem 2rem', borderRadius: '12px', boxShadow: '0 6px 0 #333' }}>{winner?.score} PTS 🏆</span>
            </motion.div>
          </>
        ) : (
          <>
            <motion.h1 variants={itemVariants} className="title-glow" style={{ fontSize: '3.5rem', marginBottom: '0', color: '#ffb300' }}>Round {round} / {maxRounds} Concluded</motion.h1>
            <motion.p variants={itemVariants} style={{ fontSize: '1.2rem', fontWeight: 800, color: '#333' }}>Check the current standings before the next ritual!</motion.p>
          </>
        )}

        <motion.div variants={itemVariants} className="w-full flex flex-col gap-4 mt-6">
          <h3 style={{ fontSize: '1.5rem', color: '#333', borderBottom: '2px solid rgba(0,0,0,0.1)', paddingBottom: '0.5rem', fontFamily: 'Signika' }}>Leaderboard</h3>
          {scores.map((p, idx) => {
            const isWinner = isGameOver && idx === 0;
            return (
              <motion.div 
                key={p.id}
                whileHover={{ scale: 1.01, x: 5 }}
                className="flex items-center justify-between"
                style={{
                  background: isWinner ? `${p.color}22` : '#ffffff',
                  padding: isWinner ? '1.5rem 2rem' : '1.2rem 1.5rem',
                  borderRadius: '12px',
                  border: `3px solid #333`,
                  borderLeft: `10px solid ${p.color}`,
                  boxShadow: '0 6px 0 rgba(0,0,0,0.1)'
                }}
              >
                <div className="flex items-center gap-6">
                  <span style={{ 
                    fontSize: isWinner ? '1.5rem' : '1.2rem', 
                    fontWeight: 900, fontFamily: 'Milonga',
                    color: isWinner ? p.color : 'var(--text-muted)' 
                  }}>#{idx + 1}</span>
                  <span style={{ fontSize: isWinner ? '1.5rem' : '1.2rem', fontWeight: 800, color: '#333', fontFamily: 'Nunito' }}>{p.name} {isWinner && '✨'}</span>
                </div>
                <span style={{ fontSize: isWinner ? '1.5rem' : '1.2rem', fontWeight: 900, color: isWinner ? p.color : 'var(--text-muted)' }}>{p.score} pts</span>
              </motion.div>
            );
          })}
        </motion.div>

        <motion.div variants={itemVariants} className="flex gap-4 w-full mt-4">
          <button style={{ flex: 1 }} onClick={() => resetGame()}>ABANDON MATCH</button>
          {!isGameOver && (
             <button className="primary" style={{ flex: 2, fontSize: '1.5rem' }} onClick={() => startNextRound()}>
               START ROUND {round + 1}
             </button>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
};
