// 행성 꾸미기 오브젝트
export const PLANET_OBJECTS = [
  { id: 'starTree', name: '별나무', tapText: '별이 톡톡 떨어져요!' },
  { id: 'moonHouse', name: '달 모양 집', tapText: '창문에 불이 켜졌어요!' },
  { id: 'cloudBed', name: '구름 침대', tapText: '폭신폭신~ 포근해요!' },
  { id: 'flower', name: '반짝이는 꽃', tapText: '꽃이 활짝 피었어요!' },
  { id: 'lake', name: '별빛 호수', tapText: '물결이 반짝여요!' },
  { id: 'fireflies', name: '반딧불이', tapText: '주변이 환해졌어요!' },
  { id: 'mushroom', name: '우주 버섯', tapText: '통통 튀어요!' },
  { id: 'starDeco', name: '별 장식', tapText: '빙글빙글 돌아요!' },
  { id: 'rainbow', name: '무지개 다리', tapText: '무지개가 빛나요!', unlock: { stage: 3 } },
  { id: 'miniPlanet', name: '작은 행성', tapText: '행성이 빙그르르!', unlock: { stage: 3 } },
  { id: 'lantern', name: '별빛 등불', tapText: '따뜻한 불빛이 켜졌어요!', unlock: { price: 8 } },
  { id: 'crystal', name: '꿈 수정', tapText: '꿈 수정이 노래해요!', unlock: { stage: 4 } },
];

const BG_ART = import.meta.glob('../assets/bg/*.webp', { eager: true, import: 'default' });
const bgArt = (id) => BG_ART[`../assets/bg/${id}.webp`];
export const PLANET_ART = bgArt('planet');

export const BACKGROUNDS = [
  { id: 'night', image: bgArt('night'), name: '보랏빛 우주', colors: ['#1C0C66', '#4A22D6', '#7A4BFF'] },
  { id: 'dawn', image: bgArt('dawn'), name: '분홍 새벽', colors: ['#2E0B6B', '#9A2BB8', '#FF6FAE'], unlock: { price: 10 } },
  { id: 'aurora', image: bgArt('aurora'), name: '오로라', colors: ['#10186B', '#2552D6', '#22C3C9'], unlock: { stage: 3 } },
  { id: 'galaxy', image: bgArt('galaxy'), name: '은하수', colors: ['#0E0838', '#3B1A9F', '#A040E0'], unlock: { stage: 4 } },
];

export const bgStyle = (bg) => (bg?.image
  ? { background: `url(${bg.image}) center / cover no-repeat` }
  : { background: `linear-gradient(180deg, ${bg.colors.join(',')})` });

export const findObject = (id) => PLANET_OBJECTS.find((o) => o.id === id);
