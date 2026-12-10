// 이모지 대신 쓰는 흰 실루엣 아이콘. 그림이 있는 이모지는 아이콘으로, 없는 건 이모지 그대로 보여 줘요.
// 아이콘은 글자색(currentColor)으로 칠해지고 글자 크기(1em)를 따라가요.
//   <Ico e="⭐" />            → 별 아이콘
//   <IconText text="💬 친구랑 이야기하기" />  → 문장 속 이모지만 아이콘으로
const FILES = import.meta.glob('../assets/icons/*.png', { eager: true, import: 'default' });

const EMOJI_TO_ICON = {
  // 추가 6종
  '✕': 'close', '✖': 'close', '✖️': 'close', '🎠': 'carousel', '☂️': 'umbrella', '☂': 'umbrella', '☔': 'umbrella', '🫧': 'bubbles', '🚫': 'no', '🦷': 'tooth',
  // 1차
  '👀': 'eyes', '🦄': 'unicorn', '💖': 'heart-sparkle', '🏷': 'tag', '🦁': 'lion',
  '💗': 'heart', '❤': 'heart', '💜': 'heart', '💛': 'heart', '🤍': 'heart', '💙': 'heart',
  '🔍': 'search', '😜': 'playful', '😴': 'sleepy', '💤': 'sleepy',
  '✨': 'sparkles', '🌌': 'sparkles', '🪄': 'wand', '🎵': 'music', '♪': 'note', '🎶': 'notes', '👂': 'ear', '🤗': 'hug',
  '🐰': 'rabbit', '🎨': 'palette', '🦉': 'owl', '⭐': 'star', '☆': 'star', '🥚': 'egg', '🤝': 'handshake', '🛡': 'shield',
  '💬': 'chat', '🔦': 'flashlight', '📖': 'book', '🌙': 'moon',
  '🏠': 'home', '👽': 'alien', '🪐': 'planet', '🎁': 'gift',
  // 버튼 · 조작
  '🚀': 'rocket', '🔊': 'sound-on', '🔇': 'sound-off', '🔈': 'speaker', '🗣': 'speak', '👪': 'parents',
  '🔒': 'lock', '✔': 'check', '💾': 'save', '🧹': 'broom', '🧺': 'basket', '➖': 'minus', '➕': 'plus',
  '↔': 'flip', '🗑': 'trash', '🎲': 'dice', '✅': 'check-box', '🔁': 'repeat', '📚': 'books', '▶': 'play',
  '⏹': 'stop', '📒': 'notebook', '❔': 'question', '❓': 'question', '👆': 'point-up', '👇': 'point-down',
  '👍': 'thumbs-up', '✦': 'sparkle4',
  // 목록 내용
  '👕': 'pajama', '🦓': 'stripes',
  '🪥': 'toothbrush', '👋': 'wave-hand', '😄': 'grin', '😁': 'grin', '🤩': 'star-eyes', '😢': 'cry', '😟': 'worried',
  '🥺': 'pleading', '🧸': 'teddy', '👫': 'kids', '👨‍👩‍👧': 'family', '🍚': 'rice', '🌳': 'tree', '🌑': 'new-moon',
  '🌕': 'full-moon', '☁': 'cloud', '☁️': 'cloud', '⛅': 'cloud',
  // 그림 내용 · 효과
  '🐇': 'rabbit-side', '🐈': 'cat', '😺': 'cat-face', '🐱': 'cat-face', '🦕': 'sauropod', '🦖': 'trex',
  '🦋': 'butterfly', '👑': 'crown', '💞': 'revolving-hearts', '💕': 'two-hearts', '💓': 'beating-heart',
  '🎀': 'ribbon', '🎩': 'top-hat', '🦗': 'cricket', '🌧': 'rain', '🌬': 'wind', '🍃': 'leaves', '🍂': 'leaves',
  '🌱': 'leaves', '🌾': 'leaves', '💧': 'drop', '🍡': 'dango', '🛸': 'ufo', '🐑': 'sheep', '🌊': 'ocean-wave',
  '🐢': 'turtle', '⛰': 'mountain', '🎈': 'balloon', '🧀': 'cheese', '⛲': 'fountain', '🛝': 'slide', '🦢': 'swan',
  '🚣': 'rowboat', '🐭': 'mouse', '🍬': 'candy', '🌃': 'night-city', '🏘': 'houses', '🌟': 'glowing-star',
  '💫': 'dizzy', '🌸': 'blossom', '💮': 'blossom', '🍄': 'mushroom', '💎': 'gem', '🌈': 'rainbow', '🐟': 'fish',
  '💡': 'bulb', '🔆': 'sun', '☀': 'sun', '🎉': 'party',
};

const strip = (e) => String(e ?? '').replace(/\uFE0F/g, '');
// 'icon:이름' 으로 아이콘 그림을 직접 고를 수도 있어요 (같은 이모지라도 다른 그림이 필요할 때)
export const iconFor = (e) => {
  const raw = String(e ?? '');
  const name = raw.startsWith('icon:') ? raw.slice(5) : EMOJI_TO_ICON[strip(raw)];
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
