import { useState, useEffect } from 'react';
import { useApp, useToast, useModal } from '../context/AppContext';
import { KIND_LABEL } from '../data/initialData';

const KIND_OPTIONS = Object.entries(KIND_LABEL);

export default function AddScheduleModal() {
  const { addSchedule, updateSchedule } = useApp();
  const showToast = useToast();
  const { modal, closeModal } = useModal();

  const isEdit = Boolean(modal.schedule);

  const [kind,       setKind]       = useState('fixed-class');
  const [name,       setName]       = useState('');
  const [start,      setStart]      = useState('10:00');
  const [end,        setEnd]        = useState('12:00');
  const [repeat,     setRepeat]     = useState('매주 반복');
  const [alarm,      setAlarm]      = useState('하루 전 알림');
  const [timeText,   setTimeText]   = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!modal.open) return;
    if (modal.schedule) {
      setKind(modal.schedule.kind || 'fixed-class');
      setName(modal.schedule.name || '');
      setTimeText(modal.schedule.time || '');
    } else {
      setKind(modal.type === 'personal' ? 'personal-high' : 'fixed-class');
      setName('');
      setStart('10:00');
      setEnd('12:00');
      setRepeat('매주 반복');
      setAlarm('하루 전 알림');
      setTimeText('');
    }
  }, [modal.open, modal.type, modal.schedule]);

  if (!modal.open) return null;

  const handleSave = async () => {
    if (!name.trim()) { showToast('일정 이름을 입력해주세요.'); return; }
    if (isEdit && !timeText.trim()) { showToast('일정 시간 정보를 입력해주세요.'); return; }

    setSubmitting(true);
    try {
      if (isEdit) {
        await updateSchedule(modal.schedule.id, {
          kind,
          name: name.trim(),
          time: timeText.trim(),
        });
        showToast(`✅ "${name.trim()}" 일정이 수정되었습니다.`);
      } else {
        await addSchedule({
          kind,
          name: name.trim(),
          time: `${repeat} ${start} – ${end}`,
        });
        showToast(`✅ "${name.trim()}" 일정이 추가되었습니다.`);
      }
      setName('');
      closeModal();
    } catch {
      // 오류 토스트는 AppContext에서 처리됨
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && closeModal()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">
            {isEdit ? '일정 수정' : (modal.type === 'personal' ? '개인 일정 추가' : '고정 일정 추가')}
          </span>
          <span className="modal-close" onClick={closeModal}>✕</span>
        </div>

        <div className="form-group">
          <label>일정 종류</label>
          <select className="input-field" value={kind} onChange={e => setKind(e.target.value)}>
            {KIND_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>

        <div className="form-group">
          <label>일정 이름</label>
          <input className="input-field" type="text" placeholder="예) 자료구조, 운동, 독서"
            value={name} onChange={e => setName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !submitting && handleSave()}
            autoFocus
          />
        </div>

        {isEdit ? (
          <div className="form-group">
            <label>시간 및 알림 정보</label>
            <input className="input-field" type="text" placeholder="예) 매주 월·수 10:00 – 12:00"
              value={timeText} onChange={e => setTimeText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !submitting && handleSave()}
            />
          </div>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>시작 시간</label>
                <input className="input-field" type="time" value={start} onChange={e => setStart(e.target.value)} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>종료 시간</label>
                <input className="input-field" type="time" value={end} onChange={e => setEnd(e.target.value)} />
              </div>
            </div>

            <div className="form-group">
              <label>반복 / 날짜</label>
              <select className="input-field" value={repeat} onChange={e => setRepeat(e.target.value)}>
                {['매주 반복', '특정 날짜', '당일 1회'].map(r => <option key={r}>{r}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label>알림</label>
              <select className="input-field" value={alarm} onChange={e => setAlarm(e.target.value)}>
                {['없음', '당일 알림', '하루 전 알림', '이틀 전 알림'].map(a => <option key={a}>{a}</option>)}
              </select>
            </div>
          </>
        )}

        <div className="modal-actions">
          <button className="btn-sm-outline" onClick={closeModal} disabled={submitting}>취소</button>
          <button className="btn-sm-sage" onClick={handleSave} disabled={submitting}>
            {submitting ? '저장 중...' : (isEdit ? '수정 저장' : '저장')}
          </button>
        </div>
      </div>
    </div>
  );
}
