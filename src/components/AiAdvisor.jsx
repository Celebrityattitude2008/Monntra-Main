import { useState, useRef, useEffect } from 'react';
import { chatWithAI } from '../lib/gemini';
import { useAuth } from '../context/AuthContext';
import './AiAdvisor.css';

export default function AiAdvisor({ budget, spent, transactions, onClose }) {
  const { profile } = useAuth();
  const [messages, setMessages] = useState([
    { role: 'ai', text: `Hi ${profile?.name?.split(' ')[0] || 'there'}! 👋 I'm your Montra AI assistant. Ask me anything about your budget, spending habits, or saving strategies!` }
  ]);
  const [input, setInput]   = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function handleSend(e) {
    e.preventDefault();
    const msg = input.trim();
    if (!msg || loading) return;
    setInput('');
    setMessages(m => [...m, { role: 'user', text: msg }]);
    setLoading(true);
    try {
      const reply = await chatWithAI({
        message: msg,
        name: profile?.name || 'Student',
        budget, spent, transactions,
      });
      setMessages(m => [...m, { role: 'ai', text: reply }]);
    } catch (e) {
      setMessages(m => [...m, { role: 'ai', text: "Sorry, I couldn't connect. Check your internet and try again." }]);
    } finally {
      setLoading(false);
    }
  }

  const QUICK = ['How am I doing?', 'How to save on food?', 'Best data bundle tips?', 'Am I overspending?'];

  return (
    <div className="ai-advisor">
      <div className="ai-chat-header">
        <span className="ai-chat-title">✨ Montra AI</span>
        <button className="close-btn small" onClick={onClose}>✕</button>
      </div>
      <div className="ai-messages">
        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.role}`}>
            {m.role === 'ai' && <span className="msg-avatar">✨</span>}
            <p>{m.text}</p>
          </div>
        ))}
        {loading && (
          <div className="msg ai">
            <span className="msg-avatar">✨</span>
            <div className="typing-dots"><span/><span/><span/></div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
      <div className="quick-prompts">
        {QUICK.map(q => (
          <button key={q} className="quick-chip" onClick={() => { setInput(q); }}>
            {q}
          </button>
        ))}
      </div>
      <form onSubmit={handleSend} className="ai-input-row">
        <input
          type="text" placeholder="Ask about your budget…"
          value={input} onChange={e => setInput(e.target.value)}
          disabled={loading}
        />
        <button type="submit" className="send-btn" disabled={loading || !input.trim()}>
          {loading ? '⏳' : '↑'}
        </button>
      </form>
    </div>
  );
}
