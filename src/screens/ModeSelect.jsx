import Alien from '../components/Alien.jsx';
import { useGame } from '../state/GameContext.jsx';
import { play } from '../audio/sound.js';

export function Logo({ variant = 'kids' }) {
  return (
    <div className={`abiter-logo ${variant}`} aria-label="ABITER">
      <span>ABIT</span><span className="er">ER</span><i className="logo-star" />
    </div>
  );
}

// 처음 들어왔을 때, 또는 상단의 모드 버튼을 눌렀을 때 보이는 화면
export default function ModeSelect({ go }) {
  const { state, setMode } = useGame();
  const choose = (mode) => {
    play('select');
    setMode(mode);
    go(mode === 'adult' ? 'a-home' : 'home');
  };
  return (
    <div className="mode-select">
      <Logo variant="duo" />
      <p className="mode-sub">밤을 함께 건너는 외계인 친구</p>
      <div className="mode-cards">
        <button className="mode-card kids" onClick={() => choose('kids')}>
          <div className="mode-art"><Alien alien={state.alien} size={150} mood="happy" idle={false} /></div>
          <span className="mode-tag">KIDS MODE</span>
          <b>어린이 모드</b>
          <small>외계인 친구를 꾸미고, 밤 우주를 탐험해요</small>
          <span className="mode-go">시작하기 →</span>
        </button>
        <button className="mode-card adult" onClick={() => choose('adult')}>
          <div className="mode-art"><span className="mode-moon" /><Alien alien={state.alien} size={130} idle={false} /></div>
          <span className="mode-tag">ADULT MODE</span>
          <b>성인 모드</b>
          <small>잠들기 전, 고요한 밤의 쉼터에 머물러요</small>
          <span className="mode-go">들어가기 →</span>
        </button>
      </div>
      <p className="mode-note">회원가입 없이 이 기기에만 기록이 저장돼요. 모드는 언제든 위쪽 버튼으로 바꿀 수 있어요.</p>
    </div>
  );
}
