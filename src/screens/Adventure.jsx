import { useEffect, useRef, useState } from 'react';
import Alien from '../components/Alien.jsx';
import { Bubble, Burst, ScreenTitle } from '../components/UI.jsx';
import { useGame } from '../state/GameContext.jsx';
import { SHADOWS, SHADOW_COLORS, SHADOW_DECOS, NIGHT_SOUNDS } from '../data/adventure.js';
import { play, playNightSound } from '../audio/sound.js';
import { pick, shuffle, josa } from '../utils/text.js';
import { Ico, IconText } from '../components/Ico.jsx';

// ───────── 밤 모험 메뉴 ─────────
export function AdventureHub({ go }) {
  const { state, stage } = useGame();
  const p = state.progress;
  return (
    <div className="hub">
      <ScreenTitle emoji="🔦" title="밤 모험" sub={`${josa(state.alien.name, '과/와')} 함께 밤의 비밀을 찾아 떠나요!`} />
      <div className="hub-alien"><Alien alien={state.alien} stage={stage.lv} size={140} className="float" /></div>
      <div className="hub-cards">
        <button className="hub-card shadow-card" onClick={() => { play('select'); go('shadow'); }}>
          <span className="hub-emoji"><Ico e="🐰" /></span>
          <b>그림자 변신 게임</b>
          <small>벽에 비친 그림자의 정체를 찾아봐요</small>
          <span className="hub-progress">찾은 그림자 {p.shadowsFound.length} / {SHADOWS.length}</span>
        </button>
        <button className="hub-card studio-card" onClick={() => { play('select'); go('shadowStudio'); }}>
          <span className="hub-emoji"><Ico e="🎨" /></span>
          <b>그림자 꾸미기 놀이</b>
          <small>내가 만든 그림자를 벽에 비춰요</small>
          <span className="hub-progress">자유 놀이</span>
        </button>
        <button className="hub-card sound-card" onClick={() => { play('select'); go('sounds'); }}>
          <span className="hub-emoji"><Ico e="🦉" /></span>
          <b>밤의 소리 탐험</b>
          <small>밤에 들리는 소리의 주인공은 누구?</small>
          <span className="hub-progress">찾은 소리 {p.soundsFound.length} / {NIGHT_SOUNDS.length}</span>
        </button>
      </div>
    </div>
  );
}

function BackBtn({ go, to, label }) {
  return <button className="btn ghost small back-btn" onClick={() => { play('tap'); go(to); }}>◀ {label}</button>;
}

// ───────── 그림자 변신 게임 ─────────
function makeRound(prevId) {
  const pool = SHADOWS.filter((s) => s.id !== prevId);
  const answer = pick(pool);
  const others = shuffle(SHADOWS.filter((s) => s.id !== answer.id)).slice(0, 2);
  return { answer, options: shuffle([answer, ...others]), x: 30 + Math.random() * 40 };
}

