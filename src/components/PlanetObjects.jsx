import { starPath } from './Alien.jsx';

// 행성에 놓는 오브젝트 그림 (모두 SVG로 직접 그렸어요). 아래 가운데가 바닥에 닿아요.
export default function PlanetObject({ type, lit = false }) {
  const body = SHAPES[type];
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ overflow: 'visible' }} aria-hidden="true">
      {body ? body(lit) : null}
    </svg>
  );
}

const glowFilter = (
  <defs>
    <radialGradient id="po-glow">
      <stop offset="0" stopColor="#FFF7B0" stopOpacity="0.9" />
      <stop offset="1" stopColor="#FFF7B0" stopOpacity="0" />
    </radialGradient>
  </defs>
);

const SHAPES = {
  starTree: () => (
    <g>
      <path d="M44 100 L46 62 Q50 56 54 62 L56 100 Z" fill="#9C7BC9" />
      <path d="M50 70 Q38 64 34 56 M50 74 Q62 66 68 60" stroke="#9C7BC9" strokeWidth="4" fill="none" strokeLinecap="round" />
      <circle cx="50" cy="38" r="26" fill="#9EEBCF" />
      <circle cx="30" cy="50" r="16" fill="#8FE0C2" />
      <circle cx="70" cy="50" r="16" fill="#8FE0C2" />
      <circle cx="42" cy="28" r="12" fill="#B6F3DC" />
      <path d={starPath(38, 40, 6)} fill="#FFE68A" className="twinkle" />
      <path d={starPath(62, 30, 7)} fill="#FFE68A" className="twinkle d2" />
      <path d={starPath(54, 54, 5)} fill="#FFE68A" className="twinkle d3" />
      <path d={starPath(26, 52, 4)} fill="#fff" className="twinkle d1" />
      <path d={starPath(74, 52, 5)} fill="#FFE68A" className="twinkle" />
    </g>
  ),
  moonHouse: (lit) => (
    <g>
      {lit && <circle cx="50" cy="60" r="50" fill="url(#po-glow)" />}
      {glowFilter}
      <path d="M58 8 A44 44 0 1 0 92 82 A36 36 0 1 1 58 8 Z" fill="#FFE68A" stroke="#fff" strokeWidth="2" />
      <rect x="66" y="20" width="7" height="14" rx="2" fill="#C9A0F0" />
      <path d={starPath(69.5, 16, 5)} fill="#fff" />
      <rect x="30" y="74" width="16" height="26" rx="8" fill="#B39DFF" stroke="#fff" strokeWidth="2" />
      <circle cx="42" cy="88" r="1.6" fill="#fff" />
      <circle cx="28" cy="52" r="7" fill={lit ? '#FFF6B0' : '#8C7AD6'} stroke="#fff" strokeWidth="2" />
      <circle cx="46" cy="38" r="6" fill={lit ? '#FFF6B0' : '#8C7AD6'} stroke="#fff" strokeWidth="2" />
      <circle cx="20" cy="76" r="5" fill={lit ? '#FFF6B0' : '#8C7AD6'} stroke="#fff" strokeWidth="2" />
    </g>
  ),
  cloudBed: () => (
    <g>
      <rect x="16" y="84" width="6" height="14" rx="3" fill="#C9B6FF" />
      <rect x="78" y="84" width="6" height="14" rx="3" fill="#C9B6FF" />
      <path d="M10 86 C0 86 0 66 14 66 C14 52 34 50 40 60 C46 48 66 50 68 62 C84 56 100 70 90 86 Z" fill="#fff" />
      <ellipse cx="28" cy="66" rx="13" ry="7" fill="#FFD1E6" />
      <path d="M38 70 Q64 64 90 72 L90 86 L38 86 Z" fill="#A9D8FF" />
      <path d={starPath(56, 76, 3.5)} fill="#FFE68A" />
      <path d={starPath(74, 78, 3)} fill="#FFE68A" />
    </g>
  ),
  flower: () => (
    <g>
      <path d="M50 100 Q48 80 50 56" stroke="#7DD3A8" strokeWidth="5" fill="none" strokeLinecap="round" />
      <ellipse cx="38" cy="82" rx="11" ry="5" fill="#8FE0B8" transform="rotate(-30 38 82)" />
      <ellipse cx="62" cy="76" rx="11" ry="5" fill="#8FE0B8" transform="rotate(30 62 76)" />
      <g className="petals">
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <ellipse key={a} cx="50" cy="26" rx="9" ry="15" fill="#FFB8D9" stroke="#fff" strokeWidth="1.5" transform={`rotate(${a} 50 40)`} />
        ))}
      </g>
      <circle cx="50" cy="40" r="9" fill="#FFE68A" />
      <path d={starPath(50, 40, 4)} fill="#fff" className="twinkle" />
    </g>
  ),
  lake: () => (
    <g>
      <defs>
        <linearGradient id="lake-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#B8E6FF" />
          <stop offset="1" stopColor="#7FB8F0" />
        </linearGradient>
      </defs>
      <ellipse cx="50" cy="84" rx="48" ry="15" fill="url(#lake-g)" stroke="#fff" strokeWidth="2" />
      <ellipse cx="50" cy="84" rx="30" ry="8" fill="none" stroke="#fff" strokeWidth="1.5" opacity="0.6" className="ripple" />
      <path d={starPath(34, 82, 3.5)} fill="#FFF6B0" className="twinkle" />
      <path d={starPath(64, 86, 3)} fill="#FFF6B0" className="twinkle d2" />
      <path d={starPath(52, 79, 2.5)} fill="#fff" className="twinkle d3" />
    </g>
  ),
  fireflies: (lit) => (
    <g>
      {glowFilter}
      {lit && <circle cx="50" cy="55" r="60" fill="url(#po-glow)" />}
      <path d="M30 100 Q32 86 28 78 M38 100 Q40 88 44 82 M62 100 Q60 86 64 78 M70 100 Q72 90 68 84" stroke="#7DD3A8" strokeWidth="3" fill="none" strokeLinecap="round" />
      {[[30, 40], [55, 25], [70, 50], [42, 62], [62, 70], [20, 64]].map(([x, y], i) => (
        <g key={i} className={`firefly f${i}`}>
          <circle cx={x} cy={y} r="9" fill="url(#po-glow)" />
          <circle cx={x} cy={y} r="3.2" fill="#FFF27A" />
        </g>
      ))}
    </g>
  ),
  mushroom: () => (
    <g>
      <path d="M40 100 Q38 74 44 64 L56 64 Q62 74 60 100 Z" fill="#FFF3DC" stroke="#fff" strokeWidth="1.5" />
      <path d="M12 66 Q14 24 50 22 Q86 24 88 66 Q50 74 12 66 Z" fill="#C9B6FF" stroke="#fff" strokeWidth="2" />
      <circle cx="32" cy="46" r="6" fill="#fff" opacity="0.9" />
      <circle cx="56" cy="36" r="7" fill="#fff" opacity="0.9" />
      <circle cx="72" cy="54" r="5" fill="#fff" opacity="0.9" />
      <circle cx="46" cy="84" r="2" fill="#3B2F5C" /><circle cx="54" cy="84" r="2" fill="#3B2F5C" />
      <path d="M47 89 Q50 92 53 89" stroke="#3B2F5C" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </g>
  ),
  starDeco: () => (
    <g>
      <rect x="48" y="58" width="4" height="42" rx="2" fill="#C9B6FF" />
      <g className="spin-me">
        <path d={starPath(50, 36, 30, 0.5)} fill="#FFE68A" stroke="#fff" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="43" cy="36" r="2.5" fill="#3B2F5C" /><circle cx="57" cy="36" r="2.5" fill="#3B2F5C" />
        <path d="M45 43 Q50 47 55 43" stroke="#3B2F5C" strokeWidth="2" fill="none" strokeLinecap="round" />
        <ellipse cx="38" cy="42" rx="3.5" ry="2" fill="#FF8FB1" opacity="0.6" />
        <ellipse cx="62" cy="42" rx="3.5" ry="2" fill="#FF8FB1" opacity="0.6" />
      </g>
    </g>
  ),
  rainbow: () => (
    <g fill="none" strokeLinecap="round">
      {['#FFB8D9', '#FFCBA8', '#FFEB99', '#9EEBCF', '#A9D8FF', '#C9B6FF'].map((c, i) => (
        <path key={c} d={`M${6 + i * 5} 92 A${44 - i * 5} ${50 - i * 5} 0 0 1 ${94 - i * 5} 92`} stroke={c} strokeWidth="5.5" />
      ))}
      <ellipse cx="10" cy="92" rx="12" ry="7" fill="#fff" />
      <ellipse cx="90" cy="92" rx="12" ry="7" fill="#fff" />
    </g>
  ),
  miniPlanet: () => (
    <g className="bob">
      <ellipse cx="50" cy="96" rx="18" ry="4" fill="#000" opacity="0.15" />
      <circle cx="50" cy="48" r="24" fill="#FFB8D9" />
      <path d="M30 40 Q50 34 70 42" stroke="#F28FBE" strokeWidth="4" fill="none" />
      <path d="M28 54 Q50 60 72 52" stroke="#F28FBE" strokeWidth="3" fill="none" />
      <ellipse cx="50" cy="50" rx="42" ry="10" fill="none" stroke="#FFE68A" strokeWidth="4" transform="rotate(-15 50 50)" />
      <circle cx="42" cy="40" r="5" fill="#fff" opacity="0.5" />
    </g>
  ),
  lantern: (lit) => (
    <g>
      {glowFilter}
      <circle cx="50" cy="34" r={lit ? 48 : 30} fill="url(#po-glow)" />
      <rect x="47" y="44" width="6" height="56" rx="3" fill="#8C7AD6" />
      <path d="M36 16 L64 16 L60 46 L40 46 Z" fill="#FFF1A8" stroke="#8C7AD6" strokeWidth="3" strokeLinejoin="round" />
      <path d="M32 16 L50 4 L68 16 Z" fill="#8C7AD6" />
      <path d={starPath(50, 31, 6)} fill="#FFB84D" />
    </g>
  ),
  crystal: () => (
    <g stroke="#fff" strokeWidth="2" strokeLinejoin="round">
      <path d="M50 100 L38 50 L50 16 L62 50 Z" fill="#BDE8FF" />
      <path d="M38 100 L24 66 L30 44 L44 70 Z" fill="#E3D4FF" />
      <path d="M62 100 L76 64 L72 40 L56 70 Z" fill="#FFD1E6" />
      <path d="M50 22 L54 48" stroke="#fff" strokeWidth="2.5" opacity="0.8" />
      <path d={starPath(70, 22, 5)} fill="#FFE68A" stroke="none" className="twinkle" />
    </g>
  ),
};

// 오브젝트를 눌렀을 때 나오는 반짝이와 소리
export const OBJECT_EFFECTS = {
  starTree: { emojis: ['⭐', '🌟', '✨'], sound: 'sparkle', fall: true },
  moonHouse: { emojis: ['💡', '✨'], sound: 'hello', toggle: true },
  cloudBed: { emojis: ['💤', '☁️'], sound: 'bounce' },
  flower: { emojis: ['🌸', '💮', '✨'], sound: 'pop' },
  lake: { emojis: ['💧', '✨', '🐟'], sound: 'drop' },
  fireflies: { emojis: ['✨', '💛'], sound: 'sparkle', toggle: true, light: true },
  mushroom: { emojis: ['🍄', '✨'], sound: 'bounce' },
  starDeco: { emojis: ['⭐', '💫'], sound: 'star' },
  rainbow: { emojis: ['🌈', '✨', '💖'], sound: 'magic' },
  miniPlanet: { emojis: ['🪐', '⭐'], sound: 'whoosh' },
  lantern: { emojis: ['🔆', '✨'], sound: 'sparkle', toggle: true, light: true },
  crystal: { emojis: ['🎵', '🎶', '💎'], sound: 'success' },
};
