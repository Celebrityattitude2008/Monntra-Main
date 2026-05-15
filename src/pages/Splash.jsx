import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Splash.css';

const logo = '/logo.jpg';

export default function Splash() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    const timer = setTimeout(() => {
      navigate(user ? '/dashboard' : '/onboarding', { replace: true });
    }, 2400);
    return () => clearTimeout(timer);
  }, [loading, user, navigate]);

  return (
    <div className="splash">
      <div className="splash-orb orb1" />
      <div className="splash-orb orb2" />
      <div className="splash-orb orb3" />
      <div className="splash-center">
        <div className="splash-logo-ring">
          <img src={logo} alt="Montra" className="splash-logo" />
        </div>
        <h1 className="splash-brand">Montra</h1>
        <p className="splash-tagline">Finance for every Nigerian student</p>
        <div className="splash-dots">
          <span /><span /><span />
        </div>
      </div>
    </div>
  );
}
