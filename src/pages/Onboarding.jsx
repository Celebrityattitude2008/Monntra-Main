import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Onboarding.css';

const logo = '/logo.jpg';

const STEPS = [
  { emoji: '💰', title: 'Track every naira without the stress', copy: 'Log food, transport, data and school costs in seconds. Know exactly where your money goes.' },
  { emoji: '📊', title: 'Set budgets that actually work', copy: 'Build category goals and get colour signals before you overspend. Made for irregular student income.' },
  { emoji: '🎓', title: 'Save smarter, study better', copy: 'Spend less time worrying about money and more time studying with a wallet built for campus life.' },
];

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();

  function next() {
    if (step < STEPS.length - 1) setStep(s => s + 1);
    else navigate('/login');
  }

  const s = STEPS[step];
  return (
    <div className="page-shell">
      <div className="ob-topbar">
        <img src={logo} alt="Montra" className="ob-logo" />
        <button className="pill-btn" onClick={() => navigate('/login')}>Skip</button>
      </div>
      <div className="ob-card glass" style={{ animation: 'fadeUp 0.45s ease both' }}>
        <span className="step-pill">Step {step + 1} of {STEPS.length}</span>
        <div className="ob-emoji">{s.emoji}</div>
        <h1 className="ob-title">{s.title}</h1>
        <p className="ob-copy">{s.copy}</p>
        <div className="pager">
          {STEPS.map((_, i) => <span key={i} className={`dot${i === step ? ' active' : ''}`} />)}
        </div>
        <div className="ob-actions">
          <button className="secondary-btn" onClick={() => navigate('/login')}>Skip</button>
          <button className="primary-btn" style={{ flex: 1 }} onClick={next}>
            {step < STEPS.length - 1 ? 'Next →' : 'Get Started →'}
          </button>
        </div>
      </div>
    </div>
  );
}
