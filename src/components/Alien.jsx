import { useEffect, useId, useRef, useState } from 'react';
import { BODIES, findColor } from '../data/alienParts.js';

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

const INK = '#3B2F5C';
const BODY_META = {
  round: { arm: 34, cheek: 58, bottom: 186 },
  bean: { arm: 44, cheek: 66, bottom: 190 },
  jelly: { arm: 37, cheek: 58, bottom: 186 },
  drop: { arm: 36, cheek: 60, bottom: 191 },
  cloud: { arm: 24, cheek: 56, bottom: 196 },
};

function BodyShape({ type, ...p }) {
  switch (type) {
    case 'bean': return <ellipse cx="100" cy="115" rx="58" ry="76" {...p} />;
    case 'jelly': return <rect x="35" y="52" width="130" height="134" rx="52" {...p} />;
    case 'drop': return <path d="M100 34 C128 70 166 92 166 136 C166 174 138 192 100 192 C62 192 34 174 34 136 C34 92 72 70 100 34 Z" {...p} />;
    case 'cloud':
      return (
        <path d="M60 162 C22 162 18 112 52 104 C48 66 92 46 112 72 C134 44 180 70 160 106 C194 116 184 168 146 164 C140 196 70 198 60 162 Z" {...p} />
      );
    default: return <ellipse cx="100" cy="120" rx="70" ry="66" {...p} />;
  }
}

// ───────── 눈 ─────────
function Eyes({ type, mood, blink, look, main }) {
  const lx = (look?.x || 0) * 5;
  const ly = (look?.y || 0) * 4;
  let positions = [[76, 108, 1], [124, 108, 1]];
  if (type === 'one') positions = [[100, 104, 1.45]];
  if (type === 'three') positions = [[72, 108, 0.7], [100, 94, 0.7], [128, 108, 0.7]];

  const closed = mood === 'sleep' || blink;
  if (closed) {
    return positions.map(([x, y, s], i) => (
      <path key={i} d={`M${x - 11 * s} ${y} Q${x} ${y + 9 * s} ${x + 11 * s} ${y}`} stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
    ));
  }
  if (mood === 'happy') {
    return positions.map(([x, y, s], i) => (
      <path key={i} d={`M${x - 11 * s} ${y + 4} Q${x} ${y - 10 * s} ${x + 11 * s} ${y + 4}`} stroke={INK} strokeWidth="4.5" fill="none" strokeLinecap="round" />
    ));
  }
  const eyeType = mood === 'love' ? 'heart' : type;
  const big = mood === 'surprised' ? 1.15 : 1;

  return positions.map(([x, y, s0], i) => {
    const s = s0 * big;
    if (eyeType === 'heart') return <path key={i} d={heartPath(x, y, 15 * s)} fill="#FF7FB0" stroke="#fff" strokeWidth="2" className="eye-pop" />;
    if (eyeType === 'star') return <path key={i} d={starPath(x, y, 17 * s)} fill="#FFD54F" stroke="#fff" strokeWidth="2" className="eye-pop" />;
    return (
      <g key={i}>
        <ellipse cx={x} cy={y} rx={17 * s} ry={19 * s} fill="#fff" />
        <circle cx={x + lx * s} cy={y + ly * s + (eyeType === 'sleepy' ? 4 : 1)} r={10.5 * s} fill={INK} />
        <circle cx={x + lx * s + 3.5 * s} cy={y + ly * s - 3 * s} r={3.8 * s} fill="#fff" />
        {eyeType === 'sparkle' && (
          <>
            <circle cx={x + lx * s - 4 * s} cy={y + ly * s + 5 * s} r={2 * s} fill="#fff" />
            <path d={starPath(x + 14 * s, y - 16 * s, 5 * s)} fill="#FFE68A" className="twinkle" />
          </>
        )}
        {eyeType === 'sleepy' && (
          <path d={`M${x - 18 * s} ${y - 1} A${17 * s} ${19 * s} 0 0 1 ${x + 18 * s} ${y - 1} Z`} fill={main} />
        )}
      </g>
    );
  });
}

