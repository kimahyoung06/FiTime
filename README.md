# FiTime – 대학생 AI 시간 최적화 및 일정 분석 웹 앱

## 1. 프로젝트 소개 및 개발 목적

**FiTime**은 대학생이 수업, 아르바이트 같은 고정 일정과 과제, 시험, 독서, 운동 같은 개인 일정을 한곳에서 관리하고, 주간 시간 활용 현황을 데이터 분석과 그래프로 확인할 수 있는 웹 애플리케이션입니다.

- **개발 목적**:
  - **역할 분리 아키텍처 구현**: 화면과 사용자 인터랙션은 **React 프론트엔드**가 담당하고, 데이터 저장·CRUD·통계 분석·시각화는 **Python Flask 백엔드**가 담당하도록 명확히 분리해 구현했습니다.
  - **데이터 영속성 확보**: SQLite 데이터베이스를 통해 브라우저를 새로고침해도 일정 데이터가 유지되도록 했습니다.
  - **Python 기반 데이터 분석**: 저장된 일정 데이터를 Pandas, NumPy, Matplotlib으로 분석·시각화하여 주간 시간 배분을 객관적으로 확인할 수 있도록 했습니다.

---

## 2. 시스템 아키텍처 및 프론트엔드–백엔드 API 통신 구조

FiTime은 **클라이언트(React)**와 **서버(Python Flask)**가 HTTP JSON API로 통신하는 구조입니다.

```text
[브라우저 / React 프론트엔드 (http://localhost:5173)]
   │  - JSX 기반 화면 렌더링 및 사용자 입력 처리
   │  - fetch()로 HTTP 요청 (JSON) 전송
   ▼  (CORS 허용: flask-cors)
[Python Flask 백엔드 (http://localhost:5000)]
   ├── app.py       : REST API 엔드포인트 라우팅 (/api/schedules, /api/analytics)
   ├── database.py  : SQLite(fitime.db) 연결 및 CRUD SQL 실행
   └── analytics.py : Pandas · NumPy · Matplotlib 데이터 분석 및 그래프 PNG 생성
   │
   ▼  JSON 응답 (일정 목록 / 통계 수치 / Base64 PNG 그래프)
[React 화면 자동 갱신 (일정 목록, 주간 시간표, 분석 리포트)]
```

