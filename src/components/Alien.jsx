import { useEffect, useId, useRef, useState } from 'react';
import { BODIES, findColor } from '../data/alienParts.js';
import { useGame } from '../state/GameContext.jsx';

// ABITER 외계인: 큰 머리 + 짧고 통통한 몸 + 물방울 무늬 옷, 3D 피규어 느낌.
// · 어린이 모드: 광택 있는 말랑 피규어 (색·눈·입·안테나·날개·뿔·액세서리 꾸미기)
// · 성인 모드: 보송한 펠트 인형 (하늘색, 노란 빛 안테나). '피곤해요'일 때는 졸린 표정 + 별무늬 옷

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

// 둥근 별 (옷 무늬용)
const softStarPath = (cx, cy, r) => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const rr = i % 2 === 0 ? r : r * 0.55;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)];
  });
  const mid = (a, b) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
  let d = `M${mid(pts[0], pts[1])} `;
  for (let i = 1; i <= 10; i++) {
    const p = pts[i % 10];
    d += `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${mid(p, pts[(i + 1) % 10])} `;
  }
  return d + 'Z';
};

const INK = '#2B2340';
const EYE_Y = 103.5;
const EYE_X = [72.5, 127.5];
const MOUTH_Y = 126;
const HEAD_META = {
  round: { cheek: 56, half: 71 },
  bean: { cheek: 60, half: 60 },
  jelly: { cheek: 56, half: 66 },
  drop: { cheek: 56, half: 70 },
  cloud: { cheek: 54, half: 74 },
};

// 성인 모드 피부(펠트) 색 — 시안 1번(기본), 3번(피곤해요)
const ADULT_SKIN = { main: '#A9CCDA', shade: '#7FA3B4', light: '#C8E1EB' };
const TIRED_SKIN = { main: '#5F8B8E', shade: '#3E6366', light: '#7FA6A8' };

function HeadShape({ type, ...p }) {
  switch (type) {
    case 'bean': return <ellipse cx="100" cy="96" rx="60" ry="64" {...p} />;
    case 'jelly': return <rect x="32" y="42" width="136" height="114" rx="54" {...p} />;
    case 'drop': return <path d="M100 26 C134 60 171 80 171 114 C171 146 140 156 100 156 C60 156 29 146 29 114 C29 80 66 60 100 26 Z" {...p} />;
    case 'cloud': return <path d="M58 152 C22 152 18 106 50 98 C46 62 90 42 110 66 C134 40 180 64 160 100 C192 110 184 154 146 152 C136 170 70 172 58 152 Z" {...p} />;
    // 기본: 위가 살짝 넓은 동글 머리
    default: return <path d="M100 41 C141 41 171.5 64 171.5 99 C171.5 129 137 154 100 154 C63 154 28.5 129 28.5 99 C28.5 64 59 41 100 41 Z" {...p} />;
  }
}

const TORSO = 'M71 146 C66 168 64 190 67 200 Q69 207.5 80 207.5 L120 207.5 Q131 207.5 133 200 C136 190 134 168 129 146 Z';
const BAND_Y = 179;

// ───────── 눈 ─────────
// 시안: 연보라빛 흰자 테두리 + 안쪽으로 살짝 치우친 큰 남색 눈동자 + 반짝이 세 개
function GlossyEye({ x, y, s, side, look, ids }) {
  const ix = x + side * 2.2 * s + look.x * 0.5;
  const iy = y - 0.8 * s + look.y * 0.4;
  const hx = side > 0 ? 2.8 : 6.4;
  return (
    <g>
      <circle cx={x} cy={y + 0.6 * s} r={19.8 * s} fill="#000" opacity="0.12" filter={`url(#${ids.soft})`} />
      <circle cx={x} cy={y} r={19.3 * s} fill={`url(#${ids.sclera})`} />
      <circle cx={ix} cy={iy} r={16.6 * s} fill={`url(#${ids.iris})`} />
      <circle cx={ix} cy={iy} r={16.6 * s} fill="none" stroke="#120F22" strokeWidth={1.1 * s} opacity="0.7" />
      <circle cx={ix + hx * s} cy={iy - 8.6 * s} r={5.3 * s} fill="#fff" />
      <circle cx={ix + 0.6 * s} cy={iy + 1.6 * s} r={1.35 * s} fill="#fff" opacity="0.8" />
      <circle cx={ix - 5.6 * s} cy={iy + 7.4 * s} r={1.95 * s} fill="#fff" />
    </g>
  );
}

