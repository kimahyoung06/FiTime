import { useMemo } from 'react';
import { INITIAL_EVENTS } from '../data/initialData';
import { useApp, useToast } from '../context/AppContext';

const DAYS   = ['월 23', '화 24', '수 25 (오늘)', '목 26', '금 27', '토 28', '일 29'];
const HOURS  = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
const TODAY  = 2; // 수요일 = index 2

const DAY_INDEX = { '월': 0, '화': 1, '수': 2, '목': 3, '금': 4, '토': 5, '일': 6 };

const TYPE_STYLE = {
  class:    { bg: '#eef4f0', border: '#9bb8a4', color: '#3a6347' },
  work:     { bg: '#f5ede0', border: '#c4a882', color: '#7a5c35' },
  task:     { bg: '#fdeaea', border: '#e05252', color: '#b03a3a' },
  personal: { bg: '#e0f0f4', border: '#7eb8c4', color: '#2a7a8a' },
  ai:       { bg: '#d6e8db', border: '#4a7c59', color: '#3a6347', dashed: true },
};

function pad(n) { return String(n).padStart(2, '0'); }

function kindToEventType(kind, name) {
  if (kind === 'fixed-class') return 'class';
  if (kind === 'fixed-work') return 'work';
  if (kind === 'personal-high' || (name && (name.includes('과제') || name.includes('시험')))) return 'task';
  return 'personal';
}

/* API에서 받아온 schedules 문자열(예: "매주 월·수 10:00 – 12:00")을 주간 캘린더 블록으로 변환 */
function parseScheduleToEvents(schedule) {
  const locked = schedule.kind.startsWith('fixed');
  const type   = kindToEventType(schedule.kind, schedule.name);
  const label  = schedule.name.replace(/\s*\([^)]*\)\s*$/, '');
  const segments = (schedule.time || '').split('/');
  const result = [];

  segments.forEach((seg, segIdx) => {
    const timeMatch = seg.match(/(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/);
    if (!timeMatch) return;

    const startH = Number(timeMatch[1]);
    const startM = Number(timeMatch[2]);
    const endH   = Number(timeMatch[3]);
    const endM   = Number(timeMatch[4]);

    const dayMatches = [...seg.matchAll(/(월|화|수|목|금|토|일)/g)].map(m => DAY_INDEX[m[1]]);
    const days = dayMatches.length > 0 ? [...new Set(dayMatches)] : [TODAY];

    days.forEach(day => {
      result.push({
        id: `s-${schedule.id}-${segIdx}-${day}`,
        day,
        startH,
        startM,
        endH,
        endM,
        label,
        type,
        locked,
      });
    });
  });

  return result;
}

export default function CalendarGrid() {
  const showToast = useToast();
  const { schedules } = useApp();

  const events = useMemo(() => {
    const apiEvents = schedules.flatMap(parseScheduleToEvents);
    // AI 추천 블록 등 캘린더 전용 기본 이벤트는 유지
    const aiEvents = INITIAL_EVENTS.filter(ev => ev.type === 'ai');
    return [...apiEvents, ...aiEvents];
  }, [schedules]);

  return (
    <div className="cal-wrap">
      <div className="cal-grid">
        {/* ── Header Row ── */}
        <div className="cal-day-header" style={{ borderLeft: 'none' }} />
        {DAYS.map((d, i) => {
          const isToday = i === TODAY;
          const parts   = d.split(' ');
          const dow     = parts[0];
          const date    = parts[1];
          return (
            <div key={d} className={`cal-day-header${isToday ? ' today' : ''}`}>
              <span style={{ display: 'block', fontSize: 11, marginBottom: 2 }}>{dow}</span>
              {isToday
                ? <div className="today-circle">{date}</div>
                : <span className="cal-day-date">{date}</span>}
              {isToday && <span style={{ fontSize: 10, color: 'var(--sage)' }}>(오늘)</span>}
            </div>
          );
        })}

        {/* ── Time Rows ── */}
        {HOURS.map(h => (
          <>
            <div key={`t${h}`} className="cal-time-label">{h}:00</div>
            {Array.from({ length: 7 }, (_, d) => {
              const cellEvents = events.filter(ev => ev.day === d && ev.startH === h);
              return (
                <div key={`c${h}${d}`} className={`cal-cell${d === TODAY ? ' today-col' : ''}`}>
                  {cellEvents.map(ev => {
                    const dur    = (ev.endH * 60 + ev.endM) - (ev.startH * 60 + ev.startM);
                    const height = dur / 60 * 50 - 4;
                    const top    = ev.startM / 60 * 50;
                    const st     = TYPE_STYLE[ev.type] || TYPE_STYLE.personal;
                    return (
                      <div
                        key={ev.id}
                        className={`cal-event${st.dashed ? ' dashed' : ''}`}
                        style={{
                          top, height,
                          background: st.bg,
                          borderLeftColor: st.border,
                          color: st.color,
                        }}
                        onClick={() => showToast(`📌 ${ev.label}  ${pad(ev.startH)}:${pad(ev.startM)} – ${pad(ev.endH)}:${pad(ev.endM)}`)}
                        title={ev.label}
                      >
                        {ev.locked && <span className="lock-icon">🔒 </span>}
                        {ev.label}
                        <div className="cal-event-time">{pad(ev.startH)}:{pad(ev.startM)} – {pad(ev.endH)}:{pad(ev.endM)}</div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </>
        ))}
      </div>
    </div>
  );
}
