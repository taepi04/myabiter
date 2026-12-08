import { useState } from 'react';
import Alien from '../components/Alien.jsx';
import PlanetObject from '../components/PlanetObjects.jsx';
import { Burst, Modal, ScreenTitle, StageBar } from '../components/UI.jsx';
import { useGame, getCatalog } from '../state/GameContext.jsx';
import { SHADOWS, NIGHT_SOUNDS } from '../data/adventure.js';
import { STORIES } from '../data/stories.js';
import { play } from '../audio/sound.js';
import { Ico } from '../components/Ico.jsx';

function ItemPreview({ category, item, alien }) {
  switch (category) {
    case 'color':
      return <span className="swatch big" style={{ background: item.gradient ? `linear-gradient(135deg, ${item.gradient.join(',')})` : item.main }} />;
    case 'eyes':
    case 'wings':
    case 'accessory':
      return <span className={`thumb ${category === 'eyes' ? 'zoom' : ''}`}><Alien alien={{ ...alien, [category]: item.id }} size={category === 'eyes' ? 170 : 70} idle={false} still /></span>;
    case 'object':
      return <span className="thumb obj"><PlanetObject type={item.id} /></span>;
    case 'background':
      return <span className="swatch big rect" style={{ background: `linear-gradient(180deg, ${item.colors.join(',')})` }} />;
    default:
      return null;
  }
}

export default function Collection({ go }) {
  const { state, stage, isUnlocked, buy, toast } = useGame();
  const [bought, setBought] = useState(null);
  const p = state.progress;
  const totalEndings = STORIES.reduce((n, s) => n + Object.values(s.nodes).filter((x) => x.end).length, 0);

  const tryBuy = (category, item) => {
    if (buy(category, item)) {
      play('levelUp');
      setBought(item);
    } else {
      play('soft');
      toast(`별이 ${item.unlock.price - state.stars}개 더 있으면 열 수 있어요! 미션을 하며 모아 봐요`, '⭐');
    }
  };

  const stats = [
    { emoji: '💬', label: '나눈 이야기', value: p.chats },
    { emoji: '🔦', label: '찾은 그림자', value: `${p.shadowsFound.length}/${SHADOWS.length}` },
    { emoji: '👂', label: '찾은 소리', value: `${p.soundsFound.length}/${NIGHT_SOUNDS.length}` },
    { emoji: '📖', label: '이야기 결말', value: `${p.storyEndings.length}/${totalEndings}` },
    { emoji: '🌙', label: '잠자리 미션', value: `${p.routinesCompleted}번` },
  ];

  return (
    <div className="collection">
      <ScreenTitle emoji="🎁" title="나의 보물함" sub="모은 별로 새로운 보물을 열 수 있어요!" />

      <div className="collection-top">
        <div className="card star-bank">
          <div className="bank-star"><Ico e="⭐" /></div>
          <div>
            <div className="bank-num">{state.stars}</div>
            <small>지금 가진 별</small>
          </div>
          <div className="bank-total">지금까지 모은 별 <b>{state.totalStars}</b>개</div>
        </div>
        <div className="card">
          <h3><Ico e={stage.emoji} /> {state.alien.name}의 성장 · {stage.name}</h3>
          <StageBar />
        </div>
      </div>

      <div className="stats">
        {stats.map((s) => (
          <div key={s.label} className="stat card"><span><Ico e={s.emoji} /></span><b>{s.value}</b><small>{s.label}</small></div>
        ))}
      </div>

      {getCatalog().map((group) => (
        <div key={group.category} className="card catalog">
          <h3>{group.title}</h3>
          <div className="catalog-grid">
            {group.items.map((item) => {
              const open = isUnlocked(group.category, item);
              return (
                <div key={item.id} className={`catalog-item ${open ? 'open' : 'locked'}`}>
                  <ItemPreview category={group.category} item={item} alien={state.alien} />
                  <span className="ci-name">{item.name}</span>
                  {open ? (
                    <span className="ci-tag ok"><Ico e="✔" /> 가지고 있어요</span>
                  ) : item.unlock?.price ? (
                    <button className="btn small buy" onClick={() => tryBuy(group.category, item)}><Ico e="⭐" /> {item.unlock.price}개로 열기</button>
                  ) : (
                    <span className="ci-tag"><Ico e="🔒" /> {item.unlock.stage}단계에 열려요</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}

      <div className="card">
        <h3><Ico e="🔦" /> 그림자 도감</h3>
        <div className="dex">
          {SHADOWS.map((s) => (
            <div key={s.id} className={`dex-item ${p.shadowsFound.includes(s.id) ? '' : 'unknown'}`}>
              <span className={p.shadowsFound.includes(s.id) ? '' : 'is-shadow'}><Ico e={p.shadowsFound.includes(s.id) ? s.cute : s.shadow} /></span>
              <small>{p.shadowsFound.includes(s.id) ? s.name : '???'}</small>
            </div>
          ))}
        </div>
        <button className="btn ghost small" onClick={() => go('shadow')}>그림자 찾으러 가기 <Ico e="▶" /></button>
      </div>

      {bought && (
        <Modal onClose={() => setBought(null)} className="celebrate">
          <Burst count={14} />
          <div className="levelup-emoji"><Ico e="🎁" /></div>
          <h2>"{bought.name}" 열었어요!</h2>
          <p>이제 꾸미기에서 쓸 수 있어요.</p>
          <div className="modal-actions">
            <button className="btn primary" onClick={() => setBought(null)}>좋아요!</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
