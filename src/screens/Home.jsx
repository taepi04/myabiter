import { useRef, useState } from 'react';
import Alien, { useLook } from '../components/Alien.jsx';
import { Bubble, Burst } from '../components/UI.jsx';
import { useGame } from '../state/GameContext.jsx';
import { PERSONALITIES } from '../data/alienParts.js';
import { TAP_LINES } from '../data/dialogues.js';
import { play } from '../audio/sound.js';
import { pick } from '../utils/text.js';

export default function Home({ go }) {
  const { state, stage } = useGame();
  const ref = useRef(null);
  const look = useLook(ref);
  const [mood, setMood] = useState('normal');
  const [line, setLine] = useState('');
  const [burst, setBurst] = useState(0);
  const created = state.alienCreated;
  const personality = PERSONALITIES.find((p) => p.id === state.alien.personality);

  const tapAlien = () => {
    play('giggle');
    setMood('happy');
    setBurst((b) => b + 1);
    setLine(created ? pick([personality?.hello, ...TAP_LINES]) : '안녕! 나는 우주에서 왔어. 나를 너만의 모습으로 꾸며 줄래?');
    setTimeout(() => setMood('normal'), 1400);
  };

  const start = () => { play('select'); go(created ? 'alien' : 'create'); };

  return (
    <div className="home">
      <div className="logo" aria-label="MY ALIEN FRIEND">
        <span className="logo-small">나만의 외계인 친구와 함께하는 특별한 밤</span>
        <span className="logo-main">
          {'MY ALIEN'.split('').map((c, i) => <span key={i} className="logo-letter" style={{ animationDelay: `${i * 0.08}s` }}>{c === ' ' ? ' ' : c}</span>)}
        </span>
        <span className="logo-friend">FRIEND</span>
      </div>

      <div className="home-stage" ref={ref}>
        <div className="ufo-beam" />
        <div className="home-bubble">
          <Bubble text={line || (created ? `${state.alien.name}: 반가워! 오늘 밤엔 뭐 하고 놀까?` : '안녕! 나를 톡 눌러 봐!')} />
        </div>
        {burst > 0 && <Burst key={burst} count={10} emojis={['💜', '✨', '⭐']} />}
        <Alien alien={state.alien} stage={stage.lv} look={look} mood={mood} size={230} onClick={tapAlien} wave={mood === 'happy'} className="float" />
        <div className="alien-shadow" />
      </div>

      <div className="home-buttons">
        <button className="btn primary huge" onClick={start}>🚀 게임 시작하기</button>
        <div className="home-row">
          <button className="btn secondary" onClick={() => { play('tap'); go(created ? 'alien' : 'create'); }}>👽 나의 외계인</button>
          <button className="btn secondary" onClick={() => { play('tap'); go('planet'); }}>🪐 나의 행성</button>
        </div>
      </div>
    </div>
  );
}
