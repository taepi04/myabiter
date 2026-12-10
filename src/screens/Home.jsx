import { useEffect, useRef, useState } from 'react';
import Alien from '../components/Alien.jsx';
import { useGame, STAGES } from '../state/GameContext.jsx';
import { PERSONALITIES } from '../data/alienParts.js';
import { BACKGROUNDS, PLANET_ART } from '../data/planetObjects.js';
import { TAP_LINES } from '../data/dialogues.js';
import { play } from '../audio/sound.js';
import { pick, josa } from '../utils/text.js';
import { Ico } from '../components/Ico.jsx';
import { MISSIONS } from './Bedtime.jsx';

const ART = import.meta.glob('../assets/planet/*.webp', { eager: true, import: 'default' });
const art = (n) => ART[`../assets/planet/${n}.webp`];

// 시안(외계인의 집)에서 정한 위치. m = 모바일 무대(390×480), d = PC 무대(900×780)
// [왼쪽, 위, 칸 너비, 그림 너비]
const STAGE = { m: [390, 480], d: [900, 780] };
const PLACES = [
  { id: 'story', label: '동화의 집', art: 'moonHouse', m: [24, 231, 112, 70], d: [80, 282, 150, 136] },
  { id: 'adventure', label: '밤 모험', art: 'starTree', m: [273, 187, 85, 64], d: [652, 193, 130, 120] },
  { id: 'collection', label: '보물함', art: 'crystal', m: [56, 347, 80, 34], d: [203, 566, 110, 64] },
  { id: 'routine', label: '잠자리', art: 'cloudBed', m: [240, 332, 118, 76], d: [603, 539, 160, 150], hot: true },
];
const TILES = ['#F7D6E0', '#CDE7F7', '#FBE6B4', '#E3DAF7', '#D3F0DF'];

const pos = (p) => ({
  '--mx': `${p.m[0]}px`, '--my': `${p.m[1]}px`, '--mw': `${p.m[2]}px`, '--miw': `${p.m[3]}px`,
  '--dx': `${p.d[0]}px`, '--dy': `${p.d[1]}px`, '--dw': `${p.d[2]}px`, '--diw': `${p.d[3]}px`,
});

