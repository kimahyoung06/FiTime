import { useState } from 'react';
import { AppProvider, useApp, ToastDisplay } from './context/AppContext';
import LoginPage        from './pages/LoginPage';
import CalendarPage     from './pages/CalendarPage';
import AIPage           from './pages/AIPage';
import SchedulePage     from './pages/SchedulePage';
import SettingsPage     from './pages/SettingsPage';
import AddScheduleModal from './components/AddScheduleModal';

const NAV_ITEMS = [
  { id: 'cal', icon: '📅', label: '일정표' },
  { id: 'ai',  icon: '✦',  label: 'AI 분석' },
  { id: 'sch', icon: '➕', label: '일정 추가' },
  { id: 'set', icon: '⚙️', label: '설정' },
];

const PAGE_MAP = {
  cal: CalendarPage,
  ai:  AIPage,
  sch: SchedulePage,
  set: SettingsPage,
};

function Shell() {
  const { loggedIn, setLoggedIn } = useApp();
  const [tab, setTab] = useState('cal');

  if (!loggedIn) return <LoginPage />;

  const ActivePage = PAGE_MAP[tab] || CalendarPage;

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon">⏰</div>
          <div>
            <div className="sidebar-brand-name">FiTime</div>
            <div className="sidebar-brand-sub">AI 시간 최적화</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map(n => (
            <div key={n.id} className={`nav-item${tab === n.id ? ' active' : ''}`}
              onClick={() => setTab(n.id)}>
              <span className="nav-icon">{n.icon}</span>
              {n.label}
            </div>
          ))}
        </nav>

        <div className="sidebar-user">
          <div className="user-avatar">김</div>
          <div>
            <div className="user-name">김지훈</div>
            <div className="user-dept">컴퓨터공학과 3학년</div>
          </div>
          <span className="logout-btn" title="로그아웃"
            onClick={() => { if (window.confirm('로그아웃 하시겠습니까?')) setLoggedIn(false); }}>
            ↩
          </span>
        </div>
      </aside>

      <div className="main-content">
        <ActivePage />
      </div>

      <AddScheduleModal />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
      <ToastDisplay />
    </AppProvider>
  );
}
