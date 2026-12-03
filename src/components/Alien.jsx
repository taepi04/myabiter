import { useEffect, useId, useRef, useState } from 'react';
import { BODIES, findColor } from '../data/alienParts.js';

// ABITER 외계인: 큰 머리 + 짧고 통통한 몸, 광택 있는 3D 피규어 느낌.
// 머리 모양·색·눈·입·안테나·날개·뿔·액세서리를 바꿔도 기본 실루엣은 그대로예요.

// ───────── 도형 도우미 ─────────
export const heartPath = (cx, cy, s) =>
  `M${cx} ${cy + s * 0.9} C${cx - s * 1.5} ${cy - s * 0.1}, ${cx - s * 0.9} ${cy - s * 1.2}, ${cx} ${cy - s * 0.35} C${cx + s * 0.9} ${cy - s * 1.2}, ${cx + s * 1.5} ${cy - s * 0.1}, ${cx} ${cy + s * 0.9} Z`;

export const starPath = (cx, cy, r, inner = 0.48, n = 5) => {
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const rr = i % 2 === 0 ? r : r * inner;
    const a = (Math.PI / n) * i - Math.PI / 2;
    d += `${i === 0 ? 'M' : 'L'}${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)} `;
  }
  return d + 'Z';
};

const INK = '#1A1530';
const EYE_Y = 104;
const MOUTH_Y = 128;
const HEAD_META = {
  round: { cheek: 58, half: 70 },
  bean: { cheek: 64, half: 58 },
  jelly: { cheek: 58, half: 66 },
  drop: { cheek: 58, half: 70 },
  cloud: { cheek: 56, half: 74 },
};

function HeadShape({ type, ...p }) {
  switch (type) {
    case 'bean': return <ellipse cx="100" cy="96" rx="58" ry="66" {...p} />;
    case 'jelly': return <rect x="34" y="40" width="132" height="120" rx="54" {...p} />;
    case 'drop': return <path d="M100 28 C132 62 170 80 170 116 C170 150 140 162 100 162 C60 162 30 150 30 116 C30 80 68 62 100 28 Z" {...p} />;
    case 'cloud': return <path d="M58 152 C22 152 18 106 50 98 C46 62 90 42 110 66 C134 40 180 64 160 100 C192 110 184 154 146 152 C136 170 70 172 58 152 Z" {...p} />;
    default: return <ellipse cx="100" cy="98" rx="70" ry="62" {...p} />;
  }
}

const TORSO = 'M72 146 C64 170 64 196 76 206 L124 206 C136 196 136 170 128 146 Z';

