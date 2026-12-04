import { createContext, useContext, useState, useCallback, useEffect } from 'react';

/* ── API Base URL (환경변수 우선, 기본값 로컬 Flask 서버) ── */
export const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

/* ── Context declarations ── */
const ToastCtx      = createContext(null);
const ModalCtx      = createContext(null);
const AppCtx        = createContext(null);
const ToastStateCtx = createContext({ msg: '', show: false });

export function useToast()      { return useContext(ToastCtx); }
export function useModal()      { return useContext(ModalCtx); }
export function useApp()        { return useContext(AppCtx); }
export function useToastState() { return useContext(ToastStateCtx); }

export function AppProvider({ children }) {
  const [toastState, setToastState] = useState({ msg: '', show: false });
  const [modal,      setModal]      = useState({ open: false, type: 'fixed', schedule: null });
  const [schedules,  setSchedules]  = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState(null);
  const [loggedIn,   setLoggedIn]   = useState(false);
  const [darkMode,   setDarkMode]   = useState(false);

  const showToast = useCallback((msg) => {
    setToastState({ msg, show: true });
    setTimeout(() => setToastState(t => ({ ...t, show: false })), 3000);
  }, []);

  const openModal  = useCallback((type = 'fixed', schedule = null) => {
    setModal({ open: true, type, schedule });
  }, []);
  const closeModal = useCallback(() => {
    setModal(m => ({ ...m, open: false, schedule: null }));
  }, []);

  /* ── 일정 조회 (GET /api/schedules) ── */
  const fetchSchedules = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/schedules`);
      if (!res.ok) throw new Error(`일정 조회 실패 (${res.status})`);
      const data = await res.json();
      setSchedules(data);
    } catch (err) {
      setError(err.message || '서버와 연결할 수 없습니다.');
      showToast('⚠️ 일정을 불러오지 못했습니다. 백엔드 서버를 확인해주세요.');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchSchedules();
  }, [fetchSchedules]);

  /* ── 일정 등록 (POST /api/schedules) ── */
  const addSchedule = useCallback(async (s) => {
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/schedules`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(s),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `일정 등록 실패 (${res.status})`);
      setSchedules(prev => [...prev, data]);
      return data;
    } catch (err) {
      setError(err.message);
      showToast(`⚠️ ${err.message}`);
      throw err;
    }
  }, [showToast]);

  /* ── 일정 수정 (PUT /api/schedules/:id) ── */
  const updateSchedule = useCallback(async (id, updates) => {
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/schedules/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `일정 수정 실패 (${res.status})`);
      setSchedules(prev => prev.map(item => (item.id === id ? data : item)));
      return data;
    } catch (err) {
      setError(err.message);
      showToast(`⚠️ ${err.message}`);
      throw err;
    }
  }, [showToast]);

  /* ── 일정 삭제 (DELETE /api/schedules/:id) ── */
  const deleteSchedule = useCallback(async (id) => {
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/schedules/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `일정 삭제 실패 (${res.status})`);
      setSchedules(prev => prev.filter(s => s.id !== id));
      return true;
    } catch (err) {
      setError(err.message);
      showToast(`⚠️ ${err.message}`);
      throw err;
    }
  }, [showToast]);

  return (
    <AppCtx.Provider value={{
      loggedIn, setLoggedIn,
      schedules, loading, error,
      fetchSchedules, addSchedule, updateSchedule, deleteSchedule,
      darkMode, setDarkMode,
    }}>
      <ToastCtx.Provider value={showToast}>
        <ToastStateCtx.Provider value={toastState}>
          <ModalCtx.Provider value={{ modal, openModal, closeModal }}>
            {children}
          </ModalCtx.Provider>
        </ToastStateCtx.Provider>
      </ToastCtx.Provider>
    </AppCtx.Provider>
  );
}

/* ── Toast UI component (rendered at App root) ── */
export function ToastDisplay() {
  const { msg, show } = useToastState();
  if (!show) return null;
  return (
    <div className="toast">{msg}</div>
  );
}
