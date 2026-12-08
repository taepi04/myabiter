import { useEffect, useRef, useState } from 'react';
import Alien, { useLook } from '../components/Alien.jsx';
import { Bubble, Burst, ScreenTitle, StageBar } from '../components/UI.jsx';
import { useGame } from '../state/GameContext.jsx';
import { PERSONALITIES, ABILITIES } from '../data/alienParts.js';
import { CHAT_TOPICS, STAGE1_TOPICS, PERSONALITY_OPENERS, TAP_LINES, ABILITY_LINES } from '../data/dialogues.js';
import { NIGHT_SOUNDS } from '../data/adventure.js';
import { play, playLullaby, stopLullaby, playNightSound } from '../audio/sound.js';
import { fill, pick } from '../utils/text.js';
import { Ico, IconText } from '../components/Ico.jsx';

export default function MyAlien({ go }) {
  const { state, stage, earnStars, setProgress, setDaily } = useGame();
  const alien = state.alien;
  const ref = useRef(null);
  const look = useLook(ref);
  const personality = PERSONALITIES.find((p) => p.id === alien.personality) || PERSONALITIES[0];
  const ability = ABILITIES.find((a) => a.id === alien.ability) || ABILITIES[0];

  const [line, setLine] = useState(personality.hello);
  const [mood, setMood] = useState('normal');
  const [lit, setLit] = useState(false);
  const [effect, setEffect] = useState(null); // { key, emojis }
  const [anim, setAnim] = useState('');
  const [action, setAction] = useState(null);
  const [asked, setAsked] = useState(null);
  const timers = useRef([]);

  useEffect(() => () => { timers.current.forEach(clearTimeout); stopLullaby(); }, []);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));

  if (!state.alienCreated) {
    return (
      <div className="empty-state card">
        <Alien alien={alien} stage={1} size={170} className="float" />
        <h2>아직 외계인 친구가 없어요!</h2>
        <p>먼저 나만의 외계인 친구를 만들어 볼까?</p>
        <button className="btn primary huge" onClick={() => go('create')}><Ico e="🎨" /> 외계인 만들러 가기</button>
      </div>
    );
  }

  const sparkle = (emojis) => setEffect({ key: Date.now(), emojis });
  const doAnim = (name, ms = 1600) => { setAnim(name); later(() => setAnim(''), ms); };

  const vars = { name: alien.name };
  const topics = stage.lv >= 2 ? CHAT_TOPICS : CHAT_TOPICS.filter((t) => STAGE1_TOPICS.includes(t.id));

  const chat = (topic) => {
    play('pop');
    setAsked(topic.label);
    const opener = fill(pick(PERSONALITY_OPENERS[alien.personality] || ['']), vars);
    const reply = fill(pick(topic.replies), vars);
    setLine(`${opener} ${reply}`);
    setMood(topic.mood);
    later(() => setMood('normal'), 3500);
    setAction(null);

    const a = topic.action;
    if (a?.type === 'glow') { setLit(true); play('sparkle'); sparkle(['⭐', '✨', '🌟']); later(() => setLit(false), 6000); }
    if (a?.type === 'hug') { play('soft'); sparkle(['💜', '💗', '🤍']); doAnim('hug'); }
    if (a?.type === 'dance') { play('giggle'); sparkle(['🎉', '⭐', '💫']); doAnim('dance', 2400); }
    if (a?.type === 'goto') setAction(a);

    setProgress((p) => ({ chats: p.chats + 1 }));
    if (!state.daily.chatTopics.includes(topic.id)) {
      setDaily((d) => ({ chatTopics: [...d.chatTopics, topic.id] }));
      later(() => earnStars(1, '마음을 이야기해 줘서 고마워!'), 900);
    }
  };

  const useAbility = () => {
    setLine(ABILITY_LINES[ability.id]);
    setAction(null);
    setAsked(null);
    switch (ability.id) {
      case 'starlight':
        play('magic'); setLit(true); sparkle(['⭐', '✨', '🌟', '💫']); setMood('happy');
        later(() => { setLit(false); setMood('normal'); }, 6000);
        break;
      case 'shadow':
        play('magic'); sparkle(['🐰', '🐱', '🦋', '✨']); setAction({ to: 'shadow', label: '🔦 그림자 변신 놀이 가기' });
        break;
      case 'lullaby':
        setMood('sleep');
        playLullaby('twinkle', { onNote: () => sparkle(['🎵', '🎶']), onEnd: () => setMood('normal') });
        break;
      case 'sound': {
        const s = pick(NIGHT_SOUNDS);
        playNightSound(s.id);
        setMood('surprised');
        later(() => { setLine(`들었어? 이건 ${s.emoji} ${s.name}였어! ${s.fact}`); setMood('happy'); }, 3700);
        later(() => setMood('normal'), 6000);
        break;
      }
      default:
        play('soft'); setMood('love'); sparkle(['💜', '💗', '🤗']); doAnim('hug');
        later(() => setMood('normal'), 3000);
    }
  };

  const pet = () => {
    play('giggle');
    setMood('happy');
    setLine(pick(TAP_LINES));
    sparkle(['💜', '✨']);
    doAnim('squish', 600);
    later(() => setMood('normal'), 1200);
  };

  return (
    <div className="myalien">
      <ScreenTitle emoji="👽" title={`나의 친구 ${alien.name}`} sub="친구를 톡 누르거나, 아래에서 하고 싶은 말을 골라 봐!" />

      <div className="myalien-layout">
        <div className={`alien-room card ${lit ? 'room-lit' : ''}`} ref={ref}>
          {lit && <div className="room-stars">{Array.from({ length: 18 }, (_, i) => <span key={i} style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 90}%`, animationDelay: `${(i % 6) * 0.2}s` }}><Ico e="✦" /></span>)}</div>}
          <div className="room-bubble">
            {asked && <div className="kid-says">나: "{asked}"</div>}
            <Bubble text={line} name={alien.name} />
          </div>
          <div className={`room-alien ${anim}`}>
            {effect && <Burst key={effect.key} count={12} emojis={effect.emojis} />}
            <Alien alien={alien} stage={stage.lv} mood={mood} look={look} size={240} glow={lit} onClick={pet} wave={anim === 'dance'} />
          </div>
          <div className="alien-shadow" />
          {action && (
            <button className="btn primary action-btn" onClick={() => go(action.to)}><IconText text={action.label} /></button>
          )}
        </div>

        <div className="myalien-side">
          <div className="card chat-card">
            <h3><Ico e="💬" /> {alien.name}에게 말하기</h3>
            <div className="chat-options">
              {topics.map((t) => (
                <button key={t.id} className="chat-btn" onClick={() => chat(t)}>
                  <span className="chat-emoji"><Ico e={t.emoji} /></span>{t.label}
                </button>
              ))}
            </div>
            {stage.lv < 2 && <p className="hint"><Ico e="🔒" /> 별 5개를 모아 "친구 되기" 단계가 되면 더 많은 이야기를 할 수 있어요!</p>}
          </div>

          <div className="card ability-card">
            <div className="ability-info">
              <span className="big-emoji"><Ico e={ability.emoji} /></span>
              <div>
                <b>{ability.name}</b>
                <small>{ability.desc}</small>
              </div>
            </div>
            <button className="btn primary" onClick={useAbility}><Ico e={ability.emoji} /> 능력 쓰기!</button>
          </div>

          <div className="card">
            <h3><Ico e="🌱" /> {alien.name}의 성장</h3>
            <StageBar />
            <div className="info-tags">
              <span><Ico e={personality.emoji} /> {personality.name}</span>
              <button className="chip" onClick={() => go('create')}><Ico e="🎨" /> 다시 꾸미기</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
