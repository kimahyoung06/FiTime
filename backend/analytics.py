"""
일정 분석 리포트 모듈 (Pandas · NumPy · Matplotlib)

역할:
1. SQLite(schedules 테이블)에서 기존 일정 데이터를 읽어옵니다.
2. Pandas로 일정 유형별 개수와 요일별 총 일정 시간을 집계합니다.
3. NumPy로 주간 총 시간, 일평균, 최댓값, 최솟값을 계산합니다.
4. Matplotlib으로 요일별 일정 시간 막대그래프(Base64 PNG)를 생성합니다.
"""

import base64
import io
import re

import matplotlib

# Flask 서버 환경(GUI 창 없음)에서 안전하게 이미지를 생성하기 위해 Agg 백엔드 사용
matplotlib.use("Agg")
import matplotlib.font_manager as fm
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

from database import get_connection

# 시스템에 설치된 한글 폰트 중 첫 번째를 선택해 findfont 경고를 방지
_AVAILABLE_FONTS = {f.name for f in fm.fontManager.ttflist}
for _candidate in ("Malgun Gothic", "AppleGothic", "NanumGothic", "DejaVu Sans"):
    if _candidate in _AVAILABLE_FONTS:
        plt.rcParams["font.family"] = _candidate
        break
plt.rcParams["axes.unicode_minus"] = False

DAYS_ORDER = ["월", "화", "수", "목", "금", "토", "일"]
TIME_PATTERN = re.compile(r"(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})")
DAY_PATTERN = re.compile(r"(월|화|수|목|금|토|일)")


def _parse_schedule_time(time_text):
    """
    일정 문자열(예: '매주 월·수 10:00 – 12:00')에서
    (요일, 소요 시간[시간 단위]) 목록을 추출합니다.
    요일이나 시간이 올바르지 않으면 빈 리스트를 반환합니다.
    """
    if not isinstance(time_text, str) or not time_text.strip():
        return []

    parsed = []
    for segment in time_text.split("/"):
        time_match = TIME_PATTERN.search(segment)
        days = list(dict.fromkeys(DAY_PATTERN.findall(segment)))
        if not time_match or not days:
            continue

        start_h, start_m, end_h, end_m = map(int, time_match.groups())
        if not (0 <= start_h <= 23 and 0 <= end_h <= 23 and 0 <= start_m < 60 and 0 <= end_m < 60):
            continue

        start_total = start_h * 60 + start_m
        end_total = end_h * 60 + end_m
        if end_total <= start_total:
            continue

        duration_hours = round((end_total - start_total) / 60.0, 2)
        for day in days:
            parsed.append((day, duration_hours))

    return parsed


def _build_daily_bar_chart(daily_hours):
    """요일별 일정 시간(월~일) 막대그래프를 생성해 Base64 PNG 문자열로 반환합니다."""
    values = [daily_hours[day] for day in DAYS_ORDER]

    fig, ax = plt.subplots(figsize=(7, 3.8), dpi=120)
    bars = ax.bar(DAYS_ORDER, values, color="#4a7c59", width=0.55, edgecolor="#3a6347")

    ax.set_title("요일별 일정 시간", fontsize=13, fontweight="bold", pad=12)
    ax.set_ylabel("시간 (h)", fontsize=10)
    ax.set_ylim(0, max(values + [1.0]) * 1.25)
    ax.grid(axis="y", linestyle="--", alpha=0.4)
    ax.set_axisbelow(True)

    # 각 막대 위에 시간 수치 표시
    for bar, val in zip(bars, values):
        ax.text(
            bar.get_x() + bar.get_width() / 2,
            bar.get_height() + 0.1,
            f"{val:.1f}h",
            ha="center",
            va="bottom",
            fontsize=9,
        )

    fig.tight_layout()
    buf = io.BytesIO()
    fig.savefig(buf, format="png")
    plt.close(fig)
    buf.seek(0)

    encoded = base64.b64encode(buf.read()).decode("utf-8")
    return f"data:image/png;base64,{encoded}"


def generate_analytics_report():
    """
    SQLite schedules 테이블을 조회해
    일정 유형별 개수, 요일별 시간 집계, NumPy 통계, Matplotlib 그래프를 반환합니다.
    """
    conn = get_connection()
    try:
        rows = conn.execute("SELECT id, kind, name, time FROM schedules ORDER BY id ASC").fetchall()
    finally:
        conn.close()

    schedules = [dict(row) for row in rows]
    total_count = len(schedules)

    # 1. Pandas로 일정 유형(kind)별 개수 집계
    if schedules:
        df_all = pd.DataFrame(schedules)
        kind_counts = {str(k): int(v) for k, v in df_all["kind"].value_counts().items()}
    else:
        kind_counts = {}

    # 2. 요일과 시간을 정확히 추출할 수 있는 일정만 분리 (불가 시 제외 건수 증가)
    parsed_entries = []
    excluded_count = 0

    for item in schedules:
        extracted = _parse_schedule_time(item.get("time"))
        if not extracted:
            excluded_count += 1
            continue
        for day, hours in extracted:
            parsed_entries.append({"id": item["id"], "kind": item["kind"], "day": day, "hours": hours})

    # 3. Pandas로 요일별(월~일) 총 일정 시간 집계
    if parsed_entries:
        df_entries = pd.DataFrame(parsed_entries)
        grouped = df_entries.groupby("day")["hours"].sum().reindex(DAYS_ORDER, fill_value=0.0)
        daily_hours = {day: round(float(grouped[day]), 2) for day in DAYS_ORDER}
    else:
        daily_hours = {day: 0.0 for day in DAYS_ORDER}

    # 4. NumPy로 주간 총 시간, 일평균, 최댓값, 최솟값 및 가장 바쁜/여유로운 요일 계산
    hours_array = np.array([daily_hours[day] for day in DAYS_ORDER], dtype=float)
    max_idx = int(np.argmax(hours_array))
    min_idx = int(np.argmin(hours_array))
    summary = {
        "total_hours": round(float(np.sum(hours_array)), 2),
        "daily_avg": round(float(np.mean(hours_array)), 2),
        "max_hours": round(float(np.max(hours_array)), 2),
        "min_hours": round(float(np.min(hours_array)), 2),
    }
    busiest_day = {"day": DAYS_ORDER[max_idx], "hours": float(hours_array[max_idx])}
    freest_day = {"day": DAYS_ORDER[min_idx], "hours": float(hours_array[min_idx])}

    # 5. Matplotlib으로 요일별 일정 시간 막대그래프 생성
    chart_base64 = _build_daily_bar_chart(daily_hours)

    return {
        "total_schedules": total_count,
        "analyzed_schedules": total_count - excluded_count,
        "excluded_count": excluded_count,
        "kind_counts": kind_counts,
        "daily_hours": daily_hours,
        "summary": summary,
        "busiest_day": busiest_day,
        "freest_day": freest_day,
        "chart_image": chart_base64,
    }
