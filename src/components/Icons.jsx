// 성인 모드용 가는 선 아이콘 (두 모드 공통 메뉴 구조에서 사용)
const P = {
  home: 'M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z',
  chat: 'M4 6 Q4 4 6 4 H18 Q20 4 20 6 V14 Q20 16 18 16 H10 L6 20 V16 Q4 16 4 14 Z',
  wave: 'M3 12 Q6 8 9 12 T15 12 T21 12 M3 17 Q6 13 9 17 T15 17 T21 17 M3 7 Q6 3 9 7 T15 7 T21 7',
  sparkle: 'M12 3 L13.6 10.4 L21 12 L13.6 13.6 L12 21 L10.4 13.6 L3 12 L10.4 10.4 Z',
  book: 'M4 5 Q8 3 12 6 Q16 3 20 5 V19 Q16 17 12 20 Q8 17 4 19 Z M12 6 V20',
  timer: 'M12 21 A8 8 0 1 0 12 5 A8 8 0 1 0 12 21 Z M12 9 V13 L15 15 M10 2 H14',
  rain: 'M7 14 Q3 14 3 10.5 Q3 7 7 7.5 Q8 4 12 4 Q16 4 17 7.5 Q21 7 21 10.5 Q21 14 17 14 Z M8 17 L7 20 M12 17 L11 20 M16 17 L15 20',
  ocean: 'M3 10 Q6 6 9 10 T15 10 T21 10 M3 15 Q6 11 9 15 T15 15 T21 15 M3 20 Q6 16 9 20 T15 20 T21 20',
  forest: 'M12 3 L6 12 H9 L5 18 H19 L15 12 H18 Z M12 18 V21',
  night: 'M19 15 A8 8 0 1 1 10 4 A6.5 6.5 0 0 0 19 15 Z',
  fire: 'M12 21 Q6 21 6 15 Q6 11 10 8 Q10 12 12 12 Q11 7 14 3 Q18 8 18 14 Q18 21 12 21 Z',
  space: 'M12 16 A4 4 0 1 0 12 8 A4 4 0 1 0 12 16 Z M3 14 Q12 6 21 10',
  play: 'M8 5 L19 12 L8 19 Z',
  volume: 'M4 9 H8 L13 5 V19 L8 15 H4 Z M16 9 Q18 12 16 15 M18.5 6.5 Q22.5 12 18.5 17.5',
  mute: 'M4 9 H8 L13 5 V19 L8 15 H4 Z M16 9.5 L21 14.5 M21 9.5 L16 14.5',
  pause: 'M7 5 H10 V19 H7 Z M14 5 H17 V19 H14 Z',
  prev: 'M18 6 L9 12 L18 18 Z M6 6 V18',
  next: 'M6 6 L15 12 L6 18 Z M18 6 V18',
  back: 'M15 5 L8 12 L15 19',
  send: 'M4 12 L20 4 L14 20 L11 13 Z',
  moon: 'M19 15 A8 8 0 1 1 10 4 A6.5 6.5 0 0 0 19 15 Z',
  sun: 'M12 16 A4 4 0 1 0 12 8 A4 4 0 1 0 12 16 Z M12 2 V4 M12 20 V22 M2 12 H4 M20 12 H22 M5 5 L6.5 6.5 M17.5 17.5 L19 19 M5 19 L6.5 17.5 M17.5 6.5 L19 5',
  user: 'M12 12 A4 4 0 1 0 12 4 A4 4 0 1 0 12 12 Z M4 21 Q4 14 12 14 Q20 14 20 21',
  trash: 'M5 7 H19 M9 7 V4 H15 V7 M7 7 L8 20 H16 L17 7',
  breathe: 'M12 20 A8 8 0 1 0 12 4 A8 8 0 1 0 12 20 Z M12 15 A3 3 0 1 0 12 9 A3 3 0 1 0 12 15 Z',
};

export default function Icon({ name, size = 22, fill = false, className = '' }) {
  return (
    <svg className={`icon ${className}`} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"
      fill={fill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={fill ? 0 : 1.6} strokeLinecap="round" strokeLinejoin="round">
      <path d={P[name] || P.sparkle} />
    </svg>
  );
}
