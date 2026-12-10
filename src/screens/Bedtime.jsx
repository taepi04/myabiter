import { useEffect, useRef, useState } from 'react';
import Alien from '../components/Alien.jsx';
import { Bubble, Burst, ScreenTitle } from '../components/UI.jsx';
import { useGame } from '../state/GameContext.jsx';
import { PAJAMAS } from '../data/alienParts.js';
import { STORIES } from '../data/stories.js';
import { play, playLullaby, stopLullaby, speak, stopSpeaking, LULLABIES, canSpeak } from '../audio/sound.js';
import { fill, josa } from '../utils/text.js';
import { Ico, IconText } from '../components/Ico.jsx';

function BackBtn({ go, to, label }) {
  return <button className="btn ghost small back-btn" onClick={() => { play('tap'); go(to); }}>◀ {label}</button>;
}

// ───────── 잠자기 모드 (화면을 어둡게) ─────────
function SleepOverlay({ onWake }) {
  const { state, stage } = useGame();
  return (
    <div className="sleep-overlay" onClick={onWake} role="button" aria-label="깨우기">
      <div className="sleep-moon"><Ico e="🌙" /></div>
      <Alien alien={state.alien} stage={stage.lv} mood="sleep" size={170} idle={false} className="breathe" />
      <p>잘 자, 좋은 꿈 꿔! <Ico e="💤" /></p>
      <small>화면을 누르면 다시 밝아져요</small>
    </div>
  );
}

function useSleep(setSleepMode) {
  const [sleeping, setSleeping] = useState(false);
  useEffect(() => () => setSleepMode?.(false), [setSleepMode]);
  return [sleeping, (on) => { setSleeping(on); setSleepMode?.(on); if (on) { play('soft'); stopSpeaking(); } }];
}

// ───────── 잠자리 메뉴 ─────────
export function BedtimeHub({ go }) {
  const { state, stage } = useGame();
  const done = state.daily.routine.length;
  return (
    <div className="hub">
      <ScreenTitle emoji="🌙" title="잠자리 시간" sub={`${josa(state.alien.name, '과/와')} 함께 포근하게 잘 준비를 해요`} />
      <div className="hub-alien"><Alien alien={state.alien} stage={stage.lv} size={140} mood="normal" className="float" /></div>
      <div className="hub-cards">
        <button className="hub-card routine-card" onClick={() => { play('select'); go('routine'); }}>
          <span className="hub-emoji"><Ico e="✅" /></span>
          <b>잠자리 미션</b>
          <small>양치, 잠옷, 인사까지 하나씩!</small>
          <span className="hub-progress">오늘 {done} / 5</span>
        </button>
        <button className="hub-card lullaby-card" onClick={() => { play('select'); go('lullaby'); }}>
          <span className="hub-emoji"><Ico e="🎵" /></span>
          <b>자장가</b>
          <small>오르골 자장가를 들어요</small>
          <span className="hub-progress">{LULLABIES.length}곡</span>
        </button>
        <button className="hub-card story-card" onClick={() => { play('select'); go('story'); }}>
          <span className="hub-emoji"><Ico e="📖" /></span>
          <b>꿈나라 이야기</b>
          <small>내가 고르면 이야기가 달라져요</small>
          <span className="hub-progress">찾은 결말 {state.progress.storyEndings.length}개</span>
        </button>
      </div>
    </div>
  );
}

// ───────── 잠자리 루틴 ─────────
export const MISSIONS = [
  { id: 'brush', emoji: '🪥', title: '양치하기' },
  { id: 'pajama', emoji: '👕', title: '잠옷 입기' },
  { id: 'hello', emoji: '👋', title: '외계인 친구에게 인사하기' },
  { id: 'talk', emoji: '💬', title: '오늘 있었던 일 이야기하기' },
  { id: 'lullaby', emoji: '🎵', title: '자장가 듣기' },
];

