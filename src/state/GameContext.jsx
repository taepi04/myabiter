import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_ALIEN, PART_GROUPS } from '../data/alienParts.js';
import { PLANET_OBJECTS, BACKGROUNDS } from '../data/planetObjects.js';
import { applySettings, play } from '../audio/sound.js';
import { todayKey, uid } from '../utils/text.js';

const SAVE_KEY = 'my-alien-friend-save-v1';

// 성장 단계: 지금까지 모은 별(totalStars) 기준. 별을 써도 성장은 줄지 않아요.
export const STAGES = [
  { lv: 1, name: '첫 만남', need: 0, emoji: '🥚', desc: '작고 귀여운 외계인. 작은 빛을 낼 수 있어요.', rewards: ['기본 별빛 능력'] },
  { lv: 2, name: '친구 되기', need: 5, emoji: '🤝', desc: '모든 대화가 열리고, 새 표정과 액세서리가 생겨요.', rewards: ['대화 전부 열림', '세눈', '머리 위 별'] },
  { lv: 3, name: '빛의 발견', need: 20, emoji: '✨', desc: '몸에서 별빛이 나와요! 특별한 행성 장식도 생겨요.', rewards: ['반짝이는 별빛 효과', '무지개 다리 · 작은 행성', '오로라 배경'] },
  { lv: 4, name: '밤의 수호자', need: 45, emoji: '🛡️', desc: '밤을 지키는 멋진 수호자가 되었어요!', rewards: ['수호자 후광 · 궤도 별', '은하수 배경', '꿈 수정'] },
];

export const getStage = (total) => [...STAGES].reverse().find((s) => total >= s.need) || STAGES[0];

const defaultState = {
  version: 2,
  mode: null, // 'kids' | 'adult' (처음엔 모드 고르기 화면)
  alien: { ...DEFAULT_ALIEN },
  alienCreated: false,
  stars: 0,
  totalStars: 0,
  owned: [], // 'category:id' 형식으로 상점에서 산 아이템
  planet: {
    background: 'night',
    items: [
      { id: 'p1', type: 'starTree', x: 22, y: 62, scale: 1 },
      { id: 'p2', type: 'moonHouse', x: 70, y: 58, scale: 1 },
      { id: 'p3', type: 'flower', x: 45, y: 78, scale: 0.9 },
    ],
    alienPos: { x: 48, y: 64 },
  },
  progress: {
    chats: 0,
    shadowsFound: [],
    shadowStudio: false,
    soundsFound: [],
    storyEndings: [], // 'storyId:nodeId'
    routinesCompleted: 0,
    planetTaps: 0,
  },
  daily: { date: '', chatTopics: [], routine: [], routineRewarded: false, story: false },
  settings: { muted: false, sfx: true, music: true, voice: false, volume: 0.7 },
  // 성인 모드 데이터 (이 기기에만 저장)
  adult: {
    journal: [], // { id, date, time, mood, level, tags, note }
    nights: [], // 성인 모드에 들어온 날짜
    released: 0, // 생각 비우기로 날려 보낸 생각 수 (내용은 저장하지 않음)
    timerMinutes: 30,
    timerSound: 'rain',
    bedtime: '23:00',
    wake: '07:00',
  },
};

function deepMerge(base, saved) {
  if (Array.isArray(base)) return Array.isArray(saved) ? saved : base;
  if (typeof base !== 'object' || base === null) return saved === undefined ? base : saved;
  const out = { ...base };
  if (saved && typeof saved === 'object') {
    for (const k of Object.keys(saved)) out[k] = k in base ? deepMerge(base[k], saved[k]) : saved[k];
  }
  return out;
}

// 예전(그림) 외계인 저장 데이터를 사진 외계인 파츠로 옮겨요.
function upgradeAlien(s) {
  const a = s.alien || {};
  if (a.design >= 3) return s;
  const pickOr = (v, ok, fallback) => (ok.includes(v) ? v : fallback);
  const alien = {
    ...a,
    design: 3,
    eyes: pickOr(a.eyes, ['big', 'one', 'three', 'sleepy'], 'big'),
    mouth: pickOr(a.mouth, ['smile', 'tooth', 'tongue'], 'smile'),
    wings: a.wings === 'angel' ? 'angel' : 'none',
    accessory: a.accessory === 'crown' ? 'star' : pickOr(a.accessory, ['star', 'nightcap'], 'none'),
  };
  return { ...s, alien };
}

