import { useEffect, useMemo, useState } from 'react';
import { useGame, STAGES } from '../state/GameContext.jsx';
import { BACKGROUNDS } from '../data/planetObjects.js';
import { play, speak, canSpeak, unlockAudio } from '../audio/sound.js';
import { josa } from '../utils/text.js';
import Icon from './Icons.jsx';
import { Logo } from '../screens/ModeSelect.jsx';
import FlowGradient from './FlowGradient.jsx';
import { Ico, IconText } from './Ico.jsx';

// ───────── 별이 반짝이는 밤하늘 배경 ─────────
export function Starfield({ bg = 'night', dim = false, lit = false, mode = 'kids' }) {
  const theme = BACKGROUNDS.find((b) => b.id === bg) || BACKGROUNDS[0];
  const stars = useMemo(() => Array.from({ length: 70 }, (_, i) => ({
    i, x: Math.random() * 100, y: Math.random() * 90, s: 1 + Math.random() * 2.4, d: Math.random() * 4,
    big: i % 9 === 0,
  })), []);

  if (mode === 'adult') {
    return (
      <div className={`sky adult-sky ${dim ? 'sky-dim' : ''}`} aria-hidden="true">
        <FlowGradient />
      </div>
    );
  }
  if (mode === 'select') {
    return (
      <div className="sky select-sky" aria-hidden="true">
        {stars.map((s) => <span key={s.i} className="star-dot" style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, animationDelay: `${s.d}s` }} />)}
      </div>
    );
  }
  return (
    <div className={`sky kids-sky ${dim ? 'sky-dim' : ''} ${lit ? 'sky-lit' : ''}`}
      style={{ background: `linear-gradient(165deg, ${theme.colors[2]} 0%, ${theme.colors[1]} 45%, ${theme.colors[0]} 100%)` }}
      aria-hidden="true">
      <div className="band b1" /><div className="band b2" /><div className="band b3" />
      {bg === 'aurora' && <div className="aurora" />}
      {bg === 'galaxy' && <div className="milkyway" />}
      {stars.map((s) => s.big ? (
        <span key={s.i} className="star-big" style={{ left: `${s.x}%`, top: `${s.y}%`, animationDelay: `${s.d}s` }}><Ico e="✦" /></span>
      ) : (
        <span key={s.i} className="star-dot" style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, animationDelay: `${s.d}s` }} />
      ))}
      <div className="deco-planet p1"><i /></div>
      <div className="deco-planet p2" />
      <div className="moon"><div className="moon-face">◡</div></div>
      <div className="cloud c1" /><div className="cloud c2" />
      <div className="shooting" />
    </div>
  );
}

// ───────── 상단 바: 홈 / 별 / 소리 설정 ─────────
export function TopBar({ go, screen, mode }) {
  const { state, stage } = useGame();
  const [open, setOpen] = useState(false);
  const adult = mode === 'adult';
  const homeId = adult ? 'a-home' : 'home';
  if (mode === 'select') return null;
  return (
    <header className="topbar">
      <button className="icon-btn" onClick={() => { play('tap'); go(homeId); }} aria-label="처음 화면으로" disabled={screen === homeId}>
        {adult ? <Icon name="home" /> : <Ico e="🏠" />}
      </button>
      <div className="topbar-mid">
        {adult ? (
          <Logo variant="adult small" />
        ) : (
          <>
            <div className="pill star-pill" title="모은 별"><span className="spin-star"><Ico e="⭐" /></span> {state.stars}</div>
            <div className="pill stage-pill" title="성장 단계"><Ico e={stage.emoji} /> {stage.lv}단계</div>
          </>
        )}
      </div>
      <div className="topbar-right">
        <button className="mode-btn" onClick={() => { play('tap'); go('mode'); }} aria-label="어린이 모드와 수면 모드 바꾸기" title={adult ? '지금은 수면 모드예요. 누르면 모드를 바꿀 수 있어요' : '지금은 어린이 모드예요. 누르면 모드를 바꿀 수 있어요'}>
          <span aria-hidden="true">⇄</span> 모드<span className="mb-long"> 바꾸기</span>
        </button>
        <button className="icon-btn" onClick={() => { unlockAudio(); play('tap'); setOpen(true); }} aria-label="소리 설정">
          {adult ? <Icon name={state.settings.muted ? 'pause' : 'wave'} /> : <Ico e={state.settings.muted ? '🔇' : '🔊'} />}
        </button>
      </div>
      {open && <SoundPanel onClose={() => setOpen(false)} />}
    </header>
  );
}

function Toggle({ label, emoji, on, onChange }) {
  return (
    <button className={`toggle ${on ? 'on' : ''}`} onClick={() => onChange(!on)} aria-pressed={on}>
      <span className="toggle-emoji"><Ico e={emoji} /></span>
      <span className="toggle-label">{label}</span>
      <span className="toggle-switch"><span /></span>
    </button>
  );
}