const FEELINGS = [
  { id: 'joy', emoji: '😄', label: '기뻤어', reply: '와아, 기쁜 일이 있었구나! 네가 웃으니까 나도 너무 행복해. 그 기쁨을 꿈속까지 가져가자!' },
  { id: 'fun', emoji: '🤩', label: '신났어', reply: '신나는 하루였구나! 재밌게 놀아서 몸도 마음도 쑥쑥 자랐을 거야. 내일도 신나게 놀자!' },
  { id: 'sad', emoji: '😢', label: '속상했어', reply: '속상한 일이 있었구나. 말해 줘서 정말 고마워. 속상해도 괜찮아, 내가 꼭 안아 줄게. 내일은 더 좋은 날이 될 거야.' },
  { id: 'tired', emoji: '😴', label: '피곤했어', reply: '오늘 정말 열심히 지냈구나. 수고했어! 이제 포근한 이불 속에서 푹 쉬자.' },
  { id: 'worry', emoji: '😟', label: '걱정됐어', reply: '걱정되는 마음이 있었구나. 그런 마음이 드는 건 당연해. 걱정은 내가 별빛 주머니에 쏙 담아 둘게. 필요하면 가족에게도 이야기해 봐.' },
];
const TOPICS = ['🧸 놀이', '👫 친구', '👨‍👩‍👧 가족', '🍚 맛있는 음식', '📚 배운 것', '🌳 바깥 나들이'];

