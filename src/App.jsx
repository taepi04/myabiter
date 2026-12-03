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
};

// 주소창 #planet 처럼 해시로 화면을 기억해요 (GitHub Pages에서도 새로고침 OK)
function readHash() {
  const id = window.location.hash.replace(/^#\/?/, '').split('?')[0];
  return SCREENS[id] ? id : 'home';
}

export default function App() {
  const { state } = useGame();
  const [screen, setScreen] = useState(readHash);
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
    const quiet = screen === 'lullaby' || screen === 'sounds' || sleepMode;
    if (quiet) setMusicWanted(false);
    return () => { if (quiet) setMusicWanted(true); };
  }, [screen, sleepMode]);

  const Screen = SCREENS[screen] || Home;
  const bg = state.planet.background;

  return (
    <div className={`app ${sleepMode ? 'is-sleeping' : ''}`}>
      <Starfield bg={bg} dim={screen === 'shadow' || sleepMode} />
      <TopBar go={go} screen={screen} />
      <main className="screen" key={screen}>
        <Screen go={go} setSleepMode={setSleepMode} />
      </main>
      <NavBar screen={screen} go={go} />
      <Toasts />
      <LevelUpModal />
    </div>
  );
}
