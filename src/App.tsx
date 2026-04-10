import { useGameStore } from './store/gameStore';
import { Lobby } from './components/Lobby';
import { GameBoard } from './components/GameBoard';
import { EndScreen } from './components/EndScreen';
import { BackgroundEffects } from './components/BackgroundEffects';

function App() {
  const status = useGameStore(s => s.status);

  return (
    <>
      <div 
        style={{ 
          position: 'fixed', 
          top: 0, left: 0, width: '100%', height: '100%', 
          backgroundImage: 'url("https://www.transparenttextures.com/patterns/cubes.png")',
          opacity: 0.05,
          pointerEvents: 'none',
          zIndex: -2 
        }} 
      />
      <BackgroundEffects />
      {status === 'LOBBY' && <Lobby />}
      {status === 'PLAYING' && <GameBoard />}
      {(status === 'ROUND_END' || status === 'GAME_END') && <EndScreen />}
    </>
  );
}

export default App;
