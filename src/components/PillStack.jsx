import { useEffect, useRef } from 'react';

// 수면 모드 홈 가운데에서 계속 도는 애니메이션.
// 둥근 알약 다섯 개가 위아래로 쌓여, 길이가 늘었다 줄었다 하고(가끔 동그라미가 될 만큼),
// 안에서 흐릿한 색 덩어리가 천천히 흘러요. 원래 레퍼런스보다 훨씬 어둡고 깊은 밤 색.

// 알약마다 흐르는 색 (어두운 인디고·바이올렛·딥틸·숲색·잉걸불)
const PALETTES = [
  ['#1E35B8', '#3E5BE0', '#6A2FC8', '#A8741A'],
  ['#4A28C0', '#1E48C8', '#8A2A8E', '#2A3A9A'],
  ['#B04A1C', '#2846C8', '#0F6A5E', '#8E2E78'],
  ['#5E2EB0', '#B07A16', '#2244B8', '#9A2E62'],
  ['#14683E', '#A83A1C', '#5A28A0', '#1E3CA8'],
];
const SPEEDS = [0.55, 0.42, 0.5, 0.62, 0.47];
const PHASES = [0.2, 2.1, 4.0, 1.1, 3.2];

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const rgba = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const ease = (x) => x * x * (3 - 2 * x);

const FLAT_LEN = [4.2, 3.1, 1.8, 3.75, 2.3]; // 시안의 알약 길이 ÷ 높이

function roundRect(ctx, x, y, w, h) {
  const r = h / 2;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2);
  ctx.lineTo(x + r, y + h);
  ctx.arc(x + r, y + r, r, Math.PI / 2, (Math.PI * 3) / 2);
  ctx.closePath();
}

// 고운 필름 입자 (한 번만 만들어 두고 반복해서 깔아요)
function makeGrain() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const img = g.createImageData(128, 128);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 14;
  }
  g.putImageData(img, 0, 0);
  return c;
}

export function PillStack({ className = '', palettes = null, flat = false }) {
  // flat: 시안처럼 평평한 알약 (입체 음영·빛·입자 없이 두 색 그라데이션만)
  const flatRef = useRef(flat);
  flatRef.current = flat;
  const ref = useRef(null);
  // 장면마다 색을 바꿀 수 있게 (없으면 기본 팔레트)
  const palRef = useRef(PALETTES);
  palRef.current = palettes || PALETTES;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const grain = makeGrain();
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let W = 0;
    let H = 0;
    const start = performance.now();

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width;
      H = r.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (now) => {
      const t = reduce ? 3 : Math.max(0, now - start) / 1000;
      ctx.clearRect(0, 0, W, H);
      const rows = 5;
      const gap = H * (flatRef.current ? 0.06 : 0.022);
      const h = (H - gap * (rows - 1)) / rows;
      const maxW = W * 0.98;

      for (let i = 0; i < rows; i++) {
        const sp = SPEEDS[i];
        const ph = PHASES[i];
        // 길이: 동그라미(h) ~ 거의 최대 폭 사이를 천천히 오가요
        const k = ease(0.5 + 0.5 * Math.sin(t * sp + ph));
        let w = h + (maxW - h) * (0.08 + 0.92 * k);
        let cx = W / 2 + Math.sin(t * sp * 0.7 + ph * 1.7) * (maxW - w) * 0.06;
        if (flatRef.current) {
          // 시안 비율: 알약마다 길이가 정해져 있고(높이의 1.8~4.2배), 그 길이를 가운데로 늘었다 줄어요
          w = Math.min(maxW, h * FLAT_LEN[i] * (0.8 + 0.4 * k)); // 지금 길이를 가운데로 ±20%
          cx = W / 2;
        }
        const x = cx - w / 2;
        const y = i * (h + gap);

        // 색: 팔레트를 천천히 돌면서 섞어요
        const pal = (palRef.current[i] || PALETTES[i]).map(hex);
        const n0 = pal.length;
        const cyc = (((t * 0.12 + i * 0.37) % n0) + n0) % n0;
        const at = (n) => {
          const a = Math.floor(cyc + n) % n0;
          return mix(pal[a], pal[(a + 1) % n0], cyc % 1);
        };

        if (flatRef.current) {
          const lg = ctx.createLinearGradient(x, 0, x + w, 0);
          lg.addColorStop(0, rgba(at(0), 0.95));
          lg.addColorStop(1, rgba(at(2), 0.95));
          ctx.fillStyle = lg;
          roundRect(ctx, x, y, w, h);
          ctx.fill();
          continue;
        }

        ctx.save();
        roundRect(ctx, x, y, w, h);
        ctx.clip();

        // 바탕
        ctx.fillStyle = rgba(at(0));
        ctx.fillRect(x, y, w, h);

        // 흐르는 색 덩어리 세 개
        for (let b = 1; b <= 3; b++) {
          const bx = x + w * (0.5 + 0.48 * Math.sin(t * (0.35 + b * 0.13) * (1 + i * 0.05) + b * 2.3 + ph));
          const by = y + h * (0.5 + 0.18 * Math.cos(t * 0.5 + b));
          const r = h * (0.75 + 0.25 * b);
          const g = ctx.createRadialGradient(bx, by, 0, bx, by, r);
          const c = at(b);
          g.addColorStop(0, rgba(c, 0.95));
          g.addColorStop(0.55, rgba(c, 0.45));
          g.addColorStop(1, rgba(c, 0));
          ctx.fillStyle = g;
          ctx.fillRect(x, y, w, h);
        }

        // 입체감: 위는 살짝 밝게, 아래는 어둡게
        const v = ctx.createLinearGradient(0, y, 0, y + h);
        v.addColorStop(0, 'rgba(255,255,255,0.06)');
        v.addColorStop(0.35, 'rgba(0,0,0,0.05)');
        v.addColorStop(1, 'rgba(0,0,0,0.45)');
        ctx.fillStyle = v;
        ctx.fillRect(x, y, w, h);

        // 양 끝 안쪽 그늘
        const s = ctx.createLinearGradient(x, 0, x + w, 0);
        const edge = Math.min(0.5, h / w * 0.6);
        s.addColorStop(0, 'rgba(0,0,0,0.30)');
        s.addColorStop(edge, 'rgba(0,0,0,0)');
        s.addColorStop(1 - edge, 'rgba(0,0,0,0)');
        s.addColorStop(1, 'rgba(0,0,0,0.30)');
        ctx.fillStyle = s;
        ctx.fillRect(x, y, w, h);

        // 입자
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = ctx.createPattern(grain, 'repeat');
        ctx.fillRect(x, y, w, h);
        ctx.globalAlpha = 1;

        // 가장자리 은은한 빛 (안쪽 테두리)
        ctx.globalCompositeOperation = 'screen';
        ctx.lineWidth = Math.max(2, h * 0.1);
        ctx.strokeStyle = rgba(at(3), 0.22);
        roundRect(ctx, x, y, w, h);
        ctx.stroke();
        ctx.globalCompositeOperation = 'source-over';
        ctx.restore();
      }
      if (!reduce) raf = requestAnimationFrame(draw);
    };

    resize();
    const ro = new ResizeObserver(() => { resize(); if (reduce) draw(performance.now()); });
    ro.observe(canvas);
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);

  return <canvas ref={ref} className={`pill-stack ${className}`} aria-hidden="true" />;
}
