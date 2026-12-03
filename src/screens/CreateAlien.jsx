import { useState } from 'react';
import Alien from '../components/Alien.jsx';
import { Burst, Modal, ScreenTitle } from '../components/UI.jsx';
import { useGame } from '../state/GameContext.jsx';
import {
  COLORS, BODIES, EYES, MOUTHS, ANTENNAS, WINGS, HORNS, ACCESSORIES,
  PERSONALITIES, ABILITIES, NAME_SUGGESTIONS,
} from '../data/alienParts.js';
import { play } from '../audio/sound.js';
import { pick, josa } from '../utils/text.js';

const TABS = [
  { id: 'shape', emoji: '🎨', label: '색·모양' },
  { id: 'face', emoji: '👀', label: '얼굴' },
  { id: 'deco', emoji: '🦄', label: '꾸미기' },
  { id: 'heart', emoji: '💖', label: '마음' },
  { id: 'name', emoji: '🏷️', label: '이름' },
];

const SECTIONS = {
  shape: [
    { key: 'color', title: '몸 색깔', items: COLORS, swatch: true, cat: 'color' },
    { key: 'body', title: '머리·몸 모양', items: BODIES },
  ],
  face: [
    { key: 'eyes', title: '눈 모양', items: EYES, cat: 'eyes', zoom: true },
    { key: 'mouth', title: '입 모양', items: MOUTHS, zoom: true },
  ],
  deco: [
    { key: 'antenna', title: '안테나', items: ANTENNAS },
    { key: 'wings', title: '날개', items: WINGS },
    { key: 'horns', title: '뿔', items: HORNS },
    { key: 'accessory', title: '액세서리', items: ACCESSORIES, cat: 'accessory' },
  ],
};

function lockText(item) {
  if (item.unlock?.stage) return `${item.unlock.stage}단계가 되면 열려요!`;
  if (item.unlock?.price) return `보물함에서 별 ${item.unlock.price}개로 열 수 있어요!`;
  return '';
}