export function ShadowGame({ go }) {
  const { state, stage, earnStars, setProgress } = useGame();
  const alien = state.alien;
  const [round, setRound] = useState(() => makeRound());
  const [phase, setPhase] = useState('appear'); // appear → guess → reveal
  const [line, setLine] = useState('');
  const [count, setCount] = useState(0);
  const hasShadowPower = alien.ability === 'shadow';
  const bright = alien.ability === 'starlight';

  useEffect(() => {
    setLine(`어? 벽에 무언가 있어! 무섭지 않아, 내가 옆에 있을게. 그림자를 톡 눌러 볼래?`);
  }, [round]);

  const tapShadow = () => {
    if (phase !== 'appear') return;
    play('whoosh');
    setPhase('guess');
    setLine(hasShadowPower ? '내 그림자 능력으로 힌트를 줄게! 반짝이는 걸 잘 봐~ 무엇의 그림자일까?' : '손전등을 비춰 보자! 무엇의 그림자일까?');
  };

  const guess = (opt) => {
    if (phase !== 'guess') return;
    const correct = opt.id === round.answer.id;
    setPhase('reveal');
    play(correct ? 'success' : 'magic');
    setLine(`${correct ? '딩동댕! 맞았어!' : `아깝다~ 정답은 ${round.answer.name}! 그래도 용감하게 찾아냈어!`} ${round.answer.fact}`);
    const first = !state.progress.shadowsFound.includes(round.answer.id);
    setProgress((p) => ({ shadowsFound: first ? [...p.shadowsFound, round.answer.id] : p.shadowsFound }));
    setTimeout(() => earnStars(correct ? 2 : 1, correct ? '그림자 탐정!' : '용감하게 찾아냈어!'), 900);
    setCount((c) => c + 1);
  };

  const next = () => {
    play('tap');
    setRound((r) => makeRound(r.answer.id));
    setPhase('appear');
  };

  return (
    <div className="shadow-game">
      <BackBtn go={go} to="adventure" label="밤 모험" />
      <ScreenTitle emoji="🔦" title="그림자 변신 게임" sub={count ? `오늘 찾은 그림자 ${count}개!` : '벽에 비친 그림자의 정체를 알아봐요'} />

      <div className={`dark-room card ${bright ? 'bright' : ''} ${phase !== 'appear' ? 'flashlight-on' : ''}`}>
        <div className="room-window"><span className="win-moon"><Ico e="🌙" /></span><span className="win-star"><Ico e="✦" /></span></div>
        <div className="room-bed" />
        <div className="room-lamp" />
        {phase !== 'appear' && <div className="flash-beam" style={{ left: `${round.x}%` }} />}

        <button className={`wall-shadow ${phase === 'reveal' ? 'revealed' : ''}`} style={{ left: `${round.x}%` }} onClick={tapShadow} aria-label="그림자 누르기" disabled={phase !== 'appear'}>
          {phase === 'reveal' && <Burst count={14} emojis={['✨', '⭐', '💖']} />}
          <span className="shadow-emoji"><Ico e={phase === 'reveal' ? round.answer.cute : round.answer.shadow} /></span>
          {phase === 'appear' && <span className="tap-hint"><Ico e="👆" /></span>}
        </button>

        <div className="shadow-alien">
          <Alien alien={alien} stage={stage.lv} size={130} mood={phase === 'reveal' ? 'happy' : phase === 'guess' ? 'surprised' : 'normal'} glow={bright} />
        </div>
        <div className="room-bubble-wrap"><Bubble text={line} name={alien.name} /></div>
      </div>

      {phase === 'guess' && (
        <div className="guess-options">
          {round.options.map((o) => (
            <button key={o.id} className={`guess-btn ${hasShadowPower && o.id === round.answer.id ? 'hinted' : ''}`} onClick={() => guess(o)}>
              <span className="guess-emoji"><Ico e={o.cute} /></span>{o.name}
            </button>
          ))}
        </div>
      )}
      {phase === 'reveal' && (
        <div className="guess-options">
          <button className="btn primary" onClick={next}><Ico e="🔦" /> 다음 그림자 찾기</button>
          <button className="btn secondary" onClick={() => go('shadowStudio')}><Ico e="🎨" /> 그림자 꾸미기</button>
        </div>
      )}
    </div>
  );
}

