import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

type ParticleType = 'flower' | 'coconut' | 'macaw' | 'leaf';

interface Particle {
  id: string;
  type: ParticleType;
  x: number;
  delay: number;
  duration: number;
  scale: number;
}

export const BackgroundEffects: React.FC = () => {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    const types: ParticleType[] = ['flower', 'coconut', 'macaw', 'leaf', 'flower', 'flower'];
    const newParticles: Particle[] = [];
    
    // Generate 40 active background particles to cycle
    for (let i = 0; i < 40; i++) {
      newParticles.push({
        id: `particle-${i}`,
        type: types[Math.floor(Math.random() * types.length)],
        x: Math.random() * 100, // percentage of screen width
        delay: Math.random() * -20, // Start randomly midway through animations
        duration: 10 + Math.random() * 20, // 10 to 30 second fall
        scale: 0.5 + Math.random() * 1.5,
      });
    }
    setParticles(newParticles);
  }, []);

  const getEmoji = (type: ParticleType) => {
    switch (type) {
      case 'flower': return '🌺';
      case 'coconut': return '🥥';
      case 'macaw': return '🦜';
      case 'leaf': return '🌿';
    }
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: -1, overflow: 'hidden'
    }}>
      {particles.map(p => (
        <motion.div
          key={p.id}
          initial={{ y: '-10vh', x: `${p.x}vw`, rotate: 0, scale: 0 }}
          animate={{
            y: ['-10vh', '110vh'],
            rotate: [0, 360 * (Math.random() > 0.5 ? 1 : -1)],
            scale: [0, p.scale, p.scale, 0], // pop in, fall, burst/shrink out
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'linear',
            times: [0, 0.1, 0.9, 1]
          }}
          style={{
            position: 'absolute',
            fontSize: '3rem', // Base size mapped up by scale
            opacity: 0.4,
            filter: 'drop-shadow(0px 5px 10px rgba(0,0,0,0.3))'
          }}
        >
          {getEmoji(p.type)}
        </motion.div>
      ))}
    </div>
  );
};