// ───────── 눈 ─────────
function Eyes({ type, mood, blink, look, main, ids }) {
  const lx = (look?.x || 0) * 3.5;
  const ly = (look?.y || 0) * 3;
  let positions = [[74, EYE_Y, 1], [126, EYE_Y, 1]];
  if (type === 'one') positions = [[100, EYE_Y - 2, 1.45]];
  if (type === 'three') positions = [[70, EYE_Y + 2, 0.7], [100, EYE_Y - 12, 0.7], [130, EYE_Y + 2, 0.7]];

  if (mood === 'sleep' || blink) {
    return positions.map(([x, y, s], i) => (
      <path key={i} d={`M${x - 12 * s} ${y} Q${x} ${y + 9 * s} ${x + 12 * s} ${y}`} stroke={INK} strokeWidth="4.5" fill="none" strokeLinecap="round" />
    ));
  }
  if (mood === 'happy') {
    return positions.map(([x, y, s], i) => (
      <path key={i} d={`M${x - 12 * s} ${y + 4} Q${x} ${y - 11 * s} ${x + 12 * s} ${y + 4}`} stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
    ));
  }
  const eyeType = mood === 'love' ? 'heart' : type;
  const big = mood === 'surprised' ? 1.12 : 1;

  return positions.map(([x0, y0, s0], i) => {
    const s = s0 * big;
    const x = x0 + lx * 0.4;
    const y = y0 + ly * 0.4;
    if (eyeType === 'heart') return <path key={i} d={heartPath(x0, y0, 15 * s)} fill="#FF5FA2" stroke="#fff" strokeWidth="2" className="eye-pop" />;
    if (eyeType === 'star') return <path key={i} d={starPath(x0, y0, 17 * s)} fill="#FFD23F" stroke="#fff" strokeWidth="2" className="eye-pop" />;
    return (
      <g key={i}>
        {/* 반짝이는 검은 큰 눈 */}
        <ellipse cx={x} cy={y} rx={18 * s} ry={20.5 * s} fill={`url(#${ids.eye})`} />
        <ellipse cx={x} cy={y} rx={18 * s} ry={20.5 * s} fill="none" stroke="#0A0814" strokeWidth={1.5} opacity="0.6" />
        <circle cx={x + 5.5 * s + lx * 0.5} cy={y - 7 * s + ly * 0.4} r={5.4 * s} fill="#fff" />
        <circle cx={x - 5 * s + lx * 0.3} cy={y + 7 * s} r={2 * s} fill="#fff" opacity="0.85" />
        {eyeType === 'sparkle' && (
          <>
            <circle cx={x + 1 * s} cy={y + 2 * s} r={1.6 * s} fill="#fff" opacity="0.8" />
            <path d={starPath(x0 + 15 * s, y0 - 17 * s, 5 * s)} fill="#FFE27A" className="twinkle" />
          </>
        )}
        {eyeType === 'sleepy' && (
          <path d={`M${x0 - 18 * s} ${y0 - 1} A${17.5 * s} ${20 * s} 0 0 1 ${x0 + 18 * s} ${y0 - 1} Z`} fill={main} />
        )}
      </g>
    );
  });
}

function Mouth({ type, mood }) {
  const y = MOUTH_Y;
  const t = mood === 'surprised' ? 'o' : mood === 'sleep' ? 'sleep' : mood === 'happy' || mood === 'love' ? (type === 'cat' ? 'cat' : 'open') : type;
  switch (t) {
    case 'open':
      return (
        <g>
          <path d={`M86 ${y - 2} Q100 ${y + 20} 114 ${y - 2} Z`} fill="#6E1640" />
          <path d={`M93 ${y + 8} Q100 ${y + 14} 107 ${y + 8} Q100 ${y + 4} 93 ${y + 8} Z`} fill="#FF7AA8" />
        </g>
      );
    case 'cat': return <path d={`M86 ${y} Q93 ${y + 8} 100 ${y + 1} Q107 ${y + 8} 114 ${y}`} stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />;
    case 'o': return <ellipse cx="100" cy={y + 5} rx="6.5" ry="8" fill="#6E1640" />;
    case 'sleep': return <ellipse cx="100" cy={y + 4} rx="4.5" ry="3.5" fill="#6E1640" />;
    case 'tongue':
      return (
        <g>
          <path d={`M88 ${y} Q100 ${y + 12} 112 ${y}`} stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d={`M100 ${y + 5} Q100 ${y + 18} 107 ${y + 16} Q113 ${y + 10} 109 ${y + 3} Z`} fill="#FF7AA8" stroke="#6E1640" strokeWidth="1.5" />
        </g>
      );
    case 'tooth':
      return (
        <g>
          <path d={`M86 ${y - 2} Q100 ${y + 18} 114 ${y - 2} Z`} fill="#6E1640" />
          <rect x="95" y={y - 2} width="10" height="7" rx="2" fill="#fff" />
        </g>
      );
    default:
      // 작고 귀여운 미소 (광택 있는 자홍색)
      return (
        <g>
          <path d={`M88 ${y - 1} Q100 ${y + 14} 112 ${y - 1} Q100 ${y + 4} 88 ${y - 1} Z`} fill="#8E1F55" />
          <path d={`M93 ${y + 3} Q100 ${y + 7} 107 ${y + 3}`} stroke="#FF8FB8" strokeWidth="1.5" fill="none" opacity="0.8" strokeLinecap="round" />
        </g>
      );
  }
}

