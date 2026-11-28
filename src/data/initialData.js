// ── 색상·뱃지 매핑 ──────────────────────────────────────
export const EVENT_TYPES = {
  class:    { label: '수업(고정)',  bg: '#eef4f0', border: '#9bb8a4', text: '#3a6347' },
  work:     { label: '알바(고정)',  bg: '#f5ede0', border: '#c4a882', text: '#7a5c35' },
  task:     { label: '과제·시험',  bg: '#fdeaea', border: '#e05252', text: '#b03a3a' },
  personal: { label: '개인',        bg: '#e0f0f4', border: '#7eb8c4', text: '#2a7a8a' },
  ai:       { label: 'AI 추천',     bg: '#d6e8db', border: '#4a7c59', text: '#3a6347', dashed: true },
};

export const KIND_LABEL = {
  'fixed-class':   '고정 · 수업',
  'fixed-work':    '고정 · 아르바이트',
  'personal-high': '개인 · 중요도 높음',
  'personal-mid':  '개인 · 보통',
  'personal-low':  '개인 · 낮음',
};

export const KIND_CSS = {
  'fixed-class':   'badge-fixed-class',
  'fixed-work':    'badge-fixed-work',
  'personal-high': 'badge-personal-high',
  'personal-mid':  'badge-personal-mid',
  'personal-low':  'badge-personal-low',
};

// ── 주간 캘린더 이벤트 ──────────────────────────────────
export const INITIAL_EVENTS = [
  { id: 'e1',  day: 0, startH: 10, startM: 0,  endH: 12, endM: 0,  label: '자료구조',         type: 'class',    locked: true  },
  { id: 'e2',  day: 0, startH: 14, startM: 0,  endH: 16, endM: 0,  label: '생산계획',         type: 'class',    locked: true  },
  { id: 'e3',  day: 0, startH: 17, startM: 0,  endH: 18, endM: 30, label: '독서',              type: 'personal', locked: false },
  { id: 'e4',  day: 1, startH: 9,  startM: 30, endH: 11, endM: 30, label: '통계적 품질관리',   type: 'class',    locked: true  },
  { id: 'e5',  day: 1, startH: 13, startM: 0,  endH: 15, endM: 0,  label: '심화프로그래밍',   type: 'class',    locked: true  },
  { id: 'e6',  day: 1, startH: 17, startM: 0,  endH: 20, endM: 0,  label: '아르바이트',       type: 'work',     locked: true  },
  { id: 'e7',  day: 2, startH: 10, startM: 0,  endH: 12, endM: 0,  label: '자료구조',         type: 'class',    locked: true  },
  { id: 'e8',  day: 2, startH: 15, startM: 0,  endH: 17, endM: 0,  label: '전공 공부',        type: 'ai',       locked: false },
  { id: 'e9',  day: 2, startH: 18, startM: 0,  endH: 19, endM: 30, label: '운동',              type: 'personal', locked: false },
  { id: 'e10', day: 3, startH: 11, startM: 0,  endH: 13, endM: 0,  label: '통계적 품질관리',  type: 'class',    locked: true  },
  { id: 'e11', day: 3, startH: 14, startM: 0,  endH: 16, endM: 0,  label: '심화프로그래밍',   type: 'class',    locked: true  },
  { id: 'e12', day: 3, startH: 18, startM: 0,  endH: 19, endM: 30, label: '동아리 회의',       type: 'personal', locked: false },
  { id: 'e13', day: 4, startH: 10, startM: 0,  endH: 12, endM: 0,  label: '생산계획',         type: 'class',    locked: true  },
  { id: 'e14', day: 4, startH: 14, startM: 0,  endH: 16, endM: 0,  label: '전공 과제',        type: 'task',     locked: false },
  { id: 'e15', day: 5, startH: 11, startM: 0,  endH: 15, endM: 0,  label: '아르바이트',       type: 'work',     locked: true  },
  { id: 'e16', day: 5, startH: 16, startM: 0,  endH: 18, endM: 0,  label: '시험 공부',        type: 'task',     locked: false },
  { id: 'e17', day: 6, startH: 13, startM: 0,  endH: 15, endM: 0,  label: '독서',              type: 'personal', locked: false },
];

