// 성인 모드 (Midnight Sanctuary) 콘텐츠

export const MOODS = [
  { id: 'calm', name: '평온', color: '#7FE6D3' },
  { id: 'joy', name: '기쁨', color: '#B79CFF' },
  { id: 'grateful', name: '감사', color: '#E7A6D0' },
  { id: 'tired', name: '피곤', color: '#7484C4' },
  { id: 'anxious', name: '불안', color: '#8E6BD6' },
  { id: 'sad', name: '슬픔', color: '#5C8FD6' },
  { id: 'tense', name: '예민', color: '#D48AA4' },
];
export const MOOD_TAGS = ['일', '관계', '가족', '건강', '수면', '나 자신', '공부', '돈'];
export const findMood = (id) => MOODS.find((m) => m.id === id) || MOODS[0];

// 홈 화면 "오늘 밤 마음은?" 체크인
export const CHECKINS = [
  { id: 'calm', label: '평온해요', line: '좋아요. 이 고요함을 조금 더 오래 머물게 해 볼까요?', to: 'a-sound', action: '잔잔한 소리 듣기' },
  { id: 'anxious', label: '불안해요', line: '마음이 바쁜 밤이네요. 떠오르는 생각을 별에 실어 하나씩 보내 봐요.', to: 'a-mind', action: '생각 비우기' },
  { id: 'tired', label: '피곤해요', line: '오늘 정말 애썼어요. 타이머를 맞추고 바로 쉬어도 괜찮아요.', to: 'a-timer', action: '수면 타이머 켜기' },
  { id: 'busy', label: '생각이 많아요', line: '{name:이/가} 들어 줄게요. 천천히 이야기해 봐요.', to: 'a-mind', action: '생각 비우기' },
];

export const TALK_PROMPTS = [
  '오늘 하루가 길었어',
  '생각이 멈추지 않아',
  '잠이 오지 않아',
  '마음이 불안해',
  '그냥 곁에 있어 줘',
  '고마운 일이 있었어',
];

// 위기 표현이 보이면 다른 무엇보다 먼저 도움 연락처를 안내해요.
const CRISIS = ['죽고 싶', '죽고싶', '자살', '자해', '사라지고 싶', '사라지고싶', '끝내고 싶', '살기 싫', '살기싫', '없어지고 싶'];

