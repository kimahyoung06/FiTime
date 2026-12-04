import { useState, useEffect, useCallback } from 'react';
import { useToast, useApp, API_BASE } from '../context/AppContext';
import { TIMELINE_DATA, KIND_LABEL, KIND_CSS } from '../data/initialData';

const RECS = [
  {
    id: 'r1', urgency: 'high', label: '높음',
    title: '수요일 오후 3시부터 5시까지 전공 공부를 추천해요.',
    desc: '11월 25일 (수) · 15:00 – 17:00 (2시간)\n수요일 오후에는 2시간 연속으로 활용할 수 있는 여유 시간이 있어 집중 학습에 적합해요.',
    addLabel: '수요일 전공 공부', addTime: '15:00 – 17:00',
  },
  {
    id: 'r2', urgency: 'mid', label: '보통',
    title: '금요일 오후 1시부터 4시까지 시험 공부를 추천해요.',
    desc: '11월 27일 (금) · 13:00 – 16:00 (3시간)\n생산계획 수업 이후 3시간 연속 활용 가능한 시간이 확보되어 모의 문제를 풀기에 가장 좋아요.',
    addLabel: '금요일 시험 공부', addTime: '13:00 – 16:00',
  },
];

const URG_CLS = { high: 'ub-high', mid: 'ub-mid', low: 'ub-low' };
const QUICK_TAGS = ['시험 공부', '전공 과제', '독서', '운동', '취미 활동'];