// ───────── 그림자 꾸미기 놀이 ─────────
export function ShadowStudio({ go }) {
  const { state, earnStars, setProgress } = useGame();
  const [shape, setShape] = useState(SHADOWS[0]);
  const [color, setColor] = useState(SHADOW_COLORS[0]);
  const [deco, setDeco] = useState(SHADOW_DECOS[1]);
  const [size, setSize] = useState(1);
  const [lightOn, setLightOn] = useState(false);
  const [burst, setBurst] = useState(0);

  const toggle = () => {
    const on = !lightOn;
    setLightOn(on);
    play(on ? 'magic' : 'whoosh');
    if (on) setBurst((b) => b + 1);
    if (on && !state.progress.shadowStudio) {
      setProgress(() => ({ shadowStudio: true }));
      setTimeout(() => earnStars(1, '멋진 그림자 작가!'), 800);
    }
  };

  return (
    <div className="shadow-studio">
      <BackBtn go={go} to="adventure" label="밤 모험" />
      <ScreenTitle emoji="🎨" title="그림자 꾸미기 놀이" sub="모양과 색을 고르고, 불을 켜서 그림자의 진짜 모습을 봐요!" />
      <div className="studio-layout">
        <div className={`studio-wall card ${lightOn ? 'on' : ''}`}>
          {lightOn && <Burst key={burst} count={12} emojis={['✨', '⭐', '💫']} />}
          <div className="studio-figure" style={{ transform: `scale(${size})`, '--tint': color }}>
            {lightOn && <div className="studio-halo" style={{ background: color }} />}
            <span className="studio-emoji"><Ico e={lightOn ? shape.cute : shape.shadow} /></span>
            {deco.emoji && <span className="studio-deco"><Ico e={deco.emoji} /></span>}
          </div>
          <button className="btn primary studio-light" onClick={toggle}><IconText text={lightOn ? '🌑 다시 그림자로' : '💡 불 켜서 정체 보기'} /></button>
        </div>
        <div className="card studio-panel">
          <h3>모양</h3>
          <div className="chips">
            {SHADOWS.map((s) => <button key={s.id} className={`chip big ${shape.id === s.id ? 'selected' : ''}`} onClick={() => { play('select'); setShape(s); }}><Ico e={s.cute} /> {s.name}</button>)}
          </div>
          <h3>색깔</h3>
          <div className="chips">
            {SHADOW_COLORS.map((c) => <button key={c} className={`color-dot ${color === c ? 'selected' : ''}`} style={{ background: c }} onClick={() => { play('pop'); setColor(c); }} aria-label="색 고르기" />)}
          </div>
          <h3>꾸미기</h3>
          <div className="chips">
            {SHADOW_DECOS.map((d) => <button key={d.id} className={`chip big ${deco.id === d.id ? 'selected' : ''}`} onClick={() => { play('pop'); setDeco(d); }}><Ico e={d.emoji || '🚫'} /> {d.name}</button>)}
          </div>
          <h3>크기</h3>
          <div className="chips">
            {[[0.7, '작게'], [1, '보통'], [1.3, '크게']].map(([v, l]) => <button key={v} className={`chip big ${size === v ? 'selected' : ''}`} onClick={() => { play('tap'); setSize(v); }}>{l}</button>)}
          </div>
        </div>
      </div>
    </div>
  );
}

// ───────── 밤의 소리 탐험 ─────────
const SOUND_HINTS = {
  wind: '하늘을 휘이잉 지나가는 친구 같아!',
  cricket: '풀숲에 사는 아주 작은 친구 같아!',
  owl: '나무 위에서 눈이 동그란 친구가 낸 소리 같아!',
  rain: '하늘에서 똑똑 떨어지는 것 같아!',
  leaves: '나무에 달린 것들이 흔들리는 것 같아!',
};