function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return upgradeAlien(deepMerge(defaultState, JSON.parse(raw)));
  } catch (e) { /* 저장소를 못 써도 게임은 계속 */ }
  return defaultState;
}

function freshDaily(daily) {
  const today = todayKey();
  if (daily.date === today) return daily;
  return { date: today, chatTopics: [], routine: [], routineRewarded: false, story: false };
}

const GameContext = createContext(null);

export function GameProvider({ children }) {
  const [state, setState] = useState(() => {
    const s = load();
    return { ...s, daily: freshDaily(s.daily) };
  });
  const [toasts, setToasts] = useState([]);
  const [levelUp, setLevelUp] = useState(null);
  const prevStage = useRef(getStage(state.totalStars).lv);

  // 자동 저장
  useEffect(() => {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) {}
  }, [state]);

  useEffect(() => { applySettings(state.settings); }, [state.settings]);

  // 성장 감지
  const stage = getStage(state.totalStars);
  useEffect(() => {
    if (stage.lv > prevStage.current && state.mode !== 'adult') {
      setLevelUp(stage);
      play('levelUp');
    }
    prevStage.current = stage.lv;
  }, [stage.lv]);

  const update = useCallback((fn) => setState((s) => {
    const patch = typeof fn === 'function' ? fn(s) : fn;
    return { ...s, ...patch };
  }), []);

  const toast = useCallback((text, emoji = '⭐') => {
    const id = uid();
    setToasts((t) => [...t.slice(-2), { id, text, emoji }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  }, []);

  const earnStars = useCallback((n, reason) => {
    if (n <= 0) return;
    setState((s) => ({ ...s, stars: s.stars + n, totalStars: s.totalStars + n }));
    play('star');
    toast(`${reason ? reason + ' ' : ''}별 ${n}개를 받았어!`, '⭐');
  }, [toast]);

  const isUnlocked = useCallback((category, item) => {
    if (!item?.unlock) return true;
    if (item.unlock.stage) return getStage(state.totalStars).lv >= item.unlock.stage;
    if (item.unlock.price) return state.owned.includes(`${category}:${item.id}`);
    return true;
  }, [state.totalStars, state.owned]);

  const buy = useCallback((category, item) => {
    const price = item.unlock?.price;
    const key = `${category}:${item.id}`;
    if (!price || state.stars < price || state.owned.includes(key)) return false;
    setState((s) => (s.owned.includes(key) ? s : { ...s, stars: s.stars - price, owned: [...s.owned, key] }));
    return true;
  }, [state.stars, state.owned]);

  const setProgress = useCallback((fn) => setState((s) => ({ ...s, progress: { ...s.progress, ...fn(s.progress) } })), []);
  const setDaily = useCallback((fn) => setState((s) => {
    const d = freshDaily(s.daily);
    return { ...s, daily: { ...d, ...fn(d) } };
  }), []);
  const setSettings = useCallback((patch) => setState((s) => ({ ...s, settings: { ...s.settings, ...patch } })), []);
  const setAdult = useCallback((fn) => setState((s) => ({ ...s, adult: { ...s.adult, ...(typeof fn === 'function' ? fn(s.adult) : fn) } })), []);
  const setMode = useCallback((mode) => setState((s) => ({ ...s, mode })), []);

  const resetAll = useCallback(() => {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
    prevStage.current = 1;
    setState({ ...defaultState, daily: freshDaily(defaultState.daily) });
  }, []);

  const value = useMemo(() => ({
    state, stage, update, earnStars, toast, toasts, isUnlocked, buy,
    setProgress, setDaily, setSettings, setAdult, setMode, resetAll, levelUp, closeLevelUp: () => setLevelUp(null),
  }), [state, stage, update, earnStars, toast, toasts, isUnlocked, buy, setProgress, setDaily, setSettings, setAdult, setMode, resetAll, levelUp]);

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export const useGame = () => useContext(GameContext);

// 보물함 상점/목록에서 쓰는 전체 아이템 카탈로그
export function getCatalog() {
  return [
    { category: 'eyes', title: '눈', items: PART_GROUPS.eyes },
    { category: 'wings', title: '날개', items: PART_GROUPS.wings.filter((w) => w.id !== 'none') },
    { category: 'accessory', title: '액세서리', items: PART_GROUPS.accessory.filter((a) => a.id !== 'none') },
    { category: 'object', title: '행성 장식', items: PLANET_OBJECTS },
    { category: 'background', title: '특별한 배경', items: BACKGROUNDS },
  ];
}
