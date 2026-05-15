import { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import HomeTab from './tabs/HomeTab';
import BudgetTab from './tabs/BudgetTab';
import HistoryTab from './tabs/HistoryTab';
import ProfileTab from './tabs/ProfileTab';
import AddModal from '../components/AddModal';
import BottomNav from '../components/BottomNav';
import './Dashboard.css';

export default function Dashboard({ showToast }) {
  const { user, profile } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const activeTab = location.pathname.split('/')[2] || 'home';

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'users', user.uid, 'transactions'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, snap => {
      setTransactions(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, err => console.error('Snapshot error:', err));
    return unsub;
  }, [user]);

  const spent  = transactions.reduce((s, tx) => s + (tx.amount || 0), 0);
  const budget = profile?.budget || 0;

  async function addTransaction(txData) {
    if (!user) return;
    try {
      await addDoc(collection(db, 'users', user.uid, 'transactions'), {
        ...txData,
        createdAt: serverTimestamp(),
        date: new Date().toLocaleDateString('en-NG', { day: 'numeric', month: 'short' }),
      });
      setShowModal(false);
      showToast('Expense saved ✅');
    } catch (err) {
      showToast('Failed to save. Try again.');
    }
  }

  return (
    <div className="dashboard-shell">
      <div className="page-shell dash-content">
        {activeTab === 'home'    && <HomeTab transactions={transactions} budget={budget} spent={spent} onAddClick={() => setShowModal(true)} showToast={showToast} />}
        {activeTab === 'budget'  && <BudgetTab transactions={transactions} budget={budget} />}
        {activeTab === 'history' && <HistoryTab transactions={transactions} />}
        {activeTab === 'profile' && <ProfileTab showToast={showToast} onAddClick={() => setShowModal(true)} />}
      </div>

      <button className="fab" onClick={() => setShowModal(true)} aria-label="Add expense">＋</button>

      <BottomNav activeTab={activeTab} onNavigate={tab => navigate(`/dashboard/${tab}`)} />

      {showModal && (
        <AddModal onClose={() => setShowModal(false)} onSave={addTransaction} />
      )}
    </div>
  );
}