export function SoundExplore({ go }) {
  const { state, stage, earnStars, setProgress } = useGame();
  const alien = state.alien;
  const [order] = useState(() => shuffle(NIGHT_SOUNDS));
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState('listen'); // listen → choose → reveal
  const [playing, setPlaying] = useState(false);
  const [wrong, setWrong] = useState([]);
  const [line, setLine] = useState('쉿~ 귀를 쫑긋! 🔊 버튼을 눌러서 밤의 소리를 들어 봐!');
  const [options, setOptions] = useState([]);
  const timer = useRef();
  const current = order[idx % order.length];
  const found = state.progress.soundsFound;

  useEffect(() => {
    const others = shuffle(NIGHT_SOUNDS.filter((s) => s.id !== current.id)).slice(0, 2);
    setOptions(shuffle([current, ...others]));
  }, [idx]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const listen = (id = current.id, after) => {
    if (state.settings.muted) { setLine('지금 소리가 꺼져 있어! 위쪽 🔇 버튼을 눌러 소리를 켜 줘.'); }
    const ms = playNightSound(id) || 3500;
    setPlaying(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { setPlaying(false); after?.(); }, ms);
  };

  const listenMain = () => {
    listen(current.id, () => {
      if (phase === 'listen') {
        setPhase('choose');
        setLine(alien.ability === 'sound' ? `내 소리 탐험 능력으로 힌트! ${SOUND_HINTS[current.id]} 어떤 소리였을까?` : '어떤 소리였을까? 그림을 골라 봐!');
      }
    });
  };

  const choose = (opt) => {
    if (phase !== 'choose' || wrong.includes(opt.id)) return;
    if (opt.id === current.id) {
      play('success');
      setPhase('reveal');
      setLine(`맞아! ${current.emoji} ${current.name}! ${current.fact}`);
      const first = !found.includes(current.id);
      if (first) setProgress((p) => ({ soundsFound: [...p.soundsFound, current.id] }));
      setTimeout(() => earnStars(first ? 2 : 1, '소리 탐험가!'), 800);
    } else {
      play('soft');
      const w = [...wrong, opt.id];
      setWrong(w);
      if (w.length >= 2) {
        setPhase('reveal');
        setLine(`괜찮아, 어려운 소리였어! 정답은 ${current.emoji} ${current.name}! ${current.fact}`);
        if (!found.includes(current.id)) setProgress((p) => ({ soundsFound: [...p.soundsFound, current.id] }));
        setTimeout(() => earnStars(1, '끝까지 들어 봤구나!'), 800);
      } else {
        setLine(`음~ 비슷한 느낌이었어! 힌트: ${SOUND_HINTS[current.id]} 한 번 더 들어 볼까?`);
      }
    }
  };

  const next = () => {
    play('tap');
    setIdx((i) => i + 1);
    setPhase('listen');
    setWrong([]);
    setLine('다음 소리야! 🔊 버튼을 눌러 들어 봐!');
  };

  return (
    <div className="sound-explore">
      <BackBtn go={go} to="adventure" label="밤 모험" />
      <ScreenTitle emoji="👂" title="밤의 소리 탐험" sub="소리를 듣고 누가 낸 소리인지 맞혀 봐요" />

      <div className="sound-stage card">
        <div className="sound-left">
          <Alien alien={alien} stage={stage.lv} size={140} mood={phase === 'reveal' ? 'happy' : playing ? 'surprised' : 'normal'} />
          <Bubble text={line} name={alien.name} />
        </div>
        <div className="sound-right">
          {phase === 'reveal' ? (
            <div className="sound-reveal">
              <Burst count={12} emojis={['🎵', '✨', '⭐']} />
              <div className="reveal-art">{current.art.map((e, i) => <span key={i} style={{ animationDelay: `${i * 0.15}s` }}><Ico e={e} /></span>)}</div>
              <b>{current.name}</b>
              <div className="row-btns">
                <button className="btn ghost" onClick={() => listen(current.id)}><Ico e="🔊" /> 다시 듣기</button>
                <button className="btn primary" onClick={next}>다음 소리 <Ico e="▶" /></button>
              </div>
            </div>
          ) : (
            <>
              <button className={`listen-btn ${playing ? 'playing' : ''}`} onClick={listenMain} disabled={playing}>
                <span className="waves"><i /><i /><i /></span>
                <span className="listen-icon"><Ico e="🔊" /></span>
                <span>{playing ? '듣는 중…' : phase === 'listen' ? '소리 듣기' : '한 번 더 듣기'}</span>
              </button>
              {phase === 'choose' && (
                <div className="sound-options">
                  {options.map((o) => (
                    <button key={o.id} className={`sound-opt ${wrong.includes(o.id) ? 'dim' : ''}`} onClick={() => choose(o)}>
                      <span><Ico e={o.emoji} /></span>{o.name}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <div className="card">
        <h3><Ico e="📒" /> 나의 소리 도감 <small>(찾은 소리는 눌러서 다시 들을 수 있어요)</small></h3>
        <div className="sound-book">
          {NIGHT_SOUNDS.map((s) => {
            const has = found.includes(s.id);
            return (
              <button key={s.id} className={`book-card ${has ? '' : 'unknown'}`} disabled={!has || playing} onClick={() => listen(s.id)}>
                <span><Ico e={has ? s.emoji : '❔'} /></span>
                <small>{has ? s.name : '아직 몰라요'}</small>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

