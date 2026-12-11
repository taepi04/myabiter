import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Alien from '../components/Alien.jsx';
import { PillStack } from '../components/PillStack.jsx';
import { PreviewRail } from '../components/PreviewRail.jsx';
import NightScene from '../components/NightScene.jsx';
import Icon from '../components/Icons.jsx';
import { Modal, ADULT_NAV } from '../components/UI.jsx';
import { useGame } from '../state/GameContext.jsx';
import { MOODS, MOOD_TAGS, findMood, CHECKINS, TALK_PROMPTS, alienReply, greeting } from '../data/adult.js';
import { SOUNDSCAPES } from '../audio/sound.js';
import {
  useNight, useTick, playSound, pauseSound, startTimer, pauseTimer, resumeTimer, resetTimer, timeLeft, fmt,
} from '../state/nightStore.js';
import { fill, josa, todayKey, uid } from '../utils/text.js';

const dateKey = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

function nightStreak(nights) {
  const set = new Set(nights);
  let n = 0;
  const d = new Date();
  while (set.has(dateKey(d))) { n += 1; d.setDate(d.getDate() - 1); }
  return n;
}

function PageHead({ eyebrow, title, sub, go, back = 'a-home' }) {
  return (
    <header className="a-head">
      {go && <button className="a-icon-btn" onClick={() => go(back)} aria-label="뒤로"><Icon name="back" /></button>}
      <div>
        {eyebrow && <span className="a-eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
    </header>
  );
}

// ───────── 밤 공간 (성인 홈) ─────────
// 장면(사운드스케이프)마다 화면과 알약 애니메이션 색
const SCENE_LOOK = {
  rain: { bg: ['#142A8A', '#2A1A6E'], pills: ['#1E35B8', '#3E5BE0', '#6A2FC8', '#A8741A', '#2846C8'] },
  ocean: { bg: ['#0C3A6A', '#0F5A6E'], pills: ['#1E48C8', '#0F6A5E', '#2A3A9A', '#4A28C0', '#14683E'] },
  forest: { bg: ['#0E3A2A', '#1E2A5A'], pills: ['#14683E', '#0F6A5E', '#1E3CA8', '#5A28A0', '#A83A1C'] },
  night: { bg: ['#1A2A5A', '#14402E'], pills: ['#2244B8', '#14683E', '#5E2EB0', '#0F6A5E', '#B07A16'] },
  fire: { bg: ['#5A1E10', '#3A1446'], pills: ['#B04A1C', '#A8741A', '#8E2E78', '#A83A1C', '#5E2EB0'] },
  space: { bg: ['#24104E', '#0C1A4A'], pills: ['#5E2EB0', '#2244B8', '#9A2E62', '#4A28C0', '#B07A16'] },
};
const palettesOf = (p) => p.map((_, i) => [p[i], p[(i + 1) % 5], p[(i + 2) % 5], p[(i + 3) % 5]]);
const dayIndex = () => { const d = new Date(); return Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000); };