- **통신 주소**: 프론트엔드는 [src/context/AppContext.jsx](file:///c:/Users/kay12/OneDrive/사진/바탕%20화면/FiTime/src/context/AppContext.jsx)에 정의된 `API_BASE`(`VITE_API_BASE_URL` 또는 기본값 `http://localhost:5000`)로 요청을 보냅니다.
- **CORS 처리**: 백엔드 [backend/app.py](file:///c:/Users/kay12/OneDrive/사진/바탕%20화면/FiTime/backend/app.py)에 `flask-cors`를 적용해 서로 다른 포트(`5173` ↔ `5000`) 간 통신이 차단되지 않도록 구성했습니다.

---

## 3. 프론트엔드 (Frontend: React · JavaScript JSX · Vite)

프론트엔드는 **React**와 **JavaScript(JSX)**를 사용하며, **화면 구성, 사용자 입력 처리, 백엔드 API 통신**을 담당합니다.

### 주요 역할
1. **화면 구성 (UI 렌더링)**
   - **로그인 화면 (`LoginPage.jsx`)**: 이메일/비밀번호 입력 UI, 로그인 상태 유지 체크박스, 수요일 시간표 미리보기 카드 제공 *(현재 로그인은 프론트엔드 상태 전환 방식으로 동작하며, 별도 백엔드 회원 DB 인증은 포함되지 않습니다.)*
   - **주간 일정표 (`CalendarPage.jsx`, `CalendarGrid.jsx`)**: 월~일 09:00~20:00 시간표에 백엔드에서 불러온 일정을 유형별 색상으로 배치하고, 마감 임박 일정 카드(4건)를 표시합니다.
   - **일정 추가·관리 (`SchedulePage.jsx`, `AddScheduleModal.jsx`)**: 전체/고정/개인 일정 필터 탭과 일정 등록·수정 모달을 제공합니다.
   - **AI 추천 및 분석 리포트 (`AIPage.jsx`)**: 주간 빈 시간 타임라인과 활동 추천 폼(시연용 기본 데이터 기반, 머신러닝 미사용)을 제공하며, Python 백엔드가 계산한 일정 분석 리포트와 그래프를 화면에 출력합니다.
   - **설정 (`SettingsPage.jsx`)**: 다크 모드 전환, 계정 정보 확인, 알림 토글 등의 화면을 제공합니다.
2. **사용자 입력 처리**
   - 일정 추가/수정 모달 입력값 검증, 삭제 확인(`window.confirm`), 필터 탭 전환, AI 추천 카드에서 `일정 추가` 클릭 이벤트를 처리합니다.
3. **API 통신 (`AppContext.jsx`, `AIPage.jsx`)**
   - 앱 시작 시 `GET /api/schedules`로 일정을 조회하고, 등록(`POST`), 수정(`PUT`), 삭제(`DELETE`) 요청을 보낸 뒤 응답 결과에 맞춰 화면 상태를 갱신합니다.
   - `AIPage.jsx`에서 `GET /api/analytics`를 호출해 로딩·오류 상태를 처리하고 백엔드 분석 결과를 그대로 표시합니다.

---

## 4. 백엔드 (Backend: Python · Flask · SQLite)

백엔드는 **Python**과 **Flask**를 사용하며, **일정 CRUD 처리, SQLite 데이터 관리, 데이터 분석 및 시각화**를 담당합니다.

### 주요 역할
1. **일정 CRUD API 처리 (`backend/app.py`)**
   - 프론트엔드의 HTTP 요청을 받아 필수 필드(`kind`, `name`, `time`)와 허용 유형을 검증한 뒤 JSON 형식으로 응답합니다.
2. **SQLite 데이터 관리 (`backend/database.py`)**
   - `backend/fitime.db` 파일에 `schedules` 테이블(`id`, `kind`, `name`, `time`)을 생성하고, 최초 실행 시 기본 일정 8건을 자동으로 채웁니다.
   - 별도 DB 서버 설치 없이 파일 기반으로 일정을 영구 저장합니다.
3. **데이터 분석 및 시각화 (`backend/analytics.py`)**
   - JavaScript가 아닌 **Python 라이브러리**로 SQLite 데이터를 직접 분석합니다.
   - **Pandas**: SQLite에서 조회한 일정 데이터를 `DataFrame`으로 변환하여, 일정 유형(`kind`)별 개수(`value_counts()`)와 요일(`월~일`)별 총 일정 시간(`groupby("day")["hours"].sum()`)을 집계합니다.
   - **NumPy**: 요일별 시간 배열(`np.array`)을 기반으로 주간 총 일정 시간(`np.sum`), 일평균 일정 시간(`np.mean`), 최댓값(`np.max`), 최솟값(`np.min`)과 가장 바쁜 요일(`np.argmax`), 가장 여유로운 요일(`np.argmin`)을 계산합니다.
   - **Matplotlib**: 서버 환경(`Agg` 백엔드)에서 요일별 일정 시간 막대그래프를 그려 Base64 PNG 이미지(`data:image/png;base64,...`)로 변환해 프론트엔드에 전달합니다.
   - 요일이나 시간 형식을 추출할 수 없는 일정은 오류를 내지 않고 분석에서 제외한 뒤 `excluded_count`로 별도 반환합니다.

---

## 5. 사용 기술

| 영역 | 기술 스택 |
|---|---|
| **Frontend** | React 19, JavaScript (JSX), Vite 8, CSS Variables |
| **Backend** | Python 3, Flask, Flask-CORS |
| **Database** | SQLite (`sqlite3`) |
| **Data Analysis** | Pandas, NumPy, Matplotlib |

---

## 6. 주요 폴더 및 파일 구조 (프론트엔드 / 백엔드 구분)

```text
FiTime/
├── [프론트엔드: React + Vite]
│   ├── index.html                        # Vite 엔트리 HTML
│   ├── package.json                      # 프론트엔드 패키지 및 실행 스크립트 (dev, build, lint)
│   ├── package-lock.json                 # 프론트엔드 패키지 버전 잠금 파일
│   ├── vite.config.js                    # Vite + React 플러그인 설정
│   ├── public/
│   │   ├── favicon.svg                   # 파비콘
│   │   └── icons.svg                     # 공용 아이콘 에셋
│   └── src/
│       ├── main.jsx                      # React 루트 마운트
│       ├── App.jsx                       # 메인 레이아웃 (사이드바, 화면 전환, 모달, 토스트)
│       ├── index.css                     # 전역 스타일 (Sage Green 테마 및 다크 모드)
│       ├── context/
│       │   └── AppContext.jsx            # 전역 상태 및 Flask CRUD API 통신 (fetch)
│       ├── data/
│       │   └── initialData.js            # 유형별 라벨/색상 상수 및 기본 UI 데이터
│       ├── components/
│       │   ├── AddScheduleModal.jsx      # 일정 등록/수정 모달 폼
│       │   └── CalendarGrid.jsx          # 주간 시간표 그리드 (API 일정 파싱 및 렌더링)
│       └── pages/
│           ├── LoginPage.jsx             # 로그인 화면
│           ├── CalendarPage.jsx          # 일정표 및 마감 임박 일정 화면
│           ├── AIPage.jsx                # AI 추천 및 Python 분석 리포트 표시 화면
│           ├── SchedulePage.jsx          # 일정 추가 및 관리(CRUD) 화면
│           └── SettingsPage.jsx          # 설정 화면
│
├── [백엔드: Python + Flask + SQLite]
│   └── backend/
│       ├── app.py                        # Flask 서버 진입점 및 REST API 라우트
│       ├── database.py                   # SQLite 연결 및 schedules 테이블 초기화
│       ├── analytics.py                  # Pandas · NumPy · Matplotlib 일정 분석 및 그래프 생성
│       ├── requirements.txt              # Python 필수 패키지 목록
│       └── fitime.db                     # 서버 실행 시 자동 생성되는 SQLite DB (.gitignore 제외)
│
├── .gitignore                            # node_modules, dist, __pycache__, *.db 등 제외 설정
└── README.md                             # 프로젝트 안내 문서
```

---

## 7. 설치 방법

실행 전 PC에 **Node.js**와 **Python 3**가 설치되어 있어야 합니다.

### 1) 프론트엔드 패키지 설치
프로젝트 루트 폴더(`FiTime`)에서 실행합니다.
```bash
npm install
```

### 2) 백엔드 Python 패키지 설치
```bash
pip install -r backend/requirements.txt
```

---

## 8. 실행 방법

프론트엔드와 백엔드를 **두 개의 터미널 창**에서 각각 실행합니다.

### 1) Flask 백엔드 실행 (터미널 1)
```bash
python backend/app.py
```
- `http://127.0.0.1:5000`에서 API 서버가 시작되며, `backend/fitime.db` 파일이 자동으로 생성됩니다.

### 2) React 프론트엔드 실행 (터미널 2)
```bash
npm run dev
```
*(Windows PowerShell에서 `npm` 실행 정책 오류가 발생하면 `cmd /c "npm run dev"`로 실행하세요.)*

### 3) 브라우저 접속
- 터미널에 표시되는 주소(`http://localhost:5173/`)로 접속합니다.

---

## 9. 주요 API 명세

기본 주소: `http://localhost:5000`

| 메서드 | 경로 | 담당 기능 | 요청/응답 요약 |
|---|---|---|---|
| `GET` | `/api/health` | 서버 상태 확인 | 응답: `{"status": "ok"}` |
| `GET` | `/api/schedules` | 전체 일정 조회 | 응답: `[{"id": 1, "kind": "fixed-class", "name": "자료구조", "time": "매주 월·수 10:00 – 12:00"}, ...]` |
| `POST` | `/api/schedules` | 새 일정 등록 | 요청 Body: `{"kind": "personal-mid", "name": "독서", "time": "매주 일 13:00 – 15:00"}` |
| `PUT` | `/api/schedules/<id>` | 기존 일정 수정 | 요청 Body: `{"kind": "...", "name": "...", "time": "..."}` |
| `DELETE` | `/api/schedules/<id>` | 특정 일정 삭제 | 응답: `{"deleted": true, "id": <id>}` |
| `GET` | `/api/analytics` | 일정 분석 및 시각화 | 응답: `total_schedules`, `analyzed_schedules`, `excluded_count`, `kind_counts`, `daily_hours`, `summary`, `busiest_day`, `freest_day`, `chart_image`(Base64 PNG) |

---

## 10. 개발 과정 및 생성형 AI 활용 내용

1. **UI 설계 및 React 프론트엔드 구성**: 화면 시안을 바탕으로 생성형 AI의 도움을 받아 React + Vite 컴포넌트 구조와 디자인을 구현했습니다.
2. **Python Flask + SQLite 백엔드 구축 및 API 연동**: 프론트엔드 메모리에만 머물던 일정 데이터를 SQLite DB로 옮기고, Flask REST API(`GET/POST/PUT/DELETE`)를 작성해 React `AppContext.jsx`와 연결했습니다.
3. **Python 데이터 분석 및 시각화 구현**: 기존 DB 구조를 유지한 채 `backend/analytics.py`를 추가해 Pandas 집계, NumPy 통계, Matplotlib 그래프 생성을 구현하고 `AIPage.jsx`에 연동했습니다.
4. **환경 점검 및 최종 검증**: `vite build` 프로덕션 빌드, Flask CRUD 및 예외 케이스(빈 DB·파싱 불가 일정) 테스트, `package.json`·`requirements.txt` 의존성 점검을 완료했습니다.