function Antenna({ type, top, stage, stalkColor, ids }) {
  if (type === 'none') return null;
  const glow = stage >= 3 ? 'antenna-glow' : '';
  const stalk = (x1, y1, x2, y2, w = 7) => (
    <path d={`M${x1} ${y1} Q${(x1 + x2) / 2 + (x2 < x1 ? 4 : x2 > x1 ? -4 : -6)} ${(y1 + y2) / 2} ${x2} ${y2}`} stroke={stalkColor} strokeWidth={w} fill="none" strokeLinecap="round" />
  );
  const orb = (cx, cy, r) => (
    <g className={glow}>
      <circle cx={cx} cy={cy} r={r} fill={`url(#${ids.orb})`} />
      <ellipse cx={cx - r * 0.3} cy={cy - r * 0.35} rx={r * 0.32} ry={r * 0.24} fill="#fff" opacity="0.75" />
    </g>
  );
  switch (type) {
    case 'double':
      return (
        <g className="antenna-wobble">
          {stalk(80, top + 18, 62, top - 18, 9)}{stalk(120, top + 18, 138, top - 18, 9)}
          {orb(57, top - 28, 15.5)}{orb(143, top - 28, 15.5)}
        </g>
      );
    case 'star':
      return <g className="antenna-wobble">{stalk(100, top + 14, 100, top - 22, 6)}<path d={starPath(100, top - 34, 14)} fill="#FFD23F" stroke="#fff" strokeWidth="2" className={glow} /></g>;
    case 'heart':
      return <g className="antenna-wobble">{stalk(100, top + 14, 100, top - 22, 6)}<path d={heartPath(100, top - 32, 12)} fill="#FF6FA8" stroke="#fff" strokeWidth="2" className={glow} /></g>;
    case 'spring':
      return (
        <g className="antenna-wobble">
          <path d={`M100 ${top + 12} l-8 -6 l16 -6 l-16 -6 l16 -6 l-8 -6`} stroke={stalkColor} strokeWidth="5" fill="none" strokeLinejoin="round" strokeLinecap="round" />
          {orb(100, top - 28, 10)}
        </g>
      );
    default:
      return <g className="antenna-wobble">{stalk(100, top + 14, 100, top - 20, 6)}{orb(100, top - 30, 11)}</g>;
  }
}