function Mouth({ type, mood }) {
  const t = mood === 'surprised' ? 'o' : mood === 'sleep' ? 'sleep' : mood === 'happy' || mood === 'love' ? (type === 'cat' ? 'cat' : 'open') : type;
  switch (t) {
    case 'open':
      return (
        <g>
          <path d="M84 136 Q100 162 116 136 Z" fill={INK} />
          <path d="M92 149 Q100 156 108 149 Q100 144 92 149 Z" fill="#FF8FB1" />
        </g>
      );
    case 'cat': return <path d="M84 138 Q92 147 100 139 Q108 147 116 138" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />;
    case 'o': return <ellipse cx="100" cy="144" rx="7" ry="9" fill={INK} />;
    case 'sleep': return <ellipse cx="100" cy="144" rx="5" ry="4" fill={INK} />;
    case 'tongue':
      return (
        <g>
          <path d="M86 138 Q100 152 114 138" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M100 144 Q100 158 108 156 Q114 150 110 142 Z" fill="#FF8FB1" stroke={INK} strokeWidth="2" />
        </g>
      );
    case 'tooth':
      return (
        <g>
          <path d="M84 136 Q100 158 116 136 Z" fill={INK} />
          <rect x="95" y="136" width="10" height="8" rx="2" fill="#fff" />
        </g>
      );
    default: return <path d="M85 138 Q100 153 115 138" stroke={INK} strokeWidth="4.5" fill="none" strokeLinecap="round" />;
  }
}

function Antenna({ type, top, stage }) {
  if (type === 'none') return null;
  const tip = '#FFE68A';
  const glow = stage >= 3 ? 'antenna-glow' : '';
  const stalk = (x1, y1, x2, y2) => <path d={`M${x1} ${y1} Q${(x1 + x2) / 2 - 6} ${(y1 + y2) / 2} ${x2} ${y2}`} stroke="#6E5BB5" strokeWidth="4" fill="none" strokeLinecap="round" />;
  switch (type) {
    case 'double':
      return (
        <g className="antenna-wobble">
          {stalk(88, top + 14, 74, top - 22)}{stalk(112, top + 14, 126, top - 22)}
          <circle cx="74" cy={top - 26} r="7" fill={tip} className={glow} />
          <circle cx="126" cy={top - 26} r="7" fill="#FFB8D9" className={glow} />
        </g>
      );
    case 'star':
      return <g className="antenna-wobble">{stalk(100, top + 12, 100, top - 24)}<path d={starPath(100, top - 34, 13)} fill={tip} stroke="#fff" strokeWidth="2" className={glow} /></g>;
    case 'heart':
      return <g className="antenna-wobble">{stalk(100, top + 12, 100, top - 24)}<path d={heartPath(100, top - 32, 11)} fill="#FF9EC7" stroke="#fff" strokeWidth="2" className={glow} /></g>;
    case 'spring':
      return (
        <g className="antenna-wobble">
          <path d={`M100 ${top + 12} l-8 -6 l16 -6 l-16 -6 l16 -6 l-8 -6`} stroke="#6E5BB5" strokeWidth="4" fill="none" strokeLinejoin="round" strokeLinecap="round" />
          <circle cx="100" cy={top - 26} r="8" fill={tip} className={glow} />
        </g>
      );
    default:
      return <g className="antenna-wobble">{stalk(100, top + 12, 100, top - 24)}<circle cx="100" cy={top - 30} r="8.5" fill={tip} className={glow} /></g>;
  }
}

