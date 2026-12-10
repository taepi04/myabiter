// 꾸민 행성을 화면에 보이는 그대로 한 장의 그림(PNG)으로 만들어 내려받아요.
// DOM에 그려진 위치를 재서 같은 그림 파일들을 캔버스에 다시 그려요 (같은 사이트 그림이라 캔버스가 막히지 않아요).
import { alienLayers } from '../components/Alien.jsx';

const ART = import.meta.glob('../assets/planet/*.webp', { eager: true, import: 'default' });
const cache = new Map();
const load = (src) => {
  if (!src) return Promise.resolve(null);
  if (!cache.has(src)) {
    cache.set(src, new Promise((res) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = () => res(null);
      img.src = src;
    }));
  }
  return cache.get(src);
};

export async function savePlanetImage({ map, bgImage, groundImage, items, alien, stage, facing = 1, fileName = '내 행성' }) {
  const box = map.getBoundingClientRect();
  const W = box.width;
  const H = box.height;
  const k = Math.min(3, Math.max(2, 1600 / W)); // 선명하게 (최소 2배)
  const cv = document.createElement('canvas');
  cv.width = Math.round(W * k);
  cv.height = Math.round(H * k);
  const ctx = cv.getContext('2d');
  ctx.scale(k, k);
  const rel = (r) => ({ x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height });

  // 모서리를 둥글게 잘라요 (화면 카드처럼)
  const radius = parseFloat(getComputedStyle(map).borderTopLeftRadius) || 0;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(0, 0, W, H, radius) : ctx.rect(0, 0, W, H);
  ctx.clip();

  // 1) 하늘 (cover)
  ctx.fillStyle = '#1C0C66';
  ctx.fillRect(0, 0, W, H);
  const bg = await load(bgImage);
  if (bg) {
    const s = Math.max(W / bg.width, H / bg.height);
    const dw = bg.width * s;
    const dh = bg.height * s;
    ctx.drawImage(bg, (W - dw) / 2, (H - dh) / 2, dw, dh);
  }

  // 2) 행성 땅 (너비에 맞추고 위쪽 기준)
  const groundEl = map.querySelector('.planet-ground');
  const ground = await load(groundImage);
  if (groundEl && ground) {
    const g = rel(groundEl.getBoundingClientRect());
    ctx.drawImage(ground, g.x, g.y, g.w, (g.w * ground.height) / ground.width);
  }

  // 3) 장식 + 외계인: 화면처럼 아래쪽(y가 큰 것)이 앞에 오게
  const els = [...map.querySelectorAll('.planet-item')];
  const draws = items.map((it, i) => ({ kind: 'item', it, el: els[i], z: Number(els[i]?.style.zIndex || 0) }));
  const alienEl = map.querySelector('.planet-alien svg');
  if (alienEl) draws.push({ kind: 'alien', el: alienEl, z: Number(map.querySelector('.planet-alien').style.zIndex || 0) });
  draws.sort((a, b) => a.z - b.z);

  for (const d of draws) {
    if (!d.el) continue;
    const r = rel(d.el.getBoundingClientRect());
    if (d.kind === 'item') {
      const img = await load(ART[`../assets/planet/${d.it.type}.webp`]);
      if (!img) continue;
      // 정사각형 칸 안에 아래 가운데 맞춤 (xMidYMax meet)
      const s = Math.min(r.w / img.width, r.h / img.height);
      const dw = img.width * s;
      const dh = img.height * s;
      ctx.save();
      ctx.translate(r.x + r.w / 2, r.y + r.h);
      if (d.it.flip) ctx.scale(-1, 1);
      ctx.drawImage(img, -dw / 2, -dh, dw, dh);
      ctx.restore();
    } else {
      // 외계인: 보기 상자(-60 -90 680 734)를 svg 칸에 맞춰요
      const { scale, layers } = alienLayers(alien, stage);
      const vs = Math.min(r.w / 680, r.h / 734);
      const ox = r.x + (r.w - 680 * vs) / 2;
      const oy = r.y + (r.h - 734 * vs) / 2;
      ctx.save();
      ctx.translate(r.x + r.w / 2, 0);
      ctx.scale(facing < 0 ? -1 : 1, 1);
      ctx.translate(-(r.x + r.w / 2), 0);
      ctx.translate(ox + 60 * vs, oy + 90 * vs);
      ctx.scale(vs, vs);
      ctx.translate(260, 630);
      ctx.scale(scale, scale);
      ctx.translate(-260, -630);
      for (const L of layers) {
        const img = await load(L.src);
        if (img) ctx.drawImage(img, L.x, L.y, L.w, L.h);
      }
      ctx.restore();
    }
  }
  ctx.restore();

  // 4) 내려받기
  const blob = await new Promise((res) => cv.toBlob(res, 'image/png'));
  if (!blob) return false;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${fileName}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return true;
}
