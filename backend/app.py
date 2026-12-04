from flask import Flask, jsonify, request
from flask_cors import CORS

from analytics import generate_analytics_report
from database import get_connection, init_db

app = Flask(__name__)
# React(Vite) 개발 서버 및 배포된 프론트엔드에서의 API 요청 허용
CORS(app)

VALID_KINDS = {
    "fixed-class",
    "fixed-work",
    "personal-high",
    "personal-mid",
    "personal-low",
}

# 서버 시작 시 DB 테이블 및 초기 데이터 준비
init_db()


@app.get("/api/health")
def health_check():
    """서버 동작 여부 확인용 엔드포인트"""
    return jsonify({"status": "ok"}), 200


@app.get("/api/schedules")
def get_schedules():
    """전체 일정 목록 조회 (Read)"""
    with get_connection() as conn:
        rows = conn.execute(
            "SELECT id, kind, name, time FROM schedules ORDER BY id ASC"
        ).fetchall()
    return jsonify([dict(row) for row in rows]), 200


@app.post("/api/schedules")
def create_schedule():
    """새 일정 등록 (Create)"""
    data = request.get_json(silent=True) or {}
    kind = (data.get("kind") or "").strip()
    name = (data.get("name") or "").strip()
    time = (data.get("time") or "").strip()

    if not kind or not name or not time:
        return jsonify({"error": "kind, name, time 필드는 모두 필수입니다."}), 400
    if kind not in VALID_KINDS:
        return jsonify({"error": f"허용되지 않은 kind 값입니다: {kind}"}), 400

    with get_connection() as conn:
        cursor = conn.execute(
            "INSERT INTO schedules (kind, name, time) VALUES (?, ?, ?)",
            (kind, name, time),
        )
        conn.commit()
        new_id = cursor.lastrowid
        row = conn.execute(
            "SELECT id, kind, name, time FROM schedules WHERE id = ?",
            (new_id,),
        ).fetchone()

    return jsonify(dict(row)), 201


@app.put("/api/schedules/<int:schedule_id>")
def update_schedule(schedule_id):
    """기존 일정 수정 (Update)"""
    data = request.get_json(silent=True) or {}

    with get_connection() as conn:
        existing = conn.execute(
            "SELECT id, kind, name, time FROM schedules WHERE id = ?",
            (schedule_id,),
        ).fetchone()
        if existing is None:
            return jsonify({"error": "해당 일정을 찾을 수 없습니다."}), 404

        kind = (data.get("kind") if data.get("kind") is not None else existing["kind"]).strip()
        name = (data.get("name") if data.get("name") is not None else existing["name"]).strip()
        time = (data.get("time") if data.get("time") is not None else existing["time"]).strip()

        if not kind or not name or not time:
            return jsonify({"error": "kind, name, time 값은 비어 있을 수 없습니다."}), 400
        if kind not in VALID_KINDS:
            return jsonify({"error": f"허용되지 않은 kind 값입니다: {kind}"}), 400

        conn.execute(
            "UPDATE schedules SET kind = ?, name = ?, time = ? WHERE id = ?",
            (kind, name, time, schedule_id),
        )
        conn.commit()
        updated = conn.execute(
            "SELECT id, kind, name, time FROM schedules WHERE id = ?",
            (schedule_id,),
        ).fetchone()

    return jsonify(dict(updated)), 200


@app.delete("/api/schedules/<int:schedule_id>")
def delete_schedule(schedule_id):
    """일정 삭제 (Delete)"""
    with get_connection() as conn:
        cursor = conn.execute(
            "DELETE FROM schedules WHERE id = ?",
            (schedule_id,),
        )
        conn.commit()
        if cursor.rowcount == 0:
            return jsonify({"error": "해당 일정을 찾을 수 없습니다."}), 404

    return jsonify({"deleted": True, "id": schedule_id}), 200


@app.get("/api/analytics")
def get_analytics():
    """일정 데이터 분석 리포트 조회 (Pandas · NumPy · Matplotlib)"""
    try:
        report = generate_analytics_report()
        return jsonify(report), 200
    except Exception as exc:
        return jsonify({"error": f"분석 리포트 생성 중 오류가 발생했습니다: {exc}"}), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
