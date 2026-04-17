import React, { useState, useEffect, useRef } from 'react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION = { x: 0, y: -1 };

const PLAYLIST = [
  { id: 1, title: 'SYS_BOOT.SEQ_01', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 2, title: 'NEURAL_LINK.EXE', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: 3, title: 'SYNTH_MEAT.WAV', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
];

function useInterval(callback: () => void, delay: number | null) {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (delay !== null) {
      const id = setInterval(() => savedCallback.current(), delay);
      return () => clearInterval(id);
    }
  }, [delay]);
}

const AudioVisualizer = ({ isPlaying }: { isPlaying: boolean }) => {
  const [bars, setBars] = useState<number[]>(Array(20).fill(10));
  
  useInterval(() => {
    if (isPlaying) {
      setBars(Array.from({ length: 20 }, () => Math.random() * 100));
    } else {
      setBars(Array(20).fill(10));
    }
  }, 100);

  return (
     <div className="h-6 w-full flex items-end gap-1 mt-2">
        {bars.map((h, i) => (
          <div 
            key={i} 
            className={`flex-1 bg-[var(--color-neon-cyan)] transition-all duration-75 ${isPlaying ? 'glow' : 'opacity-30'}`} 
            style={{ height: `${Math.max(10, h)}%`, boxShadow: isPlaying ? '0 0 5px var(--color-neon-cyan)' : 'none' }}
          ></div>
        ))}
     </div>
  );
};

