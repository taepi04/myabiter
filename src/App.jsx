import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useGame } from './state/GameContext.jsx';
import { Starfield, TopBar, NavBar, Toasts, LevelUpModal } from './components/UI.jsx';
import { setMusicWanted, unlockAudio, stopSpeaking } from './audio/sound.js';
import Home from './screens/Home.jsx';
import CreateAlien from './screens/CreateAlien.jsx';
import MyAlien from './screens/MyAlien.jsx';
import Planet from './screens/Planet.jsx';
import { AdventureHub, ShadowGame, ShadowStudio, SoundExplore } from './screens/Adventure.jsx';
import { BedtimeHub, Routine, Lullaby, Story } from './screens/Bedtime.jsx';
import Collection from './screens/Collection.jsx';
import ModeSelect from './screens/ModeSelect.jsx';
import { SceneTint, AdultHome, AdultTalk, AdultSound, AdultMind, AdultJournal, AdultTimer } from './screens/Adult.jsx';
import { useNight, onTimerDone } from './state/nightStore.js';
import { Ico } from './components/Ico.jsx';
import Footer from './components/Footer.jsx';

const SCREENS = {
  home: Home,
  create: CreateAlien,
  alien: MyAlien,
  planet: Planet,
  adventure: AdventureHub,
  shadow: ShadowGame,
  shadowStudio: ShadowStudio,
  sounds: SoundExplore,
  bedtime: BedtimeHub,
  routine: Routine,
  lullaby: Lullaby,
  story: Story,
  collection: Collection,
  mode: ModeSelect,
  'a-home': AdultHome,
  'a-sound': AdultSound,
  'a-mind': AdultMind,
  'a-journal': AdultJournal,
  'a-timer': AdultTimer,
};

// 성인 모드에서도 쓰는 공통 화면
const SHARED = new Set(['mode']); // 친구 꾸미기는 어린이 모드에서만
const isAdultScreen = (id) => id.startsWith('a-');

// 주소창 #planet 처럼 해시로 화면을 기억해요 (GitHub Pages에서도 새로고침 OK)
function readHash() {
  const id = window.location.hash.replace(/^#\/?/, '').split('?')[0];
  return SCREENS[id] ? id : 'home';
}

// 사이트를 새로 열거나 새로고침하면 항상 모드 고르기 화면부터 (기록은 그대로 저장돼 있어요)
function startScreen() {
  if (window.location.hash.replace(/^#\/?/, '').split('?')[0] !== 'mode') {
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#mode`);
  }
  return 'mode';
}

export default function App() {
  const { state, toast } = useGame();
  const [screen, setScreen] = useState(startScreen);
  const night = useNight();
  useEffect(() => { onTimerDone(() => toast('타이머가 끝났어요. 좋은 꿈 꾸세요', '🌙')); }, [toast]);
  const [sleepMode, setSleepMode] = useState(false);
  // 브라우저는 화면을 한 번 눌러야 소리를 낼 수 있어서, 그 전까지 안내를 보여 줘요
  const [audioReady, setAudioReady] = useState(false);

  // 수면 타이머가 도는 동안 화면이 꺼지지 않게 해요 (화면이 꺼지면 브라우저가 소리를 멈춰요)
  const timerRunning = !!night.endAt;
  useEffect(() => {
    if (!timerRunning || !('wakeLock' in navigator)) return undefined;
    let lock = null;
    let alive = true;
    const request = async () => {
      try {
        const l = await navigator.wakeLock.request('screen');
        if (alive) lock = l; else l.release();
      } catch { /* 지원하지 않거나 거부되면 그냥 넘어가요 */ }
    };
    const onVisible = () => { if (document.visibilityState === 'visible') request(); };
    request();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      alive = false;
      document.removeEventListener('visibilitychange', onVisible);
      lock?.release?.();
    };
  }, [timerRunning]);

  // 수면 모드에서는 화면이 바뀔 때 이전 화면이 천천히 사라지고 새 화면이 스며들듯 나타나요
  const adultNow = state.mode === 'adult';
  useEffect(() => {
    document.documentElement.classList.toggle('vt-adult', adultNow);
    document.documentElement.classList.toggle('vt-on', !!document.startViewTransition);
  }, [adultNow]);

  useEffect(() => {
    const onHash = () => {
      const next = readHash();
      const soft = document.documentElement.classList.contains('vt-adult') && document.startViewTransition
        && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!soft) { setScreen(next); return; }
      const vt = document.startViewTransition(() => {
        flushSync(() => setScreen(next));
        window.scrollTo(0, 0);
      });
      // 빠르게 연달아 넘기면 앞의 전환은 건너뛰어요 (오류 아님)
      vt.ready?.catch(() => {});
      vt.finished?.catch(() => {});
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = useCallback((id) => {
    stopSpeaking();
    if (id === readHash()) { setScreen(id); return; }
    window.location.hash = id;
    // 수면 모드의 부드러운 전환은 위에서 맨 위로 올려 줘요
    if (!(document.documentElement.classList.contains('vt-adult') && document.startViewTransition)) window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // 수면 모드에서는 배경음악을 틀지 않아요 (장면 소리는 < > 로 직접 골라 들어요)
  const quietRef = useRef(false);
  quietRef.current = state.mode === 'adult' && screen !== 'mode';

  // 첫 터치에서 오디오를 깨우고 배경음악을 시작해요 (브라우저 자동재생 규칙)
  useEffect(() => {
    const first = () => { unlockAudio(); setMusicWanted(!quietRef.current); setAudioReady(true); };
    window.addEventListener('pointerdown', first, { once: true });
    return () => window.removeEventListener('pointerdown', first);
  }, []);

  // 자장가 화면에서는 배경음악을 잠시 멈춰요
  useEffect(() => {
    const quiet = screen === 'lullaby' || screen === 'sounds' || sleepMode || night.playing || quietRef.current;
    if (quiet) setMusicWanted(false);
    return () => { if (quiet) setMusicWanted(true); };
  }, [screen, sleepMode, night.playing, state.mode]);

  // 모드에 맞는 화면으로 맞춰 줘요 (모드를 아직 안 골랐으면 모드 고르기)
  let shown = screen;
  if (!state.mode) shown = 'mode';
  else if (!SHARED.has(screen)) {
    if (state.mode === 'adult' && !isAdultScreen(screen)) shown = 'a-home';
    if (state.mode === 'kids' && isAdultScreen(screen)) shown = 'home';
  }
  const mode = shown === 'mode' ? 'select' : state.mode;
  const Screen = SCREENS[shown] || Home;
  const bg = state.planet.background;

  return (
    <div className={`app mode-${mode} ${sleepMode ? 'is-sleeping' : ''}`}>
      <Starfield bg={bg} mode={mode} dim={shown === 'shadow' || sleepMode} />
      {mode === 'adult' && <SceneTint />}
      <TopBar go={go} screen={shown} mode={mode} />
      <main className={`screen screen-${shown}`} key={shown}>
        <Screen go={go} setSleepMode={setSleepMode} />
        <Footer author={shown === 'mode'} />
      </main>
      <NavBar screen={shown} go={go} mode={mode} />
      {!audioReady && !state.settings.muted && shown !== 'mode' && state.mode !== 'adult' && (
        <div className="sound-hint" role="status"><Ico e="🔊" /> 화면을 한 번 누르면 소리가 켜져요</div>
      )}
      <Toasts />
      <LevelUpModal />
    </div>
  );
}
