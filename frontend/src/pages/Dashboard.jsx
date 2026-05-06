import React, { useEffect, useState } from 'react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, AreaChart, Area
} from 'recharts';
import { getDashboardSummary } from '../utils/api';
import {
  Zap, Droplets, Trash2, Leaf, Car, TrendingUp, TrendingDown,
  Award, Target, ChevronRight, Flame, Wind, ArrowUpRight, Star
} from 'lucide-react';

const PALETTE = ['#ff6120','#00c9a7','#4d87ff','#fbbf24','#a78bfa','#f87171'];

const MOCK_CHART = [
  { month:'Jul', energy:145, water:38, waste:28 },
  { month:'Aug', energy:132, water:36, waste:25 },
  { month:'Sep', energy:168, water:41, waste:30 },
  { month:'Oct', energy:121, water:35, waste:22 },
  { month:'Nov', energy:98,  water:32, waste:19 },
  { month:'Dec', energy:112, water:34, waste:21 },
];

const MOCK_PIE = [
  { name:'Electricity', value:42 },
  { name:'Transport',   value:28 },
  { name:'Food',        value:18 },
  { name:'Other',       value:12 },
];

function ScoreRing({ score, size = 130 }) {
  const [animated, setAnimated] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setAnimated(score), 200);
    return () => clearTimeout(t);
  }, [score]);
  const r = (size / 2) - 12;
  const circ = 2 * Math.PI * r;
  const fill = (animated / 100) * circ;
  const color = score >= 70 ? '#00c9a7' : score >= 50 ? '#fbbf24' : '#f87171';
  return (
    <div style={{ position:'relative', display:'inline-flex', alignItems:'center', justifyContent:'center', width:size, height:size }}>
      {/* Glow ring */}
      <div style={{ position:'absolute', inset:0, borderRadius:'50%', background:`radial-gradient(circle, ${color}15 0%, transparent 70%)` }} />
      <svg width={size} height={size} style={{ transform:'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--gray-100)" strokeWidth="10" />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={`${fill} ${circ}`} strokeLinecap="round"
          style={{ transition:'stroke-dasharray 1.2s cubic-bezier(0.4,0,0.2,1)', filter:`drop-shadow(0 0 6px ${color}60)` }}
        />
      </svg>
      <div style={{ position:'absolute', textAlign:'center' }}>
        <div style={{ fontFamily:'var(--font-display)', fontSize:'2rem', fontWeight:900, color, lineHeight:1 }}>{score}</div>
        <div style={{ fontSize:'0.68rem', color:'var(--text-muted)', fontWeight:600, letterSpacing:'0.05em' }}>/ 100</div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, unit, change, accent, delay }) {
  const isUp = change > 0;
  return (
    <div className="stat-card fade-in-up" style={{ '--accent-color': accent, animationDelay: delay }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
        <div style={{ width:42, height:42, borderRadius:12, background:`${accent}15`, display:'flex', alignItems:'center', justifyContent:'center', boxShadow:`0 2px 12px ${accent}25` }}>
          <Icon size={20} color={accent} />
        </div>
        {change !== undefined && (
          <span style={{ display:'flex', alignItems:'center', gap:3, fontSize:'0.73rem', fontWeight:600, fontFamily:'var(--font-mono)',
            color: isUp ? 'var(--red-400)' : 'var(--teal-400)',
            background: isUp ? '#fef2f2' : 'var(--teal-50)',
            padding:'3px 8px', borderRadius:'var(--radius-pill)'
          }}>
            {isUp ? <TrendingUp size={11}/> : <TrendingDown size={11}/>}
            {Math.abs(change)}%
          </span>
        )}
      </div>
      <div className="stat-value" style={{ '--accent-color': accent }}>{value}</div>
      <div className="stat-unit">{unit}</div>
      <div className="stat-label">{label}</div>
      {/* Bottom accent line */}
      <div style={{ position:'absolute', bottom:0, left:0, right:0, height:3, background:`linear-gradient(90deg,${accent},${accent}40)`, borderRadius:'0 0 var(--radius-lg) var(--radius-lg)', opacity:0.7 }} />
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:'white', border:'1px solid var(--border-subtle)', borderRadius:12, padding:'12px 16px', boxShadow:'var(--shadow-md)', minWidth:140 }}>
      <div style={{ fontSize:'0.78rem', color:'var(--text-muted)', marginBottom:8, fontWeight:600 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ display:'flex', alignItems:'center', gap:6, fontSize:'0.82rem', marginBottom:4 }}>
          <div style={{ width:8, height:8, borderRadius:2, background:p.color }} />
          <span style={{ color:'var(--text-secondary)' }}>{p.name}:</span>
          <span style={{ color:'var(--text-primary)', fontWeight:700, fontFamily:'var(--font-mono)' }}>{p.value}</span>
        </div>
      ))}
    </div>
  );
};