const RULES = [
  { keys: ['길었', '힘들', '지쳤', '지친', '피곤', '고단'], replies: [
    '긴 하루였군요. 여기까지 온 것만으로도 충분해요. 오늘 가장 무거웠던 순간은 어떤 거였어요?',
    '많이 지쳤겠어요. 지금은 아무것도 해내지 않아도 되는 시간이에요. 어깨에 힘을 조금 풀어 볼까요?',
  ], suggest: { to: 'a-timer', label: '수면 타이머 맞추기' } },
  { keys: ['생각', '머리', '복잡', '고민', '멈추지'], replies: [
    '생각이 계속 이어지는 밤이 있죠. 붙잡지 않아도 괜찮아요. 하나씩 이름을 붙여서 내려놓아 봐요.',
    '머릿속이 시끄럽군요. 지금 가장 크게 들리는 생각 하나만 말해 줄래요? 같이 바라봐요.',
  ], suggest: { to: 'a-mind', label: '생각 비우기' } },
  { keys: ['잠', '못 자', '못자', '안 와', '깨'], replies: [
    '잠이 오지 않는 밤이네요. 억지로 자려고 하면 더 멀어지기도 해요. 그냥 편히 누워 있는 것부터 해 봐요.',
    '눈을 감고 네 번 들이쉬고, 일곱 번 머금고, 여덟 번 내쉬어 봐요. 제가 옆에서 같이 숨 쉴게요.',
  ], suggest: { to: 'a-sound', label: '잔잔한 소리 틀기' } },
  { keys: ['불안', '걱정', '초조', '무서', '두려'], replies: [
    '불안한 마음이 올라왔군요. 그 마음도 당신을 지키려고 온 거예요. 지금 이 방은 안전해요.',
    '걱정이 커지는 밤이죠. 발바닥이 이불에 닿는 느낌, 숨이 들어오고 나가는 느낌에 잠깐 머물러 봐요.',
  ], suggest: { to: 'a-mind', label: '생각 비우기' } },
  { keys: ['슬퍼', '슬프', '우울', '눈물', '외로', '쓸쓸'], replies: [
    '마음이 많이 무거웠겠어요. 슬픔을 서둘러 치우지 않아도 돼요. 제가 조용히 곁에 있을게요.',
    '외로운 밤이군요. 이야기해 줘서 고마워요. 내일 누군가에게 안부를 건네 보는 것도 작은 위로가 될 거예요.',
  ] },
  { keys: ['화', '짜증', '억울', '답답'], replies: [
    '많이 속상했겠어요. 그런 감정이 드는 건 자연스러운 일이에요. 숨을 길게 한 번 내쉬어 볼까요?',
    '답답한 마음이 크군요. 오늘은 판단을 내리지 말고, 그 마음을 기록으로 남겨 두는 건 어때요?',
  ], suggest: { to: 'a-journal', label: '감정 기록하기' } },
  { keys: ['고마', '감사', '좋았', '행복', '기뻐', '기쁘'], replies: [
    '그 이야기를 들으니 저도 빛이 나는 것 같아요. 그 순간을 오늘 밤 기록으로 남겨 둘까요?',
    '좋은 일이 있었군요. 작은 고마움을 알아채는 마음이 참 따뜻해요.',
  ], suggest: { to: 'a-journal', label: '감정 기록하기' } },
  { keys: ['곁에', '옆에', '같이', '함께'], replies: [
    '네, 여기 있을게요. 아무 말 하지 않아도 괜찮아요. 그냥 같이 밤을 보내요.',
    '어디 가지 않을게요. 창밖의 달처럼 조용히 곁에 머물게요.',
  ] },
];

const DEFAULT_REPLIES = [
  '그랬군요. 조금 더 이야기해 줄래요? 천천히 들을게요.',
  '말해 줘서 고마워요. 그 마음을 지금 몸 어디에서 느끼고 있어요?',
  '오늘 밤은 정답을 찾지 않아도 괜찮아요. 그냥 여기 머물러요.',
];

// 방금 한 답변이 연달아 나오지 않도록 직전 답변은 빼고 골라요.
let lastReply = '';
const pick = (a) => {
  const pool = a.length > 1 ? a.filter((x) => x !== lastReply) : a;
  lastReply = pool[Math.floor(Math.random() * pool.length)];
  return lastReply;
};

export function alienReply(text) {
  const t = text.replace(/\s+/g, ' ');
  if (CRISIS.some((k) => t.includes(k))) {
    return {
      crisis: true,
      text: '지금 정말 많이 힘들군요. 이야기해 줘서 고마워요. 이 마음은 혼자 견디지 않았으면 해요. 지금 바로 자살예방상담전화 109(24시간)에 전화하거나, 위험이 급하다면 112나 119에 연락해 주세요. 믿을 수 있는 사람에게 지금 곁에 와 달라고 말하는 것도 좋아요.',
    };
  }
  const rule = RULES.find((r) => r.keys.some((k) => t.includes(k)));
  if (rule) return { text: pick(rule.replies), suggest: rule.suggest };
  return { text: pick(DEFAULT_REPLIES) };
}

export function greeting(date = new Date()) {
  const h = date.getHours();
  if (h >= 18 && h < 21) return '편안한 저녁이에요';
  if (h >= 21 || h < 3) return '고요한 밤이에요';
  if (h >= 3 && h < 6) return '깊은 새벽이에요';
  return '잠시 쉬어 가요';
}
