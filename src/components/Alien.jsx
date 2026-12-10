import { useEffect, useState } from 'react';
import { findById, EYES, MOUTHS } from '../data/alienParts.js';

// ABITER 외계인: 선이 있는 일러스트 그림으로 그려요.
// 눈(두 눈·외눈·세눈·졸린 눈) × 입(기본·뻐드렁니·메롱) 조합 그림 12장 + 소품 그림(별·수면 모자·천사 날개)을 겹쳐요.
// 그림 좌표계: 520 × 640 (캐릭터 발끝이 y=630)

const ASSETS = import.meta.glob('../assets/alien/*.webp', { eager: true, import: 'default' });
const asset = (name) => ASSETS[`../assets/alien/${name}.webp`];

// 소품 그림과 위치 (그림 좌표: 왼쪽 위 x, y, 너비, 높이)
const PROPS = {
  star: { file: 'star', x: 205, y: 36, w: 110, h: 108 },
  nightcap: { file: 'hat', x: 128, y: -43.5, w: 300, h: 221 },
  angel: { file: 'wings', x: 40, y: 339.5, w: 440, h: 201 },
};

// ───────── 도형 도우미 (다른 화면에서도 써요) ─────────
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

// 행성 사진 저장용: 지금 모습의 그림 층(날개·몸·소품)과 위치를 알려 줘요 (그림 좌표 520×640, 보기 상자 -60 -90 680 734)
export function alienLayers(alien, stage = 1, mood = 'normal') {
  const sleepy = mood === 'sleep' || mood === 'tired';
  const eyes = sleepy ? 'sleepy' : findById(EYES, alien.eyes).id;
  const mouth = findById(MOUTHS, alien.mouth).id;
  const sprite = !sleepy && eyes === 'big' && (mood === 'happy' || mood === 'love') ? 'big-happy' : `${eyes}-${mouth}`;
  const scale = [0.84, 0.9, 0.96, 1][stage - 1] || 1;
  const layers = [];
  if (alien.wings === 'angel') layers.push({ src: asset(PROPS.angel.file), ...PROPS.angel });
  layers.push({ src: asset(sprite), x: 0, y: 0, w: 520, h: 640 });
  const acc = alien.accessory === 'star' || alien.accessory === 'nightcap' ? alien.accessory : null;
  if (acc) layers.push({ src: asset(PROPS[acc].file), ...PROPS[acc] });
  return { scale, layers };
}

function Prop({ id }) {
  const p = PROPS[id];
  return p ? <image href={asset(p.file)} x={p.x} y={p.y} width={p.w} height={p.h} /> : null;
}

// ───────── 외계인 본체 ─────────
export default function Alien({
  alien, stage = 1, mood = 'normal', size = 220, glow = false, wave = false,
  className = '', onClick, idle = true, style,
}) {
  // 기분이 좋으면 통통 튀어요
  const [bounce, setBounce] = useState(false);
  useEffect(() => {
    if (mood !== 'happy' && mood !== 'love' && mood !== 'surprised') return undefined;
    setBounce(true);
    const t = setTimeout(() => setBounce(false), 700);
    return () => clearTimeout(t);
  }, [mood]);

  // 잠자기·피곤해요는 졸린 눈 그림으로
  const sleepy = mood === 'sleep' || mood === 'tired';
  const eyes = sleepy ? 'sleepy' : findById(EYES, alien.eyes).id;
  const mouth = findById(MOUTHS, alien.mouth).id;
  // 두 눈 외계인은 기분이 좋으면 윙크하며 활짝 웃는 그림으로 바뀌어요
  const sprite = !sleepy && eyes === 'big' && (mood === 'happy' || mood === 'love') ? 'big-happy' : `${eyes}-${mouth}`;
  const scale = [0.84, 0.9, 0.96, 1][stage - 1] || 1;
  const wings = alien.wings === 'angel';
  const acc = alien.accessory === 'star' || alien.accessory === 'nightcap' ? alien.accessory : null;

  return (
    <div
      className={`alien-wrap ${idle ? `idle-${alien.personality}` : ''} ${bounce || wave ? 'alien-bounce' : ''} ${className}`}
      style={{ width: size, height: size * 1.08, ...style }}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      aria-label={onClick ? `${alien.name} 쓰다듬기` : alien.name}
    >
      <svg viewBox="-60 -90 680 734" width="100%" height="100%" style={{ overflow: 'visible' }}>
        <defs>
          <radialGradient id="alien-aura-fill">
            <stop offset="0" stopColor="#FFF6C8" stopOpacity="0.8" />
            <stop offset="0.45" stopColor="#B8E986" stopOpacity="0.35" />
            <stop offset="1" stopColor="#B8E986" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g transform={`translate(260 630) scale(${scale}) translate(-260 -630)`}>
          {(stage >= 3 || glow) && <circle cx="260" cy="330" r={glow ? 380 : 320} fill="url(#alien-aura-fill)" className="alien-aura" />}
          {stage >= 4 && <ellipse cx="262" cy="-40" rx="70" ry="18" fill="none" stroke="#FFE27A" strokeWidth="9" className="halo" />}

          {wings && <g className="wing-flap"><Prop id="angel" /></g>}
          <image href={asset(sprite)} x="0" y="0" width="520" height="640" />
          {acc && <Prop id={acc} />}

          {stage >= 3 && (
            <g className="sparkles">
              <path d={starPath(-10, 170, 18)} fill="#FFE27A" className="twinkle" />
              <path d={starPath(530, 220, 15)} fill="#FFE27A" className="twinkle d2" />
              <path d={starPath(510, 520, 12)} fill="#fff" className="twinkle d3" />
              <path d={starPath(10, 500, 12)} fill="#fff" className="twinkle d1" />
            </g>
          )}
          {stage >= 4 && (
            <g className="orbit">
              <path d={starPath(262, -80, 20)} fill="#FFE27A" />
              <path d={starPath(600, 360, 15)} fill="#FF8FC8" />
              <path d={starPath(-80, 400, 15)} fill="#9EEBCF" />
            </g>
          )}
          {mood === 'sleep' && (
            <g className="zzz" fill="#fff" fontFamily="Jua, sans-serif">
              <text x="430" y="60" fontSize="56">z</text>
              <text x="475" y="10" fontSize="72">Z</text>
            </g>
          )}
        </g>
      </svg>
    </div>
  );
}

// 마우스/터치를 따라 바라보는 방향 (화면 쪽에서 씀)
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
