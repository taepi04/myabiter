// 외계인 꾸미기 파츠 데이터
// unlock: { stage: n } → 외계인이 n단계로 자라면 자동으로 열림
// unlock: { price: n } → 보물함 상점에서 별 n개로 열 수 있음

export const COLORS = [
  { id: 'mint', name: '민트', main: '#A2D8C2', shade: '#6CB39B', light: '#D8F2E7' },
  { id: 'lavender', name: '라벤더', main: '#B79CFF', shade: '#7E5CE8', light: '#F0E9FF' },
  { id: 'pink', name: '딸기우유', main: '#FFB8D9', shade: '#F28FBE', light: '#FFE6F2' },
  { id: 'sky', name: '하늘', main: '#8FD0FF', shade: '#4C9BE8', light: '#E6F5FF' },
  { id: 'lemon', name: '레몬', main: '#FFEB99', shade: '#F2D25A', light: '#FFF9DB' },
  { id: 'peach', name: '복숭아', main: '#FFCBA8', shade: '#F5A97F', light: '#FFECDF' },
  { id: 'cream', name: '크림', main: '#FFF3DC', shade: '#EFD9B4', light: '#FFFFFF', unlock: { price: 6 } },
  { id: 'gold', name: '황금별', main: '#FFD86B', shade: '#EDB536', light: '#FFF2C4', unlock: { stage: 3 } },
  { id: 'rainbow', name: '무지개', gradient: ['#FFC1E3', '#C9B6FF', '#A9D8FF', '#9EEBCF'], main: '#D7C4FF', shade: '#A890F0', light: '#FFFFFF', unlock: { price: 15 } },
  { id: 'galaxy', name: '은하수', gradient: ['#8E7CF0', '#5B4BC4', '#E08BD8'], main: '#8E7CF0', shade: '#5444B8', light: '#D9D0FF', unlock: { stage: 4 } },
];

export const BODIES = [
  { id: 'round', name: '동글이', top: 42 },
  { id: 'bean', name: '콩알', top: 34 },
  { id: 'jelly', name: '젤리', top: 44 },
  { id: 'drop', name: '물방울', top: 28 },
  { id: 'cloud', name: '구름빵', top: 44 },
];

export const EYES = [
  { id: 'big', name: '초롱초롱' },
  { id: 'sparkle', name: '반짝반짝' },
  { id: 'one', name: '외눈' },
  { id: 'three', name: '세눈' },
  { id: 'sleepy', name: '졸린 눈' },
  { id: 'heart', name: '하트 눈', unlock: { stage: 2 } },
  { id: 'star', name: '별 눈', unlock: { stage: 2 } },
];

export const MOUTHS = [
  { id: 'smile', name: '방긋' },
  { id: 'open', name: '와아' },
  { id: 'cat', name: '고양이' },
  { id: 'o', name: '오!' },
  { id: 'tongue', name: '메롱' },
  { id: 'tooth', name: '뻐드렁니' },
];

export const ANTENNAS = [
  { id: 'none', name: '없음' },
  { id: 'double', name: '구슬 두 개' },
  { id: 'ball', name: '방울' },
  { id: 'star', name: '별' },
  { id: 'heart', name: '하트' },
  { id: 'spring', name: '용수철' },
];

export const WINGS = [
  { id: 'none', name: '없음' },
  { id: 'fairy', name: '요정' },
  { id: 'angel', name: '천사' },
  { id: 'butterfly', name: '나비' },
  { id: 'tiny', name: '아기 날개' },
];

export const HORNS = [
  { id: 'none', name: '없음' },
  { id: 'bulbs', name: '구슬 귀' },
  { id: 'nubs', name: '꼬마 뿔' },
  { id: 'unicorn', name: '유니콘' },
  { id: 'moon', name: '초승달' },
  { id: 'crystal', name: '수정' },
];

export const ACCESSORIES = [
  { id: 'none', name: '없음' },
  { id: 'bow', name: '리본' },
  { id: 'nightcap', name: '수면 모자' },
  { id: 'glasses', name: '동글 안경' },
  { id: 'flower', name: '꽃핀' },
  { id: 'scarf', name: '목도리' },
  { id: 'headphones', name: '헤드폰', unlock: { price: 8 } },
  { id: 'crown', name: '별 왕관', unlock: { stage: 2 } },
  { id: 'necklace', name: '달 목걸이', unlock: { price: 10 } },
  { id: 'cape', name: '수호자 망토', unlock: { stage: 4 } },
];

export const PAJAMAS = [
  { id: 'none', name: '기본 옷', emoji: '👕' },
  { id: 'stars', name: '별무늬', emoji: '⭐' },
  { id: 'moons', name: '달무늬', emoji: '🌙' },
  { id: 'stripes', name: '줄무늬', emoji: '🦓' },
  { id: 'dots', name: '물방울', emoji: '🫧' },
];

export const PERSONALITIES = [
  { id: 'brave', name: '용감한 친구', emoji: '🦁', desc: '무서운 것도 씩씩하게!', hello: '나만 믿어! 내가 지켜 줄게!' },
  { id: 'kind', name: '다정한 친구', emoji: '💗', desc: '언제나 따뜻하게 안아 줘요', hello: '안녕, 나의 소중한 친구야~' },
  { id: 'curious', name: '호기심 많은 친구', emoji: '🔍', desc: '궁금한 게 너무 많아요', hello: '우와! 오늘은 뭘 알아볼까?' },
  { id: 'playful', name: '장난꾸러기 친구', emoji: '😜', desc: '웃음이 가득해요', hello: '헤헤! 같이 놀자 놀자~!' },
  { id: 'sleepy', name: '졸린 친구', emoji: '😴', desc: '포근포근 느긋해요', hello: '하암~ 안녕… 같이 포근하게 있자…' },
];

export const ABILITIES = [
  { id: 'starlight', name: '별빛 능력', emoji: '✨', desc: '어둠을 반짝반짝 밝혀 줘요' },
  { id: 'shadow', name: '그림자 변신 능력', emoji: '🪄', desc: '무서운 그림자를 귀엽게 바꿔요' },
  { id: 'lullaby', name: '자장가 능력', emoji: '🎵', desc: '포근한 자장가를 불러 줘요' },
  { id: 'sound', name: '소리 탐험 능력', emoji: '👂', desc: '밤의 소리를 찾아 줘요' },
  { id: 'comfort', name: '위로 능력', emoji: '🤗', desc: '꼭 안아서 마음을 달래 줘요' },
];

export const NAME_SUGGESTIONS = ['뽀글이', '별똥이', '몽실이', '반짝이', '말랑이', '코코', '루루', '토리', '달콩이', '보리'];

export const DEFAULT_ALIEN = {
  name: '뽀글이',
  color: 'mint',
  body: 'round',
  eyes: 'big',
  mouth: 'cat',
  antenna: 'ball',
  wings: 'tiny',
  horns: 'bulbs',
  accessory: 'none',
  pajama: 'none',
  personality: 'kind',
  ability: 'starlight',
  design: 2,
};

export const PART_GROUPS = {
  color: COLORS,
  body: BODIES,
  eyes: EYES,
  mouth: MOUTHS,
  antenna: ANTENNAS,
  wings: WINGS,
  horns: HORNS,
  accessory: ACCESSORIES,
};

export const findColor = (id) => COLORS.find((c) => c.id === id) || COLORS[0];
export const findById = (list, id) => list.find((x) => x.id === id) || list[0];
