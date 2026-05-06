import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import TransportPlanner from './pages/TransportPlanner';
import HomeAdvisor from './pages/HomeAdvisor';
import ChatPage from './pages/ChatPage';
import { Leaf, Map, Home, MessageCircle, Menu, X, Activity, Bell, Search, ChevronRight, Sparkles } from 'lucide-react';

const NAV_ITEMS = [
  { path: '/dashboard', label: 'Overview',   icon: Activity,       color: '#ff6120' },
  { path: '/transport', label: 'Transport',  icon: Map,            color: '#00c9a7' },
  { path: '/household', label: 'Home Life',  icon: Home,           color: '#4d87ff' },
  { path: '/chat',      label: 'EcoBot AI',  icon: MessageCircle,  color: '#a78bfa' },
];

function Sidebar({ open, onClose }) {
  return (
    <>
      {open && <div onClick={onClose} style={{ position:'fixed',inset:0,background:'rgba(15,23,42,0.4)',backdropFilter:'blur(4px)',zIndex:99,animation:'fadeIn 0.2s ease' }} />}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        {/* Logo */}
        <div style={{ padding:'24px 20px 20px', borderBottom:'1px solid var(--border-subtle)' }}>
          <div style={{ display:'flex', alignItems:'center', gap:12, justifyContent:'space-between' }}>
            <div style={{ display:'flex', alignItems:'center', gap:12 }}>
              <div style={{
                width:40, height:40, borderRadius:12,
                background:'linear-gradient(135deg,#ff6120,#ff8c55)',
                display:'flex', alignItems:'center', justifyContent:'center',
                boxShadow:'0 4px 14px rgba(255,97,32,0.35)', flexShrink:0
              }}>
                <Leaf size={20} color="#fff" />
              </div>
              <div>
                <div style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:'1.1rem', color:'var(--text-primary)', lineHeight:1.1 }}>
                  EcoLife<span style={{ color:'var(--orange-500)' }}>360</span>
                </div>
                <div style={{ fontSize:'0.68rem', color:'var(--text-muted)', fontWeight:500, letterSpacing:'0.05em' }}>Sustainability AI</div>
              </div>
            </div>
            <button onClick={onClose} style={{ display:'none', background:'none', border:'none', cursor:'pointer', color:'var(--text-muted)', padding:4, borderRadius:6 }} className="sidebar-close-btn">
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex:1, padding:'16px 12px', display:'flex', flexDirection:'column', gap:3, overflowY:'auto' }}>
          <div style={{ fontSize:'0.68rem', fontWeight:700, color:'var(--text-muted)', letterSpacing:'0.12em', textTransform:'uppercase', padding:'6px 10px 10px' }}>
            Navigation
          </div>
          {NAV_ITEMS.map(({ path, label, icon: Icon, color }) => (
            <NavLink
              key={path}
              to={path}
              onClick={onClose}
              className={({ isActive }) => isActive ? 'nav-item-active' : 'nav-item-base'}
              style={({ isActive }) => ({
                display:'flex', alignItems:'center', gap:12, padding:'11px 14px',
                borderRadius:'var(--radius-md)', textDecoration:'none',
                fontWeight: isActive ? 700 : 500, fontSize:'0.9rem',
                transition:'all var(--transition)',
                color: isActive ? color : 'var(--text-secondary)',
                background: isActive ? `${color}12` : 'transparent',
                border: isActive ? `1px solid ${color}25` : '1px solid transparent',
              })}
            >
              {({ isActive }) => (
                <>
                  <div style={{
                    width:34, height:34, borderRadius:10, flexShrink:0,
                    background: isActive ? `${color}20` : 'var(--gray-100)',
                    display:'flex', alignItems:'center', justifyContent:'center',
                    transition:'all var(--transition)',
                    boxShadow: isActive ? `0 2px 10px ${color}30` : 'none'
                  }}>
                    <Icon size={17} color={isActive ? color : 'var(--text-muted)'} />
                  </div>
                  <span style={{ flex:1 }}>{label}</span>
                  {isActive && <ChevronRight size={14} style={{ opacity:0.5 }} />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* AI Promo Card */}
        <div style={{ margin:'0 12px 16px' }}>
          <div style={{
            background:'linear-gradient(135deg,var(--orange-500),var(--orange-400))',
            borderRadius:'var(--radius-md)', padding:'16px',
            color:'white', position:'relative', overflow:'hidden'
          }}>
            <div style={{ position:'absolute', top:-10, right:-10, width:60, height:60, borderRadius:'50%', background:'rgba(255,255,255,0.12)' }} />
            <div style={{ position:'absolute', bottom:-5, right:20, width:40, height:40, borderRadius:'50%', background:'rgba(255,255,255,0.08)' }} />
            <Sparkles size={20} color="rgba(255,255,255,0.9)" style={{ marginBottom:8 }} />
            <div style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:'0.9rem', marginBottom:4 }}>AI Eco Insights</div>
            <div style={{ fontSize:'0.75rem', opacity:0.85, lineHeight:1.4 }}>Get personalized sustainability tips powered by AI</div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ padding:'16px 20px', borderTop:'1px solid var(--border-subtle)', display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:34, height:34, borderRadius:10, background:'linear-gradient(135deg,var(--teal-400),var(--teal-300))', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
            <span style={{ fontSize:'0.85rem', fontWeight:800, color:'white' }}>A</span>
          </div>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ fontWeight:600, fontSize:'0.85rem', color:'var(--text-primary)' }}>Hanny Yadav</div>
            <div style={{ fontSize:'0.72rem', color:'var(--text-muted)' }}>Eco Member</div>
          </div>
          <div style={{ width:8, height:8, borderRadius:'50%', background:'var(--teal-400)', animation:'pulse 2s ease infinite', boxShadow:'0 0 0 3px rgba(0,201,167,0.2)' }} />
        </div>
      </aside>
    </>
  );
}

