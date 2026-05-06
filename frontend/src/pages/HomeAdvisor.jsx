import React, { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts';
import { getScore, getPredictions } from '../utils/api';
import { CheckCircle, Circle, TrendingDown, Info, TrendingUp, Minus } from 'lucide-react';

// ── Static sample history (used for chart display + predict call) ─────────────
const HISTORY = {
  energy: [145, 132, 168, 121, 98, 112],
  water:  [3800, 3600, 4100, 3500, 3200, 3400],
  waste:  [28, 25, 30, 22, 19, 21],
};
const HISTORY_LABELS = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const HABITS_LIST = [
  { id: 'led',       label: 'LED Bulbs',            icon: '💡', benefit: 'Save 80% lighting energy' },
  { id: 'solar',     label: 'Solar Panels',          icon: '☀️', benefit: 'Generate clean energy' },
  { id: 'rainwater', label: 'Rainwater Harvesting',  icon: '🌧️', benefit: 'Reduce water bills by 40%' },
  { id: 'recycling', label: 'Active Recycling',      icon: '♻️', benefit: 'Reduce landfill waste' },
  { id: 'compost',   label: 'Composting',            icon: '🌱', benefit: 'Enrich soil naturally' },
  { id: 'ev',        label: 'EV / Electric Vehicle', icon: '⚡', benefit: 'Zero tailpipe emissions' },
];

// Chart tooltip
function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'white', border: '1px solid var(--border-subtle)', borderRadius: 12, padding: '10px 14px', boxShadow: 'var(--shadow-md)' }}>
      <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>{payload[0]?.value}</div>
    </div>
  );
}

// Slider component
function SliderInput({ label, value, min, max, step, unit, onChange, color, icon }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
          {icon} {label}
        </span>
        <span style={{ fontSize: '0.9rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color }}>
          {value.toLocaleString()} <span style={{ fontSize: '0.7rem', fontWeight: 500, color: 'var(--text-muted)' }}>{unit}</span>
        </span>
      </div>
      <div style={{ position: 'relative', height: 6, background: 'var(--gray-100)', borderRadius: 10 }}>
        <div style={{ width: `${pct}%`, height: '100%', background: `linear-gradient(90deg, ${color}60, ${color})`, borderRadius: 10, transition: 'width 0.1s' }} />
        <input
          type="range" min={min} max={max} step={step} value={value}
          onChange={e => onChange(+e.target.value)}
          style={{ position: 'absolute', inset: 0, width: '100%', opacity: 0, cursor: 'pointer', height: '100%' }}
        />
        <div style={{
          position: 'absolute', left: `${pct}%`, top: '50%',
          transform: 'translate(-50%, -50%)',
          width: 18, height: 18, borderRadius: '50%',
          background: color, border: '3px solid white',
          boxShadow: `0 2px 8px ${color}60`,
          transition: 'left 0.1s', pointerEvents: 'none',
        }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4, fontSize: '0.7rem', color: 'var(--text-muted)' }}>
        <span>{min}</span><span>{max} {unit}</span>
      </div>
    </div>
  );
}

// Score colour helper
function scoreColour(v) {
  if (v >= 70) return 'var(--teal-400)';
  if (v >= 50) return 'var(--amber-500)';
  return 'var(--red-400)';
}

// Trend icon for predictions
function TrendIcon({ trend }) {
  if (trend === 'increasing')  return <TrendingUp size={13} color="var(--red-400)" />;
  if (trend === 'decreasing')  return <TrendingDown size={13} color="var(--teal-400)" />;
  return <Minus size={13} color="var(--amber-500)" />;
}