function SoundPanel({ onClose }) {
  const { state, setSettings, resetAll } = useGame();
  const s = state.settings;
  const [confirmReset, setConfirmReset] = useState(0);
  return (
    <Modal onClose={onClose} title="🔊 소리 설정">
      <div className="sound-panel">
        <button className={`big-mute ${s.muted ? 'muted' : ''}`} onClick={() => setSettings({ muted: !s.muted })}>
          <IconText text={s.muted ? '🔇 소리 꺼짐 (눌러서 켜기)' : '🔊 소리 켜짐 (눌러서 끄기)'} />
        </button>
        <label className="volume">
          <span><Ico e="🔈" /></span>
          <input type="range" min="0" max="1" step="0.05" value={s.volume}
            onChange={(e) => setSettings({ volume: Number(e.target.value) })}
            onPointerUp={() => play('pop')} aria-label="소리 크기" />
          <span><Ico e="🔊" /></span>
        </label>
        <Toggle emoji="🎵" label="배경 음악" on={s.music} onChange={(v) => setSettings({ music: v })} />
        <Toggle emoji="✨" label="효과음" on={s.sfx} onChange={(v) => { setSettings({ sfx: v }); }} />
        {canSpeak() && <Toggle emoji="🗣️" label="글 자동으로 읽어주기" on={s.voice} onChange={(v) => setSettings({ voice: v, voiceTouched: true })} />}
        <details className="parents">
          <summary><Ico e="👪" /> 보호자 안내</summary>
          <p>이 게임은 회원가입이나 개인정보를 받지 않아요. 진행 기록은 이 기기의 브라우저에만 저장돼요.</p>
          {confirmReset === 0 && <button className="btn ghost small" onClick={() => setConfirmReset(1)}>기록 처음부터 다시 하기</button>}
          {confirmReset === 1 && (
            <div className="reset-confirm">
              <p>외계인, 행성, 별이 모두 지워지고 되돌릴 수 없어요. 정말 지울까요?</p>
              <button className="btn small" onClick={() => setConfirmReset(0)}>아니요</button>
              <button className="btn ghost small" onClick={() => { resetAll(); setConfirmReset(0); onClose(); }}>네, 지울래요</button>
            </div>
          )}
        </details>
      </div>
    </Modal>
  );
}

// ───────── 하단 메뉴 ─────────
// 어린이 모드 아래 메뉴 아이콘 (흰 실루엣 그림을 글자색으로 칠해서 써요)
const NAV_ICONS = import.meta.glob('../assets/nav/*.png', { eager: true, import: 'default' });
const navIcon = (id) => NAV_ICONS[`../assets/nav/${id}.png`];

export const NAV_ITEMS = [
  { id: 'home', emoji: '🏠', label: '홈' },
  { id: 'create', emoji: '🎨', label: '만들기' },
  { id: 'alien', emoji: '👽', label: '내 친구' },
  { id: 'planet', emoji: '🪐', label: '내 행성' },
  { id: 'adventure', emoji: '🔦', label: '밤 모험' },
  { id: 'bedtime', emoji: '🌙', label: '잠자리' },
  { id: 'collection', emoji: '🎁', label: '보물함' },
];

export const ADULT_NAV = [
  { id: 'a-home', icon: 'home', label: '밤 공간' },
  { id: 'a-talk', icon: 'chat', label: '대화' },
  { id: 'a-sound', icon: 'wave', label: '사운드' },
  { id: 'a-mind', icon: 'sparkle', label: '생각 비우기' },
  { id: 'a-journal', icon: 'book', label: '감정 기록' },
  { id: 'a-timer', icon: 'timer', label: '수면 타이머' },
];

const SECTION_OF = {
  shadow: 'adventure', shadowStudio: 'adventure', sounds: 'adventure',
  routine: 'bedtime', lullaby: 'bedtime', story: 'bedtime',
};

export function NavBar({ screen, go, mode }) {
  const current = SECTION_OF[screen] || screen;
  if (mode === 'select') return null;
  if (mode === 'adult') {
    return (
      <nav className="navbar" aria-label="메뉴">
        {ADULT_NAV.map((n) => (
          <button key={n.id} className={`nav-btn ${current === n.id ? 'active' : ''}`}
            onClick={() => go(n.id)} aria-current={current === n.id ? 'page' : undefined}>
            <span className="nav-emoji"><Icon name={n.icon} /></span>
            <span className="nav-label">{n.label}</span>
          </button>
        ))}
      </nav>
    );
  }
  return (
    <nav className="navbar" aria-label="메뉴">
      {NAV_ITEMS.map((n) => (
        <button key={n.id} className={`nav-btn ${current === n.id ? 'active' : ''}`}
          onClick={() => { play('tap'); go(n.id); }} aria-current={current === n.id ? 'page' : undefined}>
          {navIcon(n.id)
            ? <span className="nav-emoji nav-icon" aria-hidden="true" style={{ WebkitMaskImage: `url(${navIcon(n.id)})`, maskImage: `url(${navIcon(n.id)})` }} />
            : <span className="nav-emoji">{n.emoji}</span>}
          <span className="nav-label">{n.label}</span>
        </button>
      ))}
    </nav>
  );
}

