import { useCallback, useEffect, useState } from 'react';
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
import { AdultHome, AdultTalk, AdultSound, AdultMind, AdultJournal, AdultTimer } from './screens/Adult.jsx';
import { useNight, onTimerDone } from './state/nightStore.js';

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
  'a-talk': AdultTalk,
  'a-sound': AdultSound,
  'a-mind': AdultMind,
  'a-journal': AdultJournal,
  'a-timer': AdultTimer,
};

// 성인 모드에서도 쓰는 공통 화면
const SHARED = new Set(['mode', 'create']);
const isAdultScreen = (id) => id.startsWith('a-');

// 주소창 #planet 처럼 해시로 화면을 기억해요 (GitHub Pages에서도 새로고침 OK)
function readHash() {
  const id = window.location.hash.replace(/^#\/?/, '').split('?')[0];
  return SCREENS[id] ? id : 'home';
}

export default function App() {
  const { state, toast } = useGame();
  const [screen, setScreen] = useState(readHash);
  const night = useNight();
  useEffect(() => { onTimerDone(() => toast('타이머가 끝났어요. 좋은 꿈 꾸세요', '🌙')); }, [toast]);
  const [sleepMode, setSleepMode] = useState(false);

  useEffect(() => {
    const onHash = () => setScreen(readHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = useCallback((id) => {
    stopSpeaking();
    if (id === readHash()) { setScreen(id); return; }
    window.location.hash = id;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // 첫 터치에서 오디오를 깨우고 배경음악을 시작해요 (브라우저 자동재생 규칙)
  useEffect(() => {
    const first = () => { unlockAudio(); setMusicWanted(true); };
    window.addEventListener('pointerdown', first, { once: true });
    return () => window.removeEventListener('pointerdown', first);
  }, []);

  // 자장가 화면에서는 배경음악을 잠시 멈춰요
  useEffect(() => {
    const quiet = screen === 'lullaby' || screen === 'sounds' || sleepMode || night.playing;
    if (quiet) setMusicWanted(false);
    return () => { if (quiet) setMusicWanted(true); };
  }, [screen, sleepMode, night.playing]);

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
      <TopBar go={go} screen={shown} mode={mode} />
      <main className={`screen screen-${shown}`} key={shown}>
        <Screen go={go} setSleepMode={setSleepMode} />
      </main>
      <NavBar screen={shown} go={go} mode={mode} />
      <Toasts />
      <LevelUpModal />
    </div>
  );
}