function TopBar({ onMenuClick }) {
  const location = useLocation();
  const current = NAV_ITEMS.find(n => location.pathname.startsWith(n.path)) || NAV_ITEMS[0];
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const el = document.querySelector('.main-content');
    const onScroll = () => setScrolled((el?.scrollTop || window.scrollY) > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header style={{
      height:'var(--header-height)',
      background: scrolled ? 'rgba(255,255,255,0.92)' : 'var(--white)',
      backdropFilter: scrolled ? 'blur(12px)' : 'none',
      borderBottom:'1px solid var(--border-subtle)',
      display:'flex', alignItems:'center', padding:'0 28px', gap:14,
      position:'sticky', top:0, zIndex:50,
      transition:'all 0.3s ease',
      boxShadow: scrolled ? '0 2px 20px rgba(15,23,42,0.08)' : 'none'
    }}>
      <button onClick={onMenuClick} style={{ display:'none', background:'none', border:'none', color:'var(--text-secondary)', cursor:'pointer', padding:6, borderRadius:8 }} className="topbar-menu-btn">
        <Menu size={20} />
      </button>

      <div style={{ flex:1 }}>
        <div style={{ fontFamily:'var(--font-display)', fontSize:'1.1rem', fontWeight:800, color:'var(--text-primary)' }}>
          {current.label}
        </div>
        <div style={{ fontSize:'0.72rem', color:'var(--text-muted)', fontWeight:500 }}>
          {new Date().toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long' })}
        </div>
      </div>

      <div style={{ display:'flex', alignItems:'center', gap:10 }}>
        <div style={{ position:'relative', display:'flex', alignItems:'center' }}>
          <Search size={16} color="var(--text-muted)" style={{ position:'absolute', left:12 }} />
          <input placeholder="Search..." style={{
            background:'var(--gray-100)', border:'1.5px solid transparent',
            borderRadius:'var(--radius-pill)', padding:'8px 14px 8px 34px',
            fontSize:'0.82rem', color:'var(--text-primary)', outline:'none',
            fontFamily:'var(--font-body)', width:160, transition:'all 0.2s',
          }}
          onFocus={e => { e.target.style.background='white'; e.target.style.border='1.5px solid var(--orange-300)'; e.target.style.width='200px'; }}
          onBlur={e => { e.target.style.background='var(--gray-100)'; e.target.style.border='1.5px solid transparent'; e.target.style.width='160px'; }}
          />
        </div>
        <button style={{ position:'relative', background:'var(--gray-100)', border:'none', borderRadius:10, width:38, height:38, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', transition:'all 0.2s' }}
          onMouseOver={e => e.currentTarget.style.background='var(--gray-200)'}
          onMouseOut={e => e.currentTarget.style.background='var(--gray-100)'}
        >
          <Bell size={17} color="var(--text-secondary)" />
          <div style={{ position:'absolute', top:8, right:8, width:7, height:7, borderRadius:'50%', background:'var(--orange-500)', border:'2px solid white' }} />
        </button>
        <div style={{ width:36, height:36, borderRadius:10, background:'linear-gradient(135deg,var(--teal-400),var(--teal-300))', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', boxShadow:'var(--shadow-teal)', flexShrink:0 }}>
          <span style={{ fontWeight:800, color:'white', fontSize:'0.85rem' }}>A</span>
        </div>
      </div>
    </header>
  );
}

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="main-wrapper">
          <TopBar onMenuClick={() => setSidebarOpen(true)} />
          <main className="main-content">
            <Routes>
              <Route path="/"           element={<Dashboard />} />
              <Route path="/dashboard"  element={<Dashboard />} />
              <Route path="/transport"  element={<TransportPlanner />} />
              <Route path="/household"  element={<HomeAdvisor />} />
              <Route path="/chat"       element={<ChatPage />} />
              <Route path="*"           element={<Dashboard />} />
            </Routes>
          </main>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        @keyframes pulse  { 0%,100%{opacity:1} 50%{opacity:0.5} }
        @media(max-width:1024px){
          .topbar-menu-btn { display:flex !important; }
          .sidebar-close-btn { display:flex !important; }
        }
        @media(max-width:768px){
          header > div:nth-child(3) > div:first-child { display:none !important; }
        }
      `}</style>
    </BrowserRouter>
  );
}
