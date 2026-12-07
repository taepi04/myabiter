import { useEffect, useRef } from 'react';
import './FlowGradient.css';

// 수면 모드 배경: 파랑·청록·민트 빛 덩어리가 천천히 흘러 다니며 계속 바뀌는 그라데이션 (밤 톤).
// 작은 캔버스에 그린 뒤 화면 크기로 늘려서 부드럽고 가볍게. 위에 고운 필름 입자를 얹어요.

// 밝은 레퍼런스(연보라·하늘·청록·민트·흰 빛)를 밤 톤으로 낮춘 색
const BASE_TOP = [16, 26, 58];
const BASE_BOTTOM = [3, 6, 12];
const BLOBS = [
  // 색, 크기(화면 대비), 움직임(중심 x,y / 진폭 / 속도 / 위상), 진하기
  { c: [44, 64, 140], r: 0.75, x: 0.2, y: 0.25, ax: 0.18, ay: 0.12, s: 0.045, p: 0.0, a: 0.9 },   // 연보라빛 파랑
  { c: [28, 66, 170], r: 0.45, x: 0.35, y: 0.3, ax: 0.2, ay: 0.14, s: 0.06, p: 1.7, a: 0.85 },    // 짙은 로열 블루
  { c: [16, 82, 96], r: 0.7, x: 0.6, y: 0.35, ax: 0.16, ay: 0.12, s: 0.05, p: 3.1, a: 0.85 },     // 청록
  { c: [30, 104, 100], r: 0.6, x: 0.85, y: 0.2, ax: 0.12, ay: 0.12, s: 0.04, p: 4.4, a: 0.75 },   // 민트 (어둡게)
  { c: [92, 104, 132], r: 0.32, x: 0.25, y: 0.5, ax: 0.14, ay: 0.1, s: 0.07, p: 2.4, a: 0.45 },   // 흰 빛 (아주 은은하게)
  { c: [4, 10, 22], r: 0.4, x: 0.55, y: 0.7, ax: 0.18, ay: 0.08, s: 0.055, p: 5.2, a: 0.9 },      // 짙은 남색 그림자
];

const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

export default function FlowGradient({ className = '' }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const SCALE = 1 / 8; // 작게 그려서 늘리면 자연스럽게 흐려지고 가벼워요
    let W = 0;
    let H = 0;
    let raf = 0;
    let last = 0;
    const start = performance.now();

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      W = Math.max(16, Math.round(r.width * SCALE));
      H = Math.max(16, Math.round(r.height * SCALE));
      canvas.width = W;
      canvas.height = H;
    };

    const draw = (now) => {
      const t = reduce ? 20 : Math.max(0, now - start) / 1000;
      const base = ctx.createLinearGradient(0, 0, 0, H);
      base.addColorStop(0, rgba(BASE_TOP, 1));
      base.addColorStop(1, rgba(BASE_BOTTOM, 1));
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, W, H);

      const m = Math.max(W, H);
      for (const b of BLOBS) {
        const x = W * (b.x + b.ax * Math.sin(t * b.s * 2 + b.p) + b.ax * 0.4 * Math.sin(t * b.s * 3.3 + b.p * 1.7));
        const y = H * (b.y + b.ay * Math.cos(t * b.s * 1.6 + b.p * 0.8));
        const r = m * b.r * (0.9 + 0.1 * Math.sin(t * b.s * 2.5 + b.p));
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, rgba(b.c, b.a));
        g.addColorStop(0.5, rgba(b.c, b.a * 0.45));
        g.addColorStop(1, rgba(b.c, 0));
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }

      // 아래쪽은 깊은 밤처럼 어둡게 가라앉혀요
      const shade = ctx.createLinearGradient(0, H * 0.45, 0, H);
      shade.addColorStop(0, 'rgba(3,6,12,0)');
      shade.addColorStop(1, 'rgba(3,6,12,0.85)');
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, W, H);
    };

    const loop = (now) => {
      // 30fps 정도면 충분히 부드러워요
      if (now - last > 33) { draw(now); last = now; }
      raf = requestAnimationFrame(loop);
    };

    resize();
    draw(performance.now());
    const ro = new ResizeObserver(() => { resize(); draw(performance.now()); });
    ro.observe(canvas);
    if (!reduce) raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);

  return (
    <div className={`flow-gradient ${className}`} aria-hidden="true">
      <canvas ref={ref} />
      <div className="flow-grain" />
    </div>
  );
}