// 화면 너비에 맞춰 무대를 줄이거나 키워요
function useStageScale(ref) {
  const [st, setSt] = useState({ desk: false, scale: 1 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const fit = () => {
      const desk = window.matchMedia('(min-width: 1024px)').matches;
      const [w] = desk ? STAGE.d : STAGE.m;
      const scale = Math.min(desk ? 1 : 1.25, el.clientWidth / w);
      setSt((s) => (s.desk === desk && Math.abs(s.scale - scale) < 0.001 ? s : { desk, scale }));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    window.addEventListener('resize', fit);
    return () => { ro.disconnect(); window.removeEventListener('resize', fit); };
  }, [ref]);
  return st;
}

export default function Home({ go }) {
  const { state, stage } = useGame();
  const sceneRef = useRef(null);
  const { desk, scale } = useStageScale(sceneRef);
  const [mood, setMood] = useState('normal');
  const [line, setLine] = useState('');
  const created = state.alienCreated;
  const name = created ? state.alien.name : '외계인 친구';
  const personality = PERSONALITIES.find((p) => p.id === state.alien.personality);
  const theme = BACKGROUNDS.find((b) => b.id === state.planet.background) || BACKGROUNDS[0];
  const done = state.daily.routine;
  const doneCount = MISSIONS.filter((m) => done.includes(m.id)).length;
  const allDone = doneCount === MISSIONS.length;
  const next = STAGES.find((s) => s.lv === stage.lv + 1);
  const pct = next ? Math.min(100, ((state.totalStars - stage.need) / (next.need - stage.need)) * 100) : 100;
  const [sw, sh] = desk ? STAGE.d : STAGE.m;

  const tapAlien = () => {
    play('giggle');
    if (!created) { go('create'); return; }
    setMood('happy');
    setLine(pick([personality?.hello, ...TAP_LINES].filter(Boolean)));
    setTimeout(() => setMood('normal'), 1400);
  };
  const bubble = line || (!created ? '안녕! 나를 눌러서\n너만의 모습으로 꾸며 줘!'
    : allDone ? '오늘 할 일 끝!\n이제 꿈나라로 가자' : '오늘은 구름 침대에서\n자고 싶어!');
  const open = (id) => { play('tap'); go(id); };

  return (
    <div className="kh">
      <section className="kh-scene" ref={sceneRef} aria-label={`${name}의 집`}
        style={{ height: sh * scale, backgroundImage: theme.image ? `url(${theme.image})` : undefined }}>
        <div className="kh-stage" style={{ width: sw, height: sh, transform: `translateX(-50%) scale(${scale})` }}>
          <img className="kh-ground" src={PLANET_ART} alt="" />
          {PLACES.map((p) => (
            <button key={p.id} className="kh-place kh-pos" style={pos(p)} onClick={() => open(p.id)} aria-label={`${p.label}(으)로 가기`}>
              <img src={art(p.art)} alt="" />
              <span className={`kh-tag ${p.hot ? 'hot' : ''}`}>{p.label}</span>
            </button>
          ))}
          <div className="kh-bubble kh-pos" style={pos({ m: [112, 150, 166, 0], d: [340, 236, 220, 0] })}>
            <div className="kh-bubble-in">{bubble}</div>
          </div>
          <div className="kh-shadow kh-pos" style={pos({ m: [150, 376, 90, 0], d: [395, 548, 110, 0] })} />
          <div className="kh-alien kh-pos" style={pos({ m: [113, 199, 175, 0], d: [333, 297, 248, 0] })}>
            <Alien alien={state.alien} stage={stage.lv} mood={mood} size={desk ? 248 : 175} onClick={tapAlien} wave={mood === 'happy'} />
          </div>
        </div>
        <button className="kh-chip" onClick={() => open(created ? 'alien' : 'create')} aria-label={`${name} 보러 가기`}>
          <span className="kh-chip-face"><Ico e={stage.emoji} /></span>
          <span className="kh-chip-text">
            <b>{name} · {stage.lv}단계</b>
            <span className="kh-bar"><span style={{ width: `${pct}%` }} /></span>
          </span>
        </button>
      </section>

      <aside className="kh-sheet" aria-label="오늘 밤 할 일">
        <span className="kh-handle" aria-hidden="true" />
        <div className="kh-head">
          <h1>오늘 밤 할 일</h1>
          <span>{doneCount} / {MISSIONS.length}<span className="kh-m"> · 다 하면 별 5개</span></span>
        </div>
        <p className="kh-desc">다 하면 별 5개를 받고, {josa(name, '이/가')} 한 뼘 더 자라요.</p>
        <div className="kh-segs" style={{ gridTemplateColumns: `repeat(${MISSIONS.length}, minmax(0, 1fr))` }}>
          {MISSIONS.map((m, i) => <span key={m.id} className={i < doneCount ? 'on' : ''} />)}
        </div>
        <div className="kh-tasks">
          {MISSIONS.map((m, i) => {
            const d = done.includes(m.id);
            return (
              <button key={m.id} className={`kh-task ${d ? 'done' : ''}`} onClick={() => open(`routine?m=${m.id}`)}
                aria-label={`${m.title} ${d ? '(했어요) 다시 보러 가기' : '하러 가기'}`}>
                <span className="kh-tile" style={{ background: TILES[i % TILES.length] }}><Ico e={m.emoji} /></span>
                <span className="kh-task-t">{m.title}</span>
                {d ? <span className="kh-did"><Ico e="✅" /> 했어요</span> : <span className="kh-goto">하러 가기 <span aria-hidden="true">›</span></span>}
              </button>
            );
          })}
        </div>
        <button className="kh-go" onClick={() => open('routine')}><Ico e="🌙" /> 잠자리 시작하기</button>
      </aside>
    </div>
  );
}
