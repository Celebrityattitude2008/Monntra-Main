import { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Splash from './pages/Splash';
import Onboarding from './pages/Onboarding';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Settings from './pages/Settings';
import Privacy from './pages/Privacy';
import Notifications from './pages/Notifications';
import Toast from './components/Toast';

export default function App() {
  const { user, loading } = useAuth();
  const [toast, setToast] = useState({ msg: '', visible: false });

  function showToast(msg) {
    setToast({ msg, visible: true });
    setTimeout(() => setToast(t => ({ ...t, visible: false })), 3000);
  }

  if (loading) return <Splash />;

  return (
    <>
      <Routes>
        <Route path="/splash"       element={<Splash />} />
        <Route path="/onboarding"   element={<Onboarding />} />
        <Route path="/login"        element={!user ? <Login showToast={showToast} /> : <Navigate to="/dashboard" replace />} />
        <Route path="/register"     element={!user ? <Register showToast={showToast} /> : <Navigate to="/dashboard" replace />} />
        <Route path="/dashboard/*"  element={user ? <Dashboard showToast={showToast} /> : <Navigate to="/login" replace />} />
        <Route path="/settings"     element={user ? <Settings showToast={showToast} /> : <Navigate to="/login" replace />} />
        <Route path="/privacy"      element={user ? <Privacy showToast={showToast} /> : <Navigate to="/login" replace />} />
        <Route path="/notifications" element={user ? <Notifications showToast={showToast} /> : <Navigate to="/login" replace />} />
        <Route path="*"             element={<Navigate to={user ? '/dashboard' : '/onboarding'} replace />} />
      </Routes>
      <Toast message={toast.msg} visible={toast.visible} />
    </>
  );
}
