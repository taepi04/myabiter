// 이모지 대신 쓰는 흰 실루엣 아이콘. 그림이 있는 이모지는 아이콘으로, 없는 건 이모지 그대로 보여 줘요.
// 아이콘은 글자색(currentColor)으로 칠해지고 글자 크기(1em)를 따라가요.
//   <Ico e="⭐" />            → 별 아이콘
//   <IconText text="💬 친구랑 이야기하기" />  → 문장 속 이모지만 아이콘으로
const FILES = import.meta.glob('../assets/icons/*.png', { eager: true, import: 'default' });

const EMOJI_TO_ICON = {
  '👀': 'eyes', '🦄': 'unicorn', '💖': 'heart-sparkle', '🏷': 'tag', '🦁': 'lion',
  '💗': 'heart', '❤': 'heart', '💜': 'heart', '🔍': 'search', '😜': 'playful', '😴': 'sleepy',
  '✨': 'sparkles', '🪄': 'wand', '🎵': 'music', '👂': 'ear', '🤗': 'hug', '🐰': 'rabbit',
  '🎨': 'palette', '🦉': 'owl', '⭐': 'star', '🥚': 'egg', '🤝': 'handshake', '🛡': 'shield',
  '💬': 'chat', '🔦': 'flashlight', '📖': 'book', '🌙': 'moon',
  '🏠': 'home', '👽': 'alien', '🪐': 'planet', '🎁': 'gift',
};

const strip = (e) => String(e ?? '').replace(/\uFE0F/g, '');
export const iconFor = (e) => {
  const name = EMOJI_TO_ICON[strip(e)];
  return name ? FILES[`../assets/icons/${name}.png`] : null;
};

export function Ico({ e, className = '' }) {
  const src = iconFor(e);
  if (!src) return e ? <span className={className}>{e}</span> : null;
  return (
    <span
      className={`ico ${className}`}
      aria-hidden="true"
      style={{ WebkitMaskImage: `url(${src})`, maskImage: `url(${src})` }}
    />
  );
}

const KEYS = Object.keys(EMOJI_TO_ICON).sort((a, b) => b.length - a.length);
const SPLIT = new RegExp(`(${KEYS.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\uFE0F?`, 'u');

export function IconText({ text }) {
  if (!text) return null;
  const parts = String(text).split(SPLIT).filter((p) => p !== '' && p !== undefined);
  return parts.map((p, i) => (EMOJI_TO_ICON[strip(p)] ? <Ico key={i} e={p} /> : <span key={i}>{p}</span>));
}

export default Ico;
