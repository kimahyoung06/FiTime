# FiTime – 대학생 AI 시간 최적화 웹 앱

수업, 아르바이트, 과제 사이의 숨어 있는 여유 시간을 AI가 분석해 시험 공부, 독서, 운동까지 균형 있게 채워주는 대학생용 일정 관리 서비스입니다.

---

## 기술 스택

- **Frontend**: React 19 (`react`, `react-dom`)
- **Build Tool**: Vite 8 (`vite`, `@vitejs/plugin-react`)
- **Lint**: Oxlint (`oxlint`)
- **Styling**: CSS Variables 기반 커스텀 스타일시트 (Sage Green `#4a7c59` 테마, 다크 모드 지원)

---

## 프로젝트 파일 구조 및 역할 정리

```text
FiTime/
├── index.html                        # Vite 엔트리 HTML (<div id="root"> 및 /src/main.jsx 로드)
├── package.json                      # 프로젝트 메타데이터, 스크립트(dev, build, lint, preview), 의존성
├── package-lock.json                 # 패키지 버전 잠금 파일
├── vite.config.js                    # Vite 설정 (@vitejs/plugin-react 플러그인 등록)
├── .oxlintrc.json                    # Oxlint 린트 설정
├── .gitignore                        # node_modules, dist 등 Git 제외 목록
├── public/
│   ├── favicon.svg                   # 파비콘
│   └── icons.svg                     # 공용 아이콘 에셋
└── src/
    ├── main.jsx                      # React 루트 마운트 (StrictMode + App 렌더링)
    ├── App.jsx                       # 메인 쉘 (로그인 분기, 사이드바 네비게이션, 페이지 전환, 모달/토스트)
    ├── index.css                     # 전역 스타일, CSS 변수(라이트/다크), 레이아웃 및 컴포넌트 스타일
    ├── context/
    │   └── AppContext.jsx            # 전역 상태 관리 (loggedIn, schedules, modal, darkMode, ToastDisplay)
    ├── data/
    │   └── initialData.js            # 초기 데이터 (EVENT_TYPES, KIND_LABEL, INITIAL_EVENTS, INITIAL_SCHEDULES, TIMELINE_DATA, DEADLINES)
    ├── components/
    │   ├── CalendarGrid.jsx          # 주간 시간표 그리드 (09:00~20:00, 요일별 이벤트 배치 및 클릭 토스트)
    │   └── AddScheduleModal.jsx      # 고정/개인 일정 추가 모달 폼
    └── pages/
        ├── LoginPage.jsx             # 로그인 화면 (이메일/비밀번호 입력, 수요일 시간표 미리보기)
        ├── CalendarPage.jsx          # 일정표 화면 (주간 캘린더 + 마감 임박 일정 4건 카드)
        ├── AIPage.jsx                # AI 여가 시간 분석 및 추천 (통계 4종, 주간 빈 시간 타임라인, 활동 추천 폼)
        ├── SchedulePage.jsx          # 일정 추가 및 관리 (전체/고정/개인 필터 탭, 일정 수정/삭제)
        └── SettingsPage.jsx          # 설정 화면 (다크 모드 토글, 화면 잠금, 계정 정보, 알림, 고객지원/이용안내)
```

---

## 파일별 상세 설명

### 1. 진입점 및 전역 상태
- **`src/main.jsx`**: `createRoot`로 `index.html`의 `#root`에 `App` 컴포넌트를 마운트합니다.
- **`src/App.jsx`**: `AppProvider`로 앱을 감싸고, `loggedIn` 상태에 따라 `LoginPage` 또는 사이드바(`일정표`, `AI 분석`, `일정 추가`, `설정`)가 포함된 메인 쉘을 렌더링합니다.
- **`src/context/AppContext.jsx`**:
  - `useApp()`: `loggedIn`, `schedules`, `addSchedule`, `deleteSchedule`, `darkMode` 관리
  - `useModal()`: 일정 추가 모달 열기/닫기(`openModal`, `closeModal`)
  - `useToast()` / `ToastDisplay`: 3초 자동 숨김 토스트 알림

### 2. 데이터 및 공통 컴포넌트
- **`src/data/initialData.js`**: 캘린더 이벤트(`INITIAL_EVENTS`), 일정 관리 목록(`INITIAL_SCHEDULES`), 주간 빈 시간 타임라인(`TIMELINE_DATA`), 마감 임박 일정(`DEADLINES`), 카테고리 색상/라벨 상수(`EVENT_TYPES`, `KIND_LABEL`, `KIND_CSS`)를 정의합니다.
- **`src/components/CalendarGrid.jsx`**: 월~일 7열 × 09:00~20:00 그리드에 고정/개인/과제/AI 추천 일정을 시간 비율에 맞춰 배치합니다.
- **`src/components/AddScheduleModal.jsx`**: 고정 일정 및 개인 일정을 추가하는 모달 UI와 저장 로직을 제공합니다.

### 3. 페이지 컴포넌트 (`src/pages/`)
- **`LoginPage.jsx`**: 좌측 서비스 소개 및 수요일 시간표 미리보기 카드, 우측 로그인 폼을 제공합니다.
- **`CalendarPage.jsx`**: 주간 캘린더, 범례, 일간/주간/월간 전환 버튼, 마감 임박 일정 섹션을 표시합니다.
- **`AIPage.jsx`**: 이번 주 여유 시간 통계 카드, 요일별 빈 시간 타임라인 바, 원하는 활동 추천 입력 폼 및 AI 맞춤 추천 카드를 제공합니다.
- **`SchedulePage.jsx`**: 고정 일정 추가/개인 일정 추가 버튼, 필터 탭(`전체`, `고정 일정`, `개인 일정`), 일정별 수정/삭제 버튼을 제공합니다.
- **`SettingsPage.jsx`**: 다크 모드 전환(`document.documentElement.classList.toggle('dark')`), 계정 정보, 로그아웃, 알림 설정, 고객지원/이용안내 메뉴를 제공합니다.

---

## 실행 및 배포 방법

### 로컬 개발 서버 실행
```bash
npm install
npm run dev
```

### 프로덕션 빌드
```bash
npm run build
```

### Vercel 배포 설정
- **Framework Preset**: `Vite`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