export function Routine({ go, setSleepMode }) {
  const { state, stage, update, earnStars, setDaily, setProgress } = useGame();
  const alien = state.alien;
  const done = state.daily.routine;
  const [open, setOpen] = useState(null);
  const [line, setLine] = useState(`오늘 밤 미션을 같이 해 볼까? 하나씩 눌러 봐!`);
  const [mood, setMood] = useState('normal');
  const [wave, setWave] = useState(false);
  const [brush, setBrush] = useState(0);
  const [bubbles, setBubbles] = useState([]);
  const [feeling, setFeeling] = useState(null);
  const [songOn, setSongOn] = useState(false);
  const [sleeping, setSleeping] = useSleep(setSleepMode);
  const allDone = MISSIONS.every((m) => done.includes(m.id));

  useEffect(() => () => stopLullaby(), []);

  const complete = (id, msg) => {
    setOpen(null);
    if (done.includes(id)) return;
    play('success');
    setLine(msg);
    setMood('happy');
    setTimeout(() => setMood('normal'), 1800);
    setDaily((d) => ({ routine: d.routine.includes(id) ? d.routine : [...d.routine, id] }));
  };

  // 다섯 가지 미션을 모두 마치면 하루에 한 번 별 보상
  const rewarded = useRef(false);
  const completeRef = useRef(null);
  useEffect(() => {
    if (allDone) setTimeout(() => completeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 700);
  }, [allDone]);
  useEffect(() => {
    if (allDone && !state.daily.routineRewarded && !rewarded.current) {
      rewarded.current = true;
      setDaily(() => ({ routineRewarded: true }));
      setProgress((p) => ({ routinesCompleted: p.routinesCompleted + 1 }));
      setTimeout(() => earnStars(5, '잠자리 미션 완료!'), 1000);
    }
  }, [allDone]);

  // 홈의 '오늘 밤 할 일'에서 #routine?m=brush 처럼 들어오면 그 미션 하나만 보여 줘요
  const readFocus = () => {
    const id = new URLSearchParams(window.location.hash.split('?')[1] || '').get('m');
    return MISSIONS.find((x) => x.id === id) || null;
  };
  const [focus, setFocus] = useState(() => readFocus()?.id || null);
  useEffect(() => {
    const m = readFocus();
    if (m) openMission(m);
    const onHash = () => {
      const f = readFocus();
      setFocus(f?.id || null);
      if (f) openMission(f); else setOpen(null);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const focusMission = MISSIONS.find((m) => m.id === focus);
  const nextMission = MISSIONS.find((m) => m.id !== focus && !done.includes(m.id));
  const shown = focusMission ? [focusMission] : MISSIONS;

  const openMission = (m) => {
    play('select');
    setOpen(m.id);
    setBrush(0);
    setFeeling(null);
    const intro = {
      brush: '치카치카! 이를 톡톡 눌러서 깨끗하게 닦아 줘!',
      pajama: '나도 잠옷을 입고 싶어! 어떤 잠옷이 좋을까?',
      hello: `${alien.name}에게 잘 자라고 인사해 줄래?`,
      talk: '오늘 하루는 어땠어? 마음을 골라 줘!',
      lullaby: '같이 자장가를 들어 보자~',
    }[m.id];
    setLine(intro);
  };

  const brushTap = () => {
    play('bubble');
    const n = brush + 1;
    setBrush(n);
    setBubbles((b) => [...b.slice(-8), { k: Math.random(), x: 20 + Math.random() * 60, y: 20 + Math.random() * 50 }]);
    if (n >= 10) complete('brush', '반짝반짝 깨끗해졌어! 이가 웃고 있어 😁');
  };

  const sayHello = (text) => {
    play('hello');
    setWave(true);
    setMood('love');
    setTimeout(() => setWave(false), 1800);
    complete('hello', `나도! ${text.replace('!', '')}~ 💜 넌 나의 가장 소중한 친구야.`);
  };

  const startSong = () => {
    setSongOn(true);
    setMood('sleep');
    playLullaby('twinkle', { onEnd: () => { setSongOn(false); complete('lullaby', '랄랄라~ 자장가 다 들었다! 마음이 포근해졌지?'); } });
  };

  return (
    <div className="routine">
      {focusMission ? <BackBtn go={go} to="home" label="오늘 밤 할 일" /> : <BackBtn go={go} to="bedtime" label="잠자리" />}
      <ScreenTitle emoji="✅" title={focusMission ? focusMission.title : '잠자리 미션'}
        sub={focusMission ? (done.includes(focusMission.id) ? '다 했어요! 정말 잘했어' : `${josa(alien.name, '이랑/랑')} 같이 해 보자`) : `${done.length} / ${MISSIONS.length} 완료! 하나씩 해 보자`} />

      <div className="routine-layout">
        <div className="card routine-alien">
          <Alien alien={alien} stage={stage.lv} size={170} mood={mood} wave={wave} />
          <Bubble text={line} name={alien.name} />
          <div className="progress big"><div style={{ width: `${(done.length / MISSIONS.length) * 100}%` }} /></div>
        </div>

        <div className="mission-list">
          {shown.map((m) => {
            const isDone = done.includes(m.id);
            return (
              <div key={m.id} id={`mission-${m.id}`} className={`mission card ${isDone ? 'done' : ''} ${open === m.id ? 'open' : ''}`}>
                <button className="mission-head" onClick={() => (open === m.id ? (!focusMission && setOpen(null)) : openMission(m))}>
                  <span className="mission-emoji"><Ico e={m.emoji} /></span>
                  <span className="mission-title">{m.title}</span>
                  <span className={`check ${isDone ? 'on' : ''}`}>{isDone ? <Ico e="✔" /> : ''}</span>
                </button>

                {open === m.id && (
                  <div className="mission-body">
                    {m.id === 'brush' && (
                      <div className="brush-game">
                        <button className="tooth" onClick={brushTap} aria-label="이 닦기">
                          <Ico e="🦷" />
                          {bubbles.map((b) => <span key={b.k} className="foam" style={{ left: `${b.x}%`, top: `${b.y}%` }}><Ico e="🫧" /></span>)}
                        </button>
                        <div className="progress"><div style={{ width: `${brush * 10}%` }} /></div>
                        <p className="hint">치카치카 {brush} / 10</p>
                      </div>
                    )}
                    {m.id === 'pajama' && (
                      <div className="pajama-game">
                        <div className="chips">
                          {PAJAMAS.filter((p) => p.id !== 'none').map((p) => (
                            <button key={p.id} className={`chip big ${alien.pajama === p.id ? 'selected' : ''}`}
                              onClick={() => { play('pop'); update((s) => ({ alien: { ...s.alien, pajama: p.id } })); setLine(`${p.name} 잠옷 너무 포근해! 고마워~`); }}>
                              <Ico e={p.emoji} /> {p.name}
                            </button>
                          ))}
                        </div>
                        <button className="btn primary" onClick={() => complete('pajama', '우리 둘 다 잠옷 입었다! 잠옷 친구 짝꿍! 👕')}><Ico e="👕" /> 나도 잠옷 입었어!</button>
                      </div>
                    )}
                    {m.id === 'hello' && (
                      <div className="chips">
                        {[`잘 자, ${alien.name}!`, '사랑해!', '오늘 고마워!', '내일 또 놀자!'].map((t) => (
                          <button key={t} className="chip big" onClick={() => sayHello(t)}><Ico e="👋" /> {t}</button>
                        ))}
                      </div>
                    )}
                    {m.id === 'talk' && (
                      <div className="talk-game">
                        <p className="hint">오늘 내 마음은?</p>
                        <div className="chips">
                          {FEELINGS.map((f) => (
                            <button key={f.id} className={`chip big ${feeling?.id === f.id ? 'selected' : ''}`} onClick={() => { play('pop'); setFeeling(f); setLine(`${f.label}? 무슨 일이 있었는지 골라 줄래?`); }}>
                              <Ico e={f.emoji} /> {f.label}
                            </button>
                          ))}
                        </div>
                        {feeling && (
                          <>
                            <p className="hint">어떤 일이었어?</p>
                            <div className="chips">
                              {TOPICS.map((t) => (
                                <button key={t} className="chip big" onClick={() => { setMood(feeling.id === 'sad' || feeling.id === 'worry' ? 'love' : 'happy'); complete('talk', `${t.slice(2)} 이야기구나! ${feeling.reply}`); }}><IconText text={t} /></button>
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    )}
                    {m.id === 'lullaby' && (
                      <div className="lullaby-mini">
                        {!songOn ? (
                          <button className="btn primary" onClick={startSong}><Ico e="▶" /> 반짝반짝 작은 별 듣기</button>
                        ) : (
                          <>
                            <div className="notes-float"><span><Ico e="🎵" /></span><span><Ico e="🎶" /></span><span><Ico e="🎵" /></span></div>
                            <button className="btn ghost small" onClick={() => { stopLullaby(); setSongOn(false); complete('lullaby', '자장가 고마워~ 마음이 포근해졌어.'); }}>다 들었어요 <Ico e="✔" /></button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
          {focusMission && done.includes(focusMission.id) && (
            <div className="mission-next">
              {nextMission
                ? <button className="btn primary" onClick={() => { play('tap'); go(`routine?m=${nextMission.id}`); }}>다음: <Ico e={nextMission.emoji} /> {nextMission.title} 하러 가기</button>
                : null}
              <button className="btn secondary" onClick={() => { play('tap'); go('home'); }}><Ico e="🏠" /> 오늘 밤 할 일로</button>
            </div>
          )}
        </div>
      </div>

      {allDone && (
        <div className="card routine-complete" ref={completeRef}>
          <Burst count={16} emojis={['⭐', '🌙', '💜', '✨']} />
          <div className="complete-moon"><Ico e="🌙" /></div>
          <h2>오늘도 정말 잘했어!<br />이제 편안하게 꿈나라로 떠나볼까?</h2>
          <p>{josa(alien.name, '이/가')} 너를 칭찬해 주고 있어요. 최고야! <Ico e="👍" /></p>
          <div className="modal-actions">
            <button className="btn primary" onClick={() => go('story')}><Ico e="📖" /> 꿈나라 이야기 듣기</button>
            <button className="btn secondary" onClick={() => setSleeping(true)}><Ico e="💤" /> 불 끄고 잘 자기</button>
          </div>
        </div>
      )}
      {sleeping && <SleepOverlay onWake={() => setSleeping(false)} />}
    </div>
  );
}

// ───────── 자장가 ─────────
export function Lullaby({ go, setSleepMode }) {
  const { state, stage } = useGame();
  const [playingId, setPlayingId] = useState(null);
  const [repeat, setRepeat] = useState(false);
  const [notes, setNotes] = useState([]);
  const [sleeping, setSleeping] = useSleep(setSleepMode);
  const repeatRef = useRef(repeat);
  repeatRef.current = repeat;

  useEffect(() => () => stopLullaby(), []);

  const start = (id) => {
    setPlayingId(id);
    const run = () => playLullaby(id, {
      onNote: () => setNotes((n) => [...n.slice(-10), { k: Math.random(), x: 10 + Math.random() * 80, e: Math.random() > 0.5 ? '🎵' : '🎶' }]),
      onEnd: () => (repeatRef.current ? run() : setPlayingId(null)),
    });
    run();
  };
  const stop = () => { stopLullaby(); setPlayingId(null); };

  return (
    <div className="lullaby">
      <BackBtn go={go} to="bedtime" label="잠자리" />
      <ScreenTitle emoji="🎵" title="자장가" sub={`${josa(state.alien.name, '이/가')} 오르골 자장가를 불러 줄게요`} />
      <div className="card lullaby-stage">
        <div className="note-layer">{notes.map((n) => <span key={n.k} style={{ left: `${n.x}%` }}><Ico e={n.e} /></span>)}</div>
        <div className="lullaby-moon"><Ico e="🌙" /></div>
        <Alien alien={state.alien} stage={stage.lv} size={190} mood={playingId ? 'sleep' : 'normal'} className={playingId ? 'sway' : 'float'} />
        <p className="lullaby-now"><IconText text={playingId ? `♪ ${LULLABIES.find((l) => l.id === playingId)?.name} 재생 중` : '듣고 싶은 노래를 골라 봐!'} /></p>
      </div>
      <div className="song-list">
        {LULLABIES.map((l) => (
          <button key={l.id} className={`song-card ${playingId === l.id ? 'playing' : ''}`} onClick={() => (playingId === l.id ? stop() : start(l.id))}>
            <span className="song-emoji"><Ico e={l.emoji} /></span>
            <b>{l.name}</b>
            <span className="song-btn"><IconText text={playingId === l.id ? '⏹ 멈추기' : '▶ 듣기'} /></span>
          </button>
        ))}
      </div>
      <div className="row-btns center">
        <button className={`toggle-chip ${repeat ? 'on' : ''}`} onClick={() => { play('tap'); setRepeat(!repeat); }}><Ico e="🔁" /> 계속 반복 {repeat ? '켜짐' : '꺼짐'}</button>
        <button className="btn secondary" onClick={() => setSleeping(true)}><Ico e="💤" /> 화면 어둡게 하기</button>
      </div>
      {state.settings.muted && <p className="hint center">지금 소리가 꺼져 있어요. 위쪽 <Ico e="🔇" /> 버튼에서 켤 수 있어요.</p>}
      {sleeping && <SleepOverlay onWake={() => setSleeping(false)} />}
    </div>
  );
}

// ───────── 꿈나라 이야기 ─────────
export function Story({ go }) {
  const { state, stage, earnStars, setProgress, setDaily } = useGame();
  const [storyId, setStoryId] = useState(null);
  const [nodeId, setNodeId] = useState('start');
  const [path, setPath] = useState([]);
  const vars = { name: state.alien.name };
  const endings = state.progress.storyEndings;

  const story = STORIES.find((s) => s.id === storyId);
  const node = story?.nodes[nodeId];
  const text = node ? fill(node.text, vars) : '';

  useEffect(() => { if (text) speak(text); }, [text]);
  useEffect(() => () => stopSpeaking(), []);

  const open = (id) => { play('magic'); setStoryId(id); setNodeId('start'); setPath([]); };

  const choose = (c) => {
    play('pop');
    setPath((p) => [...p, c.label]);
    setNodeId(c.next);
    const n = story.nodes[c.next];
    if (n.end) {
      const key = `${story.id}:${c.next}`;
      if (!endings.includes(key)) {
        setProgress((p) => ({ storyEndings: [...p.storyEndings, key] }));
        setTimeout(() => earnStars(2, '새로운 결말 발견!'), 1200);
      } else if (!state.daily.story) {
        setTimeout(() => earnStars(1, '오늘의 이야기 완료!'), 1200);
      }
      setDaily(() => ({ story: true }));
      setTimeout(() => play('success'), 400);
    }
  };

  if (!story) {
    return (
      <div className="story-select">
        <BackBtn go={go} to="bedtime" label="잠자리" />
        <ScreenTitle emoji="📖" title="꿈나라 이야기" sub="어떤 이야기를 들어 볼까? 이야기 중간에 내가 고를 수 있어요!" />
        <div className="story-cards">
          {STORIES.map((s) => {
            const total = Object.values(s.nodes).filter((n) => n.end).length;
            const found = endings.filter((e) => e.startsWith(`${s.id}:`)).length;
            return (
              <button key={s.id} className="story-card" style={{ '--c': s.color }} onClick={() => open(s.id)}>
                <span className="story-emoji"><Ico e={s.emoji} /></span>
                <b>{s.title}</b>
                <small>찾은 결말 {Array.from({ length: total }, (_, k) => <Ico key={k} e="⭐" className={k < found ? 'ico-on' : 'ico-off'} />)}</small>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="story-reader">
      <button className="btn ghost small back-btn" onClick={() => { stopSpeaking(); setStoryId(null); }}>◀ 이야기 고르기</button>
      <h2 className="story-title">{story.title}</h2>
      <div className="story-scene card" style={{ background: `linear-gradient(180deg, ${node.sky[0]}, ${node.sky[1]})` }} key={nodeId}>
        <div className="scene-stars" />
        <div className="scene-art">{node.scene.map((e, i) => <span key={i} style={{ animationDelay: `${i * 0.3}s` }}><Ico e={e} /></span>)}</div>
        <div className="scene-alien"><Alien alien={state.alien} stage={stage.lv} size={110} mood={node.end ? 'sleep' : 'happy'} /></div>
      </div>
      <div className="card story-text">
        <p>{text}</p>
        {canSpeak() && <button className="read-btn big" onClick={() => speak(text, true)}><Ico e="🔈" /> 읽어 줘</button>}
      </div>
      {node.choices ? (
        <div className="story-choices">
          <p className="hint"><Ico e="👇" /> 어떻게 할까? 골라 봐!</p>
          {node.choices.map((c) => <button key={c.next} className="btn choice" onClick={() => choose(c)}><IconText text={c.label} /></button>)}
        </div>
      ) : (
        <div className="story-end">
          <Burst count={12} emojis={['🌙', '⭐', '💤', '✨']} />
          <p className="the-end">- 끝 - <Ico e="🌙" /> 좋은 꿈 꾸세요</p>
          {path.length > 0 && <p className="hint">내가 고른 길: {path.join(' → ')}</p>}
          <div className="row-btns center">
            <button className="btn secondary" onClick={() => open(story.id)}><Ico e="🔁" /> 같은 이야기, 다른 결말</button>
            <button className="btn primary" onClick={() => { stopSpeaking(); setStoryId(null); }}><Ico e="📚" /> 새 이야기 고르기</button>
          </div>
        </div>
      )}
    </div>
  );
}