// ───────── 모달 ─────────
export function Modal({ title, children, onClose, className = '' }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="modal-back" onClick={onClose}>
      <div className={`modal ${className}`} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        {onClose && <button className="modal-x" onClick={onClose} aria-label="닫기"><Ico e="✕" /></button>}
        {title && <h2 className="modal-title">{typeof title === 'string' ? <IconText text={title} /> : title}</h2>}
        {children}
      </div>
    </div>
  );
}

// ───────── 보상 알림 ─────────
export function Toasts() {
  const { toasts } = useGame();
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => <div key={t.id} className="toast"><span><Ico e={t.emoji} /></span> <IconText text={t.text} /></div>)}
    </div>
  );
}

export function LevelUpModal() {
  const { levelUp, closeLevelUp, state } = useGame();
  if (!levelUp) return null;
  return (
    <Modal onClose={closeLevelUp} className="levelup">
      <Burst count={16} />
      <div className="levelup-emoji"><Ico e={levelUp.emoji} /></div>
      <h2>{josa(state.alien.name, '이/가')} 자랐어요!</h2>
      <p className="levelup-stage">{levelUp.lv}단계 · {levelUp.name}</p>
      <p>{levelUp.desc}</p>
      <ul className="reward-list">{levelUp.rewards.map((r) => <li key={r}><Ico e="🎁" /> {r}</li>)}</ul>
      <button className="btn primary" onClick={closeLevelUp}>야호! 고마워 <Ico e="💜" /></button>
    </Modal>
  );
}

// ───────── 반짝이 파티클 ─────────
export function Burst({ count = 10, emojis = ['⭐', '✨', '💫', '🌟'], className = '' }) {
  const parts = useMemo(() => Array.from({ length: count }, (_, i) => ({
    i, e: emojis[i % emojis.length], a: (360 / count) * i + Math.random() * 20, d: 70 + Math.random() * 90, s: 0.8 + Math.random() * 0.8,
  })), [count]);
  return (
    <div className={`burst ${className}`} aria-hidden="true">
      {parts.map((p) => (
        <span key={p.i} style={{ '--a': `${p.a}deg`, '--d': `${p.d}px`, fontSize: `${p.s}rem` }} className={`fx-ico fx-${p.i % 4}`}><Ico e={p.e} /></span>
      ))}
    </div>
  );
}

// ───────── 말풍선 (읽어주기 버튼 포함) ─────────
export function Bubble({ text, name, className = '' }) {
  useEffect(() => { if (text) speak(text); }, [text]);
  if (!text) return null;
  return (
    <div className={`bubble ${className}`} key={text}>
      {name && <div className="bubble-name">{name}</div>}
      <p><IconText text={text} /></p>
      {canSpeak() && <button className="read-btn" onClick={(e) => { e.stopPropagation(); speak(text, true); }} aria-label="읽어 주기"><Ico e="🔈" /></button>}
    </div>
  );
}

export function ScreenTitle({ emoji, title, sub }) {
  return (
    <div className="screen-title">
      <h1><span className="title-emoji"><Ico e={emoji} /></span> {title}</h1>
      {sub && <p>{sub}</p>}
    </div>
  );
}

export function StageBar() {
  const { state, stage } = useGame();
  const next = STAGES.find((s) => s.lv === stage.lv + 1);
  const pct = next ? Math.min(100, ((state.totalStars - stage.need) / (next.need - stage.need)) * 100) : 100;
  return (
    <div className="stagebar">
      <div className="stagebar-steps">
        {STAGES.map((s) => (
          <div key={s.lv} className={`stage-step ${s.lv <= stage.lv ? 'done' : ''} ${s.lv === stage.lv ? 'now' : ''}`}>
            <span><Ico e={s.emoji} /></span><small>{s.name}</small>
          </div>
        ))}
      </div>
      <div className="progress"><div style={{ width: `${pct}%` }} /></div>
      <p className="stagebar-hint">
        {next ? `별을 ${next.need - state.totalStars}개 더 모으면 "${next.name}" 단계가 돼요!` : <IconText text="최고 단계! 멋진 밤의 수호자예요 🛡️" />}
      </p>
    </div>
  );
}
