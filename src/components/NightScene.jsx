import { useMemo } from 'react';

// 성인 모드의 몰입형 밤 풍경: 달빛, 고요한 숲, 잔잔한 호수와 달 그림자.
// 외부 이미지 없이 SVG로 그려요. children(외계인 등)은 호숫가 위에 올라가요.
export default function NightScene({ children, compact = false, className = '', moon = true, landscape = true, center = null }) {
  const stars = useMemo(() => Array.from({ length: 46 }, (_, i) => ({
    i, x: Math.random() * 400, y: Math.random() * (landscape ? 140 : 300), r: 0.4 + Math.random() * 1.1, d: (Math.random() * 5).toFixed(1),
  })), [landscape]);
  const flies = useMemo(() => Array.from({ length: 9 }, (_, i) => ({
    i, x: 40 + Math.random() * 320, y: 170 + Math.random() * 40, d: (Math.random() * 6).toFixed(1),
  })), []);

  const conifer = (x, base, h, w, fill) => `M${x} ${base - h} L${x - w} ${base} L${x + w} ${base} Z`;
  const blossom = (cx, cy, s, flip = 1) => (
    <g>
      <path d={`M${cx} ${cy + 46 * s} Q${cx + 3 * flip} ${cy + 18 * s} ${cx} ${cy}`} stroke="#120F2A" strokeWidth={3 * s} fill="none" />
      <path d={`M${cx} ${cy + 20 * s} Q${cx - 14 * flip * s} ${cy + 8 * s} ${cx - 20 * flip * s} ${cy - 4 * s}`} stroke="#120F2A" strokeWidth={2 * s} fill="none" />
      {[[0, -8, 20], [-16, 2, 15], [14, 0, 16], [-6, -22, 14], [10, -18, 13], [-22, -12, 11]].map(([dx, dy, r], k) => (
        <circle key={k} cx={cx + dx * s * flip} cy={cy + dy * s} r={r * s} fill={k % 2 ? '#7B4E94' : '#94609F'} opacity="0.92" />
      ))}
    </g>
  );

  return (
    <div className={`night-scene ${compact ? 'compact' : ''} ${landscape ? '' : 'no-land'} ${className}`}>
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="ns-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#070818" />
            <stop offset="0.55" stopColor="#151A40" />
            <stop offset="1" stopColor="#262857" />
          </linearGradient>
          <radialGradient id="ns-moon-glow">
            <stop offset="0" stopColor="#F7DCCF" stopOpacity="0.5" />
            <stop offset="0.35" stopColor="#B08BD8" stopOpacity="0.18" />
            <stop offset="1" stopColor="#B08BD8" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="ns-lake" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2A3266" />
            <stop offset="1" stopColor="#0E1230" />
          </linearGradient>
          <linearGradient id="ns-reflect" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#F7DCCF" stopOpacity="0.55" />
            <stop offset="1" stopColor="#B08BD8" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="ns-fly">
            <stop offset="0" stopColor="#FFF4C2" />
            <stop offset="1" stopColor="#FFF4C2" stopOpacity="0" />
          </radialGradient>
        </defs>

        {landscape && <rect width="400" height="300" fill="url(#ns-sky)" />}
        {stars.map((s) => <circle key={s.i} cx={s.x} cy={s.y} r={s.r} fill="#E8E6FF" className="ns-star" style={{ animationDelay: `${s.d}s` }} />)}

        {/* 달 */}
        {moon && (
          <>
            <circle cx="200" cy="92" r="110" fill="url(#ns-moon-glow)" />
            <circle cx="200" cy="92" r="44" fill="#F5D9CC" />
            <circle cx="186" cy="82" r="7" fill="#EBC6B8" opacity="0.6" />
            <circle cx="214" cy="104" r="5" fill="#EBC6B8" opacity="0.5" />
          </>
        )}

        {landscape && (
          <>
        {/* 먼 언덕과 숲 */}
        <path d="M0 196 Q60 160 120 178 T240 170 T400 180 L400 210 L0 210 Z" fill="#1E2452" />
        <g fill="#161B42">
          {[20, 44, 70, 96, 128, 270, 300, 328, 356, 384].map((x, i) => (
            <path key={x} d={conifer(x, 206, 40 + (i % 3) * 14, 12 + (i % 2) * 4)} />
          ))}
        </g>
        {blossom(48, 140, 1.25, 1)}
        {blossom(352, 136, 1.15, -1)}

        {/* 호수 */}
        <rect x="0" y="206" width="400" height="94" fill="url(#ns-lake)" />
        {moon && <ellipse cx="200" cy="246" rx="34" ry="44" fill="url(#ns-reflect)" className="ns-reflect" />}
        <g stroke="#B8A6E8" strokeWidth="1" opacity="0.35" strokeLinecap="round" className="ns-ripples">
          <path d="M150 226 H182" /><path d="M214 232 H252" /><path d="M120 252 H160" /><path d="M236 262 H282" /><path d="M170 276 H206" />
        </g>
        {/* 호숫가 덤불 */}
        <path d="M-10 300 Q20 262 70 270 Q110 250 150 276 L150 300 Z" fill="#1A1F48" />
        <path d="M250 300 Q290 252 340 266 Q380 254 410 280 L410 300 Z" fill="#1A1F48" />
        <path d="M150 286 Q200 268 250 286 L250 300 L150 300 Z" fill="#232A5C" />

        {flies.map((f) => (
          <g key={f.i} className="ns-fly" style={{ animationDelay: `${f.d}s` }}>
            <circle cx={f.x} cy={f.y} r="5" fill="url(#ns-fly)" />
            <circle cx={f.x} cy={f.y} r="1.1" fill="#FFF4C2" />
          </g>
        ))}
          </>
        )}
      </svg>
      {center && <div className="night-scene-center">{center}</div>}
      {children && <div className="night-scene-stage">{children}</div>}
    </div>
  );
}
