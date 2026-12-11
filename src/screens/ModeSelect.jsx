import Alien from '../components/Alien.jsx';
import { PillStack } from '../components/PillStack.jsx';
import { useGame } from '../state/GameContext.jsx';
import { play, canSpeak } from '../audio/sound.js';
import { Ico } from '../components/Ico.jsx';

// 로고: 어린이 쪽은 통통하고 동글동글한 한 가지 색 글자가 살짝씩 들썩여요. 수면 모드는 예전처럼 가는 글자.
const LOGO_LETTERS = [...'abiter'];
export function Logo({ variant = 'kids' }) {
  if (variant.includes('adult')) {
    return (
      <div className={`abiter-logo ${variant}`} aria-label="ABITER">
        <span>ABIT</span><span className="er">ER</span><i className="logo-star" />
      </div>
    );
  }
  return (
    <div className={`abiter-logo chunky ${variant}`} role="img" aria-label="ABITER">
      {LOGO_LETTERS.map((ch, i) => (
        <span key={i} className="logo-ch" style={{ '--i': i }} aria-hidden="true">{ch}</span>
      ))}
      <i className="logo-star" aria-hidden="true" />
    </div>
  );
}

// 처음 들어왔을 때, 또는 상단의 모드 버튼을 눌렀을 때 보이는 화면
export default function ModeSelect({ go }) {
  const { state, setMode, setSettings } = useGame();
  const choose = (mode) => {
    play('select');
    // 글을 아직 못 읽는 아이를 위해 어린이 모드는 '읽어 주기'를 켜고 시작해요 (소리 설정에서 직접 바꾼 적이 있으면 그대로 둬요)
    if (mode === 'kids' && canSpeak() && !state.settings.voiceTouched) setSettings({ voice: true });
    setMode(mode);
    go(mode === 'adult' ? 'a-home' : 'home');
  };
  return (
    <div className="mode-select">
      <Logo variant="duo" />
      <p className="mode-sub">밤을 함께 건너는 외계인 친구</p>
      <div className="mode-cards">
        <button className="mode-card kids" onClick={() => choose('kids')}>
          <div className="mode-art"><Alien alien={state.alien} size={150} idle={false} /></div>
          <span className="mode-tag">KIDS MODE</span>
          <b>어린이 모드</b>
          <small>외계인 친구를 꾸미고, 밤 우주를 탐험해요</small>
          <span className="mode-go">시작하기 →</span>
        </button>
        <button className="mode-card adult" onClick={() => choose('adult')}>
          <div className="mode-art"><PillStack className="mode-pills" flat /></div>
          <span className="mode-tag">SLEEP MODE</span>
          <b>수면 모드</b>
          <small>잠들기 전, 고요한 밤의 쉼터에 머물러요</small>
          <span className="mode-go">시작하기 →</span>
        </button>
      </div>
      <p className="mode-sound-hint"><Ico e="🔊" /> 화면을 한 번 누르면 소리가 켜져요</p>
      <p className="mode-note">회원가입 없이 이 기기에만 기록이 저장돼요. 모드는 언제든 위쪽 버튼으로 바꿀 수 있어요.</p>
    </div>
  );
}