export function AdultHome({ go }) {
  const { state, setAdult } = useGame();
  const night = useNight();
  useTick(!!night.endAt);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef(null);
  const pointerRef = useRef('mouse');
  // 휴대폰에서 목록 밖을 누르면 닫혀요
  useEffect(() => {
    if (!menu) return undefined;
    const close = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenu(false); };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [menu]);
  const { adult } = state;
  const today = todayKey();

  useEffect(() => {
    setAdult((a) => (a.nights.includes(today) ? {} : { nights: [...a.nights, today].slice(-400) }));
  }, []);

  // 오늘 밤의 장면: 소리가 켜져 있으면 그 소리, 아니면 고른 장면, 아니면 날짜별 추천
  const rec = SOUNDSCAPES[dayIndex() % SOUNDSCAPES.length];
  const sceneId = night.playing && night.sound ? night.sound : adult.scene || rec.id;
  const si = Math.max(0, SOUNDSCAPES.findIndex((x) => x.id === sceneId));
  const scene = SOUNDSCAPES[si];
  const look = SCENE_LOOK[scene.id] || SCENE_LOOK.rain;
  const palettes = useMemo(() => palettesOf(look.pills), [scene.id]);
  const pick = (d) => {
    const n = SOUNDSCAPES[(si + d + SOUNDSCAPES.length) % SOUNDSCAPES.length];
    setAdult({ scene: n.id });
    playSound(n.id); // 넘기는 순간 그 장면의 소리가 나와요
  };

  // 오늘 밤 루틴 (단계를 하나씩, 큰 버튼 하나로)
  const step = adult.routine?.date === today ? adult.routine.step : 0;
  const setStep = (n) => setAdult({ routine: { date: today, step: n } });
  const timerOn = !!night.endAt || night.pausedLeft != null;
  const STEPS = [
    { id: 'journal', label: '마음 기록', short: '기록', time: '1분', desc: '오늘 밤 마음을 한 줄로', run: () => go('a-journal') },
    { id: 'mind', label: '생각 비우기', short: '비우기', time: '3분', desc: '떠오르는 생각을 별로 띄워 보내요', run: () => go('a-mind') },
    { id: 'sound', label: '소리 켜기', short: '소리', time: '자유', desc: `${scene.name} 소리를 켜고 머물러요`, run: () => { playSound(scene.id); go('a-sound'); } },
    { id: 'timer', label: '수면 타이머', short: '타이머', time: `${adult.timerMinutes}분`, desc: '소리가 서서히 줄어들며 꺼져요', run: () => { if (!night.playing) playSound(scene.id); startTimer(adult.timerMinutes); go('a-timer'); } },
  ];
  const done = step >= STEPS.length;
  const press = () => {
    if (done) { setStep(0); return; }
    const s = STEPS[step];
    setStep(step + 1);
    s.run();
  };
  const runStep = (i) => { setStep(Math.max(step, i + 1)); STEPS[i].run(); };
  const btn = step === 0 ? '시작' : done ? '처음부터' : step === STEPS.length - 1 ? '잠들기' : '다음';
  const cap = step === 0 ? `오늘 밤 루틴 · 약 ${4 + adult.timerMinutes}분`
    : done ? (timerOn ? `${fmt(timeLeft(night))} 뒤 소리가 꺼져요` : '오늘 밤 루틴을 마쳤어요')
      : `다음 · ${STEPS[step].label}`;

  return (
    <div className="ah">
      {createPortal(
        <div className="ah-tint" aria-hidden="true"
          style={{ background: `radial-gradient(120% 70% at 75% 25%, ${look.bg[0]}AA 0%, transparent 60%), radial-gradient(90% 60% at 5% 90%, ${look.bg[1]}AA 0%, transparent 65%)` }} />,
        document.body,
      )}
      {/* 세 줄 메뉴: 마우스를 올리면(휴대폰은 누르면) 목록이 펼쳐져요 */}
      <div ref={menuRef} className={`ah-menu-wrap ${menu ? 'open' : ''}`}
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') setMenu(true); }}
        onPointerLeave={(e) => { if (e.pointerType === 'mouse') setMenu(false); }}>
        <button className="ah-menu" onPointerDown={(e) => { pointerRef.current = e.pointerType; }}
          onClick={() => (pointerRef.current === 'mouse' ? setMenu(true) : setMenu((m) => !m))}
          aria-label="메뉴" aria-expanded={menu} aria-haspopup="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
        </button>
        <nav className="ah-dropdown" aria-label="수면 모드 메뉴">
          {['a-journal', 'a-mind', 'a-sound', 'a-timer'].map((id) => ADULT_NAV.find((n) => n.id === id)).filter(Boolean).map((n) => (
            <button key={n.id} onClick={() => { setMenu(false); go(n.id); }} tabIndex={menu ? 0 : -1}><Icon name={n.icon} /> {n.label}</button>
          ))}
        </nav>
      </div>

      <section className="ah-left">
        <div className="ah-scene">
          <span className="ah-eyebrow">오늘 밤의 장면 · {scene.en}</span>
          <h1>{scene.name}</h1>
          <p>{scene.desc}</p>
          <div className="ah-dots">
            <button onClick={() => pick(-1)} aria-label="이전 장면"><Icon name="back" size={18} /></button>
            <span>{SOUNDSCAPES.map((x, i) => <i key={x.id} className={i === si ? 'on' : ''} />)}</span>
            <button onClick={() => pick(1)} aria-label="다음 장면" className="flip"><Icon name="back" size={18} /></button>
          </div>
        </div>

        <section className="ah-mid" aria-hidden="true">
          <PillStack className="ah-pills" palettes={palettes} />
        </section>

        <ol className="ah-steps" aria-label="오늘 밤 루틴">
          {STEPS.map((s, i) => (
            <li key={s.id} className={i < step ? 'done' : i === step ? 'now' : ''}>
              <button onClick={() => runStep(i)}>
                <span className="ah-dot" aria-hidden="true" />
                <span className="ah-st"><b>{s.label}</b><small>{s.desc}</small><em>{s.short}</em></span>
                <span className="ah-time">{s.time}</span>
              </button>
            </li>
          ))}
        </ol>

        <div className="ah-go">
          <button className="ah-big" onClick={press}>{btn}</button>
          <p aria-live="polite">{cap}</p>
        </div>
      </section>

    </div>
  );
}

