import { useState } from 'react';
import { useApp, useToast, useModal } from '../context/AppContext';
import { KIND_LABEL, KIND_CSS } from '../data/initialData';

const FILTERS = ['all', 'fixed', 'personal'];
const FILTER_LABEL = { all: '전체', fixed: '고정 일정', personal: '개인 일정' };

export default function SchedulePage() {
  const { schedules, loading, error, fetchSchedules, deleteSchedule } = useApp();
  const showToast = useToast();
  const { openModal } = useModal();
  const [filter, setFilter] = useState('all');

  const counts = {
    all:      schedules.length,
    fixed:    schedules.filter(s => s.kind.startsWith('fixed')).length,
    personal: schedules.filter(s => s.kind.startsWith('personal')).length,
  };

  const filtered = schedules.filter(s => {
    if (filter === 'all') return true;
    if (filter === 'fixed') return s.kind.startsWith('fixed');
    return s.kind.startsWith('personal');
  });

  const handleEdit = (s) => {
    openModal(s.kind.startsWith('fixed') ? 'fixed' : 'personal', s);
  };

  const handleDelete = async (s) => {
    if (window.confirm(`"${s.name}" 일정을 삭제할까요?`)) {
      try {
        await deleteSchedule(s.id);
        showToast(`🗑 "${s.name}" 삭제되었습니다.`);
      } catch {
        // 오류 토스트는 AppContext에서 처리됨
      }
    }
  };

  return (
    <div className="content-panel">
      <div className="page-header">
        <div>
          <h1>일정 추가 및 관리</h1>
          <div className="sub">고정 수업·아르바이트와 유동적인 개인 일정을 구분해 한곳에서 관리하세요.</div>
        </div>
      </div>

      <div className="sch-actions-row">
        <button className="btn-primary" onClick={() => openModal('fixed')}>📅 고정 일정 추가</button>
        <button className="btn-secondary" onClick={() => openModal('personal')}>📅 개인 일정 추가</button>
        <button className="btn-danger" style={{ marginLeft: 'auto' }}
          onClick={() => showToast('삭제할 일정을 먼저 선택해주세요.')}>
          🗑 일정 삭제하기
        </button>
      </div>

      <div className="tab-row">
        {FILTERS.map(f => (
          <button key={f} className={`tab-btn${filter === f ? ' active' : ''}`} onClick={() => setFilter(f)}>
            {FILTER_LABEL[f]} ({counts[f]})
          </button>
        ))}
      </div>

      <div className="sch-list">
        <span className="sch-note">고정 일정은 AI 빈 시간 계산에서 자동 제외됩니다.</span>
        {loading ? (
          <div className="sch-empty">일정을 불러오는 중입니다...</div>
        ) : error && schedules.length === 0 ? (
          <div className="sch-empty">
            <div>{error}</div>
            <button className="btn-sm-sage" style={{ marginTop: 10 }} onClick={fetchSchedules}>다시 시도</button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="sch-empty">일정이 없습니다.</div>
        ) : filtered.map(s => (
          <div key={s.id} className="sch-item">
            <span className={`sch-badge ${KIND_CSS[s.kind]}`}>{KIND_LABEL[s.kind]}</span>
            <div className="sch-info">
              <div className="sch-name">{s.name}</div>
              <div className="sch-time">{s.time}</div>
            </div>
            <div className="sch-btns">
              <button className="btn-xs btn-xs-edit" onClick={() => handleEdit(s)}>수정</button>
              <button className="btn-xs btn-xs-del"  onClick={() => handleDelete(s)}>삭제</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
