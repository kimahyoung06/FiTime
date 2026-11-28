import { createContext, useContext, useState, useCallback } from 'react';
import { INITIAL_SCHEDULES } from '../data/initialData';

/* ── Context declarations ── */
const ToastCtx = createContext(null);
const ModalCtx = createContext(null);
const AppCtx   = createContext(null);
const ToastStateCtx = createContext({ msg: '', show: false });

export function useToast()      { return useContext(ToastCtx); }
export function useModal()      { return useContext(ModalCtx); }
export function useApp()        { return useContext(AppCtx); }
export function useToastState() { return useContext(ToastStateCtx); }

let _nextId = 9;

export function AppProvider({ children }) {
  const [toastState, setToastState] = useState({ msg: '', show: false });
  const [modal,      setModal]      = useState({ open: false, type: 'fixed' });
  const [schedules,  setSchedules]  = useState(INITIAL_SCHEDULES);
  const [loggedIn,   setLoggedIn]   = useState(false);
  const [darkMode,   setDarkMode]   = useState(false);

  const showToast = useCallback((msg) => {
    setToastState({ msg, show: true });
    setTimeout(() => setToastState(t => ({ ...t, show: false })), 3000);
  }, []);

  const openModal  = useCallback((type = 'fixed') => setModal({ open: true, type }), []);
  const closeModal = useCallback(() => setModal(m => ({ ...m, open: false })), []);

  const addSchedule = useCallback((s) => {
    setSchedules(prev => [...prev, { ...s, id: _nextId++ }]);
  }, []);

  const deleteSchedule = useCallback((id) => {
    setSchedules(prev => prev.filter(s => s.id !== id));
  }, []);

  return (
    <AppCtx.Provider value={{ loggedIn, setLoggedIn, schedules, addSchedule, deleteSchedule, darkMode, setDarkMode }}>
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