// 시안 3번: 무겁게 내려온 눈꺼풀, 아래로 처진 바깥 눈꼬리
function TiredEye({ x, y, side, ids }) {
  const k = -side; // 바깥쪽 방향 (왼눈 -1, 오른눈 +1)
  const ox = (dx) => x + dx * k;
  // 눈 틈: 위 눈꺼풀 선은 바깥으로 갈수록 처지고, 아래는 둥글게
  const slit = `M${ox(-15.5)} ${y - 0.5} Q${ox(0)} ${y - 3.2} ${ox(16.5)} ${y + 2.5} Q${ox(12)} ${y + 9.8} ${ox(1)} ${y + 10} Q${ox(-11)} ${y + 9.6} ${ox(-15.5)} ${y - 0.5} Z`;
  const clipId = `${ids.lid}-${side > 0 ? 'l' : 'r'}`;
  return (
    <g>
      <defs><clipPath id={clipId}><path d={slit} /></clipPath></defs>
      {/* 볼록한 눈두덩 */}
      <circle cx={x} cy={y + 2.2} r={20.4} fill="#0E2224" opacity="0.32" filter={`url(#${ids.soft})`} />
      <circle cx={x} cy={y} r={19.6} fill={`url(#${ids.lidFill})`} filter={`url(#${ids.felt})`} />
      <ellipse cx={x + 2} cy={y - 9} rx="11" ry="6" fill="#fff" opacity="0.08" />
      {/* 눈 틈 */}
      <path d={slit} fill="#D9D6E6" />
      <g clipPath={`url(#${clipId})`}>
        <circle cx={ox(-1.5)} cy={y + 6.5} r={10.5} fill={`url(#${ids.iris})`} />
        <path d={`M${ox(-18)} ${y - 4} Q${ox(0)} ${y - 1.5} ${ox(18)} ${y + 4} L${ox(18)} ${y - 8} L${ox(-18)} ${y - 8} Z`} fill="#000" opacity="0.28" />
      </g>
      {/* 위 눈꺼풀 테두리 */}
      <path d={`M${ox(-16.5)} ${y - 0.8} Q${ox(0)} ${y - 4} ${ox(17.5)} ${y + 2.6}`} stroke={TIRED_SKIN.shade} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d={`M${ox(-15.5)} ${y - 2.4} Q${ox(0)} ${y - 5.6} ${ox(16.5)} ${y + 0.8}`} stroke={TIRED_SKIN.light} strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.7" />
      <circle cx={x - 4.2} cy={y + 5.6} r="1.9" fill="#fff" />
    </g>
  );
}

function Eyes({ type, mood, blink, look, ids, adult }) {
  const lk = { x: (look?.x || 0) * 3.5, y: (look?.y || 0) * 3 };
  if (adult && mood === 'tired') {
    return EYE_X.map((x, i) => <TiredEye key={i} x={x} y={EYE_Y} side={i === 0 ? 1 : -1} ids={ids} />);
  }
  const t = adult ? 'big' : type;
  let positions = [[EYE_X[0], EYE_Y, 1, 1], [EYE_X[1], EYE_Y, 1, -1]];
  if (t === 'one') positions = [[100, EYE_Y - 2, 0.85, 0]];
  if (t === 'three') positions = [[68, EYE_Y + 3, 0.68, 1], [100, EYE_Y - 13, 0.68, 0], [132, EYE_Y + 3, 0.68, -1]];

  if (mood === 'sleep' || blink) {
    return positions.map(([x, y, s], i) => (
      <path key={i} d={`M${x - 13 * s} ${y} Q${x} ${y + 10 * s} ${x + 13 * s} ${y}`} stroke={INK} strokeWidth="4.5" fill="none" strokeLinecap="round" />
    ));
  }
  if (mood === 'happy') {
    return positions.map(([x, y, s], i) => (
      <path key={i} d={`M${x - 13 * s} ${y + 4} Q${x} ${y - 12 * s} ${x + 13 * s} ${y + 4}`} stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
    ));
  }
  const eyeType = mood === 'love' ? 'heart' : t;
  const big = mood === 'surprised' ? 1.1 : 1;

  return positions.map(([x, y, s0, side], i) => {
    const s = s0 * big;
    if (eyeType === 'heart') return <path key={i} d={heartPath(x, y, 15 * s)} fill="#FF5FA2" stroke="#fff" strokeWidth="2" className="eye-pop" />;
    if (eyeType === 'star') return <path key={i} d={starPath(x, y, 17 * s)} fill="#FFD23F" stroke="#fff" strokeWidth="2" className="eye-pop" />;
    return (
      <g key={i}>
        <GlossyEye x={x} y={y} s={s} side={side} look={lk} ids={ids} />
        {eyeType === 'sparkle' && <path d={starPath(x + 15 * s, y - 18 * s, 5 * s)} fill="#FFE27A" className="twinkle" />}
        {eyeType === 'sleepy' && (
          <path d={`M${x - 19.6 * s} ${y + 1} A${19.6 * s} ${19.6 * s} 0 0 1 ${x + 19.6 * s} ${y + 1} Z`} fill={`url(#${ids.lidFill})`} />
        )}
      </g>
    );
  });
}

