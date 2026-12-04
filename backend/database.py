import os
import sqlite3

# SQLite DB 파일은 항상 backend 폴더 내부에 생성되도록 절대 경로로 지정
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "fitime.db")

# 기존 프론트엔드 src/data/initialData.js의 INITIAL_SCHEDULES와 동일한 초기 데이터
INITIAL_SCHEDULES = [
    ("fixed-class", "자료구조", "매주 월·수 10:00 – 12:00"),
    ("fixed-class", "통계적 품질관리", "매주 화 09:30 – 11:30 / 목 11:00 – 13:00"),
    ("fixed-class", "생산계획", "매주 월 14:00 – 16:00 / 금 10:00 – 12:00"),
    ("fixed-class", "심화프로그래밍", "매주 화 13:00 – 15:00 / 목 14:00 – 16:00"),
    ("fixed-work", "캠퍼스 카페 아르바이트", "매주 화 17:00 – 20:00 / 토 11:00 – 15:00"),
    ("personal-high", "전공 과제 (자료구조)", "11월 27일 (금) 14:00 – 16:00 · 하루 전 알림"),
    ("personal-mid", "동아리 회의", "11월 26일 (목) 18:00 – 19:30 · 당일 알림"),
    ("personal-low", "독서", "11월 29일 (일) 13:00 – 15:00 · 알림 없음"),
]


def get_connection():
    """SQLite 데이터베이스 연결을 생성해 반환합니다."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """schedules 테이블을 생성하고, 비어 있으면 초기 데이터를 채웁니다."""
    with get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS schedules (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                kind TEXT NOT NULL,
                name TEXT NOT NULL,
                time TEXT NOT NULL
            )
            """
        )
        count = conn.execute("SELECT COUNT(*) FROM schedules").fetchone()[0]
        if count == 0:
            conn.executemany(
                "INSERT INTO schedules (kind, name, time) VALUES (?, ?, ?)",
                INITIAL_SCHEDULES,
            )
        conn.commit()