export function AdultTalk({ go }) {
  const { state } = useGame();
  const alien = state.alien;
  const [msgs, setMsgs] = useState(() => [{ id: 'hi', from: 'alien', text: `${greeting()}. 오늘 하루는 어땠어요? 무엇이든 편하게 이야기해 줘요.` }]);
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const listRef = useRef(null);

  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' }); }, [msgs, typing]);

  const send = (t) => {
    const v = t.trim();
    if (!v || typing) return;
    setMsgs((m) => [...m, { id: uid(), from: 'me', text: v }]);
    setText('');
    setTyping(true);
    const r = alienReply(v);
    setTimeout(() => {
      setTyping(false);
      setMsgs((m) => [...m, { id: uid(), from: 'alien', ...r }]);
    }, 1100);
  };

  return (
    <div className="a-talk">
      <div className="a-talk-head a-glass">
        <button className="a-icon-btn" onClick={() => go('a-home')} aria-label="뒤로"><Icon name="back" /></button>
        <Alien alien={alien} size={54} idle={false} mood={typing ? 'normal' : 'normal'} />
        <div><b>{alien.name}</b><small><i className="a-dot" /> 곁에 있어요</small></div>
      </div>
      <div className="a-msgs" ref={listRef}>
        {msgs.map((m) => (
          <div key={m.id} className={`a-msg ${m.from} ${m.crisis ? 'crisis' : ''}`}>
            <p>{m.text}</p>
            {m.suggest && <button className="a-btn small" onClick={() => go(m.suggest.to)}>{m.suggest.label} →</button>}
          </div>
        ))}
        {typing && <div className="a-msg alien typing"><span /><span /><span /></div>}
      </div>
      <div className="a-pills scroll">
        {TALK_PROMPTS.map((p) => <button key={p} className="a-pill" onClick={() => send(p)}>{p}</button>)}
      </div>
      <form className="a-input" onSubmit={(e) => { e.preventDefault(); send(text); }}>
        <input value={text} onChange={(e) => setText(e.target.value)} maxLength={200} placeholder="마음속 이야기를 적어 보세요" aria-label="메시지" />
        <button type="submit" className="a-send" aria-label="보내기" disabled={!text.trim() || typing}><Icon name="send" /></button>
      </form>
      <p className="a-note">대화 내용은 저장되지 않아요. 위급할 때는 자살예방상담전화 109, 긴급 상황은 112·119로 연락하세요.</p>
    </div>
  );
}