// ── 일정 목록 ───────────────────────────────────────────
export const INITIAL_SCHEDULES = [
  { id: 1, kind: 'fixed-class',   name: '자료구조',           time: '매주 월·수 10:00 – 12:00' },
  { id: 2, kind: 'fixed-class',   name: '통계적 품질관리',    time: '매주 화 09:30 – 11:30 / 목 11:00 – 13:00' },
  { id: 3, kind: 'fixed-class',   name: '생산계획',           time: '매주 월 14:00 – 16:00 / 금 10:00 – 12:00' },
  { id: 4, kind: 'fixed-class',   name: '심화프로그래밍',     time: '매주 화 13:00 – 15:00 / 목 14:00 – 16:00' },
  { id: 5, kind: 'fixed-work',    name: '캠퍼스 카페 아르바이트', time: '매주 화 17:00 – 20:00 / 토 11:00 – 15:00' },
  { id: 6, kind: 'personal-high', name: '전공 과제 (자료구조)',   time: '11월 27일 (금) 14:00 – 16:00 · 하루 전 알림' },
  { id: 7, kind: 'personal-mid',  name: '동아리 회의',         time: '11월 26일 (목) 18:00 – 19:30 · 당일 알림' },
  { id: 8, kind: 'personal-low',  name: '독서',               time: '11월 29일 (일) 13:00 – 15:00 · 알림 없음' },
];

// ── AI 타임라인 ─────────────────────────────────────────
export const TIMELINE_DATA = [
  { day: '월', h: '2.5시간', segs: [
    { l: '자료구조', t: 'class', w: 2 },
    { l: '1시간 30분 가능', t: 'free', w: 1.5 },
    { l: '생산계획', t: 'class', w: 2 },
    { l: '독서', t: 'personal', w: 1.5 },
    { l: '1시간 여유', t: 'free', w: 1 },
  ]},
  { day: '화', h: '2.0시간', segs: [
    { l: '품질관리', t: 'class', w: 2 },
    { l: '1h', t: 'free', w: 1 },
    { l: '심화프로그래밍', t: 'class', w: 2 },
    { l: '1h', t: 'free', w: 1 },
    { l: '아르바이트', t: 'work', w: 3 },
  ]},
  { day: '수', h: '2.5시간', segs: [
    { l: '자료구조', t: 'class', w: 2 },
    { l: '점심', t: 'personal', w: 1 },
    { l: '2시간 여유 (집중 추천)', t: 'free', w: 2 },
    { l: '운동', t: 'personal', w: 1.5 },
  ]},
  { day: '목', h: '2.5시간', segs: [
    { l: '1시간 여유', t: 'free', w: 1 },
    { l: '품질관리', t: 'class', w: 2 },
    { l: '심화프로그래밍', t: 'class', w: 2 },
    { l: '1시간 30분 가능', t: 'free', w: 1.5 },
    { l: '동아리', t: 'personal', w: 1.5 },
  ]},
  { day: '금', h: '5.0시간', segs: [
    { l: '생산계획', t: 'class', w: 2 },
    { l: '3시간 연속 활용 가능', t: 'free', w: 3 },
    { l: '전공 과제', t: 'class', w: 2 },
  ]},
];

export const DEADLINES = [
  { id: 'd1', dayBadge: '오늘', urgency: 'high', title: '자료구조 3차 전공 과제 제출',         info: '마감: 11월 25일 23:59 · 당일 알림',         alarm: '🔔' },
  { id: 'd2', dayBadge: 'D-1',  urgency: 'high', title: '심화프로그래밍 프로젝트 발표 준비',   info: '마감: 11월 26일 14:00 · 하루 전 알림',      alarm: '⏰' },
  { id: 'd3', dayBadge: 'D-3',  urgency: 'mid',  title: '생산계획 기말 대비 중간 점검 시험',   info: '마감: 11월 28일 10:00 · 이틀 전 알림',      alarm: '🔔' },
  { id: 'd4', dayBadge: 'D-5',  urgency: 'low',  title: '통계적 품질관리 팀 미팅',             info: '마감: 11월 30일 15:00 · 당일 알림',         alarm: '🔔' },
];