export default function HomeAdvisor() {
  const [energy, setEnergy] = useState(120);
  const [water,  setWater]  = useState(3500);
  const [waste,  setWaste]  = useState(22);
  const [habits, setHabits] = useState({
    led: true, solar: false, rainwater: false,
    recycling: true, compost: false, ev: false,
  });

  const [result,     setResult]     = useState(null);
  const [pred,       setPred]       = useState(null);
  const [loading,    setLoading]    = useState(false);
  const [predLoad,   setPredLoad]   = useState(false);
  const [error,      setError]      = useState('');
  const [activeTab,  setActiveTab]  = useState('energy');

  // Convert { led:true, recycling:true, … } → ['led','recycling']
  function activeHabitIds() {
    return Object.entries(habits).filter(([, v]) => v).map(([k]) => k);
  }

  function toggleHabit(id) {
    setHabits(h => ({ ...h, [id]: !h[id] }));
    setResult(null); // clear result so user recalculates
  }

  // ── FIX: correct field names + habits as array ─────────────────────────────
  async function handleScore() {
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const r = await getScore({
        energyKwh:   energy,
        waterLiters: water,         // ← was `waterLitres` (wrong spelling)
        wasteKg:     waste,
        habits:      activeHabitIds(), // ← was object {led:true}, backend expects array ['led']
      });

      const { score, recommendations, carbonFootprint, benchmarks } = r.data;
      // ── FIX: map backend shape → UI shape ──────────────────────────────────
      // Backend returns: { score:{ overall, energy, water, waste, habitBonus, grade, label } }
      // UI was reading:  { overallScore, breakdown:{ energyScore, … } }
      setResult({
        overallScore:  score.overall,
        grade:         score.grade,
        label:         score.label,
        breakdown: {
          Energy:  score.energy,
          Water:   score.water,
          Waste:   score.waste,
          Habits:  Math.min(score.habitBonus * 5, 100), // habitBonus 0-20 → scaled 0-100
        },
        recommendations,   // array of { category, icon, title, action, saving, impact }
        carbonFootprint,
        benchmarks,
      });
    } catch (err) {
      const msg = err?.response?.data?.error || '';
      setError(`Could not connect to server. ${msg || 'Please ensure the backend is running on port 5000.'}`);
    } finally {
      setLoading(false);
    }
  }

  // ── FIX: predict needs history arrays, not current values ──────────────────
  async function handlePredict() {
    setPredLoad(true);
    try {
      const r = await getPredictions({
        energyHistory: HISTORY.energy,
        waterHistory:  HISTORY.water,
        wasteHistory:  HISTORY.waste,
      });
      setPred(r.data.predictions); // { energy:{ predicted, trend, changePercent }, water:…, waste:… }
    } catch {
      setPred(null);
    } finally {
      setPredLoad(false);
    }
  }

  const habitCount = Object.values(habits).filter(Boolean).length;
  const chartData  = HISTORY_LABELS.map((m, i) => ({ month: m, value: HISTORY[activeTab][i] }));
  const tabColor   = activeTab === 'energy' ? 'var(--orange-400)' : activeTab === 'water' ? 'var(--blue-400)' : 'var(--teal-400)';

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">🏠 Home Life Advisor</h2>
        <p className="page-subtitle">Analyse your household sustainability and get personalised recommendations</p>
      </div>

      {/* ── Row 1: sliders + result ─────────────────────────────────────────── */}
      <div className="grid-2 mb-6">

        {/* Sliders */}
        <div className="card">
          <div className="card-title">Monthly Usage</div>
          <p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 22 }}>Enter your consumption</p>

          <SliderInput
            label="Electricity" value={energy} min={0} max={400} step={5} unit="kWh"
            onChange={v => { setEnergy(v); setResult(null); }}
            color="var(--orange-500)" icon="⚡"
          />
          <SliderInput
            label="Water" value={water} min={0} max={8000} step={100} unit="L"
            onChange={v => { setWater(v);  setResult(null); }}
            color="var(--blue-400)" icon="💧"
          />
          <SliderInput
            label="Waste" value={waste} min={0} max={80} step={1} unit="kg"
            onChange={v => { setWaste(v);  setResult(null); }}
            color="var(--teal-400)" icon="♻️"
          />

          {error && (
            <div style={{ marginBottom: 14, padding: '10px 14px', background: '#fef2f2', borderRadius: 'var(--radius-md)', border: '1px solid #fecaca', color: 'var(--red-500)', fontSize: '0.82rem', display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <Info size={14} style={{ flexShrink: 0, marginTop: 2 }} /> {error}
            </div>
          )}

          <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleScore} disabled={loading}>
            {loading
              ? <><span className="loader" style={{ width: 16, height: 16, borderWidth: 2 }} /> Calculating…</>
              : '✨ Calculate My Score'
            }
          </button>
        </div>

        {/* Result Panel */}
        <div className="card" style={{ background: result ? 'white' : 'var(--gray-50)' }}>
          {result ? (
            <>
              <div className="card-title">Sustainability Score</div>

              {/* Big score + grade */}
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 20, marginBottom: 20 }}>
                <div style={{ textAlign: 'center', flexShrink: 0 }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '3.5rem', fontWeight: 900, color: scoreColour(result.overallScore), lineHeight: 1 }}>
                    {result.overallScore}
                  </div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.1em', marginTop: 2 }}>OUT OF 100</div>
                  <div style={{ marginTop: 8, padding: '4px 12px', borderRadius: 'var(--radius-pill)', background: `${scoreColour(result.overallScore)}18`, color: scoreColour(result.overallScore), fontSize: '0.76rem', fontWeight: 700, display: 'inline-block' }}>
                    {result.grade} · {result.label}
                  </div>
                </div>

                {/* Breakdown bars */}
                <div style={{ flex: 1 }}>
                  {Object.entries(result.breakdown).map(([k, v]) => (
                    <div key={k} style={{ marginBottom: 10 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 4 }}>
                        <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{k}</span>
                        <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: scoreColour(v) }}>{v}</span>
                      </div>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${v}%`, background: scoreColour(v) }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Carbon Footprint */}
              {result.carbonFootprint && (
                <div style={{ padding: '12px 16px', background: 'var(--gray-50)', borderRadius: 10, border: '1px solid var(--border-subtle)', marginBottom: 16 }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>Carbon Footprint (tonnes CO₂/yr)</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                    {[['Energy', result.carbonFootprint.energy], ['Water', result.carbonFootprint.water], ['Waste', result.carbonFootprint.waste], ['Total', result.carbonFootprint.total]].map(([k, v]) => (
                      <div key={k} style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {k}: <strong style={{ color: k === 'Total' ? 'var(--orange-500)' : 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>{v}</strong>
                      </div>
                    ))}
                  </div>
                  {result.benchmarks && (
                    <div style={{ marginTop: 8, fontSize: '0.73rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border-subtle)', paddingTop: 8 }}>
                      India avg: <strong>{result.benchmarks.indiaAvgTonnesCO2} t</strong> · World avg: <strong>{result.benchmarks.globalAvgTonnesCO2} t</strong>
                    </div>
                  )}
                </div>
              )}

              {/* Recommendations */}
              {result.recommendations?.length > 0 && (
                <div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10 }}>Top Recommendations</div>
                  {result.recommendations.slice(0, 3).map((rec, i) => (
                    <div key={i} style={{ display: 'flex', gap: 10, padding: '10px 14px', background: 'var(--teal-50)', borderRadius: 10, border: '1px solid var(--teal-100)', marginBottom: 8 }}>
                      <span style={{ fontSize: '1rem', flexShrink: 0 }}>{rec.icon}</span>
                      <div>
                        <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--teal-700)', marginBottom: 2 }}>{rec.title}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--teal-600)' }}>{rec.action}</div>
                        {rec.saving && <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>{rec.saving}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: 280, textAlign: 'center', gap: 12 }}>
              <div style={{ fontSize: '3rem' }}>📊</div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', color: 'var(--text-secondary)' }}>Your results appear here</div>
              <div style={{ fontSize: '0.83rem', color: 'var(--text-muted)', maxWidth: 220, lineHeight: 1.6 }}>
                Adjust your consumption sliders and click Calculate Score
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Row 2: Green Habits ──────────────────────────────────────────────── */}
      <div className="card mb-6">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <div>
            <div className="card-title">Green Habits</div>
            <p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              {habitCount} of {HABITS_LIST.length} active
            </p>
          </div>
          <div style={{ background: 'linear-gradient(135deg,var(--teal-400),var(--teal-300))', borderRadius: 10, padding: '6px 16px', color: 'white', fontSize: '0.82rem', fontWeight: 700, boxShadow: 'var(--shadow-teal)' }}>
            +{habitCount * 4} pts boost
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
          {HABITS_LIST.map(h => (
            <button
              key={h.id}
              onClick={() => toggleHabit(h.id)}
              style={{
                display: 'flex', alignItems: 'flex-start', gap: 12, padding: '14px 16px',
                borderRadius: 'var(--radius-md)', cursor: 'pointer', textAlign: 'left',
                background: habits[h.id] ? 'linear-gradient(135deg,var(--teal-50),white)' : 'var(--gray-50)',
                border: habits[h.id] ? '2px solid var(--teal-200)' : '1px solid var(--border-subtle)',
                transition: 'all 0.2s',
                transform: habits[h.id] ? 'translateY(-1px)' : 'none',
                boxShadow: habits[h.id] ? 'var(--shadow-teal)' : 'none',
              }}
            >
              <span style={{ fontSize: '1.3rem', flexShrink: 0 }}>{h.icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: '0.84rem', color: habits[h.id] ? 'var(--teal-600)' : 'var(--text-primary)', marginBottom: 3 }}>{h.label}</div>
                <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>{h.benefit}</div>
              </div>
              {habits[h.id]
                ? <CheckCircle size={16} color="var(--teal-400)" style={{ flexShrink: 0, marginTop: 2 }} />
                : <Circle size={16} color="var(--gray-300)" style={{ flexShrink: 0, marginTop: 2 }} />
              }
            </button>
          ))}
        </div>
      </div>

      {/* ── Row 3: History + Predictions ─────────────────────────────────────── */}
      <div className="grid-2">

        {/* History Chart */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <div>
              <div className="card-title">Usage History</div>
              <p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>6 Month Trend</p>
            </div>
            <div className="tab-bar" style={{ padding: 3 }}>
              {['energy', 'water', 'waste'].map(t => (
                <button key={t} className={`tab-btn ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}
                  style={{ padding: '5px 11px', fontSize: '0.75rem', textTransform: 'capitalize' }}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} barSize={32}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--gray-100)" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="value" radius={[8, 8, 0, 0]} fill={tabColor} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* AI Predictions */}
        <div className="card">
          <div className="card-title">AI Predictions</div>
          <p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 16 }}>3-Month Forecast</p>

          {pred ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {Object.entries(pred).map(([key, p]) => p && (
                <div key={key} style={{ padding: '14px 16px', background: 'var(--gray-50)', borderRadius: 12, border: '1px solid var(--border-subtle)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-primary)', textTransform: 'capitalize' }}>{key}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <TrendIcon trend={p.trend} />
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>{p.trend}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 16 }}>
                    <div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 2 }}>PREDICTED</div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, fontSize: '1rem', color: 'var(--text-primary)' }}>{p.predicted}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 2 }}>CHANGE</div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, fontSize: '1rem', color: p.changePercent > 0 ? 'var(--red-400)' : 'var(--teal-400)' }}>
                        {p.changePercent > 0 ? '+' : ''}{p.changePercent}%
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
                {['Energy likely to decrease 8% with current habits', 'Water savings of ~5% projected', 'Waste trending downward'].map((tip, i) => (
                  <div key={i} style={{ display: 'flex', gap: 10, padding: '12px 14px', background: 'var(--blue-50)', borderRadius: 10, border: '1px solid var(--blue-100)' }}>
                    <Info size={14} color="var(--blue-400)" style={{ flexShrink: 0, marginTop: 1 }} />
                    <span style={{ fontSize: '0.82rem', color: 'var(--gray-700)' }}>{tip}</span>
                  </div>
                ))}
              </div>
              <button className="btn btn-outline-orange" style={{ width: '100%' }} onClick={handlePredict} disabled={predLoad}>
                {predLoad
                  ? <><span className="loader" style={{ width: 14, height: 14, borderWidth: 2 }} /> Loading…</>
                  : '🔮 Run AI Forecast'
                }
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
