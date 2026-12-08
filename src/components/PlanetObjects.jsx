// 행성에 놓는 장식 그림 (손그림 일러스트). 아래 가운데가 바닥에 닿아요.
const ART = import.meta.glob('../assets/planet/*.webp', { eager: true, import: 'default' });
const LIGHTS = { moonHouse: true, fireflies: true, lantern: true };

export default function PlanetObject({ type, lit = false }) {
  const src = ART[`../assets/planet/${type}.webp`];
  const glowing = lit && LIGHTS[type];
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ overflow: 'visible' }} aria-hidden="true">
      <defs>
        <radialGradient id="po-glow">
          <stop offset="0" stopColor="#FFF7B0" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FFF7B0" stopOpacity="0" />
        </radialGradient>
      </defs>
      {glowing && <circle cx="50" cy="58" r="54" fill="url(#po-glow)" className="po-glow" />}
      {src && (
        <image
          href={src} x="0" y="0" width="100" height="100" preserveAspectRatio="xMidYMax meet"
          className={glowing ? 'po-lit' : undefined}
        />
      )}
    </svg>
  );
}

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
