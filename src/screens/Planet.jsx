import { useEffect, useRef, useState } from 'react';
import Alien from '../components/Alien.jsx';
import PlanetObject, { OBJECT_EFFECTS } from '../components/PlanetObjects.jsx';
import { Burst, Modal, ScreenTitle } from '../components/UI.jsx';
import { StarRating } from '../components/StarRating.jsx';
import { useGame } from '../state/GameContext.jsx';
import { PLANET_OBJECTS, BACKGROUNDS, PLANET_ART, bgStyle, findObject } from '../data/planetObjects.js';
import { savePlanetImage } from '../utils/planetSnapshot.js';
import { play } from '../audio/sound.js';
import { pick, uid } from '../utils/text.js';
import { IconText, Ico } from '../components/Ico.jsx';

const BASE_SIZE = { lake: 22, rainbow: 22, cloudBed: 16, moonHouse: 17, starTree: 16 };
const MAX_ITEMS = 40;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// 별점에 따라 외계인이 하는 말
const RATING_LINES = {
  1: '앗, 아직 아쉽구나! 같이 더 꾸며 보자!',
  2: '조금 더 꾸미면 훨씬 예뻐질 거야!',
  3: '괜찮은 행성이야! 뭘 더 놓아 볼까?',
  4: '우와, 정말 멋진 행성이야!',
  5: '최고! 우리 행성이 우주에서 제일 좋아! ✨',
};
const PLANET_LINES = ['우리 행성 최고야!', '여기 너무 포근해~', '같이 산책하자!', '반짝반짝 예쁘다!', '다음엔 뭘 놓을까?'];

function lockText(item) {
  if (item.unlock?.stage) return `${item.name}: 외계인이 ${item.unlock.stage}단계가 되면 열려요!`;
  return `${item.name}: 보물함에서 별 ${item.unlock.price}개로 열 수 있어요!`;
}

