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

export const BACKGROUNDS = [
  { id: 'night', name: '보랏빛 밤', colors: ['#2a2160', '#4b3a8f', '#7a64c9'] },
  { id: 'dawn', name: '분홍 새벽', colors: ['#3a2a6b', '#8a5bb0', '#f2a7c8'], unlock: { price: 10 } },
  { id: 'aurora', name: '오로라', colors: ['#1d2a5c', '#2f6f8f', '#7fe0c4'], unlock: { stage: 3 } },
  { id: 'galaxy', name: '은하수', colors: ['#160f3d', '#3d1f6e', '#b05fbf'], unlock: { stage: 4 } },
];

export const findObject = (id) => PLANET_OBJECTS.find((o) => o.id === id);
