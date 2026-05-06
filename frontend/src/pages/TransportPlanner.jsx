import React, { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts';
import { getRoute } from '../utils/api';
import { MapPin, Navigation, Leaf, Clock, Wallet, Search, Info, Map, ExternalLink } from 'lucide-react';

const PREFERENCES = [
  { value: 'balanced', label: 'Balanced',  icon: '⚖️', desc: 'Best overall' },
  { value: 'fastest',  label: 'Fastest',   icon: '⚡', desc: 'Save time' },
  { value: 'cheapest', label: 'Cheapest',  icon: '💰', desc: 'Save money' },
  { value: 'greenest', label: 'Greenest',  icon: '🌱', desc: 'Eco first' },
];

function emissionColour(kg) {
  if (kg <= 0)   return 'var(--teal-400)';
  if (kg <= 0.5) return 'var(--teal-500)';
  if (kg <= 2.0) return 'var(--amber-500)';
  return 'var(--red-500)';
}

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  if (!d) return null;
  return (
    <div style={{ background: 'white', border: '1px solid var(--border-subtle)', borderRadius: 12, padding: '12px 16px', boxShadow: 'var(--shadow-md)', minWidth: 160 }}>
      <div style={{ fontWeight: 700, marginBottom: 8, fontSize: '0.88rem' }}>{d.icon} {d.label}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div style={{ fontSize: '0.78rem' }}>⏱ <strong>{d.timeMinutes} min</strong>{d.timeIsLive ? ' 🔴' : ''}</div>
        <div style={{ fontSize: '0.78rem', color: 'var(--teal-500)' }}>🌿 <strong>{d.emissionsKg} kg CO₂</strong></div>
        <div style={{ fontSize: '0.78rem', color: 'var(--amber-500)' }}>💰 <strong>₹{d.costINR}</strong></div>
        <div style={{ fontSize: '0.78rem', color: 'var(--blue-400)' }}>Eco: <strong>{d.ecoScore}</strong></div>
      </div>
    </div>
  );
}

function RouteCard({ route, isBest }) {
  return (
    <div
      style={{
        background: isBest ? 'linear-gradient(135deg,var(--teal-50),white)' : 'white',
        border: isBest ? '2px solid var(--teal-300)' : '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-lg)', padding: '18px 20px',
        display: 'flex', alignItems: 'center', gap: 16,
        transition: 'all 0.2s', position: 'relative', overflow: 'hidden',
        boxShadow: isBest ? 'var(--shadow-teal)' : 'var(--shadow-sm)',
      }}
      onMouseOver={e => e.currentTarget.style.transform = 'translateY(-2px)'}
      onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}
    >
      {isBest && (
        <div style={{ position: 'absolute', top: 10, right: 10 }}>
          <span className="badge badge-teal" style={{ fontSize: '0.65rem' }}>✅ BEST MATCH</span>
        </div>
      )}
      <div style={{ width: 48, height: 48, borderRadius: 14, background: isBest ? 'var(--teal-100)' : 'var(--gray-100)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', flexShrink: 0 }}>
        {route.icon}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{route.label}</div>
        <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', textTransform: 'capitalize', marginBottom: 8 }}>{route.category}</div>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            <Clock size={12} /> {route.timeMinutes} min
            {route.timeIsLive && <span style={{ fontSize: '0.65rem', background: '#dcfce7', color: '#16a34a', borderRadius: 4, padding: '1px 4px', fontWeight: 700 }}>LIVE</span>}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.8rem', color: emissionColour(route.emissionsKg) }}>
            <Leaf size={12} /> {route.emissionsKg} kg CO₂
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.8rem', color: 'var(--amber-500)' }}>
            <Wallet size={12} /> ₹{route.costINR}
          </span>
        </div>
        {route.tip && (
          <div style={{ marginTop: 6, fontSize: '0.72rem', color: 'var(--teal-600)', fontStyle: 'italic' }}>💡 {route.tip}</div>
        )}
      </div>
      <div style={{ textAlign: 'center', flexShrink: 0 }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 800, color: isBest ? 'var(--teal-400)' : 'var(--orange-400)' }}>{route.ecoScore}</div>
        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600 }}>ECO SCORE</div>
        <div style={{ width: 48, height: 4, background: 'var(--gray-100)', borderRadius: 10, marginTop: 6, overflow: 'hidden' }}>
          <div style={{ width: `${route.ecoScore}%`, height: '100%', background: isBest ? 'var(--teal-400)' : 'var(--orange-400)', borderRadius: 10 }} />
        </div>
      </div>
    </div>
  );
}