function Horns({ type, top }) {
  if (type === 'none') return null;
  const mirror = (el) => <>{el}<g transform="translate(200,0) scale(-1,1)">{el}</g></>;
  switch (type) {
    case 'nubs': return mirror(<ellipse cx="72" cy={top + 10} rx="10" ry="14" fill="#FFCFA0" stroke="#fff" strokeWidth="2" />);
    case 'unicorn':
      return (
        <g>
          <path d={`M90 ${top + 12} L100 ${top - 38} L110 ${top + 12} Z`} fill="#FFE08A" stroke="#fff" strokeWidth="2" />
          <path d={`M93 ${top} L106 ${top - 6} M95 ${top - 14} L104 ${top - 19}`} stroke="#F2B84B" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    case 'moon': return mirror(<path d={`M64 ${top + 18} Q46 ${top - 14} 74 ${top - 30} Q62 ${top - 8} 80 ${top + 12} Z`} fill="#FFE68A" stroke="#fff" strokeWidth="2" />);
    case 'crystal': return mirror(<path d={`M66 ${top + 16} L58 ${top - 12} L70 ${top - 28} L82 ${top - 4} Z`} fill="#BDE8FF" stroke="#fff" strokeWidth="2" opacity="0.95" />);
    default: return null;
  }
}

function Wings({ type }) {
  if (type === 'none') return null;
  let shape = null;
  switch (type) {
    case 'fairy':
      shape = <path d="M50 112 C14 58 -18 92 8 124 C-12 152 22 172 50 136 Z" fill="#CFEFFF" opacity="0.85" stroke="#fff" strokeWidth="3" />;
      break;
    case 'angel':
      shape = (
        <g fill="#fff" stroke="#E6DEFF" strokeWidth="2">
          <ellipse cx="24" cy="100" rx="30" ry="15" transform="rotate(-22 24 100)" />
          <ellipse cx="22" cy="118" rx="27" ry="13" transform="rotate(-8 22 118)" />
          <ellipse cx="28" cy="134" rx="21" ry="10" transform="rotate(8 28 134)" />
        </g>
      );
      break;
    case 'butterfly':
      shape = (
        <g stroke="#fff" strokeWidth="3">
          <path d="M52 112 C20 54 -16 78 6 112 C14 124 34 122 52 118 Z" fill="#FFB8D9" />
          <path d="M52 124 C26 124 6 150 26 162 C40 168 50 146 54 130 Z" fill="#C9B6FF" />
          <circle cx="22" cy="96" r="6" fill="#fff" stroke="none" opacity="0.8" />
          <circle cx="32" cy="148" r="4" fill="#fff" stroke="none" opacity="0.8" />
        </g>
      );
      break;
    case 'tiny':
      shape = <ellipse cx="34" cy="116" rx="18" ry="12" fill="#fff" stroke="#E6DEFF" strokeWidth="2" transform="rotate(-20 34 116)" />;
      break;
    default: return null;
  }
  return (
    <g>
      <g className="wing wing-l">{shape}</g>
      <g transform="translate(200,0) scale(-1,1)"><g className="wing wing-l">{shape}</g></g>
    </g>
  );
}

function Cape() {
  return (
    <g>
      <path d="M58 120 C40 170 30 200 24 214 Q100 196 176 214 C170 200 160 170 142 120 Z" fill="#7B61D9" stroke="#fff" strokeWidth="3" />
      <path d={starPath(60, 190, 6)} fill="#FFE68A" />
      <path d={starPath(140, 194, 5)} fill="#FFE68A" />
      <path d={starPath(100, 202, 4)} fill="#FFE68A" />
    </g>
  );
}

function AccessoryFront({ type, top, eyeType, clip }) {
  switch (type) {
    case 'bow':
      return (
        <g transform={`translate(136 ${top + 18}) rotate(18)`}>
          <path d="M0 0 L-20 -12 L-20 12 Z M0 0 L20 -12 L20 12 Z" fill="#FF8FC0" stroke="#fff" strokeWidth="2.5" strokeLinejoin="round" />
          <circle r="6" fill="#FF6FAE" stroke="#fff" strokeWidth="2" />
        </g>
      );
    case 'nightcap':
      return (
        <g>
          <path d={`M56 ${top + 18} Q66 ${top - 50} 152 ${top - 42} Q122 ${top - 18} 146 ${top + 18} Z`} fill="#8FA8FF" stroke="#fff" strokeWidth="2.5" />
          <path d={starPath(96, top - 6, 7)} fill="#FFE68A" />
          <path d={starPath(122, top - 22, 5)} fill="#FFE68A" />
          <ellipse cx="101" cy={top + 18} rx="50" ry="11" fill="#fff" />
          <circle cx="154" cy={top - 42} r="10" fill="#fff" />
        </g>
      );
    case 'glasses': {
      const eyes = eyeType === 'one' ? [[100, 104, 28]] : [[76, 108, 21], [124, 108, 21]];
      return (
        <g fill="rgba(255,255,255,0.18)" stroke="#5A4A8A" strokeWidth="4">
          {eyes.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}
          {eyes.length === 2 && <path d="M97 106 Q100 101 103 106" fill="none" />}
        </g>
      );
    }
    case 'flower':
      return (
        <g transform={`translate(138 ${top + 22})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="0" cy="-9" rx="6" ry="9" fill="#FFB8D9" stroke="#fff" strokeWidth="1.5" transform={`rotate(${a})`} />
          ))}
          <circle r="5" fill="#FFE68A" />
        </g>
      );
    case 'scarf':
      return (
        <g>
          <g clipPath={`url(#${clip})`}>
            <rect x="20" y="156" width="160" height="17" rx="8" fill="#FF8FA3" />
            <path d="M40 158 v14 M60 158 v14 M80 158 v14 M100 158 v14 M120 158 v14 M140 158 v14 M160 158 v14" stroke="#fff" strokeWidth="4" opacity="0.6" />
          </g>
          <path d="M128 168 L140 198 L152 194 L142 166 Z" fill="#FF8FA3" stroke="#fff" strokeWidth="2" />
        </g>
      );
    case 'headphones':
      return (
        <g>
          <path d={`M44 112 C44 ${top - 22} 156 ${top - 22} 156 112`} stroke="#7B61D9" strokeWidth="8" fill="none" strokeLinecap="round" />
          <rect x="30" y="98" width="20" height="32" rx="9" fill="#FF8FC0" stroke="#fff" strokeWidth="2" />
          <rect x="150" y="98" width="20" height="32" rx="9" fill="#FF8FC0" stroke="#fff" strokeWidth="2" />
        </g>
      );
    case 'crown':
      return (
        <g transform={`translate(0 ${top - 6})`}>
          <path d="M74 14 L70 -16 L86 -2 L100 -22 L114 -2 L130 -16 L126 14 Z" fill="#FFD54F" stroke="#fff" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="100" cy="3" r="4.5" fill="#FF7FB0" />
          <circle cx="83" cy="6" r="3" fill="#7FD3FF" />
          <circle cx="117" cy="6" r="3" fill="#7FD3FF" />
        </g>
      );
    case 'necklace':
      return (
        <g>
          <path d="M66 150 Q100 176 134 150" stroke="#FFE68A" strokeWidth="3" fill="none" strokeDasharray="2 5" strokeLinecap="round" />
          <path d="M96 162 A10 10 0 1 0 108 176 A8 8 0 1 1 96 162 Z" fill="#FFE68A" stroke="#fff" strokeWidth="1.5" />
        </g>
      );
    default: return null;
  }
}

function PajamaPattern({ id, type }) {
  const base = { stars: '#8FA8FF', moons: '#B39DFF', stripes: '#FFFFFF', dots: '#9ED8FF' }[type] || '#8FA8FF';
  return (
    <pattern id={id} width="22" height="22" patternUnits="userSpaceOnUse">
      <rect width="22" height="22" fill={base} />
      {type === 'stars' && <path d={starPath(11, 11, 5)} fill="#FFE68A" />}
      {type === 'moons' && <path d="M8 6 A6 6 0 1 0 16 15 A5 5 0 1 1 8 6 Z" fill="#FFF3C4" />}
      {type === 'stripes' && <rect width="22" height="8" fill="#9EC9FF" />}
      {type === 'dots' && <circle cx="11" cy="11" r="4" fill="#fff" />}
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
        setTimeout(() => alive && setBlink(false), 160);
        loop();
      }, 2200 + Math.random() * 3000);
    };
    loop();
    return () => { alive = false; clearTimeout(timer.current); };
  }, [mood, still]);

  const color = findColor(alien.color);
  const body = BODIES.find((b) => b.id === alien.body) || BODIES[0];
  const meta = BODY_META[body.id] || BODY_META.round;
  const top = body.top;
  const fillId = `fill-${rawId}`;
  const clipId = `clip-${rawId}`;
  const glowId = `glow-${rawId}`;
  const pjId = `pj-${rawId}`;
  const scale = [0.82, 0.9, 0.96, 1][stage - 1] || 1;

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
            <linearGradient id={fillId} x1="0" y1="0" x2="1" y2="1">
              {color.gradient.map((c, i) => <stop key={i} offset={i / (color.gradient.length - 1)} stopColor={c} />)}
            </linearGradient>
          ) : (
            <radialGradient id={fillId} cx="38%" cy="32%" r="75%">
              <stop offset="0" stopColor={color.light} />
              <stop offset="0.5" stopColor={color.main} />
              <stop offset="1" stopColor={color.shade} />
            </radialGradient>
          )}
          <radialGradient id={glowId}>
            <stop offset="0" stopColor="#FFF6C8" stopOpacity="0.9" />
            <stop offset="0.45" stopColor={color.main} stopOpacity="0.45" />
            <stop offset="1" stopColor={color.main} stopOpacity="0" />
          </radialGradient>
          <clipPath id={clipId}><BodyShape type={body.id} /></clipPath>
          {alien.pajama && alien.pajama !== 'none' && <PajamaPattern id={pjId} type={alien.pajama} />}
        </defs>

        <g transform={`translate(100 120) scale(${scale}) translate(-100 -120)`}>
          {(stage >= 3 || glow) && <circle cx="100" cy="118" r={glow ? 150 : 118} fill={`url(#${glowId})`} className="alien-aura" />}
          {stage >= 4 && <ellipse cx="100" cy={top - 52} rx="30" ry="8" fill="none" stroke="#FFE68A" strokeWidth="4" className="halo" />}

          {alien.accessory === 'cape' && <Cape />}
          <Wings type={alien.wings} />
          <Antenna type={alien.antenna} top={top} stage={stage} />
          <Horns type={alien.horns} top={top} />

          {/* 발 */}
          <ellipse cx="76" cy={meta.bottom} rx="17" ry="9" fill={color.shade} />
          <ellipse cx="124" cy={meta.bottom} rx="17" ry="9" fill={color.shade} />
          {/* 팔 */}
          <ellipse cx={meta.arm} cy="140" rx="10" ry="15" fill={color.shade} transform={`rotate(25 ${meta.arm} 140)`} />
          <g className={wave ? 'arm-wave' : ''} style={{ transformOrigin: `${200 - meta.arm - 6}px 146px` }}>
            <ellipse cx={200 - meta.arm} cy="140" rx="10" ry="15" fill={color.shade} transform={`rotate(-25 ${200 - meta.arm} 140)`} />
          </g>

          {/* 몸 */}
          <BodyShape type={body.id} fill={`url(#${fillId})`} />
          {alien.pajama && alien.pajama !== 'none' && (
            <g clipPath={`url(#${clipId})`}>
              <rect x="0" y="152" width="200" height="60" fill={`url(#${pjId})`} />
              <rect x="0" y="150" width="200" height="5" fill="#fff" opacity="0.8" />
            </g>
          )}
          {/* 광택 */}
          <ellipse cx="72" cy={top + 30} rx="16" ry="9" fill="#fff" opacity="0.45" transform={`rotate(-25 72 ${top + 30})`} />

          {/* 얼굴 */}
          <ellipse cx={meta.cheek} cy="130" rx="11" ry="7" fill="#FF8FB1" opacity="0.45" />
          <ellipse cx={200 - meta.cheek} cy="130" rx="11" ry="7" fill="#FF8FB1" opacity="0.45" />
          <Eyes type={alien.eyes} mood={mood} blink={blink} look={look} main={color.main} />
          <Mouth type={alien.mouth} mood={mood} />

          <AccessoryFront type={alien.accessory} top={top} eyeType={alien.eyes} clip={clipId} />

          {stage >= 3 && (
            <g className="sparkles">
              <path d={starPath(20, 60, 7)} fill="#FFE68A" className="twinkle" />
              <path d={starPath(182, 80, 6)} fill="#FFE68A" className="twinkle d2" />
              <path d={starPath(176, 176, 5)} fill="#fff" className="twinkle d3" />
              <path d={starPath(26, 170, 5)} fill="#fff" className="twinkle d1" />
            </g>
          )}
          {stage >= 4 && (
            <g className="orbit">
              <path d={starPath(100, -10, 8)} fill="#FFE68A" />
              <path d={starPath(230, 120, 6)} fill="#FFB8D9" />
              <path d={starPath(-30, 140, 6)} fill="#A9D8FF" />
            </g>
          )}
          {mood === 'sleep' && (
            <g className="zzz" fill="#fff" fontFamily="Jua, sans-serif">
              <text x="150" y={top - 6} fontSize="22">z</text>
              <text x="166" y={top - 26} fontSize="28">Z</text>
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