export default function Planet() {
  const { state, stage, update, earnStars, isUnlocked, toast, setProgress } = useGame();
  const [items, setItems] = useState(state.planet.items);
  const [alienPos, setAlienPos] = useState(state.planet.alienPos);
  const [facing, setFacing] = useState(1);
  const [selected, setSelected] = useState(null);
  const [effects, setEffects] = useState([]);
  const [tapped, setTapped] = useState({});
  const [ghost, setGhost] = useState(null);
  const [alienLine, setAlienLine] = useState('');
  const [alienMood, setAlienMood] = useState('normal');
  const [mapW, setMapW] = useState(600);
  const [confirmClear, setConfirmClear] = useState(false);
  const mapRef = useRef(null);
  const drag = useRef(null);
  const saveTimer = useRef();

  // 자동 저장 (끄는 중이 아닐 때)
  useEffect(() => {
    if (drag.current) return;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => update((s) => ({ planet: { ...s.planet, items, alienPos } })), 200);
  }, [items, alienPos, update]);

  useEffect(() => {
    const el = mapRef.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(() => setMapW(el.clientWidth));
    ro.observe(el);
    setMapW(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  const toPct = (cx, cy) => {
    const r = mapRef.current.getBoundingClientRect();
    return { x: ((cx - r.left) / r.width) * 100, y: ((cy - r.top) / r.height) * 100, inside: cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom };
  };

  const addItem = (type, x, y) => {
    if (items.length >= MAX_ITEMS) { toast('행성이 꽉 찼어요! 몇 개를 치워 볼까?', '🪐'); return; }
    const item = { id: uid(), type, x: clamp(x, 5, 95), y: clamp(y, 18, 97), scale: 1 };
    setItems((list) => [...list, item]);
    setSelected(item.id);
    play('pop');
    spawnEffect(item.x, item.y - 10, ['✨', '⭐']);
  };

  const spawnEffect = (x, y, emojis, fall = false) => {
    const key = uid();
    setEffects((e) => [...e, { key, x, y, emojis, fall }]);
    setTimeout(() => setEffects((e) => e.filter((f) => f.key !== key)), 1700);
  };

  // 팔레트에서 끌어다 놓기 (짧게 누르면 행성 가운데쯤에 바로 놓여요)
  const startNew = (e, obj) => {
    if (!isUnlocked('object', obj)) { play('soft'); toast(lockText(obj), '🔒'); return; }
    e.preventDefault();
    const start = { x: e.clientX, y: e.clientY };
    let moved = false;
    setGhost({ type: obj.id, x: e.clientX, y: e.clientY });
    const move = (ev) => {
      if (Math.hypot(ev.clientX - start.x, ev.clientY - start.y) > 8) moved = true;
      setGhost({ type: obj.id, x: ev.clientX, y: ev.clientY });
    };
    const up = (ev) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      setGhost(null);
      if (!mapRef.current) return;
      if (!moved) { addItem(obj.id, 20 + Math.random() * 60, 60 + Math.random() * 30); return; }
      const p = toPct(ev.clientX, ev.clientY);
      if (p.inside) addItem(obj.id, p.x, p.y + 4);
      else play('soft');
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };

  // 놓인 장식 옮기기 / 누르기
  const itemDown = (e, item) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const p = toPct(e.clientX, e.clientY);
    drag.current = { id: item.id, sx: e.clientX, sy: e.clientY, ox: item.x - p.x, oy: item.y - p.y, moved: false };
    setSelected(item.id);
  };
  const itemMove = (e) => {
    const d = drag.current;
    if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 7) return;
    d.moved = true;
    const p = toPct(e.clientX, e.clientY);
    setItems((list) => list.map((it) => (it.id === d.id ? { ...it, x: clamp(p.x + d.ox, 3, 97), y: clamp(p.y + d.oy, 15, 98) } : it)));
  };
  const itemUp = (item) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (d.moved) { play('drop'); setItems((list) => [...list]); return; }
    tapItem(item);
  };

  const tapItem = (item) => {
    const fx = OBJECT_EFFECTS[item.type] || { emojis: ['✨'], sound: 'pop' };
    play(fx.sound);
    const obj = findObject(item.type);
    if (obj) toast(obj.tapText, '✨');
    spawnEffect(item.x, item.y - 14 * item.scale, fx.emojis, fx.fall);
    setTapped((t) => ({ ...t, [item.id]: Date.now() }));
    setTimeout(() => setTapped((t) => { const n = { ...t }; delete n[item.id]; return n; }), 1000);
    if (fx.toggle) setItems((list) => list.map((it) => (it.id === item.id ? { ...it, lit: !it.lit } : it)));
    const taps = (state.progress.planetTaps || 0) + 1;
    setProgress(() => ({ planetTaps: taps }));
    if (taps % 12 === 0) setTimeout(() => earnStars(1, '행성 친구들이 신났어!'), 600);
  };

  const mapDown = (e) => {
    if (e.target.closest('.planet-item, .planet-alien, .item-toolbar')) return;
    setSelected(null);
    const p = toPct(e.clientX, e.clientY);
    const target = { x: clamp(p.x, 8, 92), y: clamp(p.y, 50, 95) };
    setFacing(target.x < alienPos.x ? -1 : 1);
    setAlienPos(target);
    play('tap');
  };

  const tapAlien = (e) => {
    e.stopPropagation();
    play('giggle');
    setAlienMood('happy');
    setAlienLine(pick(PLANET_LINES));
    spawnEffect(alienPos.x, alienPos.y - 18, ['💜', '✨']);
    setTimeout(() => setAlienMood('normal'), 1300);
    setTimeout(() => setAlienLine(''), 2600);
  };

  const sel = items.find((i) => i.id === selected);
  const changeSel = (patch) => setItems((list) => list.map((it) => (it.id === selected ? { ...it, ...patch(it) } : it)));

  const save = () => {
    update((s) => ({ planet: { ...s.planet, items, alienPos } }));
    play('success');
    toast('행성을 저장했어요! 그림 파일도 내려받아요', '💾');
    // 꾸민 행성을 그림(PNG)으로도 저장해요
    const theme = BACKGROUNDS.find((b) => b.id === state.planet.background) || BACKGROUNDS[0];
    if (mapRef.current) {
      savePlanetImage({
        map: mapRef.current, bgImage: theme.image, groundImage: PLANET_ART, items,
        alien: state.alien, stage: stage.lv, facing, fileName: `${state.alien.name || '나'}의 행성`,
      }).catch(() => toast('그림 파일을 만들지 못했어요', '😟'));
    }
    if (!state.progress.planetSaved) {
      setProgress(() => ({ planetSaved: true }));
      setTimeout(() => earnStars(2, '첫 행성 완성!'), 700);
    }
  };

  const rating = state.planet.rating || 0;
  const rate = (n) => {
    play(n >= 4 ? 'magic' : 'pop');
    update((s) => ({ planet: { ...s.planet, rating: n } }));
  };

  const setBg = (bg) => {
    if (!isUnlocked('background', bg)) { play('soft'); toast(lockText(bg), '🔒'); return; }
    play('magic');
    update((s) => ({ planet: { ...s.planet, background: bg.id } }));
  };

  const alienSize = clamp(mapW * 0.16, 70, 150);

  return (
    <div className="planet-screen">
      <ScreenTitle emoji="🪐" title={`${state.alien.name}의 행성`} sub="장식을 끌어다 놓거나 톡 눌러서 꾸며 봐! 놓은 장식을 누르면 신기한 일이 생겨요." />

      <div className="planet-layout">
      <div className="planet-main">
      <div className={`planet-map card ${ghost ? 'dropping' : ''}`} ref={mapRef} onPointerDown={mapDown}
        style={bgStyle(BACKGROUNDS.find((b) => b.id === state.planet.background) || BACKGROUNDS[0])}>
        <div className="planet-ground art" style={{ backgroundImage: `url(${PLANET_ART})` }} />
        {items.filter((it) => it.lit && OBJECT_EFFECTS[it.type]?.light).map((it) => (
          <div key={`l-${it.id}`} className="light-pool" style={{ left: `${it.x}%`, top: `${it.y - 8}%` }} />
        ))}

        {items.map((it) => {
          const base = BASE_SIZE[it.type] || 13;
          return (
            <div key={it.id}
              className={`planet-item ${selected === it.id ? 'selected' : ''} ${tapped[it.id] ? `tapped tap-${it.type}` : ''}`}
              style={{ left: `${it.x}%`, top: `${it.y}%`, width: `${base * it.scale}%`, zIndex: Math.round(it.y) + 10 }}
              onPointerDown={(e) => itemDown(e, it)} onPointerMove={itemMove} onPointerUp={() => itemUp(it)} onPointerCancel={() => { drag.current = null; }}
              role="button" aria-label={findObject(it.type)?.name}>
              <div className="item-inner" style={{ transform: it.flip ? 'scaleX(-1)' : undefined }}>
                <PlanetObject type={it.type} lit={it.lit} />
              </div>
            </div>
          );
        })}

        <div className="planet-alien" style={{ left: `${alienPos.x}%`, top: `${alienPos.y}%`, zIndex: Math.round(alienPos.y) + 11 }} onPointerDown={tapAlien}>
          {alienLine && <div className="mini-bubble">{alienLine}</div>}
          <div style={{ transform: `scaleX(${facing})` }} className="walker">
            <Alien alien={state.alien} stage={stage.lv} size={alienSize} mood={alienMood} />
          </div>
        </div>

        {effects.map((f) => (
          <div key={f.key} className={`fx ${f.fall ? 'fx-fall' : ''}`} style={{ left: `${f.x}%`, top: `${f.y}%` }}>
            <Burst count={f.fall ? 8 : 9} emojis={f.emojis} className={f.fall ? 'falling' : ''} />
          </div>
        ))}

        {sel && (
          <div className="item-toolbar" onPointerDown={(e) => e.stopPropagation()}>
            <span className="tb-name"><span className="tb-thumb"><PlanetObject type={sel.type} /></span>{findObject(sel.type)?.name}</span>
            <button className="btn round" onClick={() => { play('tap'); changeSel((it) => ({ scale: clamp(+(it.scale - 0.2).toFixed(1), 0.5, 2.2) })); }} aria-label="작게"><Ico e="➖" /></button>
            <button className="btn round" onClick={() => { play('tap'); changeSel((it) => ({ scale: clamp(+(it.scale + 0.2).toFixed(1), 0.5, 2.2) })); }} aria-label="크게"><Ico e="➕" /></button>
            <button className="btn round" onClick={() => { play('tap'); changeSel((it) => ({ flip: !it.flip })); }} aria-label="뒤집기"><Ico e="↔️" /></button>
            <button className="btn round danger" onClick={() => { play('whoosh'); setItems((l) => l.filter((it) => it.id !== selected)); setSelected(null); }} aria-label="치우기"><Ico e="🗑️" /></button>
            <button className="btn small" onClick={() => setSelected(null)}>완료 <Ico e="✔" /></button>
          </div>
        )}
        {items.length === 0 && <div className="planet-empty">장식 상자에서 골라 행성에 놓아 봐요!</div>}
      </div>

      <div className="card rating-card under-map">
        <h3>행성이 맘에 드시나요?</h3>
        <StarRating value={rating} onValueChange={rate} size={28} label="내 행성 별점" />
        <p className="rating-line" aria-live="polite">{rating ? <IconText text={RATING_LINES[rating]} /> : '별을 눌러 내 행성에 별점을 줘 봐요!'}</p>
      </div>

      </div>

      <div className="planet-side">
      <div className="card palette-card">
        <div className="planet-actions">
          <button className="btn primary" onClick={save}><Ico e="💾" /> 행성 저장하기</button>
          <button className="btn ghost small" onClick={() => setConfirmClear(true)} disabled={!items.length}><Ico e="🧹" /> 모두 치우기</button>
        </div>
        <h3><Ico e="🧺" /> 장식 상자 <small>(끌어다 놓거나 톡 누르기)</small></h3>
        <div className="palette">
          {PLANET_OBJECTS.map((obj) => {
            const locked = !isUnlocked('object', obj);
            return (
              <button key={obj.id} className={`palette-item ${locked ? 'locked' : ''}`} onPointerDown={(e) => startNew(e, obj)} aria-label={obj.name}>
                <span className="pal-thumb"><PlanetObject type={obj.id} /></span>
                <span className="pal-name">{obj.name}</span>
                {locked && <span className="lock"><Ico e="🔒" /></span>}
              </button>
            );
          })}
        </div>
        <h3><Ico e="🌌" /> 하늘 바꾸기</h3>
        <div className="bg-row">
          {BACKGROUNDS.map((bg) => (
            <button key={bg.id} className={`bg-btn ${state.planet.background === bg.id ? 'selected' : ''} ${!isUnlocked('background', bg) ? 'locked' : ''}`}
              style={bgStyle(bg)} onClick={() => setBg(bg)}>
              <span>{bg.name}</span>
              {!isUnlocked('background', bg) && <span className="lock"><Ico e="🔒" /></span>}
            </button>
          ))}
        </div>
      </div>

      </div>
      </div>

      {ghost && (
        <div className="drag-ghost" style={{ left: ghost.x, top: ghost.y }}>
          <PlanetObject type={ghost.type} />
        </div>
      )}

      {confirmClear && (
        <Modal onClose={() => setConfirmClear(false)} title="🧹 모두 치울까요?">
          <p>행성에 놓은 장식이 모두 사라져요. 괜찮아요?</p>
          <div className="modal-actions">
            <button className="btn secondary" onClick={() => setConfirmClear(false)}>아니, 그대로 둘래</button>
            <button className="btn ghost" onClick={() => { setItems([]); setSelected(null); setConfirmClear(false); play('whoosh'); }}>응, 치울래</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