// ───────── 사운드스케이프 ─────────
export function AdultSound({ go }) {
  const { state, setSettings, setAdult } = useGame();
  const night = useNight();
  useTick(!!night.endAt);
  const [sel, setSel] = useState(night.sound || state.adult.timerSound || 'rain');
  const scene = SOUNDSCAPES.find((s) => s.id === sel) || SOUNDSCAPES[0];
  const idx = SOUNDSCAPES.findIndex((s) => s.id === sel);
  const playing = night.playing && night.sound === sel;

  const choose = (id) => {
    setSel(id);
    setAdult({ timerSound: id });
    if (night.playing) playSound(id);
  };
  const step = (d) => choose(SOUNDSCAPES[(idx + d + SOUNDSCAPES.length) % SOUNDSCAPES.length].id);

  return (
    <div className="a-sound">
      <PageHead eyebrow="AMBIENT SCENERY" title="사운드스케이프" sub="소리를 고르고 편안하게 머물러요" go={go} />
      <div className="a-glass a-player">
        <div className={`a-orb ${playing ? 'on' : ''}`}>
          <svg viewBox="0 0 220 220" className="a-orb-ring">
            <circle cx="110" cy="110" r="100" className="track" />
            <circle cx="110" cy="110" r="100" className="dash" />
            <circle cx="110" cy="110" r="84" className="arc" />
          </svg>
          <div className="a-orb-core">
            <Icon name={scene.id} size={34} />
            <b>{scene.name}</b>
            <small>{scene.en}</small>
          </div>
        </div>
        <p className="a-scene-desc">{scene.desc}</p>
        <div className={`a-eq ${playing ? 'on' : ''}`}>{Array.from({ length: 11 }, (_, i) => <i key={i} style={{ animationDelay: `${(i % 5) * 0.17}s` }} />)}</div>
        <div className="a-controls">
          <button className="a-icon-btn" onClick={() => step(-1)} aria-label="이전 소리"><Icon name="prev" fill /></button>
          <button className="a-play" onClick={() => (playing ? pauseSound() : playSound(sel))} aria-label={playing ? '일시 정지' : '재생'}>
            <Icon name={playing ? 'pause' : 'play'} size={30} fill />
          </button>
          <button className="a-icon-btn" onClick={() => step(1)} aria-label="다음 소리"><Icon name="next" fill /></button>
        </div>
        <label className="a-volume">
          <span>소리 크기</span>
          <input type="range" min="0" max="1" step="0.05" value={state.settings.volume} onChange={(e) => setSettings({ volume: Number(e.target.value), muted: false })} />
        </label>
        {state.settings.muted && <p className="a-note">전체 소리가 꺼져 있어요. 위쪽 소리 버튼에서 켤 수 있어요.</p>}
      </div>

      <div className="a-scenes">
        {SOUNDSCAPES.map((s) => (
          <button key={s.id} className={`a-glass a-scene ${sel === s.id ? 'on' : ''}`} onClick={() => choose(s.id)}>
            <Icon name={s.id} />
            <span>{s.en}</span>
            <small>{s.name}</small>
          </button>
        ))}
      </div>

      <div className="a-glass a-row">
        <div>
          <b>틀어 두고 잠들기</b>
          <small>{night.endAt ? `${fmt(timeLeft(night))} 뒤에 천천히 꺼져요` : '정한 시간 뒤 소리가 서서히 줄어들어요'}</small>
        </div>
        <div className="a-pills">
          {[15, 30, 60].map((m) => (
            <button key={m} className="a-pill" onClick={() => { if (!night.playing) playSound(sel); startTimer(m); setAdult({ timerMinutes: m }); }}>{m}분</button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ───────── 생각 비우기 ─────────
const MIND_PRESETS = ['내일 해야 할 일', '마음에 걸리는 말', '걱정되는 일', '아직 못 끝낸 일', '그냥 복잡한 마음'];
const BREATH = [['들이쉬어요', 4], ['머금어요', 4], ['내쉬어요', 6]];

export function AdultMind({ go }) {
  const { state, setAdult } = useGame();
  const [text, setText] = useState('');
  const [floating, setFloating] = useState([]);
  const [tonight, setTonight] = useState(0);
  const [breath, setBreath] = useState(false);
  const [phase, setPhase] = useState(0);
  const sky = useMemo(() => Array.from({ length: 60 }, (_, i) => ({ i, x: Math.random() * 100, y: Math.random() * 100, s: 1 + Math.random() * 2, d: Math.random() * 5 })), []);

  useEffect(() => {
    if (!breath) return undefined;
    const id = setTimeout(() => setPhase((p) => (p + 1) % BREATH.length), BREATH[phase][1] * 1000);
    return () => clearTimeout(id);
  }, [breath, phase]);

  const release = (t) => {
    const v = t.trim();
    if (!v) return;
    const id = uid();
    setFloating((f) => [...f, { id, text: v, x: 15 + Math.random() * 70 }]);
    setTimeout(() => setFloating((f) => f.filter((x) => x.id !== id)), 7000);
    setText('');
    setTonight((n) => n + 1);
    setAdult((a) => ({ released: a.released + 1 }));
  };

  return (
    <div className="a-mind">
      <PageHead eyebrow="RELEASE" title="생각 비우기" sub="떠오르는 생각을 적어 별로 띄워 보내요. 적은 내용은 어디에도 저장되지 않아요." go={go} />
      <div className="a-space">
        {sky.map((s) => <i key={s.i} style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, animationDelay: `${s.d}s` }} />)}
        {floating.map((f) => (
          <div key={f.id} className="a-thought" style={{ left: `${f.x}%` }}>
            <span className="a-thought-text">{f.text}</span>
            <span className="a-thought-star" />
          </div>
        ))}
        {breath ? (
          <div className="a-breath">
            <div className={`a-breath-ring p${phase}`} style={{ transitionDuration: `${BREATH[phase][1]}s` }} />
            <b>{BREATH[phase][0]}</b>
            <small>{BREATH[phase][1]}초</small>
          </div>
        ) : (
          <div className="a-space-msg">
            <b>{tonight ? `오늘 밤 ${tonight}개의 생각을 보냈어요` : '무엇이 마음에 남아 있나요?'}</b>
            <small>지금까지 {state.adult.released}개의 생각이 별이 되었어요</small>
          </div>
        )}
      </div>
      <form className="a-input" onSubmit={(e) => { e.preventDefault(); release(text); }}>
        <input value={text} onChange={(e) => setText(e.target.value)} maxLength={80} placeholder="생각 하나를 적어 보세요" aria-label="생각" />
        <button type="submit" className="a-btn primary" disabled={!text.trim()}>별로 보내기</button>
      </form>
      <div className="a-pills">
        {MIND_PRESETS.map((p) => <button key={p} className="a-pill" onClick={() => release(p)}>{p}</button>)}
        <button className={`a-pill ${breath ? 'on' : ''}`} onClick={() => { setBreath(!breath); setPhase(0); }}>
          <Icon name="breathe" size={16} /> {breath ? '숨 고르기 끝내기' : '숨 고르기'}
        </button>
      </div>
    </div>
  );
}

// ───────── 감정 기록 ─────────
export function AdultJournal({ go }) {
  const { state, setAdult, toast } = useGame();
  const journal = state.adult.journal;
  const [mood, setMood] = useState('calm');
  const [level, setLevel] = useState(3);
  const [tags, setTags] = useState([]);
  const [note, setNote] = useState('');
  const [delId, setDelId] = useState(null);

  const save = () => {
    const d = new Date();
    const entry = {
      id: uid(), mood, level, tags, note: note.trim(),
      date: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
      time: `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`,
    };
    setAdult((a) => ({ journal: [entry, ...a.journal].slice(0, 500) }));
    setNote(''); setTags([]);
    toast('오늘의 마음을 기록했어요', '🌙');
  };

  // 최근 28일 감정 은하
  const galaxy = useMemo(() => {
    const out = [];
    for (let i = 27; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const e = journal.find((j) => j.date === key);
      out.push({ key, e, day: d.getDate() });
    }
    return out;
  }, [journal]);
  const week = galaxy.slice(-7);
  const days = new Set(journal.map((j) => j.date)).size;
  const counts = MOODS.map((m) => ({ ...m, n: journal.filter((j) => j.mood === m.id).length })).sort((a, b) => b.n - a.n);

  return (
    <div className="a-journal">
      <PageHead eyebrow="JOURNEY" title="감정 기록" sub="오늘 밤의 마음을 짧게 남겨요. 이 기기에만 저장돼요." go={go} />
      <div className="a-journal-grid">
        <section className="a-glass a-form">
          <h2>지금 마음의 색</h2>
          <div className="a-moods">
            {MOODS.map((m) => (
              <button key={m.id} className={`a-mood ${mood === m.id ? 'on' : ''}`} onClick={() => setMood(m.id)} style={{ '--c': m.color }}>
                <i /><span>{m.name}</span>
              </button>
            ))}
          </div>
          <h2>얼마나 크게 느껴지나요?</h2>
          <div className="a-level">
            {[1, 2, 3, 4, 5].map((n) => <button key={n} className={n <= level ? 'on' : ''} onClick={() => setLevel(n)} aria-label={`${n}단계`} style={{ '--c': findMood(mood).color }} />)}
            <span>{['아주 약하게', '조금', '보통', '꽤 크게', '아주 크게'][level - 1]}</span>
          </div>
          <h2>무엇과 관련 있나요?</h2>
          <div className="a-pills">
            {MOOD_TAGS.map((t) => (
              <button key={t} className={`a-pill ${tags.includes(t) ? 'on' : ''}`} onClick={() => setTags((x) => (x.includes(t) ? x.filter((y) => y !== t) : [...x, t]))}>{t}</button>
            ))}
          </div>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} rows={3} placeholder="한 줄 메모 (선택)" aria-label="메모" />
          <button className="a-btn primary wide" onClick={save}>기록하기</button>
        </section>

        <section className="a-side">
          <div className="a-stats">
            <div className="a-glass a-stat"><small>총 기록</small><b>{journal.length}<em>개</em></b></div>
            <div className="a-glass a-stat"><small>기록한 날</small><b>{days}<em>일</em></b></div>
          </div>
          <div className="a-glass a-week">
            <div className="a-week-head"><span>최근 7일</span><small>{counts[0]?.n ? `가장 많은 마음 · ${counts[0].name}` : '아직 기록이 없어요'}</small></div>
            <div className="a-bars">
              {week.map((w) => (
                <div key={w.key} className="a-bar">
                  <div className="a-bar-track"><i style={{ height: `${w.e ? w.e.level * 20 : 6}%`, background: w.e ? findMood(w.e.mood).color : undefined }} /></div>
                  <small>{w.day}</small>
                </div>
              ))}
            </div>
          </div>
          <div className="a-glass a-galaxy">
            <span>감정 은하 · 최근 28일</span>
            <div className="a-dots">
              {galaxy.map((g) => <i key={g.key} title={g.e ? `${g.key} ${findMood(g.e.mood).name}` : g.key} style={{ background: g.e ? findMood(g.e.mood).color : undefined, opacity: g.e ? 0.45 + g.e.level * 0.11 : 1 }} className={g.e ? 'on' : ''} />)}
            </div>
            <div className="a-legend">{MOODS.map((m) => <span key={m.id}><i style={{ background: m.color }} />{m.name}</span>)}</div>
          </div>
        </section>
      </div>

      <section className="a-history">
        <h2>지난 기록</h2>
        {journal.length === 0 && <p className="a-note">첫 기록을 남기면 여기에 차곡차곡 쌓여요.</p>}
        {journal.slice(0, 30).map((j) => (
          <div key={j.id} className="a-glass a-entry">
            <i style={{ background: findMood(j.mood).color }} />
            <div>
              <b>{findMood(j.mood).name} <small>{'●'.repeat(j.level)}</small></b>
              <small>{j.date.slice(5).replace('-', '월 ')}일 {j.time}{j.tags.length ? ` · ${j.tags.join(', ')}` : ''}</small>
              {j.note && <p>{j.note}</p>}
            </div>
            <button className="a-icon-btn" onClick={() => setDelId(j.id)} aria-label="기록 지우기"><Icon name="trash" size={18} /></button>
          </div>
        ))}
      </section>

      {delId && (
        <Modal onClose={() => setDelId(null)} title="이 기록을 지울까요?">
          <p>지운 기록은 되돌릴 수 없어요.</p>
          <div className="modal-actions">
            <button className="a-btn" onClick={() => setDelId(null)}>그대로 둘래요</button>
            <button className="a-btn danger" onClick={() => { setAdult((a) => ({ journal: a.journal.filter((x) => x.id !== delId) })); setDelId(null); }}>지우기</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ───────── 수면 타이머 ─────────
function sleepSpan(bed, wake) {
  const [bh, bm] = bed.split(':').map(Number);
  const [wh, wm] = wake.split(':').map(Number);
  let mins = wh * 60 + wm - (bh * 60 + bm);
  if (mins <= 0) mins += 24 * 60;
  return `${Math.floor(mins / 60)}시간${mins % 60 ? ` ${mins % 60}분` : ''}`;
}

export function AdultTimer({ go, setSleepMode }) {
  const { state, setAdult } = useGame();
  const night = useNight();
  const running = !!night.endAt;
  const paused = night.pausedLeft != null;
  useTick(running);
  const minutes = state.adult.timerMinutes;
  const left = running || paused ? timeLeft(night) : minutes * 60;
  const total = running || paused ? night.duration : minutes * 60;
  const ratio = total ? left / total : 0;
  const R = 104;
  const C = 2 * Math.PI * R;
  const [dim, setDim] = useState(false);
  const soundId = state.adult.timerSound;

  useEffect(() => () => setSleepMode?.(false), [setSleepMode]);
  const setDimMode = (on) => { setDim(on); setSleepMode?.(on); };

  const start = () => {
    if (soundId !== 'none' && !night.playing) playSound(soundId);
    startTimer(minutes);
  };

  return (
    <div className="a-timer">
      <PageHead eyebrow="SLEEP TIME" title="수면 타이머" sub="시간을 정하면 소리가 서서히 줄어들며 꺼져요" go={go} />
      <div className="a-timer-layout">
        <section className="a-glass a-dial-card">
          <div className="a-dial">
            <svg viewBox="0 0 240 240">
              <defs>
                <linearGradient id="dial-g" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#C9B2FF" />
                  <stop offset="1" stopColor="#7A4DFF" />
                </linearGradient>
              </defs>
              <circle cx="120" cy="120" r={R} className="a-dial-track" />
              <circle cx="120" cy="120" r={R} className="a-dial-arc" stroke="url(#dial-g)"
                strokeDasharray={C} strokeDashoffset={C * (1 - ratio)} transform="rotate(-90 120 120)" />
              {Array.from({ length: 12 }, (_, i) => {
                const a = (i / 12) * Math.PI * 2;
                return <circle key={i} cx={120 + Math.sin(a) * 84} cy={120 - Math.cos(a) * 84} r={i % 3 ? 1.2 : 2} className="a-dial-tick" />;
              })}
            </svg>
            <div className="a-dial-center">
              <Icon name="moon" size={22} />
              <b>{fmt(left)}</b>
              <small>{running ? '남은 시간' : paused ? '잠시 멈춤' : '설정한 시간'}</small>
            </div>
          </div>
          <div className="a-pills center">
            {[10, 20, 30, 45, 60, 90].map((m) => (
              <button key={m} className={`a-pill ${minutes === m ? 'on' : ''}`} disabled={running || paused} onClick={() => setAdult({ timerMinutes: m })}>{m}분</button>
            ))}
          </div>
          <div className="a-controls">
            {!running && !paused && <button className="a-btn primary wide" onClick={start}>타이머 시작</button>}
            {running && <button className="a-btn wide" onClick={pauseTimer}>잠시 멈춤</button>}
            {paused && <button className="a-btn primary wide" onClick={resumeTimer}>계속하기</button>}
            {(running || paused) && <button className="a-btn ghost" onClick={() => { resetTimer(); pauseSound(); }}>끝내기</button>}
          </div>
        </section>

        <section className="a-side">
          <div className="a-glass">
            <h2>함께 들을 소리</h2>
            <div className="a-pills">
              <button className={`a-pill ${soundId === 'none' ? 'on' : ''}`} onClick={() => setAdult({ timerSound: 'none' })}>조용히</button>
              {SOUNDSCAPES.map((s) => (
                <button key={s.id} className={`a-pill ${soundId === s.id ? 'on' : ''}`} onClick={() => { setAdult({ timerSound: s.id }); if (night.playing) playSound(s.id); }}>{s.name}</button>
              ))}
            </div>
          </div>
          <div className="a-sched">
            <label className="a-glass a-time on">
              <small>잠드는 시간</small>
              <input type="time" value={state.adult.bedtime} onChange={(e) => e.target.value && setAdult({ bedtime: e.target.value })} />
            </label>
            <label className="a-glass a-time">
              <small>일어나는 시간</small>
              <input type="time" value={state.adult.wake} onChange={(e) => e.target.value && setAdult({ wake: e.target.value })} />
            </label>
          </div>
          <p className="a-note">목표 수면 시간 {sleepSpan(state.adult.bedtime, state.adult.wake)}. 알람은 휴대폰 시계 앱에서 맞춰 주세요.</p>
          <p className="a-note">휴대폰 화면이 꺼지면 소리가 멈출 수 있어요. 화면을 끄는 대신 아래 '화면 어둡게'를 눌러 주세요.</p>
          <button className="a-btn ghost wide" onClick={() => setDimMode(true)}>화면 어둡게 하고 쉬기</button>
        </section>
      </div>
      {dim && (
        <div className="a-dim" onClick={() => setDimMode(false)} role="button" aria-label="화면 밝게">
          <b>{running ? fmt(left) : ''}</b>
          <small>편히 쉬어요 · 화면을 누르면 다시 밝아져요</small>
        </div>
      )}
    </div>
  );
}