function Mouth({ type, mood, adult }) {
  const y = MOUTH_Y;
  if (adult) type = 'cat';
  const t = mood === 'surprised' ? 'o' : mood === 'sleep' && !adult ? 'sleep' : mood === 'happy' || mood === 'love' ? (type === 'cat' ? 'cat' : 'open') : type;
  switch (t) {
    case 'open':
      return (
        <g>
          <path d={`M86 ${y} Q100 ${y + 20} 114 ${y} Z`} fill="#5E2445" />
          <path d={`M93 ${y + 10} Q100 ${y + 16} 107 ${y + 10} Q100 ${y + 6} 93 ${y + 10} Z`} fill="#FF8FB0" />
        </g>
      );
    // 시안의 ω 입
    case 'cat':
      return (
        <g>
          <path d={`M85.5 ${y} C86.6 ${y + 6.2} 96.6 ${y + 7.2} 100.6 ${y + 0.9} C104.6 ${y + 7.2} 114.6 ${y + 6.2} 115.7 ${y}`} stroke="#000" strokeWidth="3.4" fill="none" strokeLinecap="round" opacity="0.12" transform="translate(0 0.9)" />
          <path d={`M85.5 ${y} C86.6 ${y + 6.2} 96.6 ${y + 7.2} 100.6 ${y + 0.9} C104.6 ${y + 7.2} 114.6 ${y + 6.2} 115.7 ${y}`} stroke={INK} strokeWidth="2.9" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'o': return <ellipse cx="100" cy={y + 5} rx="6" ry="7.5" fill="#5E2445" />;
    case 'sleep': return <ellipse cx="100" cy={y + 4} rx="4.5" ry="3.5" fill="#5E2445" />;
    case 'tongue':
      return (
        <g>
          <path d={`M88 ${y + 1} Q100 ${y + 12} 112 ${y + 1}`} stroke={INK} strokeWidth="3.4" fill="none" strokeLinecap="round" />
          <path d={`M100 ${y + 6} Q100 ${y + 18} 107 ${y + 16} Q113 ${y + 10} 109 ${y + 4} Z`} fill="#FF8FB0" stroke="#5E2445" strokeWidth="1.4" />
        </g>
      );
    case 'tooth':
      return (
        <g>
          <path d={`M86 ${y} Q100 ${y + 18} 114 ${y} Z`} fill="#5E2445" />
          <rect x="95" y={y} width="10" height="7" rx="2" fill="#fff" />
        </g>
      );
    default:
      return (
        <g>
          <path d={`M88 ${y} Q100 ${y + 14} 112 ${y} Q100 ${y + 5} 88 ${y} Z`} fill="#6E2450" />
          <path d={`M93 ${y + 4} Q100 ${y + 8} 107 ${y + 4}`} stroke="#FF9FC0" strokeWidth="1.4" fill="none" opacity="0.8" strokeLinecap="round" />
        </g>
      );
  }
}

// 반투명하게 빛나는 구슬 (안테나 끝, 귀)
function Orb({ cx, cy, r, ids, glow, adult }) {
  return (
    <g className={glow ? 'antenna-glow' : ''}>
      {adult && <circle cx={cx} cy={cy} r={r * 1.9} fill={`url(#${ids.halo})`} />}
      <circle cx={cx} cy={cy} r={r} fill={`url(#${ids.orb})`} />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#fff" strokeWidth="0.8" opacity="0.5" />
      <ellipse cx={cx + r * 0.22} cy={cy - r * 0.4} rx={r * 0.3} ry={r * 0.24} fill="#fff" opacity="0.85" />
    </g>
  );
}

function Antenna({ type, top, stage, ids, adult }) {
  if (type === 'none') return null;
  const glow = stage >= 3;
  const stalk = (x1, y1, x2, y2, w = 6) => (
    <g>
      <path d={`M${x1} ${y1} Q${(x1 + x2) / 2 - 5} ${(y1 + y2) / 2 + 2} ${x2} ${y2}`} stroke={`url(#${ids.stalk})`} strokeWidth={w} fill="none" strokeLinecap="round" />
      <path d={`M${x1 - 1.2} ${y1} Q${(x1 + x2) / 2 - 6.2} ${(y1 + y2) / 2 + 2} ${x2 - 1.2} ${y2}`} stroke="#fff" strokeWidth={w * 0.25} fill="none" strokeLinecap="round" opacity="0.55" />
    </g>
  );
  switch (type) {
    case 'double':
      return (
        <g className="antenna-wobble">
          {stalk(82, top + 12, 64, top - 18, 6)}{stalk(118, top + 12, 136, top - 18, 6)}
          <Orb cx={60} cy={top - 27} r={10.5} ids={ids} glow={glow} adult={adult} />
          <Orb cx={140} cy={top - 27} r={10.5} ids={ids} glow={glow} adult={adult} />
        </g>
      );
    case 'star':
      return <g className="antenna-wobble">{stalk(100, top + 8, 101, top - 20)}<path d={starPath(101, top - 32, 13)} fill="#FFD23F" stroke="#fff" strokeWidth="2" className={glow ? 'antenna-glow' : ''} /></g>;
    case 'heart':
      return <g className="antenna-wobble">{stalk(100, top + 8, 101, top - 20)}<path d={heartPath(101, top - 30, 12)} fill="#FF6FA8" stroke="#fff" strokeWidth="2" className={glow ? 'antenna-glow' : ''} /></g>;
    case 'spring':
      return (
        <g className="antenna-wobble">
          <path d={`M100 ${top + 8} l-8 -6 l16 -6 l-16 -6 l16 -6 l-8 -6`} stroke={`url(#${ids.stalk})`} strokeWidth="5" fill="none" strokeLinejoin="round" strokeLinecap="round" />
          <Orb cx={100} cy={top - 31} r={10} ids={ids} glow={glow} adult={adult} />
        </g>
      );
    // 기본(시안): 살짝 휘어진 한 가닥 + 동그란 구슬
    default:
      return (
        <g className="antenna-wobble">
          {stalk(98, top + 6, 101.5, top - 20, 6)}
          <Orb cx={101.8} cy={top - 29.5} r={11.6} ids={ids} glow={glow} adult={adult} />
        </g>
      );
  }
}

// 머리 위 장식 (머리 뒤에 그려요)
function Horns({ type, top, ids, stage, adult }) {
  if (type === 'none') return null;
  const mirror = (el) => <>{el}<g transform="translate(200,0) scale(-1,1)">{el}</g></>;
  switch (type) {
    // 시안: 머리 위 양쪽의 반투명 구슬 귀
    case 'bulbs':
      return (
        <g>
          <Orb cx={67.5} cy={top + 3.5} r={10.6} ids={ids} glow={stage >= 3} adult={adult} />
          <Orb cx={132.5} cy={top + 3.5} r={10.6} ids={ids} glow={stage >= 3} adult={adult} />
        </g>
      );
    case 'nubs': return mirror(<ellipse cx="70" cy={top + 10} rx="10" ry="14" fill="#FFC98F" stroke="#fff" strokeWidth="2" />);
    case 'unicorn':
      return (
        <g>
          <path d={`M90 ${top + 10} L100 ${top - 38} L110 ${top + 10} Z`} fill="#FFD866" stroke="#fff" strokeWidth="2" />
          <path d={`M93 ${top - 2} L106 ${top - 8} M95 ${top - 16} L104 ${top - 21}`} stroke="#F0A93A" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    case 'moon': return mirror(<path d={`M62 ${top + 20} Q44 ${top - 12} 72 ${top - 28} Q60 ${top - 6} 78 ${top + 14} Z`} fill="#FFE27A" stroke="#fff" strokeWidth="2" />);
    case 'crystal': return mirror(<path d={`M64 ${top + 18} L56 ${top - 10} L68 ${top - 26} L80 ${top - 2} Z`} fill="#A8E6FF" stroke="#fff" strokeWidth="2" opacity="0.95" />);
    default: return null;
  }
}

function Wings({ type, ids }) {
  if (type === 'none') return null;
  let shape = null;
  switch (type) {
    // 시안: 진주빛 동글 날개
    case 'tiny':
      shape = (
        <g>
          <ellipse cx="46.5" cy="164" rx="20" ry="16" transform="rotate(-30 46.5 164)" fill={`url(#${ids.wing})`} />
          <ellipse cx="46.5" cy="164" rx="20" ry="16" transform="rotate(-30 46.5 164)" fill="none" stroke="#fff" strokeWidth="1" opacity="0.7" />
          <ellipse cx="40" cy="157" rx="6.5" ry="3.8" transform="rotate(-30 40 157)" fill="#fff" opacity="0.7" />
        </g>
      );
      break;
    case 'fairy':
      shape = <path transform="translate(18 40)" d="M50 112 C14 58 -18 92 8 124 C-12 152 22 172 50 136 Z" fill="#BFEBFF" opacity="0.85" stroke="#fff" strokeWidth="3" />;
      break;
    case 'angel':
      shape = (
        <g transform="translate(18 40)" fill="#fff" stroke="#DCD3FF" strokeWidth="2">
          <ellipse cx="24" cy="100" rx="30" ry="15" transform="rotate(-22 24 100)" />
          <ellipse cx="22" cy="118" rx="27" ry="13" transform="rotate(-8 22 118)" />
          <ellipse cx="28" cy="134" rx="21" ry="10" transform="rotate(8 28 134)" />
        </g>
      );
      break;
    case 'butterfly':
      shape = (
        <g transform="translate(18 40)" stroke="#fff" strokeWidth="3">
          <path d="M52 112 C20 54 -16 78 6 112 C14 124 34 122 52 118 Z" fill="#FF8FC8" />
          <path d="M52 124 C26 124 6 150 26 162 C40 168 50 146 54 130 Z" fill="#9C7BFF" />
          <circle cx="22" cy="96" r="6" fill="#fff" stroke="none" opacity="0.8" />
        </g>
      );
      break;
    default: return null;
  }
  const placed = <g className="wing wing-l">{shape}</g>;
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
        <g transform={`translate(${100 + half * 0.52} ${top + 20}) rotate(18)`}>
          <path d="M0 0 L-20 -12 L-20 12 Z M0 0 L20 -12 L20 12 Z" fill="#FF6FB0" stroke="#fff" strokeWidth="2.5" strokeLinejoin="round" />
          <circle r="6" fill="#FF4F9E" stroke="#fff" strokeWidth="2" />
        </g>
      );
    case 'nightcap':
      return (
        <g>
          <path d={`M54 ${top + 20} Q64 ${top - 48} 152 ${top - 40} Q122 ${top - 16} 148 ${top + 20} Z`} fill="#5D7BFF" stroke="#fff" strokeWidth="2.5" />
          <path d={starPath(96, top - 4, 7)} fill="#FFD23F" />
          <path d={starPath(122, top - 20, 5)} fill="#FFD23F" />
          <ellipse cx="101" cy={top + 20} rx="52" ry="11" fill="#fff" />
          <circle cx="154" cy={top - 40} r="10" fill="#fff" />
        </g>
      );
    case 'glasses': {
      const eyes = eyeType === 'one' ? [[100, EYE_Y - 2, 20]] : [[EYE_X[0], EYE_Y, 23], [EYE_X[1], EYE_Y, 23]];
      return (
        <g fill="rgba(255,255,255,0.12)" stroke="#3A2A8A" strokeWidth="3.5">
          {eyes.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}
          {eyes.length === 2 && <path d={`M95.5 ${EYE_Y - 2} Q100 ${EYE_Y - 7} 104.5 ${EYE_Y - 2}`} fill="none" />}
        </g>
      );
    }
    case 'flower':
      return (
        <g transform={`translate(${100 + half * 0.55} ${top + 24})`}>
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
          <path d={`M${100 - half + 6} 104 C${100 - half + 6} ${top - 20} ${100 + half - 6} ${top - 20} ${100 + half - 6} 104`} stroke="#4B2FD0" strokeWidth="8" fill="none" strokeLinecap="round" />
          <rect x={100 - half - 6} y="88" width="22" height="34" rx="10" fill="#FF6FB0" stroke="#fff" strokeWidth="2" />
          <rect x={100 + half - 16} y="88" width="22" height="34" rx="10" fill="#FF6FB0" stroke="#fff" strokeWidth="2" />
        </g>
      );
    case 'crown':
      return (
        <g transform={`translate(0 ${top - 6})`}>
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

// 시안의 옷: 위는 연하늘·라벤더, 아래는 보라 / 볼록한 크림색 물방울 (피곤해요: 위 보라 + 별무늬, 아래 연보라)
const DOT_TOP = [[71.6, 170, 3.5], [90.6, 170, 5.1], [111.4, 170, 5.1], [130.2, 170, 3.6]];
const DOT_BOTTOM = [[70.8, 191.5, 3.6], [90.4, 192, 5.1], [111.6, 192, 5.1], [129.4, 191.5, 3.6]];

function Outfit({ ids, tired, pajama }) {
  const bump = (x, y, rx, k) => (
    <g key={k}>
      <ellipse cx={x + 0.4} cy={y + 1} rx={rx} ry="5.1" fill="#000" opacity="0.13" />
      <ellipse cx={x} cy={y} rx={rx} ry="5.1" fill={`url(#${ids.dot})`} />
    </g>
  );
  const star = (x, y, rx, k) => (
    <g key={k} transform={`translate(${x} ${y}) scale(${rx / 5.1} 1)`}>
      <path d={softStarPath(0.4, 1, 6.6)} fill="#000" opacity="0.13" />
      <path d={softStarPath(0, 0, 6.6)} fill={`url(#${ids.dot})`} />
    </g>
  );
  const hasPj = pajama && pajama !== 'none';
  return (
    <g clipPath={`url(#${ids.clip})`}>
      <rect x="50" y="140" width="100" height={BAND_Y - 140} fill={`url(#${tired ? ids.topTired : ids.top})`} />
      <rect x="50" y={BAND_Y} width="100" height="35" fill={`url(#${tired ? ids.botTired : ids.bot})`} />
      {hasPj && <rect x="50" y="140" width="100" height={BAND_Y - 140} fill={`url(#${ids.pj})`} opacity="0.9" />}
      <rect x="50" y={BAND_Y - 0.6} width="100" height="1.4" fill="#fff" opacity="0.25" />
      {!hasPj && (tired ? DOT_TOP.map(([x, y, r], i) => star(x, y, r, `t${i}`)) : DOT_TOP.map(([x, y, r], i) => bump(x, y, r, `t${i}`)))}
      {DOT_BOTTOM.map(([x, y, r], i) => bump(x, y, r, `b${i}`))}
      {/* 몸통 입체감: 양 옆 그늘 + 머리 그림자 */}
      <rect x="50" y="140" width="100" height="70" fill={`url(#${ids.torsoShade})`} />
      <ellipse cx="100" cy="149" rx="40" ry="8" fill="#1B1530" opacity="0.22" filter={`url(#${ids.soft})`} />
    </g>
  );
}

// ───────── 외계인 본체 ─────────
export default function Alien({
  alien, stage = 1, mood = 'normal', look, size = 220, glow = false, wave = false,
  className = '', onClick, idle = true, style, still = false, variant,
}) {
  const rawId = useId().replace(/:/g, '');
  const [blink, setBlink] = useState(false);
  const timer = useRef();
  const game = useGame();
  const adult = (variant || game?.state?.mode) === 'adult';
  const tired = adult && (mood === 'tired' || mood === 'sleep');
  const faceMood = tired ? 'tired' : mood;

  useEffect(() => {
    if (mood === 'sleep' || mood === 'tired' || still) return undefined;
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

  // 성인 모드는 시안 1·3번 모습 그대로 (꾸미기 파츠 대신 기본 디자인)
  const parts = adult
    ? { ...alien, body: 'round', eyes: 'big', mouth: 'cat', antenna: 'ball', wings: 'tiny', horns: 'bulbs', accessory: 'none', pajama: 'none' }
    : alien;
  const color = adult ? (tired ? TIRED_SKIN : ADULT_SKIN) : findColor(parts.color);
  const head = BODIES.find((b) => b.id === parts.body) || BODIES[0];
  const meta = HEAD_META[head.id] || HEAD_META.round;
  const top = head.top;
  const ids = {
    fill: `fill-${rawId}`, limb: `limb-${rawId}`, clip: `clip-${rawId}`, glow: `glow-${rawId}`,
    pj: `pj-${rawId}`, iris: `iris-${rawId}`, sclera: `sclera-${rawId}`, orb: `orb-${rawId}`, halo: `halo-${rawId}`,
    stalk: `stalk-${rawId}`, soft: `soft-${rawId}`, felt: `felt-${rawId}`, wing: `wing-${rawId}`, dot: `dot-${rawId}`,
    top: `top-${rawId}`, bot: `bot-${rawId}`, topTired: `topt-${rawId}`, botTired: `bott-${rawId}`,
    torsoShade: `tshade-${rawId}`, gloss: `gloss-${rawId}`, lid: `lid-${rawId}`, lidFill: `lidf-${rawId}`, blush: `blush-${rawId}`,
  };
  const scale = [0.84, 0.9, 0.96, 1][stage - 1] || 1;
  const fillUrl = `url(#${ids.fill})`;
  const limbUrl = `url(#${ids.limb})`;
  const skin = adult ? { filter: `url(#${ids.felt})` } : {};
  // 안테나·귀 구슬: 성인 = 노란 빛, 어린이 = 몸 색 유리구슬
  const orbStops = adult
    ? ['#FFFDF0', '#F6EEC4', '#E2D59C']
    : [color.light, color.main, color.shade];
  const stalkStops = adult ? ['#E8EDE4', '#C9D3CB'] : [color.main, color.shade];

  return (
    <div
      className={`alien-wrap ${adult ? 'alien-adult' : ''} ${idle ? `idle-${alien.personality}` : ''} ${className}`}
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
            <radialGradient id={ids.fill} cx="58%" cy="28%" r="80%">
              <stop offset="0" stopColor={color.light} />
              <stop offset="0.5" stopColor={color.main} />
              <stop offset="1" stopColor={color.shade} />
            </radialGradient>
          )}
          <linearGradient id={ids.limb} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={color.light} />
            <stop offset="0.45" stopColor={color.main} />
            <stop offset="1" stopColor={color.shade} />
          </linearGradient>
          <radialGradient id={ids.lidFill} cx="55%" cy="25%" r="85%">
            <stop offset="0" stopColor={color.light} />
            <stop offset="0.6" stopColor={color.main} />
            <stop offset="1" stopColor={color.shade} />
          </radialGradient>
          <radialGradient id={ids.sclera} cx="40%" cy="35%" r="70%">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="0.6" stopColor="#ECEAF3" />
            <stop offset="1" stopColor="#C9C5DA" />
          </radialGradient>
          <radialGradient id={ids.iris} cx="50%" cy="78%" r="75%">
            <stop offset="0" stopColor="#5D578C" />
            <stop offset="0.5" stopColor="#2E2852" />
            <stop offset="1" stopColor="#15122A" />
          </radialGradient>
          <radialGradient id={ids.orb} cx="40%" cy="32%" r="72%">
            <stop offset="0" stopColor={orbStops[0]} stopOpacity="0.98" />
            <stop offset="0.55" stopColor={orbStops[1]} stopOpacity="0.92" />
            <stop offset="1" stopColor={orbStops[2]} stopOpacity="0.9" />
          </radialGradient>
          <radialGradient id={ids.halo}>
            <stop offset="0" stopColor="#FFF4C2" stopOpacity="0.55" />
            <stop offset="1" stopColor="#FFF4C2" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={ids.stalk} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={stalkStops[0]} stopOpacity="0.95" />
            <stop offset="1" stopColor={stalkStops[1]} stopOpacity="0.95" />
          </linearGradient>
          <radialGradient id={ids.wing} cx="65%" cy="35%" r="80%">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.98" />
            <stop offset="0.55" stopColor="#ECE8F3" stopOpacity="0.95" />
            <stop offset="1" stopColor="#C9C2DA" stopOpacity="0.92" />
          </radialGradient>
          <radialGradient id={ids.dot} cx="38%" cy="32%" r="70%">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="0.6" stopColor="#F1ECE2" />
            <stop offset="1" stopColor="#D8D0C4" />
          </radialGradient>
          <linearGradient id={ids.top} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#A9BCE6" />
            <stop offset="0.6" stopColor="#CACDF1" />
            <stop offset="1" stopColor="#B4BDE8" />
          </linearGradient>
          <linearGradient id={ids.bot} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#BBA9E4" />
            <stop offset="1" stopColor="#9F8BD2" />
          </linearGradient>
          <linearGradient id={ids.topTired} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#9A93D2" />
            <stop offset="0.6" stopColor="#ABA3DC" />
            <stop offset="1" stopColor="#9F97D4" />
          </linearGradient>
          <linearGradient id={ids.botTired} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#DCD5EA" />
            <stop offset="1" stopColor="#C6BCDD" />
          </linearGradient>
          <linearGradient id={ids.torsoShade} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#2A2050" stopOpacity="0.22" />
            <stop offset="0.25" stopColor="#2A2050" stopOpacity="0" />
            <stop offset="0.75" stopColor="#2A2050" stopOpacity="0" />
            <stop offset="1" stopColor="#2A2050" stopOpacity="0.2" />
          </linearGradient>
          <radialGradient id={ids.gloss} cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={ids.glow}>
            <stop offset="0" stopColor="#FFF6C8" stopOpacity="0.85" />
            <stop offset="0.45" stopColor={color.main} stopOpacity="0.4" />
            <stop offset="1" stopColor={color.main} stopOpacity="0" />
          </radialGradient>
          <filter id={ids.soft} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6" /></filter>
          <filter id={ids.blush} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="0.7" /></filter>
          {/* 펠트(보송한 천) 질감 */}
          <filter id={ids.felt} filterUnits="userSpaceOnUse" x="-40" y="-60" width="280" height="300">
            <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="4" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.1" xChannelSelector="R" yChannelSelector="G" result="fuzzy" />
            <feColorMatrix in="noise" type="saturate" values="0" result="gray" />
            <feComponentTransfer in="gray" result="grain">
              <feFuncR type="linear" slope="0.22" intercept="0.86" />
              <feFuncG type="linear" slope="0.22" intercept="0.86" />
              <feFuncB type="linear" slope="0.22" intercept="0.86" />
              <feFuncA type="linear" slope="0" intercept="1" />
            </feComponentTransfer>
            <feBlend in="fuzzy" in2="grain" mode="multiply" result="mixed" />
            <feComposite in="mixed" in2="fuzzy" operator="in" />
          </filter>
          <clipPath id={ids.clip}><path d={TORSO} /></clipPath>
          {parts.pajama && parts.pajama !== 'none' && <PajamaPattern id={ids.pj} type={parts.pajama} />}
        </defs>

        <g transform={`translate(100 130) scale(${scale}) translate(-100 -130)`}>
          {(stage >= 3 || glow) && <circle cx="100" cy="125" r={glow ? 150 : 120} fill={`url(#${ids.glow})`} className="alien-aura" />}
          {stage >= 4 && <ellipse cx="100" cy={top - 56} rx="30" ry="8" fill="none" stroke="#FFE27A" strokeWidth="4" className="halo" />}

          {parts.accessory === 'cape' && <Cape />}
          <Wings type={parts.wings} ids={ids} />
          <Antenna type={parts.antenna} top={top} stage={stage} ids={ids} adult={adult} />
          <Horns type={parts.horns} top={top} ids={ids} stage={stage} adult={adult} />

          {/* 다리 */}
          <g {...skin}>
            <rect x="73" y="188" width="23.5" height="33" rx="11.7" fill={limbUrl} />
            <rect x="104.5" y="188" width="23.5" height="33" rx="11.7" fill={limbUrl} />
          </g>
          {/* 몸통(옷) */}
          <path d={TORSO} fill="#B4A6E2" />
          <Outfit ids={ids} tired={tired} pajama={parts.pajama} />
          {!adult && <ellipse cx="86" cy="164" rx="5" ry="9" fill="#fff" opacity="0.25" transform="rotate(-10 86 164)" />}
          {/* 팔 */}
          <g {...skin}>
            <ellipse cx="56" cy="172" rx="12.5" ry="22" fill={limbUrl} transform="rotate(22 56 172)" />
          </g>
          <g className={wave ? 'arm-wave' : ''} style={{ transformOrigin: '138px 156px' }}>
            <g {...skin}>
              <ellipse cx="144" cy="172" rx="12.5" ry="22" fill={limbUrl} transform="rotate(-22 144 172)" />
            </g>
          </g>

          {/* 머리 */}
          <g {...skin}>
            <HeadShape type={head.id} fill={fillUrl} />
          </g>
          {/* 아래쪽 그늘 */}
          <ellipse cx="96" cy="142" rx="50" ry="12" fill={color.shade} opacity={adult ? 0.28 : 0.22} filter={`url(#${ids.soft})`} />
          {/* 광택 (어린이 모드: 말랑 피규어) */}
          {!adult && (
            <>
              <ellipse cx={100 + meta.half * 0.3} cy={top + 26} rx="34" ry="20" fill={`url(#${ids.gloss})`} />
              <ellipse cx={100 + meta.half * 0.42} cy={top + 20} rx="10" ry="5" fill="#fff" opacity="0.35" transform={`rotate(18 ${100 + meta.half * 0.42} ${top + 20})`} />
              <ellipse cx={100 - meta.half * 0.78} cy={top + 62} rx="4" ry="14" fill="#fff" opacity="0.18" />
            </>
          )}

          {/* 얼굴: 살구빛 볼 */}
          <ellipse cx={meta.cheek} cy="128.5" rx="10.6" ry="7.2" fill="#EE958D" transform={`rotate(14 ${meta.cheek} 128.5)`} filter={`url(#${ids.blush})`} opacity={tired ? 0.85 : 0.95} />
          <ellipse cx={200 - meta.cheek + 0.5} cy="126.5" rx="10.6" ry="7.2" fill="#EE958D" transform={`rotate(-14 ${200 - meta.cheek + 0.5} 126.5)`} filter={`url(#${ids.blush})`} opacity={tired ? 0.85 : 0.95} />
          <Eyes type={parts.eyes} mood={faceMood} blink={blink} look={look} ids={ids} adult={adult} />
          <Mouth type={parts.mouth} mood={faceMood} adult={adult} />

          <AccessoryFront type={parts.accessory} top={top} eyeType={parts.eyes} clip={ids.clip} half={meta.half} />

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
          {mood === 'sleep' && !adult && (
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
