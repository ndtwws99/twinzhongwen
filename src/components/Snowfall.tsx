import type { CSSProperties } from 'react';

interface SnowfallProps {
  enabled: boolean;
}

interface FlakeConfig {
  id: number;
  left: string;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  opacity: number;
  char: string;
}

const FLAKES: FlakeConfig[] = [
  { id: 1, left: '3%', size: 11, duration: 15, delay: -2, drift: 24, opacity: 0.48, char: '❄' },
  { id: 2, left: '9%', size: 8, duration: 19, delay: -11, drift: -18, opacity: 0.36, char: '•' },
  { id: 3, left: '16%', size: 13, duration: 17, delay: -6, drift: 30, opacity: 0.42, char: '❄' },
  { id: 4, left: '24%', size: 7, duration: 21, delay: -14, drift: -22, opacity: 0.34, char: '•' },
  { id: 5, left: '31%', size: 10, duration: 16, delay: -4, drift: 20, opacity: 0.45, char: '❅' },
  { id: 6, left: '39%', size: 8, duration: 22, delay: -17, drift: -26, opacity: 0.35, char: '•' },
  { id: 7, left: '47%', size: 12, duration: 18, delay: -9, drift: 28, opacity: 0.42, char: '❄' },
  { id: 8, left: '54%', size: 7, duration: 20, delay: -3, drift: -20, opacity: 0.32, char: '•' },
  { id: 9, left: '62%', size: 11, duration: 16, delay: -12, drift: 22, opacity: 0.46, char: '❅' },
  { id: 10, left: '69%', size: 9, duration: 23, delay: -7, drift: -28, opacity: 0.36, char: '❄' },
  { id: 11, left: '76%', size: 7, duration: 18, delay: -15, drift: 18, opacity: 0.34, char: '•' },
  { id: 12, left: '83%', size: 13, duration: 17, delay: -5, drift: -24, opacity: 0.44, char: '❄' },
  { id: 13, left: '90%', size: 8, duration: 21, delay: -10, drift: 26, opacity: 0.38, char: '•' },
  { id: 14, left: '96%', size: 11, duration: 15, delay: -1, drift: -16, opacity: 0.42, char: '❅' },
];

export function Snowfall({ enabled }: SnowfallProps) {
  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden select-none"
    >
      {FLAKES.map((flake, idx) => {
        const style = {
          left: flake.left,
          top: '-24px',
          fontSize: `${flake.size}px`,
          animationDuration: `${flake.duration}s`,
          animationDelay: `${flake.delay}s`,
          '--flake-drift': `${flake.drift}px`,
          '--flake-opacity': String(flake.opacity),
        } as CSSProperties;

        return (
          <span
            key={flake.id}
            style={style}
            className={`noel-flake absolute text-[#7CA1A6] drop-shadow-[0_0_2px_rgba(255,255,255,0.9)] dark:text-[#E7F3F5] dark:drop-shadow-[0_0_4px_rgba(255,255,255,0.45)] ${
              idx % 2 === 1 ? 'hidden sm:inline' : ''
            }`}
          >
            {flake.char}
          </span>
        );
      })}
    </div>
  );
}