function AchievementBadge({ icon, label, earned }) {
  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:6, opacity: earned ? 1 : 0.4 }}>
      <div style={{
        width:52, height:52, borderRadius:'50%',
        background: earned ? 'linear-gradient(135deg,var(--orange-400),var(--amber-400))' : 'var(--gray-100)',
        display:'flex', alignItems:'center', justifyContent:'center',
        boxShadow: earned ? '0 4px 14px rgba(255,97,32,0.3)' : 'none',
        fontSize:'1.4rem'
      }}>{icon}</div>
      <span style={{ fontSize:'0.7rem', color: earned ? 'var(--text-secondary)' : 'var(--text-muted)', fontWeight:600, textAlign:'center' }}>{label}</span>
      {earned && <div style={{ width:16, height:16, borderRadius:'50%', background:'var(--teal-400)', display:'flex', alignItems:'center', justifyContent:'center' }}>
        <span style={{ color:'white', fontSize:'0.6rem', fontWeight:800 }}>✓</span>
      </div>}
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('energy');

  useEffect(() => {
    getDashboardSummary()
      .then(r => setData(r.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
      <div className="skeleton" style={{ height:36, width:260 }} />
      <div className="stat-grid">
        {[1,2,3,4].map(i => <div key={i} className="skeleton" style={{ height:130 }} />)}
      </div>
      <div className="grid-2">
        {[1,2].map(i => <div key={i} className="skeleton" style={{ height:280 }} />)}
      </div>
    </div>
  );

  // Use real backend data when available, fall back to sensible defaults
  const score = data?.currentMonth?.sustainabilityScore ?? data?.trends?.score?.current ?? 73;
  const cm    = data?.currentMonth;

  // Build chart data from backend history or fall back to mock
  const chartData = data?.charts
    ? data.charts.labels.map((month, i) => ({
        month,
        energy: data.charts.energy[i],
        water:  Math.round(data.charts.water[i] / 100),  // scale L→ hundreds for chart
        waste:  data.charts.waste[i],
      }))
    : MOCK_CHART;

  const pieData = MOCK_PIE;
  const achievements = (data?.achievements || []).map(a => ({
    icon: a.icon, label: a.title || a.label, earned: a.earned
  })).concat(
    // Pad with defaults if fewer than 4
    data?.achievements?.length >= 4 ? [] : [
      { icon:'🌱', label:'First Swap',  earned:true  },
      { icon:'⚡', label:'10 hr Club',  earned:true  },
      { icon:'⭐', label:'5-Star',       earned:true  },
      { icon:'🚀', label:'Mentor',       earned:false },
    ].slice(data?.achievements?.length || 0)
  );

  return (
    <div>
      {/* Hero Banner */}
      <div className="page-header">
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:16 }}>
          <div>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
              <span className="badge-orange badge" style={{ fontSize:'0.68rem' }}>
                <Leaf size={10} /> LIVE DASHBOARD
              </span>
            </div>
            <h1 style={{ fontFamily:'var(--font-display)', fontSize:'2rem', fontWeight:900, color:'var(--text-primary)', lineHeight:1.1 }}>
              Hi, Hanny 👋
            </h1>
            <p style={{ color:'var(--text-secondary)', marginTop:6, fontSize:'0.92rem' }}>
              Your sustainability score improved <strong style={{ color:'var(--teal-500)' }}>+5pts</strong> this week. Keep it up!
            </p>
          </div>

          {/* Score Card */}
          <div style={{
            background:'linear-gradient(135deg,var(--orange-500),var(--orange-400))',
            borderRadius:'var(--radius-xl)', padding:'22px 28px',
            display:'flex', alignItems:'center', gap:24,
            boxShadow:'0 8px 30px rgba(255,97,32,0.3)',
            color:'white', minWidth:280, position:'relative', overflow:'hidden'
          }}>
            <div style={{ position:'absolute', top:-20, right:-20, width:100, height:100, borderRadius:'50%', background:'rgba(255,255,255,0.1)' }} />
            <div style={{ position:'absolute', bottom:-30, right:40, width:70, height:70, borderRadius:'50%', background:'rgba(255,255,255,0.07)' }} />
            <ScoreRing score={score} size={100} />
            <div>
              <div style={{ fontSize:'0.72rem', fontWeight:700, opacity:0.8, letterSpacing:'0.1em', textTransform:'uppercase', marginBottom:6 }}>Eco Score</div>
              <div style={{ fontFamily:'var(--font-display)', fontSize:'1.5rem', fontWeight:800, marginBottom:4 }}>
                {score >= 70 ? 'Excellent' : score >= 50 ? 'Good' : 'Needs Work'}
              </div>
              <div style={{ fontSize:'0.8rem', opacity:0.85 }}>Top 12% in your area</div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="stat-grid mb-6">
        <StatCard icon={Zap}      label="Monthly Energy"   value={cm?.energyKwh         ?? 112}  unit="kWh"      change={data?.trends?.energy?.change   ?? -8}  accent="#ff6120" delay="0s" />
        <StatCard icon={Droplets} label="Water Usage"      value={cm?.waterLiters        ?? 3400} unit="L/month"  change={data?.trends?.water?.change    ?? -5}  accent="#00c9a7" delay="0.07s" />
        <StatCard icon={Trash2}   label="Waste Generated"  value={cm?.wasteKg            ?? 21}   unit="kg"       change={data?.trends?.waste?.change    ?? 2}   accent="#4d87ff" delay="0.14s" />
        <StatCard icon={Car}      label="Carbon Footprint" value={cm?.carbonFootprintTonnes ?? 1.2} unit="t CO₂"  change={data?.trends?.score?.change    ?? -12} accent="#fbbf24" delay="0.21s" />
      </div>

      {/* Charts Row */}
      <div className="grid-2 mb-6">
        {/* Trend Chart */}
        <div className="card">
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:18 }}>
            <div>
              <div className="card-title">Usage Trends</div>
              <div style={{ fontSize:'0.9rem', fontWeight:600, color:'var(--text-primary)' }}>6 Month Overview</div>
            </div>
            <div className="tab-bar" style={{ padding:3 }}>
              {['energy','water','waste'].map(t => (
                <button key={t} className={`tab-btn ${activeTab===t?'active':''}`} onClick={() => setActiveTab(t)} style={{ padding:'5px 10px', fontSize:'0.76rem', textTransform:'capitalize' }}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="grad1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={activeTab==='energy'?'#ff6120':activeTab==='water'?'#00c9a7':'#4d87ff'} stopOpacity={0.18}/>
                  <stop offset="95%" stopColor={activeTab==='energy'?'#ff6120':activeTab==='water'?'#00c9a7':'#4d87ff'} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize:11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey={activeTab} stroke={activeTab==='energy'?'#ff6120':activeTab==='water'?'#00c9a7':'#4d87ff'} strokeWidth={2.5} fill="url(#grad1)" dot={{ r:3, fill:'white', strokeWidth:2 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="card">
          <div className="card-title">Carbon Breakdown</div>
          <div style={{ fontSize:'0.9rem', fontWeight:600, color:'var(--text-primary)', marginBottom:16 }}>By Category</div>
          <div style={{ display:'flex', alignItems:'center', gap:24 }}>
            <ResponsiveContainer width="50%" height={160}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={42} outerRadius={70} paddingAngle={3} dataKey="value">
                  {pieData.map((_, i) => <Cell key={i} fill={PALETTE[i]} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div style={{ flex:1, display:'flex', flexDirection:'column', gap:10 }}>
              {pieData.map((d, i) => (
                <div key={i} style={{ display:'flex', alignItems:'center', gap:10 }}>
                  <div style={{ width:10, height:10, borderRadius:3, background:PALETTE[i], flexShrink:0 }} />
                  <span style={{ flex:1, fontSize:'0.82rem', color:'var(--text-secondary)' }}>{d.name}</span>
                  <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                    <div style={{ width:50, height:5, borderRadius:10, background:'var(--gray-100)', overflow:'hidden' }}>
                      <div style={{ width:`${d.value}%`, height:'100%', background:PALETTE[i], borderRadius:10 }} />
                    </div>
                    <span style={{ fontSize:'0.78rem', fontFamily:'var(--font-mono)', color:'var(--text-primary)', fontWeight:700, minWidth:26 }}>{d.value}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid-2">
        {/* Achievements */}
        <div className="card">
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
            <div>
              <div className="card-title">Badges</div>
              <div style={{ fontSize:'0.9rem', fontWeight:600, color:'var(--text-primary)' }}>Achievements Earned</div>
            </div>
            <button className="btn btn-ghost btn-sm" style={{ fontSize:'0.78rem', color:'var(--orange-500)' }}>
              View all <ChevronRight size={12} />
            </button>
          </div>
          <div style={{ display:'flex', justifyContent:'space-around', padding:'8px 0' }}>
            {achievements.map((a, i) => (
              <AchievementBadge key={i} icon={a.icon} label={a.label} earned={a.earned} />
            ))}
          </div>
          <div style={{ marginTop:20, padding:'14px 16px', background:'var(--orange-50)', borderRadius:'var(--radius-md)', border:'1px solid var(--orange-100)' }}>
            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
              <Flame size={16} color="var(--orange-500)" />
              <span style={{ fontSize:'0.84rem', color:'var(--orange-600)', fontWeight:600 }}>7-day streak! Keep going to unlock Mentor badge 🚀</span>
            </div>
          </div>
        </div>

        {/* Quick Tips */}
        <div className="card">
          <div className="card-title">Eco Tips</div>
          <div style={{ fontSize:'0.9rem', fontWeight:600, color:'var(--text-primary)', marginBottom:16 }}>Today's Recommendations</div>
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {[
              { icon:'💡', tip:'Switch to LED bulbs — save up to 80% energy', tag:'Energy', color:'#ff6120' },
              { icon:'🚿', tip:'Fix leaky taps — can waste 20L per day',    tag:'Water',  color:'#00c9a7' },
              { icon:'♻️', tip:'Start composting kitchen waste this week',   tag:'Waste',  color:'#4d87ff' },
            ].map((t, i) => (
              <div key={i} style={{ display:'flex', gap:12, padding:'12px 14px', background:'var(--gray-50)', borderRadius:'var(--radius-md)', border:'1px solid var(--border-subtle)', cursor:'pointer', transition:'all 0.2s' }}
                onMouseOver={e => { e.currentTarget.style.background='var(--gray-100)'; e.currentTarget.style.transform='translateX(4px)'; }}
                onMouseOut={e => { e.currentTarget.style.background='var(--gray-50)'; e.currentTarget.style.transform='translateX(0)'; }}
              >
                <span style={{ fontSize:'1.2rem', flexShrink:0 }}>{t.icon}</span>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:'0.84rem', color:'var(--text-primary)', fontWeight:500, lineHeight:1.4 }}>{t.tip}</div>
                </div>
                <div>
                  <span className="badge" style={{ background:`${t.color}12`, color:t.color, border:`1px solid ${t.color}25`, fontSize:'0.65rem', padding:'2px 8px', borderRadius:100 }}>
                    {t.tag}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
