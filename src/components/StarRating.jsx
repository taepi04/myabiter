import { useRef, useState } from 'react';

// 별점 고르기: <StarRating value={rating} onValueChange={setRating} size={28} />
// 마우스를 올리면 미리 채워지고, 누르면 톡 튀어요. 키보드(←→, 숫자 1~5)로도 고를 수 있어요.
const STAR = 'M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z';

export function StarRating({ value = 0, onValueChange, size = 28, max = 5, label = '별점', className = '' }) {
  const [hover, setHover] = useState(0);
  const [popped, setPopped] = useState(0);
  const refs = useRef([]);
  const shown = hover || value;

  const choose = (n) => {
    onValueChange?.(n);
    setPopped(n);
    setTimeout(() => setPopped(0), 450);
  };

  const onKey = (e) => {
    let n = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') n = Math.min(max, (value || 0) + 1);
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') n = Math.max(1, (value || 1) - 1);
    if (/^[1-9]$/.test(e.key) && +e.key <= max) n = +e.key;
    if (n != null) {
      e.preventDefault();
      choose(n);
      refs.current[n - 1]?.focus();
    }
  };

  return (
    <div className={`star-rating ${className}`} role="radiogroup" aria-label={label} onMouseLeave={() => setHover(0)} onKeyDown={onKey}>
      {Array.from({ length: max }, (_, i) => {
        const n = i + 1;
        const on = n <= shown;
        return (
          <button
            key={n}
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n}점`}
            tabIndex={value ? (value === n ? 0 : -1) : n === 1 ? 0 : -1}
            className={`star ${on ? 'on' : ''} ${hover && on ? 'preview' : ''} ${popped && n <= popped ? 'pop' : ''}`}
            style={{ width: size + 8, height: size + 8, animationDelay: popped ? `${i * 45}ms` : undefined }}
            onMouseEnter={() => setHover(n)}
            onFocus={() => setHover(0)}
            onClick={() => choose(n)}
          >
            <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
              <path d={STAR} />
            </svg>
          </button>
        );
      })}
    </div>
  );
}

export default StarRating;
