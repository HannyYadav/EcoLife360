import React, { useState, useRef, useEffect } from 'react';
import { sendMessage } from '../utils/api';
import { Send, Bot, User, Leaf, Zap, Droplets, Trash2, Map, Sparkles, RefreshCw } from 'lucide-react';

const QUICK_PROMPTS = [
  { label:'⚡ Reduce electricity bill',   q:'How can I reduce my electricity bill?' },
  { label:'💧 Save water at home',        q:'What are the best ways to save water at home?' },
  { label:'♻️ Manage waste better',       q:'How can I better manage waste and start recycling?' },
  { label:'🚇 Eco-friendly commuting',    q:'What is the most eco-friendly way to commute in Indian cities?' },
  { label:'☀️ Solar panel benefits',      q:'Should I install solar panels? What are the benefits in India?' },
  { label:'🌱 Improve my eco score',      q:'Give me 5 quick tips to improve my sustainability score this month.' },
];

function TypingIndicator() {
  return (
    <div style={{ display:'flex', gap:10, alignItems:'flex-start' }}>
      <div style={{ width:34, height:34, borderRadius:10, background:'linear-gradient(135deg,var(--teal-400),var(--teal-300))', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, boxShadow:'var(--shadow-teal)' }}>
        <Leaf size={16} color="white" />
      </div>
      <div className="chat-bubble bot" style={{ display:'flex', gap:5, alignItems:'center', padding:'14px 18px' }}>
        {[0,1,2].map(i => (
          <div key={i} style={{ width:7, height:7, borderRadius:'50%', background:'var(--teal-400)', animation:'typingBounce 1.2s ease infinite', animationDelay:`${i*0.18}s` }} />
        ))}
      </div>
    </div>
  );
}

