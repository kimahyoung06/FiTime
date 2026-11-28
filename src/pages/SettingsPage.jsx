import { useApp, useToast } from '../context/AppContext';

export default function SettingsPage() {
  const { setLoggedIn, darkMode, setDarkMode } = useApp();
  const showToast = useToast();

  const handleDark = (e) => {
    setDarkMode(e.target.checked);
    document.documentElement.classList.toggle('dark', e.target.checked);
    showToast(e.target.checked ? '🌙 다크 모드가 활성화되었습니다.' : '☀️ 라이트 모드가 활성화되었습니다.');
  };

  const handleLogout = () => {
    if (window.confirm('로그아웃 하시겠습니까?')) {
      setLoggedIn(false);
      showToast('로그아웃 되었습니다.');
    }
  };

  return (
    <div className="content-panel">
      <div className="page-header">
        <div>
          <h1>설정</h1>
          <div className="sub">화면 표시 방식, 계정 정보, 알림 및 앱 환경을 관리합니다.</div>
        </div>
      </div>

      {/* 화면 설정 */}
      <div className="settings-section">
        <div className="settings-section-title">화면 설정</div>

        <div className="settings-item">
          <span className="si-icon">🌙</span>
          <div className="si-info">
            <div className="si-title">다크 모드</div>
            <div className="si-desc">어두운 환경에서 눈의 피로를 줄여주는 화면 모드를 사용합니다.</div>
          </div>
          <label className="toggle">
            <input type="checkbox" checked={darkMode} onChange={handleDark} />
            <span className="toggle-slider" />
          </label>
        </div>

        <div className="settings-item">
          <span className="si-icon">🔒</span>
          <div className="si-info">
            <div className="si-title">화면 잠금 설정</div>
            <div className="si-desc">일정 변경 전 PIN 또는 비밀번호 확인을 요청합니다.</div>
          </div>
          <label className="toggle">
            <input type="checkbox" onChange={() => showToast('화면 잠금 설정이 변경되었습니다.')} />
            <span className="toggle-slider" />
          </label>
        </div>

        <div className="settings-item">
          <span className="si-icon">🎨</span>
          <div className="si-info">
            <div className="si-title">화면 스타일 및 테마 설정</div>
            <div className="si-desc">차분한 세이지 그린 기본 테마가 적용되어 있습니다.</div>
          </div>
          <span className="si-action">세이지 그린 (기본)</span>
        </div>
      </div>

      {/* 계정 */}
      <div className="settings-section">
        <div className="settings-section-title">계정</div>

        <div className="settings-item">
          <span className="si-icon">📧</span>
          <div className="si-info">
            <div className="si-title">로그인 정보</div>
            <div className="si-desc">jihoon.kim@korea.ac.kr · 컴퓨터공학과 3학년</div>
          </div>
          <span className="badge-verified">인증됨</span>
        </div>

        <div className="settings-item">
          <span className="si-icon">👤</span>
          <div className="si-info">
            <div className="si-title">계정 정보 수정</div>
            <div className="si-desc">이름, 학과, 비밀번호를 변경할 수 있습니다.</div>
          </div>
          <button className="btn-modify" onClick={() => showToast('계정 정보 수정 페이지로 이동합니다.')}>수정하기</button>
        </div>

        <div className="settings-item">
          <span className="si-icon" style={{ color: 'var(--red)' }}>↩</span>
          <div className="si-info">
            <div className="si-title danger">로그아웃</div>
            <div className="si-desc">현재 기기에서 계정을 로그아웃하고 로그인 화면으로 이동합니다.</div>
          </div>
          <button className="btn-logout-s" onClick={handleLogout}>로그아웃</button>
        </div>
      </div>

      {/* 앱 설정 */}
      <div className="settings-section">
        <div className="settings-section-title">앱 설정</div>

        <div className="settings-item">
          <span className="si-icon">🌐</span>
          <div className="si-info">
            <div className="si-title">언어 설정</div>
            <div className="si-desc">앱 인터페이스 언어를 선택합니다.</div>
          </div>
          <span className="si-action">한국어</span>
        </div>

        <div className="settings-item">
          <span className="si-icon">🔔</span>
          <div className="si-info">
            <div className="si-title">알림 설정</div>
            <div className="si-desc">마감 임박 일정 및 AI 추천 알림을 받습니다.</div>
          </div>
          <label className="toggle">
            <input type="checkbox" defaultChecked onChange={e => showToast(e.target.checked ? '알림이 활성화되었습니다.' : '알림이 비활성화되었습니다.')} />
            <span className="toggle-slider" />
          </label>
        </div>

        <div className="settings-item">
          <span className="si-icon">📱</span>
          <div className="si-info">
            <div className="si-title">앱 버전 및 업데이트 정보</div>
            <div className="si-desc">최신 버전을 사용 중입니다.</div>
          </div>
          <span className="si-action">v2.4.0</span>
        </div>
      </div>

      {/* 고객지원 & 이용안내 */}
      <div className="settings-two-col">
        <div className="settings-section">
          <div className="settings-section-title">고객 지원</div>
          {[{ icon: '🕐', label: '문의하기' }, { icon: '📢', label: '공지사항' }].map(item => (
            <div key={item.label} className="settings-link-item"
              onClick={() => showToast(`${item.label} 페이지로 이동합니다.`)}>
              <span className="sli-label">{item.icon} {item.label}</span>
              <span>›</span>
            </div>
          ))}
        </div>
        <div className="settings-section">
          <div className="settings-section-title">이용 안내</div>
          {[{ icon: '📄', label: '서비스 이용약관' }, { icon: '🛡', label: '개인정보 처리방침' }].map(item => (
            <div key={item.label} className="settings-link-item"
              onClick={() => showToast(`${item.label}을 확인합니다.`)}>
              <span className="sli-label">{item.icon} {item.label}</span>
              <span>›</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
