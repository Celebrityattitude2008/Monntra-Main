import { useState } from 'react';
import './HistoryTab.css';

const CATEGORY_EMOJI = { Food: '🍔', Transport: '🚌', Data: '📶', School: '📚', Misc: '📦' };
const FILTERS = ['All', 'Food', 'Transport', 'Data', 'School', 'Misc'];

export default function HistoryTab({ transactions }) {
  const [filter, setFilter] = useState('All');
  const [query, setQuery]   = useState('');

  const filtered = transactions.filter(tx => {
    const okCat = filter === 'All' || tx.category === filter;
    const okQ   = !query || (tx.title||'').toLowerCase().includes(query.toLowerCase()) || (tx.category||'').toLowerCase().includes(query.toLowerCase());
    return okCat && okQ;
  });

  return (
    <div className="history-tab">
      <div className="glass section-card" style={{ animation: 'fadeUp 0.35s ease both' }}>
        <div className="section-hd">
          <h2>Recent activity</h2>
          <span>🕐</span>
        </div>
        <div className="history-controls">
          <input
            type="search"
            placeholder="🔍  Search transactions..."
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          <div className="filter-chips">
            {FILTERS.map(f => (
              <button key={f} className={`chip${filter === f ? ' active' : ''}`} onClick={() => setFilter(f)}>
                {f === 'All' ? 'All' : `${CATEGORY_EMOJI[f]} ${f}`}
              </button>
            ))}
          </div>
        </div>
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            No transactions found
          </div>
        ) : (
          <div className="tx-list">
            {filtered.map(tx => (
              <div key={tx.id} className="tx-row">
                <div className="tx-meta">
                  <div className="tx-icon">{CATEGORY_EMOJI[tx.category] || '📦'}</div>
                  <div className="tx-text">
                    <h3>{tx.title}</h3>
                    <span>{tx.category} · {tx.date}</span>
                  </div>
                </div>
                <span className="tx-amount">-₦{(tx.amount||0).toLocaleString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