export default function App() {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const directionRef = useRef(direction);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  // Music state
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrow keys
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (isGameOver) return;
      if (!isPlaying && e.key !== ' ') return; // Only allow direction changes if playing

      const dir = directionRef.current;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (dir.y !== 1) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (dir.y !== -1) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (dir.x !== 1) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (dir.x !== -1) setDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isGameOver, isPlaying]);

  const generateFood = (currentSnake: {x: number, y: number}[]) => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // Make sure food is not on snake
      // eslint-disable-next-line no-loop-func
      if (!currentSnake.some(s => s.x === newFood.x && s.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  };

  useInterval(() => {
    if (isGameOver || !isPlaying) return;

    setSnake((prevSnake) => {
      const newSnake = [...prevSnake];
      const head = { ...newSnake[0] };
      
      head.x += directionRef.current.x;
      head.y += directionRef.current.y;

      // Check walls
      if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        setIsGameOver(true);
        setIsPlaying(false);
        return prevSnake;
      }

      // Check self collision
      if (newSnake.some((segment) => segment.x === head.x && segment.y === head.y)) {
        setIsGameOver(true);
        setIsPlaying(false);
        return prevSnake;
      }

      newSnake.unshift(head);

      // Check food
      if (head.x === food.x && head.y === food.y) {
        setScore((s) => s + 10);
        setFood(generateFood(newSnake));
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, 100);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setIsGameOver(false);
    setIsPlaying(true);
    setFood({ x: 5, y: 5 });
  };

  const startGame = () => {
    setIsPlaying(true);
  };

  // Audio effect
  useEffect(() => {
    if (audioRef.current) {
      if (isPlayingMusic) {
        audioRef.current.play().catch(e => console.error("Audio playback suppressed:", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlayingMusic, currentTrackIndex]);

  const togglePlayMusic = () => setIsPlayingMusic(!isPlayingMusic);
  const handleNextTrack = () => setCurrentTrackIndex((i) => (i + 1) % PLAYLIST.length);
  const handlePrevTrack = () => setCurrentTrackIndex((i) => (i - 1 + PLAYLIST.length) % PLAYLIST.length);
  const selectTrack = (i: number) => {
     setCurrentTrackIndex(i);
     setIsPlayingMusic(true);
  };

  // Cell size for rendering
  const CELL_SIZE = 100 / GRID_SIZE; // percentage based

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 screen-tear relative z-10 w-full max-w-6xl mx-auto overflow-y-auto">
      <header className="mb-8 w-full text-center mt-8">
        <h1 className="text-5xl md:text-7xl font-bold glitch uppercase tracking-widest" data-text="NEURO_SNAKE.EXE">
          NEURO_SNAKE.EXE
        </h1>
        <div className="neon-magenta-text animate-pulse text-2xl mt-4">&gt;&gt; SYSTEM_ONLINE = TRUE</div>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 w-full items-center lg:items-start justify-center pb-12">
        
        {/* GAME SECTION */}
        <div className="flex-1 flex flex-col items-center max-w-[500px] w-full">
          <div className="flex justify-between w-full mb-2 text-3xl font-bold border-b-2 border-[var(--color-neon-cyan)] pb-2 uppercase text-white shadow-[0_2px_10px_-5px_var(--color-neon-cyan)]">
            <span className="text-[var(--color-neon-cyan)]">SCORE: <span className="text-white">{score.toString().padStart(4, '0')}</span></span>
            {isGameOver && <span className="neon-magenta-text animate-pulse">FATAL_ERROR</span>}
          </div>
          
          <div className="relative bg-[#020202] neon-border w-full aspect-square outline-none overflow-hidden" tabIndex={0}>
            {/* Grid display visual flair */}
            <div 
              className="absolute inset-0 pointer-events-none opacity-20" 
              style={{
                backgroundImage: 'linear-gradient(var(--color-neon-cyan) 1px, transparent 1px), linear-gradient(90deg, var(--color-neon-cyan) 1px, transparent 1px)',
                backgroundSize: `${CELL_SIZE}% ${CELL_SIZE}%`
              }}
            ></div>

            {/* Snake */}
            {snake.map((segment, index) => (
              <div 
                key={index} 
                className={`absolute bg-[var(--color-neon-cyan)] z-10 ${index === 0 ? 'bg-[var(--color-neon-magenta)] shadow-[0_0_15px_var(--color-neon-magenta)]' : 'shadow-[0_0_5px_var(--color-neon-cyan)] opacity-[0.85]'}`}
                style={{ 
                  left: `${segment.x * CELL_SIZE}%`, 
                  top: `${segment.y * CELL_SIZE}%`,
                  width: `${CELL_SIZE}%`,
                  height: `${CELL_SIZE}%`,
                  border: '1px solid black'
                }}
              />
            ))}

            {/* Food */}
            <div 
              className="absolute bg-[#ffff00] animate-pulse z-10 shadow-[0_0_15px_rgba(255,255,0,0.9)]"
              style={{ 
                left: `${food.x * CELL_SIZE}%`, 
                top: `${food.y * CELL_SIZE}%`,
                width: `${CELL_SIZE}%`,
                height: `${CELL_SIZE}%`,
                clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)'
              }}
            />

            {/* Overlay */}
            {!isPlaying && !isGameOver && (
              <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-20 backdrop-blur-[2px]">
                <button onClick={startGame} className="px-8 py-4 btn-glitch text-3xl font-bold animate-pulse hover:animate-none">
                  [ INIT_SEQUENCE ]
                </button>
              </div>
            )}
            
            {isGameOver && (
              <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20 backdrop-blur-[2px]">
                <div className="text-5xl text-[var(--color-neon-magenta)] mb-8 glitch drop-shadow-[0_0_15px_var(--color-neon-magenta)]" data-text="TERMINATED">TERMINATED</div>
                <button onClick={resetGame} className="px-8 py-4 btn-glitch text-2xl font-bold">
                  [ REBOOT_SYSTEM ]
                </button>
              </div>
            )}
          </div>
          
          <div className="w-full mt-6 bg-[#020202] border border-gray-800 p-4 shadow-[0_0_10px_rgba(0,0,0,0.5)] flex justify-center text-lg text-gray-400 uppercase flex-col items-center">
             <span>// USE <span className="text-[var(--color-neon-cyan)]">[W][A][S][D]</span> OR <span className="text-[var(--color-neon-cyan)]">[ARROWS]</span> TO NAVIGATE</span>
             <span>// AVOID SELF-INTERSECTION & BOUNDARIES</span>
          </div>
        </div>

        {/* MUSIC SECTION */}
        <div className="w-full lg:w-[400px] flex flex-col neon-border p-6 h-fit bg-[#020202]/95 border-[var(--color-neon-magenta)] relative">
          
          {/* Decorative corner pieces */}
          <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[var(--color-neon-magenta)] pointer-events-none"></div>
          <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[var(--color-neon-magenta)] pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[var(--color-neon-magenta)] pointer-events-none"></div>
          <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[var(--color-neon-magenta)] pointer-events-none"></div>

          <h2 className="text-4xl border-b-[3px] border-[var(--color-neon-magenta)] pb-2 mb-6 text-[var(--color-neon-magenta)] font-bold tracking-wider">
            AUDIO_SYS
          </h2>
          
          <audio 
            ref={audioRef} 
            src={PLAYLIST[currentTrackIndex].url}
            onEnded={handleNextTrack}
          />

          <div className="mb-6 bg-black p-4 border border-[var(--color-neon-cyan)] relative overflow-hidden shadow-[inset_0_0_15px_rgba(0,255,255,0.1)]">
            <div className="text-lg text-[var(--color-neon-magenta)] mb-2 uppercase tracking-widest">// NOW_PLAYING</div>
            
            <div className="text-3xl whitespace-nowrap overflow-hidden text-ellipsis neon-cyan-text flex items-center">
              <span className={`mr-2 ${isPlayingMusic ? 'animate-pulse' : ''}`}>{isPlayingMusic ? '>' : '||'}</span> 
              {PLAYLIST[currentTrackIndex].title}
            </div>
            
            <AudioVisualizer isPlaying={isPlayingMusic} />
          </div>

          <div className="flex gap-4 justify-between mb-8">
            <button onClick={handlePrevTrack} className="flex-1 py-3 text-2xl btn-glitch shadow-[0_0_5px_var(--color-neon-magenta)] hover:shadow-[0_0_15px_var(--color-neon-magenta)]" style={{ borderColor: 'var(--color-neon-magenta)' }}>
              &lt;&lt; BACK
            </button>
            <button onClick={togglePlayMusic} className="flex-1 py-3 text-2xl btn-glitch border-[var(--color-neon-cyan)] shadow-[0_0_5px_var(--color-neon-cyan)] hover:bg-[var(--color-neon-cyan)] hover:text-black">
              {isPlayingMusic ? '|| PAUSE' : '>> PLAY'}
            </button>
            <button onClick={handleNextTrack} className="flex-1 py-3 text-2xl btn-glitch shadow-[0_0_5px_var(--color-neon-magenta)] hover:shadow-[0_0_15px_var(--color-neon-magenta)]" style={{ borderColor: 'var(--color-neon-magenta)' }}>
              SKIP &gt;&gt;
            </button>
          </div>

          <div className="flex flex-col gap-2 bg-[#050505] p-4 border border-gray-800">
            <div className="text-lg text-[var(--color-neon-magenta)] uppercase border-b border-gray-800 pb-2 mb-2">// PLAYLIST</div>
            {PLAYLIST.map((track, idx) => (
              <div 
                key={track.id} 
                className={`text-2xl cursor-pointer py-2 px-3 border-l-4 transition-colors ${
                  idx === currentTrackIndex 
                    ? 'text-[var(--color-neon-cyan)] border-[var(--color-neon-cyan)] bg-[var(--color-neon-cyan)]/10 shadow-[inset_0_0_10px_rgba(0,255,255,0.1)]' 
                    : 'text-gray-500 border-transparent hover:text-[var(--color-neon-cyan)] hover:border-[var(--color-neon-magenta)] hover:bg-[#111]'
                }`}
                onClick={() => selectTrack(idx)}
              >
                <span className="text-gray-600 mr-2">[{idx + 1}]</span> 
                {track.title}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