function ChatMessage({ msg }) {
  const isBot = msg.role === 'assistant';
  return (
    <div style={{ display:'flex', gap:10, alignItems:'flex-start', flexDirection: isBot ? 'row' : 'row-reverse' }}>
      <div style={{
        width:34, height:34, borderRadius:10, flexShrink:0,
        display:'flex', alignItems:'center', justifyContent:'center',
        background: isBot ? 'linear-gradient(135deg,var(--teal-400),var(--teal-300))' : 'linear-gradient(135deg,var(--orange-500),var(--orange-400))',
        boxShadow: isBot ? 'var(--shadow-teal)' : 'var(--shadow-orange)',
      }}>
        {isBot ? <Leaf size={15} color="white" /> : <User size={15} color="white" />}
      </div>
      <div className={`chat-bubble ${isBot ? 'bot' : 'user'}`} style={{ maxWidth:'72%', whiteSpace:'pre-wrap', lineHeight:1.65 }}>
        {msg.content}
        {msg.source === 'fallback' && (
          <div style={{ marginTop:10, fontSize:'0.7rem', color:'var(--text-muted)', borderTop:'1px solid var(--border-subtle)', paddingTop:8, display:'flex', alignItems:'center', gap:4 }}>
            <Sparkles size={10} /> Quick response · <a href="https://aistudio.google.com" target="_blank" rel="noopener noreferrer" style={{ color:'var(--orange-400)', fontSize:'0.7rem' }}>Add Gemini API key for full AI</a>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ChatPage() {
  const [messages, setMessages] = useState([{
    role:'assistant',
    content:`Hi! I'm 🌱 EcoBot, your personal sustainability assistant.\n\nI can help you with:\n• Reducing electricity and water bills\n• Eco-friendly commuting in Indian cities\n• Waste reduction and recycling tips\n• Understanding your carbon footprint\n• Improving your sustainability score\n\nWhat would you like to know today?`,
    source:'system'
  }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior:'smooth' });
  }, [messages, loading]);

  async function handleSend(text) {
    const msg = (text || input).trim();
    if (!msg || loading) return;
    setInput('');
    const newHistory = [...messages, { role:'user', content:msg }];
    setMessages(newHistory);
    setLoading(true);
    try {
      const res = await sendMessage(msg, null, messages.filter(m => m.source !== 'system').slice(-6));
      setMessages([...newHistory, { role:'assistant', content: res.data?.response || 'No response.', source: res.data?.source }]);
    } catch {
      setMessages([...newHistory, { role:'assistant', content:'Sorry, I could not connect. Please check your server.', source:'error' }]);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  }

  function handleReset() {
    setMessages([{
      role:'assistant',
      content:`Hi! I'm 🌱 EcoBot, your personal sustainability assistant.\n\nWhat would you like to know today?`,
      source:'system'
    }]);
    setInput('');
  }

  return (
    <div>
      <div className="page-header">
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div>
            <h2 className="page-title">
              <div style={{ width:36, height:36, borderRadius:10, background:'linear-gradient(135deg,var(--teal-400),var(--teal-300))', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'var(--shadow-teal)' }}>
                <Leaf size={18} color="white" />
              </div>
              EcoBot AI
            </h2>
            <p className="page-subtitle">Powered by Gemini · Ask anything about sustainability</p>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={handleReset} style={{ gap:6 }}>
            <RefreshCw size={14} /> New chat
          </button>
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 280px', gap:20, alignItems:'start' }}>
        {/* Chat Window */}
        <div className="card" style={{ padding:0, overflow:'hidden', height:'68vh', display:'flex', flexDirection:'column' }}>
          {/* Messages */}
          <div style={{ flex:1, overflowY:'auto', display:'flex', flexDirection:'column', gap:14, padding:24 }}>
            {messages.map((msg, i) => (
              <ChatMessage key={i} msg={msg} />
            ))}
            {loading && <TypingIndicator />}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div style={{ display:'flex', gap:10, padding:'16px 20px', borderTop:'1px solid var(--border-subtle)', background:'var(--gray-50)' }}>
            <textarea
              ref={inputRef}
              className="input"
              placeholder="Ask about sustainability, eco tips, energy savings…"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              rows={1}
              style={{ resize:'none', overflow:'hidden', lineHeight:'1.5', paddingTop:10, paddingBottom:10, minHeight:42 }}
            />
            <button className="btn btn-primary" onClick={() => handleSend()} disabled={loading || !input.trim()} style={{ padding:'0 18px', flexShrink:0 }}>
              {loading ? <span className="loader" style={{ width:16, height:16, borderWidth:2 }} /> : <Send size={16} />}
            </button>
          </div>
        </div>

        {/* Quick Prompts Panel */}
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          <div className="card" style={{ padding:'16px 18px' }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:14 }}>
              <Sparkles size={15} color="var(--orange-400)" />
              <div style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:'0.85rem', color:'var(--text-primary)' }}>Quick Prompts</div>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              {QUICK_PROMPTS.map((p, i) => (
                <button key={i} onClick={() => handleSend(p.q)} disabled={loading} style={{
                  padding:'10px 13px', borderRadius:'var(--radius-md)',
                  border:'1.5px solid var(--border-subtle)', background:'var(--white)',
                  cursor:'pointer', textAlign:'left', width:'100%',
                  fontSize:'0.8rem', fontFamily:'var(--font-body)', color:'var(--text-secondary)',
                  fontWeight:500, transition:'all 0.18s',
                  lineHeight:1.4,
                }}
                onMouseOver={e => { e.currentTarget.style.borderColor='var(--orange-300)'; e.currentTarget.style.background='var(--orange-50)'; e.currentTarget.style.color='var(--orange-600)'; }}
                onMouseOut={e => { e.currentTarget.style.borderColor='var(--border-subtle)'; e.currentTarget.style.background='var(--white)'; e.currentTarget.style.color='var(--text-secondary)'; }}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Bot Info */}
          <div style={{ padding:'14px 16px', background:'var(--teal-50)', borderRadius:'var(--radius-md)', border:'1px solid var(--teal-100)' }}>
            <div style={{ fontSize:'0.78rem', fontWeight:700, color:'var(--teal-600)', marginBottom:8 }}>🌿 EcoBot Tips</div>
            <div style={{ fontSize:'0.76rem', color:'var(--teal-700)', lineHeight:1.6 }}>
              Ask in English or Hindi. I specialise in Indian sustainability context — local cities, climate, and practices.
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes typingBounce { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-6px)} }
        @media(max-width:768px){
          .chat-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