export default function CreateAlien({ go }) {
  const { state, stage, update, earnStars, isUnlocked, toast } = useGame();
  const [draft, setDraft] = useState(() => ({ ...state.alien }));
  const [tab, setTab] = useState('shape');
  const [done, setDone] = useState(false);
  const [mood, setMood] = useState('normal');

  const set = (key, value) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setMood('happy');
    setTimeout(() => setMood('normal'), 600);
  };

  const choose = (section, item) => {
    if (section.cat && !isUnlocked(section.cat, item)) {
      play('soft');
      toast(lockText(item), '🔒');
      return;
    }
    play('select');
    set(section.key, item.id);
  };

  const randomize = () => {
    play('magic');
    const free = (list, cat) => list.filter((i) => !cat || isUnlocked(cat, i));
    setDraft((d) => ({
      ...d,
      color: pick(free(COLORS, 'color')).id,
      body: pick(BODIES).id,
      eyes: pick(free(EYES, 'eyes')).id,
      mouth: pick(MOUTHS).id,
      antenna: pick(ANTENNAS).id,
      wings: pick(WINGS).id,
      horns: pick(HORNS).id,
      accessory: pick(free(ACCESSORIES, 'accessory')).id,
    }));
    setMood('surprised');
    setTimeout(() => setMood('happy'), 500);
    setTimeout(() => setMood('normal'), 1300);
  };

  const finish = () => {
    const name = (draft.name || '').trim() || pick(NAME_SUGGESTIONS);
    const first = !state.alienCreated;
    update({ alien: { ...draft, name }, alienCreated: true });
    setDraft((d) => ({ ...d, name }));
    play('success');
    setDone(true);
    if (first) setTimeout(() => earnStars(3, '외계인 친구 탄생!'), 500);
  };

  const tabIndex = TABS.findIndex((t) => t.id === tab);

  return (
    <div className="create">
      <ScreenTitle emoji="🎨" title="나만의 외계인 만들기" sub="마음에 드는 걸 콕콕 눌러 봐!" />

      <div className="create-layout">
        <div className="create-preview card">
          <div className="preview-glow" />
          <Alien alien={draft} stage={stage.lv} mood={mood} size={210} className="float" />
          <div className="preview-name">{draft.name || '이름을 지어 줘!'}</div>
          <div className="preview-tags">
            <span>{PERSONALITIES.find((p) => p.id === draft.personality)?.emoji} {PERSONALITIES.find((p) => p.id === draft.personality)?.name}</span>
            <span>{ABILITIES.find((a) => a.id === draft.ability)?.emoji} {ABILITIES.find((a) => a.id === draft.ability)?.name}</span>
          </div>
          <button className="btn ghost" onClick={randomize}>🎲 깜짝 변신!</button>
        </div>

        <div className="create-panel card">
          <div className="tabs" role="tablist">
            {TABS.map((t) => (
              <button key={t.id} role="tab" aria-selected={tab === t.id} className={`tab ${tab === t.id ? 'active' : ''}`}
                onClick={() => { play('tap'); setTab(t.id); }}>
                <span>{t.emoji}</span>{t.label}
              </button>
            ))}
          </div>

          <div className="tab-body">
            {SECTIONS[tab]?.map((section) => (
              <div key={section.key} className="option-section">
                <h3>{section.title}</h3>
                <div className={`options ${section.swatch ? 'swatches' : ''}`}>
                  {section.items.map((item) => {
                    const locked = section.cat && !isUnlocked(section.cat, item);
                    const selected = draft[section.key] === item.id;
                    return (
                      <button key={item.id} className={`option ${selected ? 'selected' : ''} ${locked ? 'locked' : ''}`}
                        onClick={() => choose(section, item)} aria-pressed={selected} aria-label={item.name}>
                        {section.swatch ? (
                          <span className="swatch" style={{ background: item.gradient ? `linear-gradient(135deg, ${item.gradient.join(',')})` : item.main }} />
                        ) : (
                          <span className={`thumb ${section.zoom ? 'zoom' : ''}`}>
                            <Alien alien={{ ...draft, [section.key]: item.id }} stage={1} size={section.zoom ? 120 : 70} idle={false} still />
                          </span>
                        )}
                        <span className="option-name">{item.name}</span>
                        {locked && <span className="lock">🔒</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {tab === 'heart' && (
              <>
                <div className="option-section">
                  <h3>어떤 성격의 친구일까?</h3>
                  <div className="choice-cards">
                    {PERSONALITIES.map((p) => (
                      <button key={p.id} className={`choice-card ${draft.personality === p.id ? 'selected' : ''}`} onClick={() => { play('select'); set('personality', p.id); }}>
                        <span className="cc-emoji">{p.emoji}</span>
                        <b>{p.name}</b>
                        <small>{p.desc}</small>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="option-section">
                  <h3>어떤 특별한 능력이 있을까?</h3>
                  <div className="choice-cards">
                    {ABILITIES.map((a) => (
                      <button key={a.id} className={`choice-card ${draft.ability === a.id ? 'selected' : ''}`} onClick={() => { play('magic'); set('ability', a.id); }}>
                        <span className="cc-emoji">{a.emoji}</span>
                        <b>{a.name}</b>
                        <small>{a.desc}</small>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {tab === 'name' && (
              <div className="option-section name-section">
                <h3>내 친구의 이름은?</h3>
                <input className="name-input" value={draft.name} maxLength={8} placeholder="이름 쓰기"
                  onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} aria-label="외계인 이름" />
                <p className="hint">글쓰기가 어려우면 아래 이름을 눌러 봐!</p>
                <div className="chips">
                  {NAME_SUGGESTIONS.map((n) => (
                    <button key={n} className={`chip ${draft.name === n ? 'selected' : ''}`} onClick={() => { play('pop'); set('name', n); }}>{n}</button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="create-footer">
            {tabIndex > 0 && <button className="btn ghost" onClick={() => { play('tap'); setTab(TABS[tabIndex - 1].id); }}>◀ 이전</button>}
            {tabIndex < TABS.length - 1
              ? <button className="btn secondary" onClick={() => { play('tap'); setTab(TABS[tabIndex + 1].id); }}>다음 ▶</button>
              : <span />}
            <button className="btn primary" onClick={finish}>✨ 외계인 완성하기</button>
          </div>
        </div>
      </div>

      {done && (
        <Modal onClose={() => setDone(false)} className="celebrate">
          <Burst count={18} emojis={['⭐', '💜', '✨', '🌙']} />
          <Alien alien={{ ...state.alien }} stage={stage.lv} mood="happy" size={170} wave />
          <h2>{josa(state.alien.name, '이/가')} 태어났어요!</h2>
          <p>"{PERSONALITIES.find((p) => p.id === state.alien.personality)?.hello}"</p>
          <div className="modal-actions">
            <button className="btn primary" onClick={() => go('alien')}>💬 친구랑 이야기하기</button>
            <button className="btn secondary" onClick={() => go('planet')}>🪐 행성 꾸미러 가기</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