// ── Route Map — shows actual Google Maps Static image ──────
function RouteMap({ routeInfo, origin, destination }) {
  const mapsKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  const hasKey  = mapsKey && !mapsKey.startsWith('YOUR_');

  // Build Google Maps directions link (always available, no key needed)
  const mapsLink = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&travelmode=driving`;

  // Build Static Maps URL with encoded polyline if available
  let staticMapUrl = null;
  if (hasKey && routeInfo?.polyline) {
    const params = new URLSearchParams({
      size:    '640x280',
      maptype: 'roadmap',
      path:    `weight:4|color:0x4ade80FF|enc:${routeInfo.polyline}`,
      markers: `color:red|label:A|${encodeURIComponent(routeInfo.startAddress || origin)}`,
      key:     mapsKey,
    });
    // markers for start+end need separate params — build manually
    staticMapUrl =
      `https://maps.googleapis.com/maps/api/staticmap` +
      `?size=640x280&maptype=roadmap` +
      `&path=weight:4|color:0x4ade80FF|enc:${encodeURIComponent(routeInfo.polyline)}` +
      `&markers=color:green|label:A|${encodeURIComponent(routeInfo.startAddress || origin)}` +
      `&markers=color:red|label:B|${encodeURIComponent(routeInfo.endAddress || destination)}` +
      `&key=${mapsKey}`;
  }

  return (
    <div className="card" style={{ overflow: 'hidden', padding: 0 }}>
      <div style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-subtle)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
          <Map size={16} color="var(--teal-400)" /> Route Map
          {routeInfo?.isLive && (
            <span className="badge badge-teal" style={{ fontSize: '0.65rem' }}>🔴 Live Data</span>
          )}
        </div>
        <a href={mapsLink} target="_blank" rel="noopener noreferrer"
          style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', color: 'var(--blue-400)', textDecoration: 'none', fontWeight: 600 }}>
          Open in Google Maps <ExternalLink size={12} />
        </a>
      </div>

      {staticMapUrl ? (
        <div style={{ position: 'relative' }}>
          <img
            src={staticMapUrl}
            alt={`Route from ${origin} to ${destination}`}
            style={{ width: '100%', display: 'block', maxHeight: 280, objectFit: 'cover' }}
            onError={e => {
              // If static map fails (key not enabled for Maps Static API), show fallback
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
          <div style={{ display: 'none', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px 20px', gap: 12, background: 'var(--gray-50)' }}>
            <div style={{ fontSize: '2rem' }}>🗺️</div>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', textAlign: 'center' }}>
              Enable <strong>Maps Static API</strong> in Google Cloud Console to show the route map here.
            </div>
            <a href={mapsLink} target="_blank" rel="noopener noreferrer"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: 'var(--teal-400)', color: 'white', borderRadius: 8, fontSize: '0.82rem', fontWeight: 600, textDecoration: 'none' }}>
              Open in Google Maps <ExternalLink size={12} />
            </a>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '36px 20px', gap: 12, background: 'var(--gray-50)' }}>
          <div style={{ fontSize: '2.5rem' }}>🗺️</div>
          {hasKey ? (
            <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', textAlign: 'center', maxWidth: 320 }}>
              No polyline returned for this route. The map will appear for live routes.
            </div>
          ) : (
            <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', textAlign: 'center', maxWidth: 320 }}>
              Add <code style={{ background: 'var(--gray-100)', padding: '1px 5px', borderRadius: 4 }}>VITE_GOOGLE_MAPS_API_KEY</code> to <code>frontend/.env</code> to display the route map here.
            </div>
          )}
          <a href={mapsLink} target="_blank" rel="noopener noreferrer"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: 'var(--teal-400)', color: 'white', borderRadius: 8, fontSize: '0.82rem', fontWeight: 600, textDecoration: 'none' }}>
            Open in Google Maps <ExternalLink size={12} />
          </a>
        </div>
      )}

      {/* Step-by-step directions */}
      {routeInfo?.steps?.length > 0 && (
        <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border-subtle)' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 10 }}>Driving Steps</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {routeInfo.steps.map((step, i) => (
              <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: '0.8rem' }}>
                <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'var(--teal-100)', color: 'var(--teal-600)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: 700, flexShrink: 0, marginTop: 1 }}>{i + 1}</div>
                <div style={{ flex: 1, color: 'var(--text-secondary)' }}>{step.instruction}</div>
                {step.distance && <div style={{ color: 'var(--text-muted)', flexShrink: 0 }}>{step.distance}</div>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function TransportPlanner() {
  const [origin,    setOrigin]    = useState('');
  const [dest,      setDest]      = useState('');
  const [pref,      setPref]      = useState('balanced');
  const [routes,    setRoutes]    = useState(null);
  const [routeInfo, setRouteInfo] = useState(null);
  const [stats,     setStats]     = useState(null);
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState('');

  async function handleSearch() {
    if (!origin.trim() || !dest.trim()) { setError('Please enter both origin and destination.'); return; }
    setError(''); setLoading(true); setRoutes(null); setRouteInfo(null); setStats(null);

    try {
      const r = await getRoute({
        origin:      origin.trim(),
        destination: dest.trim(),
        preference:  pref,
      });

      const data = r.data;
      setRoutes(data.routes    || []);
      setRouteInfo(data.routeInfo || null);
      setStats(data.stats      || null);
    } catch (err) {
      // Surface Google Maps API errors clearly
      const apiMsg = err?.response?.data?.message || err?.response?.data?.error || '';
      const hint   = err?.response?.data?.hint   || '';
      setError(`${apiMsg || 'Could not fetch routes. Please ensure the backend is running on port 5000.'} ${hint}`);
    } finally {
      setLoading(false);
    }
  }

  const best      = routes?.find(r => r.recommended) || routes?.[0];
  const chartData = routes?.map(r => ({
    label: r.label, icon: r.icon, timeMinutes: r.timeMinutes,
    emissionsKg: r.emissionsKg, costINR: r.costINR, ecoScore: r.ecoScore,
    timeIsLive: r.timeIsLive,
  })) || [];

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">🗺️ Transport Planner</h2>
        <p className="page-subtitle">Compare eco-friendly routes across Indian cities</p>
      </div>

      {/* Input card */}
      <div className="card mb-6" style={{ background: 'linear-gradient(135deg,var(--orange-50),white)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
          <div className="input-group">
            <label className="input-label">📍 From</label>
            <div style={{ position: 'relative' }}>
              <MapPin size={16} color="var(--text-muted)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
              <input
                className="input"
                placeholder="e.g. Delhi, Connaught Place"
                value={origin}
                onChange={e => setOrigin(e.target.value)}
                style={{ paddingLeft: 38 }}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
              />
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">🏁 To</label>
            <div style={{ position: 'relative' }}>
              <Navigation size={16} color="var(--text-muted)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
              <input
                className="input"
                placeholder="e.g. Noida, Sector 18"
                value={dest}
                onChange={e => setDest(e.target.value)}
                style={{ paddingLeft: 38 }}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
              />
            </div>
          </div>
        </div>

        {/* Preference buttons */}
        <div style={{ marginBottom: 20 }}>
          <div className="input-label" style={{ marginBottom: 10 }}>Preference</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10 }}>
            {PREFERENCES.map(p => (
              <button key={p.value} onClick={() => setPref(p.value)} style={{
                padding: '12px 8px', borderRadius: 'var(--radius-md)', cursor: 'pointer',
                background: pref === p.value ? 'linear-gradient(135deg,var(--orange-500),var(--orange-400))' : 'var(--gray-100)',
                color: pref === p.value ? 'white' : 'var(--text-secondary)',
                fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: '0.82rem',
                transition: 'all 0.2s',
                border: pref === p.value ? 'none' : '1px solid var(--border-subtle)',
                boxShadow: pref === p.value ? 'var(--shadow-orange)' : 'none',
                transform: pref === p.value ? 'translateY(-1px)' : 'none',
              }}>
                <div style={{ fontSize: '1.2rem', marginBottom: 4 }}>{p.icon}</div>
                <div>{p.label}</div>
                <div style={{ fontSize: '0.68rem', opacity: 0.75, fontWeight: 400 }}>{p.desc}</div>
              </button>
            ))}
          </div>
        </div>

        <button className="btn btn-primary btn-lg" onClick={handleSearch} disabled={loading} style={{ width: '100%' }}>
          {loading
            ? <><span className="loader" style={{ width: 16, height: 16, borderWidth: 2 }} /> Fetching live routes…</>
            : <><Search size={16} /> Find Best Routes</>
          }
        </button>

        {error && (
          <div style={{ marginTop: 12, padding: '10px 14px', background: '#fef2f2', borderRadius: 'var(--radius-md)', border: '1px solid #fecaca', color: 'var(--red-500)', fontSize: '0.84rem', display: 'flex', gap: 8, alignItems: 'flex-start' }}>
            <Info size={14} style={{ flexShrink: 0, marginTop: 1 }} /> {error}
          </div>
        )}
      </div>

      {/* Results */}
      {routes && routes.length > 0 && (
        <div>
          {/* Summary stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, marginBottom: 20 }}>
            {[
              { label: 'Distance',         val: routeInfo ? `${routeInfo.distanceKm} km` : `${routes[0]?.distanceKm ?? '—'} km`, sub: routeInfo?.routeType || 'estimate',   color: 'var(--blue-400)' },
              { label: 'Available Modes',  val: stats?.totalModes ?? routes.length,                                                sub: 'transport options',                   color: 'var(--orange-400)' },
              { label: 'CO₂ Saved vs Car', val: stats ? `${stats.emissionsSavedVsCar} kg` : '—',                                 sub: 'by best option',                      color: 'var(--teal-400)' },
            ].map((s, i) => (
              <div key={i} style={{ background: 'white', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: '16px 18px', boxShadow: 'var(--shadow-sm)', textAlign: 'center' }}>
                <div style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 }}>{s.label}</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 800, color: s.color }}>{s.val}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2, textTransform: 'capitalize' }}>{s.sub}</div>
              </div>
            ))}
          </div>

          {/* Route Map */}
          <div style={{ marginBottom: 20 }}>
            <RouteMap routeInfo={routeInfo} origin={origin.trim()} destination={dest.trim()} />
          </div>

          {/* Route cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                Available Routes ({routes.length})
              </div>
              {routeInfo && (
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                  {routeInfo.isLive && <span className="badge badge-teal" style={{ fontSize: '0.65rem' }}>🔴 Live Data</span>}
                  {routeInfo.liveModesAvailable?.transit && <span className="badge" style={{ fontSize: '0.65rem', background: '#dbeafe', color: '#1d4ed8' }}>🚇 Live Transit</span>}
                  {routeInfo.liveModesAvailable?.walking && <span className="badge" style={{ fontSize: '0.65rem', background: '#f0fdf4', color: '#15803d' }}>🚶 Live Walk</span>}
                  {routeInfo.liveModesAvailable?.cycling && <span className="badge" style={{ fontSize: '0.65rem', background: '#fef9c3', color: '#854d0e' }}>🚲 Live Cycle</span>}
                  <span className="badge badge-gray" style={{ fontSize: '0.65rem', textTransform: 'capitalize' }}>{routeInfo.routeType}</span>
                </div>
              )}
            </div>
            {routes.map((route, i) => (
              <RouteCard key={i} route={route} isBest={route === best || route.recommended} />
            ))}
          </div>

          {/* Emissions chart */}
          {chartData.length > 0 && (
            <div className="card">
              <div className="card-title">Route Comparison</div>
              <p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 16 }}>CO₂ Emissions by Transport Mode</p>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={chartData} barSize={36}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--gray-100)" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} unit=" kg" />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="emissionsKg" radius={[8, 8, 0, 0]}>
                    {chartData.map((d, i) => <Cell key={i} fill={emissionColour(d.emissionsKg)} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {!routes && !loading && (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '3.5rem', marginBottom: 14 }}>🚌</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 6 }}>Plan your eco journey</div>
          <div style={{ fontSize: '0.85rem' }}>Enter origin &amp; destination to compare transport options with live Google Maps data</div>
        </div>
      )}
    </div>
  );
}
