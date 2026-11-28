import { useState } from 'react';
import { useApp, useToast } from '../context/AppContext';

export default function LoginPage() {
  const { setLoggedIn } = useApp();
  const showToast = useToast();
  const [email,    setEmail]    = useState('jihoon.kim@korea.ac.kr');
  const [pw,       setPw]       = useState('••••••••••');
  const [showPw,   setShowPw]   = useState(false);
  const [remember, setRemember] = useState(true);

  const handleLogin = () => {
    if (!email.trim()) { showToast('이메일을 입력해주세요.'); return; }
    setLoggedIn(true);
    showToast('✅ 로그인 성공! 환영합니다, 김지훈님.');
  };

  return (
    <div className="login-page">
      {/* ── Left Panel ── */}
      <div className="login-left">
        <div className="login-brand-wrap">
          <div className="login-brand-icon">⏰</div>
          <div>
            <div className="login-brand-name">FiTime</div>
            <div className="login-brand-sub">대학생 AI 시간 최적화</div>
          </div>
        </div>

        <div className="ai-badge">✦ 빈 시간 자동 분석</div>
        <p className="login-desc-text">
          수업, 아르바이트, 과제 사이의 숨어 있는 여유 시간을<br />
          AI가 찾아내어 시험 공부, 독서, 운동까지 균형 있게 채워드립니다.
        </p>

        <div className="preview-card">
          <div className="preview-header">
            <span className="preview-title">수요일 시간표 미리보기</span>
            <span className="preview-date">11월 25일</span>
          </div>
          {[
            { cls: 'pi-fixed',    icon: '🔄', label: '자료구조',                  time: '10:00 – 12:00' },
            { cls: 'pi-ai',       icon: '✦',  label: 'AI 추천 · 전공 공부 (2시간)', time: '15:00 – 17:00' },
            { cls: 'pi-personal', icon: '🏃', label: '운동',                       time: '18:30 – 19:30' },
          ].map(item => (
            <div key={item.label} className={`preview-item ${item.cls}`}>
              <span className="pi-label">{item.icon} {item.label}</span>
              <span className="pi-time">{item.time}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Right Panel ── */}
      <div className="login-right">
        <div className="login-box">
          <div className="lb-brand">
            <div className="sidebar-brand-icon" style={{ width: 28, height: 28, fontSize: 14 }}>⏰</div>
            <span className="lb-brand-name">FiTime</span>
            <span className="lb-badge">로그인</span>
          </div>
          <h1 className="lb-h1">반가워요! 오늘도 알찬 하루 보내세요 👋</h1>
          <p className="lb-desc">학교 이메일 또는 학번으로 로그인할 수 있어요.</p>

          <div className="form-group">
            <label>이메일 또는 학번</label>
            <div className="input-wrap">
              <span className="input-icon">👤</span>
              <input
                type="email" placeholder="jihoon.kim@korea.ac.kr"
                value={email} onChange={e => setEmail(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleLogin()}
              />
            </div>
          </div>

          <div className="form-group">
            <label>비밀번호</label>
            <div className="input-wrap">
              <span className="input-icon">🔒</span>
              <input
                type={showPw ? 'text' : 'password'} placeholder="비밀번호"
                value={pw} onChange={e => setPw(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleLogin()}
              />
              <span className="input-icon" style={{ cursor: 'pointer' }} onClick={() => setShowPw(v => !v)}>
                {showPw ? '🙈' : '👁'}
              </span>
            </div>
          </div>

          <div className="remember-row">
            <input type="checkbox" id="remember" checked={remember} onChange={e => setRemember(e.target.checked)} />
            <label htmlFor="remember" style={{ cursor: 'pointer' }}>로그인 상태 유지</label>
          </div>

          <button className="btn-login-full" onClick={handleLogin}>로그인</button>

          <div className="login-links">
            <button className="login-link-btn" onClick={() => showToast('회원가입 페이지로 이동합니다.')}>회원가입</button>
            <span>|</span>
            <button className="login-link-btn" onClick={() => showToast('비밀번호 재설정 이메일을 발송합니다.')}>비밀번호 찾기</button>
          </div>

          <p className="login-footer">© 2026 FiTime. 대학생을 위한 차분한 일정 관리 파트너</p>
        </div>
      </div>
    </div>
  );
}