function Horns({ type, top }) {
  if (type === 'none') return null;
  const mirror = (el) => <>{el}<g transform="translate(200,0) scale(-1,1)">{el}</g></>;
  switch (type) {
    case 'nubs': return mirror(<ellipse cx="70" cy={top + 14} rx="10" ry="14" fill="#FFC98F" stroke="#fff" strokeWidth="2" />);
    case 'unicorn':
      return (
        <g>
          <path d={`M90 ${top + 14} L100 ${top - 36} L110 ${top + 14} Z`} fill="#FFD866" stroke="#fff" strokeWidth="2" />
          <path d={`M93 ${top + 2} L106 ${top - 4} M95 ${top - 12} L104 ${top - 17}`} stroke="#F0A93A" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    case 'moon': return mirror(<path d={`M62 ${top + 22} Q44 ${top - 10} 72 ${top - 26} Q60 ${top - 4} 78 ${top + 16} Z`} fill="#FFE27A" stroke="#fff" strokeWidth="2" />);
    case 'crystal': return mirror(<path d={`M64 ${top + 20} L56 ${top - 8} L68 ${top - 24} L80 ${top} Z`} fill="#A8E6FF" stroke="#fff" strokeWidth="2" opacity="0.95" />);
    default: return null;
  }
}

function Wings({ type }) {
  if (type === 'none') return null;
  let shape = null;
  switch (type) {
    case 'fairy':
      shape = <path d="M50 112 C14 58 -18 92 8 124 C-12 152 22 172 50 136 Z" fill="#BFEBFF" opacity="0.85" stroke="#fff" strokeWidth="3" />;
      break;
    case 'angel':
      shape = (
        <g fill="#fff" stroke="#DCD3FF" strokeWidth="2">
          <ellipse cx="24" cy="100" rx="30" ry="15" transform="rotate(-22 24 100)" />
          <ellipse cx="22" cy="118" rx="27" ry="13" transform="rotate(-8 22 118)" />
          <ellipse cx="28" cy="134" rx="21" ry="10" transform="rotate(8 28 134)" />
        </g>
      );
      break;
    case 'butterfly':
      shape = (
        <g stroke="#fff" strokeWidth="3">
          <path d="M52 112 C20 54 -16 78 6 112 C14 124 34 122 52 118 Z" fill="#FF8FC8" />
          <path d="M52 124 C26 124 6 150 26 162 C40 168 50 146 54 130 Z" fill="#9C7BFF" />
          <circle cx="22" cy="96" r="6" fill="#fff" stroke="none" opacity="0.8" />
        </g>
      );
      break;
    case 'tiny':
      shape = <ellipse cx="34" cy="116" rx="18" ry="12" fill="#fff" stroke="#DCD3FF" strokeWidth="2" transform="rotate(-20 34 116)" />;
      break;
    default: return null;
  }
  // 어깨(몸통 옆) 높이에 붙여요
  const placed = <g transform="translate(18 40)"><g className="wing wing-l">{shape}</g></g>;
  return <g>{placed}<g transform="translate(200,0) scale(-1,1)">{placed}</g></g>;
}

function Cape() {
  return (
    <g>
      <path d="M70 150 C50 182 36 204 30 220 Q100 204 170 220 C164 204 150 182 130 150 Z" fill="#5B3CD6" stroke="#fff" strokeWidth="3" />
      <path d={starPath(58, 204, 6)} fill="#FFD23F" />
      <path d={starPath(142, 206, 5)} fill="#FFD23F" />
    </g>
  );
}

function AccessoryFront({ type, top, eyeType, clip, half }) {
  switch (type) {
    case 'bow':
      return (
        <g transform={`translate(${100 + half * 0.52} ${top + 22}) rotate(18)`}>
          <path d="M0 0 L-20 -12 L-20 12 Z M0 0 L20 -12 L20 12 Z" fill="#FF6FB0" stroke="#fff" strokeWidth="2.5" strokeLinejoin="round" />
          <circle r="6" fill="#FF4F9E" stroke="#fff" strokeWidth="2" />
        </g>
      );
    case 'nightcap':
      return (
        <g>
          <path d={`M54 ${top + 22} Q64 ${top - 46} 152 ${top - 38} Q122 ${top - 14} 148 ${top + 22} Z`} fill="#5D7BFF" stroke="#fff" strokeWidth="2.5" />
          <path d={starPath(96, top - 2, 7)} fill="#FFD23F" />
          <path d={starPath(122, top - 18, 5)} fill="#FFD23F" />
          <ellipse cx="101" cy={top + 22} rx="52" ry="11" fill="#fff" />
          <circle cx="154" cy={top - 38} r="10" fill="#fff" />
        </g>
      );
    case 'glasses': {
      const eyes = eyeType === 'one' ? [[100, EYE_Y - 2, 28]] : [[74, EYE_Y, 22], [126, EYE_Y, 22]];
      return (
        <g fill="rgba(255,255,255,0.12)" stroke="#3A2A8A" strokeWidth="4">
          {eyes.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}
          {eyes.length === 2 && <path d={`M96 ${EYE_Y - 2} Q100 ${EYE_Y - 7} 104 ${EYE_Y - 2}`} fill="none" />}
        </g>
      );
    }
    case 'flower':
      return (
        <g transform={`translate(${100 + half * 0.55} ${top + 26})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="0" cy="-9" rx="6" ry="9" fill="#FF9AD0" stroke="#fff" strokeWidth="1.5" transform={`rotate(${a})`} />
          ))}
          <circle r="5" fill="#FFD23F" />
        </g>
      );
    case 'scarf':
      return (
        <g>
          <g clipPath={`url(#${clip})`}>
            <rect x="50" y="146" width="100" height="16" rx="8" fill="#FF5F8F" />
            <path d="M70 148 v12 M86 148 v12 M102 148 v12 M118 148 v12 M134 148 v12" stroke="#fff" strokeWidth="4" opacity="0.55" />
          </g>
          <path d="M116 156 L126 186 L138 182 L128 154 Z" fill="#FF5F8F" stroke="#fff" strokeWidth="2" />
        </g>
      );
    case 'headphones':
      return (
        <g>
          <path d={`M${100 - half + 6} 104 C${100 - half + 6} ${top - 18} ${100 + half - 6} ${top - 18} ${100 + half - 6} 104`} stroke="#4B2FD0" strokeWidth="8" fill="none" strokeLinecap="round" />
          <rect x={100 - half - 6} y="88" width="22" height="34" rx="10" fill="#FF6FB0" stroke="#fff" strokeWidth="2" />
          <rect x={100 + half - 16} y="88" width="22" height="34" rx="10" fill="#FF6FB0" stroke="#fff" strokeWidth="2" />
        </g>
      );
    case 'crown':
      return (
        <g transform={`translate(0 ${top - 4})`}>
          <path d="M74 14 L70 -16 L86 -2 L100 -22 L114 -2 L130 -16 L126 14 Z" fill="#FFD23F" stroke="#fff" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="100" cy="3" r="4.5" fill="#FF5FA2" />
          <circle cx="83" cy="6" r="3" fill="#3FD0FF" />
          <circle cx="117" cy="6" r="3" fill="#3FD0FF" />
        </g>
      );
    case 'necklace':
      return (
        <g>
          <path d="M80 152 Q100 172 120 152" stroke="#FFE27A" strokeWidth="3" fill="none" strokeDasharray="2 5" strokeLinecap="round" />
          <path d="M96 160 A10 10 0 1 0 108 174 A8 8 0 1 1 96 160 Z" fill="#FFE27A" stroke="#fff" strokeWidth="1.5" />
        </g>
      );
    default: return null;
  }
}

function PajamaPattern({ id, type }) {
  const base = { stars: '#5D7BFF', moons: '#8E6BFF', stripes: '#FFFFFF', dots: '#4FB6FF' }[type] || '#5D7BFF';
  return (
    <pattern id={id} width="20" height="20" patternUnits="userSpaceOnUse">
      <rect width="20" height="20" fill={base} />
      {type === 'stars' && <path d={starPath(10, 10, 5)} fill="#FFE27A" />}
      {type === 'moons' && <path d="M7 5 A6 6 0 1 0 15 14 A5 5 0 1 1 7 5 Z" fill="#FFF3C4" />}
      {type === 'stripes' && <rect width="20" height="7" fill="#8FC2FF" />}
      {type === 'dots' && <circle cx="10" cy="10" r="4" fill="#fff" />}
    </pattern>
  );
}

// ───────── 외계인 본체 ─────────
export default function Alien({
  alien, stage = 1, mood = 'normal', look, size = 220, glow = false, wave = false,
  className = '', onClick, idle = true, style, still = false,
}) {
  const rawId = useId().replace(/:/g, '');
  const [blink, setBlink] = useState(false);
  const timer = useRef();

  useEffect(() => {
    if (mood === 'sleep' || still) return undefined;
    let alive = true;
    const loop = () => {
      timer.current = setTimeout(() => {
        if (!alive) return;
        setBlink(true);
        setTimeout(() => alive && setBlink(false), 150);
        loop();
      }, 2400 + Math.random() * 3200);
    };
    loop();
    return () => { alive = false; clearTimeout(timer.current); };
  }, [mood, still]);

  const color = findColor(alien.color);
  const head = BODIES.find((b) => b.id === alien.body) || BODIES[0];
  const meta = HEAD_META[head.id] || HEAD_META.round;
  const top = head.top;
  const ids = {
    fill: `fill-${rawId}`, torso: `torso-${rawId}`, clip: `clip-${rawId}`, glow: `glow-${rawId}`,
    pj: `pj-${rawId}`, eye: `eye-${rawId}`, orb: `orb-${rawId}`, blur: `blur-${rawId}`,
  };
  const scale = [0.84, 0.9, 0.96, 1][stage - 1] || 1;
  const fillUrl = `url(#${ids.fill})`;

  return (
    <div
      className={`alien-wrap ${idle ? `idle-${alien.personality}` : ''} ${className}`}
      style={{ width: size, height: size * 1.08, ...style }}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      aria-label={onClick ? `${alien.name} 쓰다듬기` : alien.name}
    >
      <svg viewBox="-30 -50 260 280" width="100%" height="100%" style={{ overflow: 'visible' }}>
        <defs>
          {color.gradient ? (
            <linearGradient id={ids.fill} x1="0" y1="0" x2="1" y2="1">
              {color.gradient.map((c, i) => <stop key={i} offset={i / (color.gradient.length - 1)} stopColor={c} />)}
            </linearGradient>
          ) : (
            <radialGradient id={ids.fill} cx="40%" cy="30%" r="78%">
              <stop offset="0" stopColor={color.light} />
              <stop offset="0.45" stopColor={color.main} />
              <stop offset="1" stopColor={color.shade} />
            </radialGradient>
          )}
          <radialGradient id={ids.eye} cx="40%" cy="35%" r="70%">
            <stop offset="0" stopColor="#3A3556" />
            <stop offset="0.6" stopColor="#14111F" />
            <stop offset="1" stopColor="#050409" />
          </radialGradient>
          <radialGradient id={ids.orb} cx="35%" cy="30%" r="75%">
            <stop offset="0" stopColor="#F2D2FF" />
            <stop offset="0.45" stopColor="#C383F5" />
            <stop offset="1" stopColor="#6F57E6" />
          </radialGradient>
          <radialGradient id={ids.glow}>
            <stop offset="0" stopColor="#FFF6C8" stopOpacity="0.85" />
            <stop offset="0.45" stopColor={color.main} stopOpacity="0.4" />
            <stop offset="1" stopColor={color.main} stopOpacity="0" />
          </radialGradient>
          <filter id={ids.blur} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.5" /></filter>
          <clipPath id={ids.clip}><path d={TORSO} /></clipPath>
          {alien.pajama && alien.pajama !== 'none' && <PajamaPattern id={ids.pj} type={alien.pajama} />}
        </defs>

        <g transform={`translate(100 130) scale(${scale}) translate(-100 -130)`}>
          {(stage >= 3 || glow) && <circle cx="100" cy="125" r={glow ? 150 : 120} fill={`url(#${ids.glow})`} className="alien-aura" />}
          {stage >= 4 && <ellipse cx="100" cy={top - 54} rx="30" ry="8" fill="none" stroke="#FFE27A" strokeWidth="4" className="halo" />}

          {alien.accessory === 'cape' && <Cape />}
          <Wings type={alien.wings} />
          <Antenna type={alien.antenna} top={top} stage={stage} stalkColor={color.shade} ids={ids} />
          <Horns type={alien.horns} top={top} />

          {/* 다리 */}
          <rect x="74" y="190" width="22" height="28" rx="11" fill={fillUrl} />
          <rect x="104" y="190" width="22" height="28" rx="11" fill={fillUrl} />
          {/* 팔 */}
          <ellipse cx="62" cy="172" rx="11" ry="20" fill={fillUrl} transform="rotate(32 62 172)" />
          <g className={wave ? 'arm-wave' : ''} style={{ transformOrigin: '132px 158px' }}>
            <ellipse cx="138" cy="172" rx="11" ry="20" fill={fillUrl} transform="rotate(-32 138 172)" />
          </g>
          {/* 몸통 */}
          <path d={TORSO} fill={fillUrl} />
          {alien.pajama && alien.pajama !== 'none' && (
            <g clipPath={`url(#${ids.clip})`}>
              <rect x="50" y="150" width="100" height="60" fill={`url(#${ids.pj})`} />
              <rect x="50" y="148" width="100" height="5" fill="#fff" opacity="0.8" />
            </g>
          )}
          <ellipse cx="88" cy="168" rx="8" ry="12" fill="#fff" opacity="0.35" transform="rotate(-12 88 168)" />

          {/* 머리 */}
          <HeadShape type={head.id} fill={fillUrl} />
          <ellipse cx="100" cy="150" rx="40" ry="7" fill={color.shade} opacity="0.25" />
          {/* 광택 */}
          <ellipse cx={100 - meta.half * 0.42} cy={top + 30} rx="22" ry="11" fill="#fff" opacity="0.55" transform={`rotate(-28 ${100 - meta.half * 0.42} ${top + 30})`} />
          <ellipse cx={100 + meta.half * 0.45} cy={top + 34} rx="9" ry="5" fill="#fff" opacity="0.35" transform={`rotate(24 ${100 + meta.half * 0.45} ${top + 34})`} />

          {/* 얼굴 */}
          <ellipse cx={meta.cheek} cy="124" rx="11" ry="7" fill="#FF7AAE" opacity="0.55" filter={`url(#${ids.blur})`} />
          <ellipse cx={200 - meta.cheek} cy="124" rx="11" ry="7" fill="#FF7AAE" opacity="0.55" filter={`url(#${ids.blur})`} />
          <Eyes type={alien.eyes} mood={mood} blink={blink} look={look} main={color.main} ids={ids} />
          <Mouth type={alien.mouth} mood={mood} />

          <AccessoryFront type={alien.accessory} top={top} eyeType={alien.eyes} clip={ids.clip} half={meta.half} />

          {stage >= 3 && (
            <g className="sparkles">
              <path d={starPath(18, 60, 7)} fill="#FFE27A" className="twinkle" />
              <path d={starPath(184, 80, 6)} fill="#FFE27A" className="twinkle d2" />
              <path d={starPath(176, 186, 5)} fill="#fff" className="twinkle d3" />
              <path d={starPath(24, 180, 5)} fill="#fff" className="twinkle d1" />
            </g>
          )}
          {stage >= 4 && (
            <g className="orbit">
              <path d={starPath(100, -12, 8)} fill="#FFE27A" />
              <path d={starPath(232, 130, 6)} fill="#FF8FC8" />
              <path d={starPath(-32, 150, 6)} fill="#7FE6D3" />
            </g>
          )}
          {mood === 'sleep' && (
            <g className="zzz" fill="#fff" fontFamily="Jua, sans-serif">
              <text x="154" y={top - 4} fontSize="22">z</text>
              <text x="170" y={top - 24} fontSize="28">Z</text>
            </g>
          )}
        </g>
      </svg>
    </div>
  );
}

// 마우스/터치를 따라 눈동자가 움직이게 하는 훅
export function useLook(ref) {
  const [look, setLook] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (e) => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const p = e.touches ? e.touches[0] : e;
      const dx = (p.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2);
      const dy = (p.clientY - (r.top + r.height * 0.45)) / (window.innerHeight / 2);
      setLook({ x: Math.max(-1, Math.min(1, dx * 1.6)), y: Math.max(-1, Math.min(1, dy * 1.6)) });
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('touchmove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('touchmove', onMove);
    };
  }, [ref]);
  return look;
}