export default function AIPage() {
  const showToast = useToast();
  const { addSchedule } = useApp();
  const [activeTags, setActiveTags] = useState(['시험 공부']);
  const [activity,   setActivity]   = useState('전공 공부');
  const [hours,      setHours]       = useState('2시간');
  const [priority,   setPriority]    = useState('높음');
  const [deadline,   setDeadline]    = useState('2026-11-28');

  const [analytics,        setAnalytics]        = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [analyticsError,   setAnalyticsError]   = useState(null);

  const fetchAnalytics = useCallback(async () => {
    setAnalyticsLoading(true);
    setAnalyticsError(null);
    try {
      const res = await fetch(`${API_BASE}/api/analytics`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `분석 리포트 조회 실패 (${res.status})`);
      setAnalytics(data);
    } catch (err) {
      setAnalyticsError(err.message || '분석 데이터를 불러오지 못했습니다.');
    } finally {
      setAnalyticsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const toggleTag = tag =>
    setActiveTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);

  const handleRequest = () => {
    showToast(`✦ AI가 "${activity}" 최적 시간대를 분석하고 있습니다...`);
    setTimeout(() => showToast(`✅ "${activity}"에 맞는 추천 일정을 찾았습니다!`), 2000);
  };

  const handleAddRec = (rec) => {
    addSchedule({ kind: 'personal-high', name: rec.addLabel, time: rec.addTime });
    showToast(`✅ "${rec.addLabel}" 일정이 추가되었습니다.`);
  };

  return (
    <div className="content-panel">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1>AI 여가 시간 분석 및 추천</h1>
          <div className="sub">이번 주 고정 일정을 분석해 가장 집중하기 좋은 빈 시간을 찾았어요.</div>
        </div>
        <div style={{ background: 'var(--sage-light)', color: 'var(--sage-dark)', borderRadius: 8, padding: '7px 14px', fontSize: 12, fontWeight: 600 }}>
          ✦ 11월 4주차 기준 분석 완료
        </div>
      </div>

      {/* Stats */}
      <div className="stat-grid">
        {[
          { label: '이번 주 총 여유 시간',    value: '18시간 30분', sub: '고정 수업·알바 제외 가용 시간' },
          { label: '가장 여유로운 요일',       value: '금요일 · 5시간', sub: '오전 수업 이후 오후 전체 활용 가능' },
          { label: '최장 연속 여유 시간',      value: '3시간 연속', sub: '금요일 13:00 – 16:00' },
          { label: '이번 주 남은 여유 시간',   value: '11시간 30분', sub: '수요일 오후 – 일요일 기준' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Timeline */}
      <div className="timeline-card">
        <div className="tc-header">
          <div>
            <div className="tc-title">주간 빈 시간 타임라인</div>
            <div className="tc-desc">연두색 영역이 AI가 찾아낸 활용 가능한 여유 시간이에요.</div>
          </div>
          <div className="tc-legend">
            {[
              { style: { background: '#d8e8dd', borderRadius: 3 }, label: '고정 일정' },
              { style: { background: '#d8edf0', borderRadius: 3 }, label: '개인 일정' },
              { style: { background: 'var(--sage-light)', border: '1.5px dashed var(--sage)', borderRadius: 3 }, label: '여유 시간' },
            ].map(l => (
              <div key={l.label} className="tc-legend-item">
                <div style={{ width: 12, height: 12, flexShrink: 0, ...l.style }} />
                {l.label}
              </div>
            ))}
          </div>
        </div>

        {TIMELINE_DATA.map(row => {
          const totalW = row.segs.reduce((s, x) => s + x.w, 0);
          return (
            <div key={row.day} className="tc-row">
              <div className="tc-day">{row.day}</div>
              <div className="tc-bar">
                {row.segs.map((seg, i) => (
                  <div key={i} className={`tc-seg ${seg.t}`} style={{ flex: seg.w }}>
                    {seg.w >= 1.5 ? seg.l : ''}
                  </div>
                ))}
              </div>
              <div className="tc-hours">{row.h}</div>
            </div>
          );
        })}
      </div>

      {/* Activity + Recommendations */}
      <div className="ai-two-col">
        {/* Request */}
        <div className="ai-panel">
          <div className="ap-title">원하는 활동 추천받기</div>
          <div className="ap-desc">하고 싶은 활동을 입력하면 가장 잘 맞는 시간대를 찾아드릴게요.</div>
          <div className="tag-row">
            {QUICK_TAGS.map(tag => (
              <span key={tag} className={`tag${activeTags.includes(tag) ? ' active' : ''}`}
                onClick={() => toggleTag(tag)}>{tag}</span>
            ))}
          </div>
          <div className="form-group">
            <input className="input-field" value={activity} onChange={e => setActivity(e.target.value)} placeholder="활동명" />
          </div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
            <select className="select-field" style={{ flex: 1 }} value={hours} onChange={e => setHours(e.target.value)}>
              {['1시간','2시간','3시간','4시간'].map(h => <option key={h}>{h}</option>)}
            </select>
            <select className="select-field" style={{ flex: 1 }} value={priority} onChange={e => setPriority(e.target.value)}>
              {['낮음','보통','높음'].map(p => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div className="form-group">
            <input className="input-field" type="date" value={deadline} onChange={e => setDeadline(e.target.value)} />
          </div>
          <button className="btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={handleRequest}>
            ✦ AI 일정 추천받기
          </button>
        </div>

        {/* Recommendations */}
        <div className="ai-panel">
          <div className="ap-title">AI 맞춤 추천 일정</div>
          {RECS.map(rec => (
            <div key={rec.id} className="rec-item">
              <div className="rec-header">
                <div className="rec-title">{rec.title}</div>
                <span className={`urgency-badge ${URG_CLS[rec.urgency]}`}>{rec.label}</span>
              </div>
              <div className="rec-desc">{rec.desc.split('\n').map((l, i) => <span key={i}>{l}<br /></span>)}</div>
              <div className="rec-actions">
                <button className="btn-sm-sage" onClick={() => handleAddRec(rec)}>일정 추가</button>
                <button className="btn-sm-outline" onClick={() => showToast('다른 시간대를 탐색합니다.')}>다른 시간 추천</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Weekly Analysis */}
      <div className="card">
        <div className="card-body">
          <div className="card-title">이번 주 시간 분석</div>
          <div className="analysis-grid">
            {[
              { label: '집중 학습 최적일', val: '금요일 (총 5시간 여유)', body: '오후 1시~4시 3시간 연속 공강을 과제와 시험 대비에 활용해 보세요.' },
              { label: '자투리 시간 활용 팁', val: '화·목 오전 1시간 공백', body: '짧은 공강에는 전공 도서 독서나 강의 복습 같은 가벼운 활동이 좋아요.' },
              { label: '남은 주간 밸런스', val: '학습 60% · 휴식/운동 40%', body: '이번 주 남은 11시간 30분 중 4시간은 운동과 취미로 비워두는 걸 추천해요.' },
            ].map(a => (
              <div key={a.label} className="analysis-card">
                <div className="ac-label">{a.label}</div>
                <div className="ac-val">{a.val}</div>
                <div className="ac-body">{a.body}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Python Backend Data Analytics Report */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">SQLite 일정 데이터 분석 리포트</div>
            <div className="sub" style={{ fontSize: 12, color: 'var(--text-sub)', marginTop: 2 }}>
              Python(Pandas · NumPy · Matplotlib) 백엔드에서 실시간으로 집계한 결과입니다.
            </div>
          </div>
          <button className="btn-sm-outline" onClick={fetchAnalytics} disabled={analyticsLoading}>
            {analyticsLoading ? '불러오는 중...' : '새로고침'}
          </button>
        </div>

        <div className="card-body">
          {analyticsLoading ? (
            <div className="sch-empty">일정 분석 리포트를 불러오는 중입니다...</div>
          ) : analyticsError ? (
            <div className="sch-empty">
              <div>⚠️ {analyticsError}</div>
              <button className="btn-sm-sage" style={{ marginTop: 10 }} onClick={fetchAnalytics}>
                다시 시도
              </button>
            </div>
          ) : analytics && (
            <>
              {/* 백엔드 NumPy/Pandas 요약 통계 */}
              <div className="stat-grid">
                <div className="stat-card" style={{ border: '1px solid var(--border)', boxShadow: 'none' }}>
                  <div className="stat-label">전체 일정 수</div>
                  <div className="stat-value">{analytics.total_schedules}개</div>
                  <div className="stat-sub">
                    분석 반영 {analytics.analyzed_schedules}개 · 제외 {analytics.excluded_count}개
                  </div>
                </div>
                <div className="stat-card" style={{ border: '1px solid var(--border)', boxShadow: 'none' }}>
                  <div className="stat-label">주간 총 일정 시간</div>
                  <div className="stat-value">{analytics.summary.total_hours}시간</div>
                  <div className="stat-sub">일평균 {analytics.summary.daily_avg}시간</div>
                </div>
                <div className="stat-card" style={{ border: '1px solid var(--border)', boxShadow: 'none' }}>
                  <div className="stat-label">가장 바쁜 요일</div>
                  <div className="stat-value">
                    {analytics.busiest_day.day}요일 · {analytics.busiest_day.hours}시간
                  </div>
                  <div className="stat-sub">최대 일정 시간 기준</div>
                </div>
                <div className="stat-card" style={{ border: '1px solid var(--border)', boxShadow: 'none' }}>
                  <div className="stat-label">가장 여유로운 요일</div>
                  <div className="stat-value">
                    {analytics.freest_day.day}요일 · {analytics.freest_day.hours}시간
                  </div>
                  <div className="stat-sub">최소 일정 시간 기준</div>
                </div>
              </div>

              {/* 일정 유형별 개수 */}
              <div style={{ marginBottom: 20 }}>
                <div className="stat-label" style={{ marginBottom: 8 }}>일정 유형별 개수</div>
                <div className="tag-row" style={{ marginBottom: 0 }}>
                  {Object.keys(analytics.kind_counts).length === 0 ? (
                    <span style={{ fontSize: 12, color: 'var(--text-sub)' }}>등록된 일정이 없습니다.</span>
                  ) : Object.entries(analytics.kind_counts).map(([kind, count]) => (
                    <span key={kind} className={`sch-badge ${KIND_CSS[kind] || ''}`}>
                      {KIND_LABEL[kind] || kind}: {count}개
                    </span>
                  ))}
                </div>
              </div>

              {/* Matplotlib 요일별 막대그래프 */}
              {analytics.chart_image && (
                <div style={{ textAlign: 'center', border: '1px solid var(--border)', borderRadius: 8, padding: 12 }}>
                  <img
                    src={analytics.chart_image}
                    alt="요일별 일정 시간 막대그래프"
                    style={{ maxWidth: '100%', height: 'auto' }}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
