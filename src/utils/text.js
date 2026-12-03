// 한국어 조사 자동 처리: "{name:이/가}" → "뽀글이가", "별똥별이" 등
function hasBatchim(word) {
  if (!word) return false;
  const code = word.charCodeAt(word.length - 1);
  if (code < 0xac00 || code > 0xd7a3) return false;
  return (code - 0xac00) % 28 !== 0;
}

export function josa(word, pair) {
  const [withB, withoutB] = pair.split('/');
  return word + (hasBatchim(word) ? withB : withoutB);
}

export function fill(text, vars = {}) {
  return text.replace(/\{(\w+)(?::([^}]+))?\}/g, (_, key, pair) => {
    const v = vars[key] ?? '';
    return pair ? josa(v, pair) : v;
  });
}

export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

export const uid = () => Math.random().toString(36).slice(2, 9);
