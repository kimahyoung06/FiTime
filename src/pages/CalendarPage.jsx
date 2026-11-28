import { useState } from 'react';
import { useToast, useModal } from '../context/AppContext';
import CalendarGrid from '../components/CalendarGrid';
import { DEADLINES } from '../data/initialData';

const DAY_BADGE_CLS = { '오늘': 'ub-today', 'D-1': 'ub-d1', 'D-3': 'ub-d3', 'D-5': 'ub-d5' };
const URG_CLS       = { high: 'ub-high', mid: 'ub-mid', low: 'ub-low' };

export default function CalendarPage() {
  const showToast = useToast();
  const { openModal } = useModal();
  const [view, setView] = useState('주간');

  return (
    <div className="content-panel">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1>안녕하세요, 지훈님! 👋</h1>
          <div className="sub">2026년 11월 25일 수요일 · 오늘 남은 여유 시간 2시간</div>
        </div>
        <div className="header-actions">
          <button className="btn-icon" onClick={() => showToast('🔔 마감 임박 일정 4개')}>🔔</button>
          <button className="btn-primary" onClick={() => openModal('fixed')}>+ 빠른 일정 추가</button>
        </div>
      </div>

      {/* Calendar Card */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span className="card-title">2026년 11월 4주차</span>
            <div className="week-nav">
              <button className="week-nav-btn" onClick={() => showToast('이전 주')}>‹</button>
              <button className="today-btn">오늘</button>
              <button className="week-nav-btn" onClick={() => showToast('다음 주')}>›</button>
            </div>
          </div>

          <div className="legend">
            {[['dot-class','수업(고정)'],['dot-work','알바(고정)'],['dot-task','과제·시험'],['dot-personal','개인'],['dot-ai','AI 추천']].map(([cls,lbl]) => (
              <div key={cls} className="legend-item">
                <div className={`legend-dot ${cls}`} />
                {lbl}
              </div>
            ))}
          </div>

          <div className="view-toggle">
            {['일간','주간','월간'].map(v => (
              <button key={v} className={`view-btn${view === v ? ' active' : ''}`}
                onClick={() => { setView(v); if (v !== '주간') showToast(`${v} 보기`); }}>
                {v}
              </button>
            ))}
          </div>
        </div>
        <CalendarGrid />
      </div>

      {/* Deadlines */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px 10px' }}>
          <span className="card-title">
            마감 임박 일정{' '}
            <span style={{ background: 'var(--red)', color: 'white', borderRadius: '50%', width: 20, height: 20, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, marginLeft: 6 }}>
              {DEADLINES.length}
            </span>
          </span>
          <button style={{ fontSize: 12, color: 'var(--sage)', fontWeight: 500, cursor: 'pointer', background: 'none', border: 'none' }}
            onClick={() => showToast('일정 관리 페이지로 이동합니다.')}>
            전체 관리
          </button>
        </div>

        <div className="deadline-grid">
          {DEADLINES.map(d => (
            <div key={d.id} className="deadline-card">
              <span className={`urgency-badge ${DAY_BADGE_CLS[d.dayBadge] || 'ub-d5'}`}>{d.dayBadge}</span>
              {' '}
              <span className={`urgency-badge ${URG_CLS[d.urgency]}`}>
                {d.urgency === 'high' ? '높음' : d.urgency === 'mid' ? '보통' : '낮음'}
              </span>
              <div className="dl-title">{d.title}</div>
              <div className="dl-info">{d.info}</div>
              <span className="alarm-icon">{d.alarm}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
