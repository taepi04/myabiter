import { useRef, useState } from 'react';
import './PreviewRail.css';

// 프리뷰 레일: 작은 눈금이 늘어선 링크 내비게이션.
// 눈금에 마우스를 올리거나, 톡 누르거나, 키보드로 고르면 그 목적지의 미리보기 카드가 나타나요.
//   <PreviewRail items={items} defaultActiveId="docs" orientation="horizontal" className="..." />
//   items: [{ id, label, description, href, icon?, stat?, note? }]
// 터치에서는 첫 번째 톡은 미리보기, 이미 보고 있는 눈금을 한 번 더 누르면 이동해요.
const MINOR = 3; // 목적지 눈금 사이의 작은 장식 눈금 수

export function PreviewRail({ items, defaultActiveId, orientation = 'vertical', className = '', label = '바로가기' }) {
  const [active, setActive] = useState(defaultActiveId ?? items[0]?.id);
  const refs = useRef([]);
  const touchPreview = useRef(false);
  const idx = Math.max(0, items.findIndex((it) => it.id === active));
  const cur = items[idx];
  const pos = ((idx + 0.5) / items.length) * 100;
  const horizontal = orientation === 'horizontal';

  const onKeyDown = (e, i) => {
    const next = horizontal ? ['ArrowRight'] : ['ArrowDown'];
    const prev = horizontal ? ['ArrowLeft'] : ['ArrowUp'];
    let to = null;
    if (next.includes(e.key)) to = Math.min(items.length - 1, i + 1);
    if (prev.includes(e.key)) to = Math.max(0, i - 1);
    if (e.key === 'Home') to = 0;
    if (e.key === 'End') to = items.length - 1;
    if (to != null) {
      e.preventDefault();
      refs.current[to]?.focus();
    }
  };

  return (
    <nav className={`preview-rail ${horizontal ? 'is-horizontal' : 'is-vertical'} ${className}`} aria-label={label}>
      <div className="pr-stage">
        {cur && (
          <a href={cur.href} className="pr-card" style={{ '--pr-pos': `${pos}%` }} aria-label={`${cur.label}: ${cur.description}`}>
            {/* key가 바뀔 때마다 내용이 스르르 바뀌고, 카드 자체는 눈금을 따라 미끄러져요 */}
            <span key={cur.id} className="pr-card-body">
              <span className="pr-card-head">
                {cur.icon && <span className="pr-icon">{cur.icon}</span>}
                <b>{cur.label}</b>
              </span>
              {cur.stat != null && <span className="pr-stat">{cur.stat}</span>}
              <span className="pr-desc">{cur.description}</span>
              {cur.note && <small className="pr-note">{cur.note}</small>}
              <span className="pr-go" aria-hidden="true">열기 →</span>
            </span>
          </a>
        )}
      </div>

      <div className="pr-rail" role="list">
        {items.map((it, i) => (
          <div key={it.id} className={`pr-slot ${it.id === active ? 'active' : ''}`} role="listitem">
            <a
              ref={(el) => { refs.current[i] = el; }}
              href={it.href}
              className="pr-tick"
              aria-label={it.label}
              aria-current={it.id === active ? 'true' : undefined}
              tabIndex={it.id === active ? 0 : -1}
              onMouseEnter={() => setActive(it.id)}
              onFocus={() => setActive(it.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
              onPointerDown={(e) => { touchPreview.current = e.pointerType !== 'mouse' && it.id !== active; }}
              onClick={(e) => {
                if (touchPreview.current) { e.preventDefault(); touchPreview.current = false; setActive(it.id); }
              }}
            >
              <span className="pr-mark" />
              <span className="pr-tick-label">{it.label}</span>
            </a>
            {i < items.length - 1 && (
              <span className="pr-minors" aria-hidden="true">
                {Array.from({ length: MINOR }, (_, k) => <span key={k} className="pr-minor" />)}
              </span>
            )}
          </div>
        ))}
      </div>
    </nav>
  );
}

export default PreviewRail;
