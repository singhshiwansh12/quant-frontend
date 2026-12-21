import { useState, useEffect, useRef, useCallback } from "react";

const isLocal = ["localhost", "127.0.0.1"].includes(window.location.hostname);

// Tumhara live backend URL
const API = import.meta.env.VITE_API_URL || (isLocal
  ? "http://localhost:8000"
  : "https://quant-backend-935k.onrender.com");

// WebSocket – live ke liye wss://
const WS = import.meta.env.VITE_WS_URL || (isLocal
  ? "ws://localhost:8000/ws"
  : "wss://quant-backend-935k.onrender.com/ws");

// ── GLOBAL STYLES ─────────────────────────────────────────────────────────────
const GlobalStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600;700&family=Exo+2:wght@300;400;500;600;700;800;900&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    :root {
      --bg:       #06090f;
      --bg2:      #0b1120;
      --bg3:      #101828;
      --bg4:      #162035;
      --border:   #1a2d45;
      --border2:  #243d5c;
      --text:     #cddae8;
      --text2:    #7a99b8;
      --text3:    #3f5a75;
      --buy:      #00e676;
      --buy2:     #00c853;
      --buy-bg:   rgba(0,230,118,0.07);
      --sell:     #ff4d6d;
      --sell2:    #d32048;
      --sell-bg:  rgba(255,77,109,0.07);
      --accent:   #00b4d8;
      --accent2:  #007fa8;
      --gold:     #ffd600;
      --card:     #0b1120;
      --mono:     'JetBrains Mono', monospace;
      --ui:       'Exo 2', sans-serif;
    }
    html, body, #root { width:100%; height:100%; overflow:hidden; background:var(--bg); color:var(--text); font-family:var(--mono); }
    ::-webkit-scrollbar { width:4px; height:4px; }
    ::-webkit-scrollbar-track { background:var(--bg); }
    ::-webkit-scrollbar-thumb { background:var(--border2); border-radius:2px; }
    input, button, select { font-family:inherit; outline:none; border:none; background:none; }
    @keyframes fadeIn   { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:none; } }
    @keyframes pulse    { 0%,100%{opacity:1;} 50%{opacity:0.35;} }
    @keyframes slideIn  { from { opacity:0; transform:translateX(8px); } to { opacity:1; transform:none; } }
    @keyframes flashUp  { 0%{background:rgba(0,230,118,0.18);} 100%{background:transparent;} }
    @keyframes flashDn  { 0%{background:rgba(255,77,109,0.18);} 100%{background:transparent;} }
  `}</style>
);

// ── UTILS ─────────────────────────────────────────────────────────────────────
const fmt   = (n, d=2) => (+n||0).toLocaleString('en-IN', { minimumFractionDigits:d, maximumFractionDigits:d });
const fmtPct = n => `${n>=0?'+':''}${fmt(n)}%`;
const clr   = v => v > 0 ? 'var(--buy)' : v < 0 ? 'var(--sell)' : 'var(--text3)';

// ── AUTH SCREEN ───────────────────────────────────────────────────────────────
function AuthScreen({ onAuth }) {
  const [mode, setMode]     = useState("login");
  const [name, setName]     = useState("");
  const [pass, setPass]     = useState("");
  const [err,  setErr]      = useState("");
  const [busy, setBusy]     = useState(false);

  const submit = async () => {
    if (!name.trim() || !pass.trim()) return setErr("Fill all fields");
    setBusy(true); setErr("");
    try {
      if (mode === "signup") {
        const r = await fetch(`${API}/signup`, {
          method:"POST", headers:{"Content-Type":"application/json"},
          body: JSON.stringify({ name, password: pass })
        });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.detail || `Server error (${r.status})`);
      }
      const fd = new FormData();
      fd.append("username", name); fd.append("password", pass);
      const r2 = await fetch(`${API}/login`, { method:"POST", body:fd });
      const d2 = await r2.json().catch(() => ({}));
      if (!r2.ok) throw new Error(d2.detail || `Server error (${r2.status})`);
      onAuth(d2.access_token, name);
    } catch(e) { setErr(e.message === "Failed to fetch" ? "Backend starting / unreachable — try again in 15s" : e.message); }
    setBusy(false);
  };

  return (
    <div style={{
      display:'flex', alignItems:'center', justifyContent:'center',
      width:'100vw', height:'100vh',
      background:'radial-gradient(ellipse at 25% 15%, #0a1f3a 0%, var(--bg) 65%)'
    }}>
      {/* Grid BG */}
      <svg style={{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'}} xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="grid" width="55" height="55" patternUnits="userSpaceOnUse">
            <path d="M55 0L0 0 0 55" fill="none" stroke="#142238" strokeWidth="1"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" opacity="0.6"/>
      </svg>

      <div style={{
        width:390, padding:'40px 36px 32px', position:'relative', zIndex:1,
        background:'var(--bg2)', border:'1px solid var(--border)',
        borderRadius:8, boxShadow:'0 0 80px rgba(0,180,216,0.07), 0 0 0 1px rgba(0,180,216,0.04)',
        animation:'fadeIn 0.45s ease'
      }}>
        {/* Logo */}
        <div style={{textAlign:'center', marginBottom:32}}>
          <div style={{
            fontFamily:'var(--ui)', fontWeight:900, fontSize:26, letterSpacing:3,
            background:'linear-gradient(130deg, #00b4d8 0%, #00e676 100%)',
            WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent'
          }}>⬡ QUANT TERMINAL</div>
          <div style={{color:'var(--text3)', fontSize:10, letterSpacing:4, marginTop:4, fontFamily:'var(--ui)'}}>v11 PRO · LIVE MARKET ENGINE</div>
        </div>

        {/* Mode tabs */}
        <div style={{display:'flex', borderBottom:'1px solid var(--border)', marginBottom:26}}>
          {["login","signup"].map(m => (
            <button key={m} onClick={() => { setMode(m); setErr(""); }} style={{
              flex:1, paddingBottom:10, border:'none', background:'none', cursor:'pointer',
              borderBottom: mode===m ? '2px solid var(--accent)' : '2px solid transparent',
              color: mode===m ? 'var(--accent)' : 'var(--text3)',
              fontFamily:'var(--ui)', fontWeight:700, fontSize:11, letterSpacing:2,
              textTransform:'uppercase', transition:'all 0.2s', marginBottom:-1
            }}>{m}</button>
          ))}
        </div>

        <div style={{display:'flex', flexDirection:'column', gap:14}}>
          {[["USERNAME", name, setName, "text"], ["PASSWORD", pass, setPass, "password"]].map(([label, val, set, type]) => (
            <div key={label}>
              <div style={{fontSize:9, color:'var(--text3)', letterSpacing:2.5, marginBottom:6, fontFamily:'var(--ui)', fontWeight:700}}>{label}</div>
              <input value={val} onChange={e => set(e.target.value)} type={type}
                onKeyDown={e => e.key==='Enter' && submit()}
                style={{
                  width:'100%', padding:'10px 12px', borderRadius:4, fontSize:13,
                  background:'var(--bg3)', border:'1px solid var(--border)', color:'var(--text)',
                  transition:'border-color 0.2s', fontFamily:'var(--mono)'
                }}
                onFocus={e=>e.target.style.borderColor='var(--accent)'}
                onBlur={e=>e.target.style.borderColor='var(--border)'}
              />
            </div>
          ))}

          {err && (
            <div style={{padding:'8px 12px', background:'var(--sell-bg)', border:'1px solid rgba(255,77,109,0.3)', borderRadius:4, color:'var(--sell)', fontSize:12}}>
              ⚠ {err}
            </div>
          )}

          <button onClick={submit} disabled={busy} style={{
            marginTop:4, padding:'13px', width:'100%', borderRadius:4, cursor:'pointer',
            background:'linear-gradient(135deg, var(--accent2), #005070)',
            color:'#fff', fontFamily:'var(--ui)', fontWeight:700, fontSize:13, letterSpacing:1.5,
            border:'1px solid rgba(0,180,216,0.3)', transition:'all 0.2s',
            opacity: busy ? 0.7 : 1
          }}>
            {busy ? '◌ CONNECTING...' : mode==='login' ? '→ ENTER MARKET' : '→ CREATE ACCOUNT'}
          </button>

          <div style={{textAlign:'center', color:'var(--text3)', fontSize:11, marginTop:4}}>
            <span style={{fontFamily:'var(--ui)'}}>Demo: </span>
            <span style={{color:'var(--accent)'}}>admin / admin123</span>
            <span style={{color:'var(--text3)'}}> · </span>
            <span style={{color:'var(--accent)'}}>trader1 / trade123</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── PRICE CHART (TradingView-style Time-Bucketed OHLCV + Zoom + Crosshair) ───
const TIMEFRAMES = [
  { key: "5s",  label: "5s",  ms: 5000 },
  { key: "15s", label: "15s", ms: 15000 },
  { key: "1m",  label: "1m",  ms: 60000 },
  { key: "5m",  label: "5m",  ms: 300000 },
];

function buildTimeCandles(history, bucketMs) {
  if (!history || history.length === 0) return [];
  const buckets = new Map();
  for (const d of history) {
    const t = d.ts ? new Date(d.ts).getTime() : Date.now();
    if (Number.isNaN(t)) continue;
    const b = Math.floor(t / bucketMs) * bucketMs;
    const p = +d.price;
    const q = +d.qty || 1;
    const cur = buckets.get(b);
    if (!cur) {
      buckets.set(b, { bucket: b, open: p, high: p, low: p, close: p, vol: q, ts: new Date(b).toISOString() });
    } else {
      if (p > cur.high) cur.high = p;
      if (p < cur.low) cur.low = p;
      cur.close = p;
      cur.vol += q;
    }
  }
  return Array.from(buckets.values()).sort((a, b) => a.bucket - b.bucket);
}

function calcEMA(values, period) {
  if (values.length === 0) return [];
  const k = 2 / (period + 1);
  const out = [values[0]];
  for (let i = 1; i < values.length; i++) {
    out.push(values[i] * k + out[i - 1] * (1 - k));
  }
  return out;
}

function PriceChart({ history }) {
  const wrapRef = useRef(null);
  const [dim, setDim]         = useState({ w: 600, h: 220 });
  const [mode, setMode]       = useState("candle"); // "candle" | "line"
  const [tf, setTf]           = useState("5s");
  const [zoomBars, setZoom]   = useState(40);
  const [hoverIdx, setHover]  = useState(null);

  useEffect(() => {
    if (!wrapRef.current) return;
    const obs = new ResizeObserver(([e]) => {
      setDim({ w: e.contentRect.width, h: e.contentRect.height });
    });
    obs.observe(wrapRef.current);
    return () => obs.disconnect();
  }, []);

  const tfObj = TIMEFRAMES.find(x => x.key === tf) || TIMEFRAMES[0];
  const allCandles = buildTimeCandles(history, tfObj.ms);
  const candles = allCandles.slice(-zoomBars);
  const lineData = history.slice(-Math.max(20, zoomBars * 2));
  const items = mode === "candle" ? candles : lineData;

  const { w, h } = dim;
  const PAD = { top: 30, right: 70, bottom: 24, left: 8 };
  const VOL_H = 38;
  const chartW = Math.max(120, w - PAD.left - PAD.right);
  const chartH = Math.max(90, h - PAD.top - PAD.bottom - VOL_H - 8);

  if (!history || history.length < 2 || items.length < 1) return (
    <div ref={wrapRef} style={{width:'100%',height:'100%',display:'flex',alignItems:'center',justifyContent:'center',color:'var(--text3)',fontSize:11}}>
      Awaiting market data...
    </div>
  );

  const highs  = mode === "candle" ? candles.map(c => c.high)  : lineData.map(d => +d.price);
  const lows   = mode === "candle" ? candles.map(c => c.low)   : lineData.map(d => +d.price);
  const closes = mode === "candle" ? candles.map(c => c.close) : lineData.map(d => +d.price);
  const vols   = mode === "candle" ? candles.map(c => c.vol)   : lineData.map(d => +d.qty || 1);

  const sessHigh = Math.max(...highs);
  const sessLow  = Math.min(...lows);
  const padRng   = (sessHigh - sessLow) * 0.14 || sessHigh * 0.005 || 1;
  const minP     = sessLow - padRng;
  const maxP     = sessHigh + padRng;
  const rng      = maxP - minP || 1;
  const maxVol   = Math.max(...vols, 1);

  const n = items.length;
  const slotW = chartW / Math.max(n, 1);
  const px = i => n === 1 ? PAD.left + chartW / 2 : PAD.left + (i + 0.5) * slotW;
  const py = p => PAD.top + chartH - ((p - minP) / rng) * chartH;

  const ema9  = calcEMA(closes, 9);
  const ema20 = calcEMA(closes, 20);
  const ema9Pts  = ema9.map((v, i) => `${px(i)},${py(v)}`).join(' ');
  const ema20Pts = ema20.map((v, i) => `${px(i)},${py(v)}`).join(' ');

  const last = closes[closes.length - 1];
  const first = mode === "candle" ? candles[0].open : closes[0];
  const isUp = last >= first;
  const mainClr = isUp ? '#00e676' : '#ff4d6d';
  const yTicks = 5;

  const activeIdx   = hoverIdx !== null && hoverIdx < n ? hoverIdx : n - 1;
  const activeItem  = items[activeIdx];
  const activePrice = mode === "candle" ? activeItem.close : +activeItem.price;
  const activeTime  = activeItem?.ts
    ? new Date(activeItem.ts).toLocaleTimeString('en', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : '';

  const onMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - rect.left - PAD.left;
    const idx = Math.max(0, Math.min(n - 1, Math.floor(mx / slotW)));
    setHover(idx);
  };

  const onWheel = (e) => {
    setZoom(z => Math.max(15, Math.min(90, z + (e.deltaY > 0 ? 5 : -5))));
  };

  const xLabelIndices = [0, Math.floor(n * 0.25), Math.floor(n * 0.5), Math.floor(n * 0.75), n - 1]
    .filter((v, idx, arr) => v >= 0 && v < n && arr.indexOf(v) === idx);

  return (
    <div ref={wrapRef} onWheel={onWheel}
         style={{width:'100%', height:'100%', position:'relative', userSelect:'none'}}>
      {/* Top Toolbar: OHLCV HUD + Timeframe + Chart Mode */}
      <div style={{
        position:'absolute', top:3, left:8, right:72, zIndex:3,
        display:'flex', alignItems:'center', justifyContent:'space-between', gap:8, pointerEvents:'none'
      }}>
        <div style={{
          display:'flex', alignItems:'center', gap:9, fontSize:10, color:'var(--text2)',
          background:'rgba(6,9,15,0.82)', padding:'2px 7px', borderRadius:3, border:'1px solid #152438'
        }}>
          {mode === "candle" ? (
            <>
              <span>O <b style={{color:'var(--text)'}}>{fmt(activeItem.open,2)}</b></span>
              <span>H <b style={{color:'var(--buy)'}}>{fmt(activeItem.high,2)}</b></span>
              <span>L <b style={{color:'var(--sell)'}}>{fmt(activeItem.low,2)}</b></span>
              <span>C <b style={{color:activeItem.close>=activeItem.open?'var(--buy)':'var(--sell)'}}>{fmt(activeItem.close,2)}</b></span>
              <span>V <b style={{color:'var(--accent)'}}>{activeItem.vol}</b></span>
            </>
          ) : (
            <>
              <span>PRICE <b style={{color:mainClr}}>{fmt(activePrice,2)}</b></span>
              <span>V <b style={{color:'var(--accent)'}}>{activeItem.qty || 1}</b></span>
            </>
          )}
          <span style={{color:'#f59e0b', fontWeight:600}}>EMA9</span>
          <span style={{color:'#a855f7', fontWeight:600}}>EMA20</span>
        </div>

        <div style={{display:'flex', alignItems:'center', gap:6, pointerEvents:'auto'}}>
          {mode === "candle" && (
            <div style={{display:'flex', gap:2}}>
              {TIMEFRAMES.map(t => (
                <button key={t.key} onClick={() => setTf(t.key)} style={{
                  padding:'2px 6px', fontSize:9, fontWeight:700, borderRadius:3, cursor:'pointer',
                  background: tf === t.key ? '#1e3a5f' : 'var(--bg3)',
                  color: tf === t.key ? 'var(--accent)' : 'var(--text3)',
                  border: `1px solid ${tf === t.key ? 'var(--accent)' : 'var(--border)'}`
                }}>{t.label}</button>
              ))}
            </div>
          )}
          <div style={{display:'flex', gap:2}}>
            {[["candle","CANDLE"],["line","LINE"]].map(([k, lbl]) => (
              <button key={k} onClick={() => setMode(k)} style={{
                padding:'2px 7px', fontSize:9, fontWeight:700, borderRadius:3, cursor:'pointer',
                background: mode === k ? 'var(--accent)' : 'var(--bg3)',
                color: mode === k ? '#06090f' : 'var(--text2)',
                border: `1px solid ${mode === k ? 'var(--accent)' : 'var(--border)'}`
              }}>{lbl}</button>
            ))}
          </div>
        </div>
      </div>

      <svg width={w} height={h} style={{overflow:'visible', cursor:'crosshair'}}
           onMouseMove={onMouseMove} onMouseLeave={() => setHover(null)}>
        <defs>
          <linearGradient id="areaG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor={mainClr} stopOpacity="0.24"/>
            <stop offset="100%" stopColor={mainClr} stopOpacity="0.01"/>
          </linearGradient>
        </defs>

        {/* Horizontal Price Grid + Y-axis labels */}
        {Array.from({length: yTicks}, (_, i) => minP + rng * i / (yTicks - 1)).map((v, i) => (
          <g key={`y-${i}`}>
            <line x1={PAD.left} y1={py(v)} x2={PAD.left+chartW} y2={py(v)}
              stroke="#121e2e" strokeWidth="1"/>
            <text x={PAD.left+chartW+6} y={py(v)+3.5}
              fill="#4b6988" fontSize="9.5" fontFamily="'JetBrains Mono',monospace">{fmt(v,2)}</text>
          </g>
        ))}

        {/* Vertical Time Grid */}
        {xLabelIndices.map(i => (
          <line key={`vx-${i}`} x1={px(i)} y1={PAD.top} x2={px(i)} y2={PAD.top+chartH+VOL_H+6}
            stroke="#101b29" strokeWidth="1"/>
        ))}

        {/* Right Y-axis & Bottom X-axis borders */}
        <line x1={PAD.left+chartW} y1={PAD.top} x2={PAD.left+chartW} y2={PAD.top+chartH+VOL_H+6}
          stroke="#1a2d45" strokeWidth="1"/>
        <line x1={PAD.left} y1={PAD.top+chartH+4} x2={PAD.left+chartW} y2={PAD.top+chartH+4}
          stroke="#1a2d45" strokeWidth="1"/>

        {/* Volume Histogram */}
        {items.map((d, i) => {
          const v = mode === "candle" ? d.vol : (+d.qty || 1);
          const bh = Math.max(2, (v / maxVol) * VOL_H);
          const bw = Math.max(2, Math.min(16, slotW * 0.68));
          const vy = PAD.top + chartH + 6 + VOL_H - bh;
          const up = mode === "candle" ? d.close >= d.open : (i === 0 || +d.price >= +items[i-1].price);
          return (
            <rect key={`vol-${i}`} x={px(i)-bw/2} y={vy} width={bw} height={bh} rx="1"
              fill={up ? '#00e676' : '#ff4d6d'} opacity={hoverIdx === i ? "0.8" : "0.35"}/>
          );
        })}

        {/* Candles OR Area Line */}
        {mode === "candle" ? (
          candles.map((c, i) => {
            const up = c.close >= c.open;
            const col = up ? '#00e676' : '#ff4d6d';
            const x = px(i);
            const bw = Math.max(3, Math.min(16, slotW * 0.66));
            const topY = py(Math.max(c.open, c.close));
            const botY = py(Math.min(c.open, c.close));
            const bodyH = Math.max(2, botY - topY);
            return (
              <g key={`c-${i}`}>
                <line x1={x} y1={py(c.high)} x2={x} y2={py(c.low)} stroke={col} strokeWidth="1.5"/>
                <rect x={x - bw/2} y={topY} width={bw} height={bodyH}
                  fill={col} stroke={col} strokeWidth="0.5" rx="0.8"
                  opacity={hoverIdx === i ? 1 : 0.92}/>
              </g>
            );
          })
        ) : (
          <>
            <polygon
              points={`${px(0)},${PAD.top+chartH} ${lineData.map((d,i)=>`${px(i)},${py(+d.price)}`).join(' ')} ${px(n-1)},${PAD.top+chartH}`}
              fill="url(#areaG)"/>
            <polyline
              points={lineData.map((d,i)=>`${px(i)},${py(+d.price)}`).join(' ')}
              fill="none" stroke={mainClr} strokeWidth="2"/>
          </>
        )}

        {/* EMA-9 & EMA-20 Overlays */}
        {n >= 3 && (
          <>
            <polyline points={ema20Pts} fill="none" stroke="#a855f7" strokeWidth="1.2" strokeOpacity="0.8"/>
            <polyline points={ema9Pts}  fill="none" stroke="#f59e0b" strokeWidth="1.3" strokeOpacity="0.9"/>
          </>
        )}

        {/* Session High / Low Subtle Callouts */}
        <text x={PAD.left+4} y={py(sessHigh)-3} fill="#00e676" fontSize="8.5" opacity="0.7" fontFamily="'JetBrains Mono',monospace">
          H {fmt(sessHigh,2)}
        </text>
        <text x={PAD.left+4} y={py(sessLow)+10} fill="#ff4d6d" fontSize="8.5" opacity="0.7" fontFamily="'JetBrains Mono',monospace">
          L {fmt(sessLow,2)}
        </text>

        {/* Live Last Price Line + Pulsing Dot + Right Badge */}
        <line x1={PAD.left} y1={py(last)} x2={PAD.left+chartW} y2={py(last)}
          stroke={mainClr} strokeWidth="1" strokeDasharray="4,4" strokeOpacity="0.75"/>
        <circle cx={px(n-1)} cy={py(last)} r="3.5" fill={mainClr}/>
        <rect x={PAD.left+chartW+2} y={py(last)-9.5} width={66} height={19}
          fill={isUp?'#00a843':'#b51b3c'} rx="3"/>
        <text x={PAD.left+chartW+35} y={py(last)+3.5}
          fill="#fff" fontSize="9.5" fontFamily="'JetBrains Mono',monospace"
          textAnchor="middle" fontWeight="700">{fmt(last,2)}</text>

        {/* Interactive Crosshair (Price + Time Badges) */}
        {hoverIdx !== null && hoverIdx < n && (
          <g pointerEvents="none">
            <line x1={px(hoverIdx)} y1={PAD.top} x2={px(hoverIdx)} y2={PAD.top+chartH+VOL_H+6}
              stroke="#7a99b8" strokeWidth="1" strokeDasharray="3,3" strokeOpacity="0.7"/>
            <line x1={PAD.left} y1={py(activePrice)} x2={PAD.left+chartW} y2={py(activePrice)}
              stroke="#7a99b8" strokeWidth="1" strokeDasharray="3,3" strokeOpacity="0.7"/>
            <rect x={PAD.left+chartW+2} y={py(activePrice)-9.5} width={66} height={19}
              fill="#243d5c" rx="3"/>
            <text x={PAD.left+chartW+35} y={py(activePrice)+3.5}
              fill="#fff" fontSize="9.5" fontFamily="'JetBrains Mono',monospace"
              textAnchor="middle" fontWeight="600">{fmt(activePrice,2)}</text>
            {activeTime && (
              <>
                <rect x={Math.max(PAD.left, Math.min(PAD.left+chartW-56, px(hoverIdx)-28))} y={h-17} width={56} height={15}
                  fill="#243d5c" rx="2"/>
                <text x={Math.max(PAD.left+28, Math.min(PAD.left+chartW-28, px(hoverIdx)))} y={h-6}
                  fill="#fff" fontSize="8.5" fontFamily="'JetBrains Mono',monospace" textAnchor="middle">{activeTime}</text>
              </>
            )}
          </g>
        )}

        {/* X-axis Time Labels */}
        {xLabelIndices.map(i => {
          const d = items[i]; if (!d?.ts) return null;
          return (
            <text key={`xt-${i}`} x={px(i)} y={h-5} fill="#4b6988" fontSize="9"
              fontFamily="'JetBrains Mono',monospace" textAnchor="middle">
              {new Date(d.ts).toLocaleTimeString('en',{hour12:false,hour:'2-digit',minute:'2-digit',second:'2-digit'})}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

// ── ORDER BOOK ────────────────────────────────────────────────────────────────
function OrderBook({ orderBook, lastPrice }) {
  const { bids=[], asks=[] } = orderBook;
  const maxQty = Math.max(...[...bids,...asks].map(o=>o.qty), 1);
  const spread = (asks[0]?.price && bids[0]?.price) ? asks[0].price - bids[0].price : 0;

  const Row = ({ side, price, qty }) => {
    const isBuy = side==='bid';
    const pct = (qty/maxQty)*100;
    return (
      <div style={{
        display:'flex', position:'relative', height:21, alignItems:'center',
        padding:'0 10px', fontSize:11, cursor:'default',
        transition:'background 0.2s'
      }}>
        <div style={{
          position:'absolute', [isBuy?'left':'right']:0, top:0, bottom:0,
          width:`${pct}%`,
          background: isBuy ? 'rgba(0,230,118,0.065)' : 'rgba(255,77,109,0.065)',
          transition:'width 0.4s ease'
        }}/>
        <span style={{flex:1, color:isBuy?'var(--buy)':'var(--sell)', fontWeight:600, position:'relative', letterSpacing:0.3}}>
          {fmt(price,2)}
        </span>
        <span style={{color:'var(--text2)', position:'relative', fontSize:10.5}}>{qty}</span>
      </div>
    );
  };

  return (
    <div style={{display:'flex', flexDirection:'column', height:'100%', overflow:'hidden', fontSize:10}}>
      <div style={{display:'flex', justifyContent:'space-between', padding:'4px 10px', color:'var(--text3)', letterSpacing:2, fontFamily:'var(--ui)', borderBottom:'1px solid var(--border)'}}>
        <span>PRICE</span><span>QTY</span>
      </div>
      <div style={{flex:1, overflow:'hidden', display:'flex', flexDirection:'column'}}>
        {/* Asks (reversed so best ask is near spread) */}
        <div style={{flex:1, overflow:'hidden', display:'flex', flexDirection:'column', justifyContent:'flex-end'}}>
          {asks.slice(0,9).reverse().map((a,i) => <Row key={i} side="ask" price={a.price} qty={a.qty}/>)}
        </div>
        {/* Spread */}
        <div style={{padding:'4px 10px', background:'var(--bg4)', display:'flex', justifyContent:'space-between', borderTop:'1px solid var(--border)', borderBottom:'1px solid var(--border)'}}>
          <span style={{color:'var(--text3)', letterSpacing:1.5, fontFamily:'var(--ui)'}}>SPREAD</span>
          <span style={{color:'var(--accent)', fontWeight:600}}>{fmt(spread,2)}</span>
          <span style={{color:'var(--text2)', fontWeight:700}}>{lastPrice ? fmt(lastPrice,2) : '--'}</span>
        </div>
        {/* Bids */}
        <div style={{flex:1, overflow:'hidden'}}>
          {bids.slice(0,9).map((b,i) => <Row key={i} side="bid" price={b.price} qty={b.qty}/>)}
        </div>
      </div>
    </div>
  );
}

// ── TRADE PANEL ───────────────────────────────────────────────────────────────
function TradePanel({ product, token, lastPrice, onDone, onLogout }) {
  const [side, setSide]   = useState("BUY");
  const [mode, setMode]   = useState("market");
  const [price, setPrice] = useState("");
  const [qty,   setQty]   = useState("1");
  const [msg,   setMsg]   = useState(null);
  const [busy,  setBusy]  = useState(false);

  const effectivePrice = mode === 'market' ? (lastPrice ? lastPrice.toFixed(2) : '') : price;
  const total = (parseFloat(effectivePrice)||0) * (parseInt(qty)||0);

  const placeOrder = async () => {
    if (!product) return;
    setBusy(true); setMsg(null);
    try {
      const body = {
        product_id: product.pid,
        price: parseFloat(effectivePrice) || lastPrice || 0,
        quantity: Math.max(1, parseInt(qty) || 1),
        type: side,
        market: mode === 'market'
      };
      const r = await fetch(`${API}/place-order`, {
        method:'POST', headers:{ 'Content-Type':'application/json', 'Authorization':`Bearer ${token}` },
        body: JSON.stringify(body)
      });
      if (r.status === 401) { onLogout?.(); return; }
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.detail || `Order failed (${r.status})`);
      setMsg({ ok:true, text: `✓ ${d.message}` });
      onDone();
      setTimeout(() => setMsg(null), 4000);
    } catch(e) { setMsg({ ok:false, text:`✗ ${e.message}` }); }
    setBusy(false);
  };

  const triggerBots = async () => {
    if (!product) return;
    const r = await fetch(`${API}/trigger-bots/${product.pid}`, {
      method:'POST', headers:{ 'Authorization':`Bearer ${token}` }
    });
    if (r.status === 401) { onLogout?.(); return; }
    const d = await r.json();
    setMsg({ ok:true, text:`⚡ ${d.message}` });
    onDone();
    setTimeout(() => setMsg(null), 3000);
  };

  const adjQty = delta => setQty(q => Math.max(1, parseInt(q||1)+delta).toString());

  return (
    <div style={{padding:'16px 14px', display:'flex', flexDirection:'column', gap:11}}>
      {/* BUY / SELL toggle */}
      <div style={{display:'flex', borderRadius:5, overflow:'hidden', border:'1px solid var(--border)'}}>
        {["BUY","SELL"].map(s => (
          <button key={s} onClick={() => setSide(s)} style={{
            flex:1, padding:'11px 0', border:'none', cursor:'pointer', transition:'all 0.2s',
            background: side===s ? (s==='BUY' ? 'var(--buy2)' : 'var(--sell2)') : 'var(--bg3)',
            color: side===s ? (s==='BUY'?'#000':'#fff') : 'var(--text3)',
            fontFamily:'var(--ui)', fontWeight:800, fontSize:13, letterSpacing:1.5
          }}>{s==='BUY' ? '▲ BUY' : '▼ SELL'}</button>
        ))}
      </div>

      {/* Order mode */}
      <div style={{display:'flex', gap:5}}>
        {["market","limit"].map(m => (
          <button key={m} onClick={() => setMode(m)} style={{
            flex:1, padding:'6px 0', borderRadius:4, cursor:'pointer', transition:'all 0.2s',
            background: mode===m ? 'var(--bg4)' : 'transparent',
            border:`1px solid ${mode===m ? 'var(--accent)' : 'var(--border)'}`,
            color: mode===m ? 'var(--accent)' : 'var(--text3)',
            fontFamily:'var(--ui)', fontWeight:700, fontSize:11, letterSpacing:1.5,
            textTransform:'uppercase'
          }}>{m}</button>
        ))}
      </div>

      {/* Current market price card */}
      <div style={{
        padding:'10px 12px', borderRadius:5,
        background:'linear-gradient(135deg, var(--bg4), var(--bg3))',
        border:'1px solid var(--border2)',
        display:'flex', alignItems:'center', justifyContent:'space-between'
      }}>
        <div>
          <div style={{fontSize:9, color:'var(--text3)', letterSpacing:2.5, fontFamily:'var(--ui)', fontWeight:700, marginBottom:2}}>INSTANT PRICE</div>
          <div style={{fontSize:20, fontWeight:700, color:'var(--accent)', letterSpacing:0.5, fontFamily:'var(--mono)'}}>
            ₹{lastPrice ? fmt(lastPrice,2) : '—'}
          </div>
        </div>
        <div style={{
          padding:'6px 12px', borderRadius:4,
          background: side==='BUY' ? 'var(--buy-bg)' : 'var(--sell-bg)',
          border:`1px solid ${side==='BUY'?'rgba(0,200,83,0.3)':'rgba(211,32,72,0.3)'}`,
          color: side==='BUY' ? 'var(--buy)' : 'var(--sell)',
          fontSize:11, fontFamily:'var(--ui)', fontWeight:700, letterSpacing:1
        }}>{mode==='market'?'INSTANT':mode.toUpperCase()}</div>
      </div>

      {/* Limit price input */}
      {mode === 'limit' && (
        <div>
          <div style={{fontSize:9, color:'var(--text3)', letterSpacing:2.5, marginBottom:6, fontFamily:'var(--ui)', fontWeight:700}}>LIMIT PRICE</div>
          <div style={{display:'flex', gap:4}}>
            <input type="number" value={price} onChange={e=>setPrice(e.target.value)}
              placeholder={lastPrice?.toFixed(2) || '0.00'}
              style={{
                flex:1, padding:'9px 10px', borderRadius:4, fontSize:13,
                background:'var(--bg3)', border:'1px solid var(--border)', color:'var(--text)',
                fontFamily:'var(--mono)', transition:'border-color 0.2s'
              }}
              onFocus={e=>e.target.style.borderColor='var(--accent)'}
              onBlur={e=>e.target.style.borderColor='var(--border)'}
            />
            <button onClick={()=>setPrice(lastPrice?.toFixed(2)||'')} style={{
              padding:'0 10px', background:'var(--bg4)', border:'1px solid var(--border2)',
              borderRadius:4, color:'var(--text2)', fontSize:10, cursor:'pointer',
              fontFamily:'var(--ui)', fontWeight:700, letterSpacing:1
            }}>MKT</button>
          </div>
          <div style={{marginTop:5, fontSize:10, color:'var(--text3)', fontFamily:'var(--ui)'}}>
            Order fills automatically when market price reaches ₹{price||'--'}
          </div>
        </div>
      )}

      {/* Quantity */}
      <div>
        <div style={{fontSize:9, color:'var(--text3)', letterSpacing:2.5, marginBottom:6, fontFamily:'var(--ui)', fontWeight:700}}>QUANTITY</div>
        <div style={{display:'flex', gap:4}}>
          <button onClick={()=>adjQty(-1)} style={{
            padding:'0 13px', background:'var(--bg4)', border:'1px solid var(--border)',
            borderRadius:4, color:'var(--text2)', fontSize:16, cursor:'pointer'
          }}>−</button>
          <input type="number" value={qty} onChange={e=>setQty(e.target.value)} min="1"
            style={{
              flex:1, padding:'9px', borderRadius:4, fontSize:14, fontWeight:700,
              background:'var(--bg3)', border:'1px solid var(--border)', color:'var(--text)',
              fontFamily:'var(--mono)', textAlign:'center', transition:'border-color 0.2s'
            }}
            onFocus={e=>e.target.style.borderColor='var(--accent)'}
            onBlur={e=>e.target.style.borderColor='var(--border)'}
          />
          <button onClick={()=>adjQty(1)} style={{
            padding:'0 13px', background:'var(--bg4)', border:'1px solid var(--border)',
            borderRadius:4, color:'var(--text2)', fontSize:16, cursor:'pointer'
          }}>+</button>
        </div>
        <div style={{display:'flex', gap:4, marginTop:5}}>
          {[5,10,25,50].map(n => (
            <button key={n} onClick={()=>setQty(n.toString())} style={{
              flex:1, padding:'4px 0', background:'var(--bg4)', border:'1px solid var(--border)',
              borderRadius:3, color:'var(--text3)', fontSize:10, cursor:'pointer',
              fontFamily:'var(--ui)', fontWeight:600, transition:'all 0.15s'
            }}>{n}</button>
          ))}
        </div>
      </div>

      {/* Total */}
      <div style={{
        padding:'9px 12px', borderRadius:4,
        background:'var(--bg4)', border:'1px solid var(--border)',
        display:'flex', justifyContent:'space-between', alignItems:'center'
      }}>
        <span style={{fontSize:10, color:'var(--text3)', fontFamily:'var(--ui)', letterSpacing:2}}>TOTAL COST</span>
        <span style={{fontSize:15, fontWeight:700, color:'var(--text)', fontFamily:'var(--mono)'}}>₹ {fmt(total,2)}</span>
      </div>

      {/* Submit button */}
      <button onClick={placeOrder} disabled={busy} style={{
        padding:'13px', borderRadius:5, cursor:'pointer', border:'none',
        background: side==='BUY'
          ? 'linear-gradient(135deg, #00c853, #007830)'
          : 'linear-gradient(135deg, #e02048, #7a0025)',
        color: side==='BUY' ? '#001a0a' : '#fff',
        fontFamily:'var(--ui)', fontWeight:800, fontSize:14, letterSpacing:1.5,
        transition:'all 0.2s', opacity: busy ? 0.7 : 1,
        boxShadow: side==='BUY'
          ? '0 4px 20px rgba(0,200,83,0.2)'
          : '0 4px 20px rgba(255,77,109,0.2)'
      }}>
        {busy ? '◌ PROCESSING...'
          : mode==='market'
            ? `${side==='BUY'?'▲ BUY INSTANT':'▼ SELL INSTANT'} @ ₹${lastPrice?fmt(lastPrice,2):'--'}`
            : `${side==='BUY'?'▲ PLACE BUY LIMIT':'▼ PLACE SELL LIMIT'} @ ₹${price||'--'}`
        }
      </button>

      {/* Message */}
      {msg && (
        <div style={{
          padding:'8px 12px', borderRadius:4, fontSize:12, animation:'fadeIn 0.2s',
          background: msg.ok ? 'var(--buy-bg)' : 'var(--sell-bg)',
          border:`1px solid ${msg.ok?'rgba(0,200,83,0.3)':'rgba(255,77,109,0.3)'}`,
          color: msg.ok ? 'var(--buy)' : 'var(--sell)', fontFamily:'var(--ui)', fontWeight:600
        }}>{msg.text}</div>
      )}

      {/* Trigger bots */}
      <button onClick={triggerBots} style={{
        padding:'8px', borderRadius:4, cursor:'pointer', border:'1px solid var(--border2)',
        background:'transparent', color:'var(--text3)', fontFamily:'var(--ui)',
        fontWeight:700, fontSize:11, letterSpacing:1.5, transition:'all 0.2s'
      }}
        onMouseEnter={e=>{e.target.style.borderColor='var(--gold)'; e.target.style.color='var(--gold)';}}
        onMouseLeave={e=>{e.target.style.borderColor='var(--border2)'; e.target.style.color='var(--text3)';}}>
        ⚡ TRIGGER MARKET MAKERS
      </button>
    </div>
  );
}

// ── MY ORDERS ─────────────────────────────────────────────────────────────────
function MyOrdersPanel({ token, onRefresh, onLogout }) {
  const [orders, setOrders] = useState([]);

  const load = useCallback(async () => {
    const r = await fetch(`${API}/my-orders`, { headers:{ 'Authorization':`Bearer ${token}` } });
    if (r.status === 401) { onLogout?.(); return; }
    if (r.ok) setOrders(await r.json());
  }, [token, onLogout]);

  useEffect(() => {
    let active = true;
    fetch(`${API}/my-orders`, { headers:{ 'Authorization':`Bearer ${token}` } })
      .then(async r => {
        if (r.status === 401) { onLogout?.(); return null; }
        return r.ok ? r.json() : null;
      })
      .then(data => { if (active && data) setOrders(data); })
      .catch(() => {});
    return () => { active = false; };
  }, [token, onLogout]);

  const cancel = async (oid) => {
    const r = await fetch(`${API}/orders/${oid}`, { method:'DELETE', headers:{'Authorization':`Bearer ${token}`} });
    if (r.status === 401) { onLogout?.(); return; }
    await load(); onRefresh();
  };

  return (
    <div style={{padding:12, display:'flex', flexDirection:'column', gap:8, height:'100%', overflowY:'auto'}}>
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:4}}>
        <span style={{fontFamily:'var(--ui)', fontWeight:800, fontSize:11, color:'var(--text2)', letterSpacing:2}}>
          OPEN LIMIT ORDERS
        </span>
        <button onClick={load} style={{
          padding:'4px 10px', background:'var(--bg4)', border:'1px solid var(--border)',
          borderRadius:3, color:'var(--text3)', fontSize:10, cursor:'pointer', fontFamily:'var(--ui)'
        }}>↻ REFRESH</button>
      </div>

      {orders.length === 0 ? (
        <div style={{color:'var(--text3)', fontSize:12, textAlign:'center', padding:'30px 0', fontFamily:'var(--ui)'}}>
          No open orders<br/>
          <span style={{fontSize:11, color:'var(--text3)', marginTop:6, display:'block'}}>
            Place a limit order to see it here
          </span>
        </div>
      ) : orders.map(o => (
        <div key={o.id} style={{
          padding:'10px 12px', background:'var(--bg3)', borderRadius:4,
          border:`1px solid ${o.type==='BUY'?'rgba(0,200,83,0.18)':'rgba(255,77,109,0.18)'}`,
          animation:'slideIn 0.25s ease', display:'flex', flexDirection:'column', gap:7
        }}>
          <div style={{display:'flex', alignItems:'center', gap:8}}>
            <span style={{
              padding:'2px 8px', borderRadius:3, fontSize:10, fontWeight:700,
              background: o.type==='BUY'?'var(--buy-bg)':'var(--sell-bg)',
              color: o.type==='BUY'?'var(--buy)':'var(--sell)',
              fontFamily:'var(--ui)', letterSpacing:1.5
            }}>{o.type}</span>
            <span style={{flex:1, fontFamily:'var(--ui)', fontWeight:700, fontSize:12, color:'var(--text)'}}>{o.product_name}</span>
            <span style={{
              fontSize:10, fontFamily:'var(--ui)', fontWeight:700,
              padding:'2px 6px', borderRadius:3,
              background: o.status==='PARTIAL'?'rgba(255,214,0,0.1)':'var(--bg4)',
              color: o.status==='PARTIAL'?'var(--gold)':'var(--text3)'
            }}>{o.status}</span>
          </div>
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
            <div style={{display:'flex', gap:14}}>
              <div>
                <div style={{fontSize:9, color:'var(--text3)', letterSpacing:1.5, fontFamily:'var(--ui)'}}>LIMIT</div>
                <div style={{fontSize:13, fontWeight:700, color: o.type==='BUY'?'var(--buy)':'var(--sell)'}}>₹{fmt(o.price)}</div>
              </div>
              <div>
                <div style={{fontSize:9, color:'var(--text3)', letterSpacing:1.5, fontFamily:'var(--ui)'}}>QTY</div>
                <div style={{fontSize:13, color:'var(--text2)', fontWeight:600}}>{o.quantity}</div>
              </div>
              <div>
                <div style={{fontSize:9, color:'var(--text3)', letterSpacing:1.5, fontFamily:'var(--ui)'}}>MARKET</div>
                <div style={{fontSize:13, color:'var(--accent)'}}>{o.last_price ? `₹${fmt(o.last_price)}` : '--'}</div>
              </div>
              <div>
                <div style={{fontSize:9, color:'var(--text3)', letterSpacing:1.5, fontFamily:'var(--ui)'}}>DIST</div>
                <div style={{fontSize:12, color: clr(o.distance_pct)}}>
                  {o.distance_pct >= 0 ? '+' : ''}{fmt(o.distance_pct)}%
                </div>
              </div>
            </div>
            <button onClick={() => cancel(o.id)} style={{
              padding:'5px 10px', background:'var(--sell-bg)', border:'1px solid rgba(255,77,109,0.3)',
              borderRadius:4, color:'var(--sell)', fontSize:11, cursor:'pointer',
              fontFamily:'var(--ui)', fontWeight:700, transition:'all 0.2s'
            }}>CANCEL</button>
          </div>
        </div>
      ))}
    </div>
  );
}

// ── PORTFOLIO ─────────────────────────────────────────────────────────────────
function PortfolioStat({ label, val, color, large }) {
  return (
    <div>
      <div style={{fontSize:9, color:'var(--text3)', letterSpacing:2, fontFamily:'var(--ui)', fontWeight:700, marginBottom:3}}>{label}</div>
      <div style={{fontSize: large?18:13, fontWeight:700, color: color||'var(--text)', fontFamily:'var(--mono)'}}>
        {typeof val==='string' ? val : `₹${fmt(Math.abs(val)??0)}`}
      </div>
    </div>
  );
}

function PortfolioPanel({ portfolio }) {
  if (!portfolio) return (
    <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'100%',color:'var(--text3)',fontSize:12}}>
      Loading...
    </div>
  );

  const { wallet, holdings=[], holdings_value, total_unrealized, total_realized, total_pnl, net_worth } = portfolio;
  const active = holdings.filter(h => h.quantity > 0 || h.sell_qty > 0);

  return (
    <div style={{padding:'14px 12px', display:'flex', flexDirection:'column', gap:10, overflowY:'auto', height:'100%'}}>
      {/* Net Worth Hero */}
      <div style={{
        padding:'16px', borderRadius:6,
        background:'linear-gradient(135deg, var(--bg4) 0%, var(--bg3) 100%)',
        border:'1px solid var(--border2)',
        boxShadow:'0 0 30px rgba(0,180,216,0.06)'
      }}>
        <div style={{fontSize:9, color:'var(--text3)', letterSpacing:3, fontFamily:'var(--ui)', fontWeight:700, marginBottom:5}}>TOTAL NET WORTH</div>
        <div style={{fontSize:28, fontWeight:700, color:'var(--accent)', fontFamily:'var(--mono)', letterSpacing:0.5}}>
          ₹ {fmt(net_worth, 2)}
        </div>
        <div style={{height:'1px', background:'var(--border)', margin:'12px 0'}}/>
        <div style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:8}}>
          <PortfolioStat label="WALLET CASH" val={wallet}/>
          <PortfolioStat label="HOLDINGS VAL" val={holdings_value} color="var(--accent)"/>
          <PortfolioStat label="TOTAL P&L" val={`${total_pnl>=0?'+':'-'}₹${fmt(Math.abs(total_pnl))}`} color={clr(total_pnl)}/>
        </div>
      </div>

      {/* P&L Breakdown */}
      <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:8}}>
        {[
          ['REALIZED P&L', total_realized, '💰 Closed trades'],
          ['UNREALIZED P&L', total_unrealized, '📊 Open positions'],
        ].map(([label, val, sub]) => (
          <div key={label} style={{
            padding:'12px', borderRadius:5, background:'var(--bg3)',
            border:`1px solid ${val>=0?'rgba(0,200,83,0.15)':'rgba(255,77,109,0.15)'}`
          }}>
            <div style={{fontSize:9, color:'var(--text3)', letterSpacing:2, fontFamily:'var(--ui)', fontWeight:700, marginBottom:6}}>{label}</div>
            <div style={{fontSize:17, fontWeight:700, color:clr(val), fontFamily:'var(--mono)'}}>
              {val>=0?'+':'-'}₹{fmt(Math.abs(val))}
            </div>
            <div style={{fontSize:9, color:'var(--text3)', marginTop:4, fontFamily:'var(--ui)'}}>{sub}</div>
          </div>
        ))}
      </div>

      {/* Holdings */}
      <div style={{fontSize:10, color:'var(--text3)', letterSpacing:2, fontFamily:'var(--ui)', fontWeight:700, marginTop:4}}>
        OPEN POSITIONS ({active.length})
      </div>
      {active.length === 0 ? (
        <div style={{color:'var(--text3)', fontSize:12, textAlign:'center', padding:'20px 0', fontFamily:'var(--ui)'}}>
          No positions. Start trading!
        </div>
      ) : active.map(h => (
        <div key={h.product_id} style={{
          padding:'12px', background:'var(--bg3)', borderRadius:5,
          border:'1px solid var(--border)', animation:'fadeIn 0.3s'
        }}>
          <div style={{display:'flex', justifyContent:'space-between', marginBottom:9}}>
            <div>
              <span style={{fontFamily:'var(--ui)', fontWeight:800, fontSize:13, color:'var(--text)'}}>{h.product_name}</span>
              <span style={{marginLeft:8, fontSize:11, color:'var(--text3)'}}>{h.quantity} units</span>
            </div>
            <div style={{textAlign:'right'}}>
              <div style={{fontSize:14, fontWeight:700, color: clr(h.unrealized_pnl), fontFamily:'var(--mono)'}}>
                {h.unrealized_pnl>=0?'+':'-'}₹{fmt(Math.abs(h.unrealized_pnl))}
              </div>
              <div style={{fontSize:10, color: clr(h.pnl_pct)}}>{fmtPct(h.pnl_pct)}</div>
            </div>
          </div>
          <div style={{display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:6, marginBottom:8}}>
            {[
              ['MKT', `₹${fmt(h.last_price)}`],
              ['AVG BUY', `₹${fmt(h.avg_buy_price)}`],
              ['VALUE', `₹${fmt(h.value)}`],
              ['INVESTED', `₹${fmt(h.invested)}`],
            ].map(([l,v]) => (
              <div key={l}>
                <div style={{fontSize:8, color:'var(--text3)', letterSpacing:1.5, fontFamily:'var(--ui)', fontWeight:700}}>{l}</div>
                <div style={{fontSize:11, color:'var(--text)', fontWeight:600}}>{v}</div>
              </div>
            ))}
          </div>
          {/* Realized for this asset */}
          {h.sell_qty > 0 && (
            <div style={{
              paddingTop:8, borderTop:'1px solid var(--border)',
              display:'flex', justifyContent:'space-between', alignItems:'center'
            }}>
              <span style={{fontSize:9, color:'var(--text3)', letterSpacing:1.5, fontFamily:'var(--ui)', fontWeight:700}}>REALIZED ({h.sell_qty} sold)</span>
              <span style={{fontSize:12, fontWeight:700, color:clr(h.realized_pnl)}}>
                {h.realized_pnl>=0?'+':'-'}₹{fmt(Math.abs(h.realized_pnl))}
              </span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ── TRADE HISTORY ─────────────────────────────────────────────────────────────
function TradeHistoryPanel({ product, token, isAdmin, trades, onRefresh, onCleared, onLogout }) {
  const [clearing, setClearing] = useState(false);
  const [resetting, setResetting] = useState(false);

  const clearTrades = async () => {
    if (!product || clearing || resetting) return;
    setClearing(true);
    try {
      const r = await fetch(`${API}/trades?pid=${product.pid}`, {
        method: "DELETE",
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (r.status === 401) { onLogout?.(); return; }
      if (r.ok) {
        if (onCleared) onCleared();
      }
    } finally {
      setClearing(false);
    }
  };

  const resetAll = async () => {
    if (resetting || clearing) return;
    setResetting(true);
    try {
      const r = await fetch(`${API}/reset-all`, {
        method: "POST",
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (r.status === 401) { onLogout?.(); return; }
      if (r.ok) {
        if (onCleared) onCleared();
      }
    } finally {
      setResetting(false);
    }
  };

  const latestId = trades.length > 0 ? trades[0].id : null;

  return (
    <div style={{height:'100%', overflowY:'auto'}}>
      <div style={{
        position:'sticky', top:0, padding:'8px 12px',
        background:'var(--bg2)', borderBottom:'1px solid var(--border)', zIndex:1,
        display:'flex', justifyContent:'space-between', alignItems:'center', gap:6
      }}>
        <span style={{fontFamily:'var(--ui)', fontWeight:800, fontSize:10, color:'var(--text3)', letterSpacing:2}}>
          MY TRADE HISTORY — {product?.name || '--'}
        </span>
        <div style={{display:'flex', gap:5}}>
          {isAdmin && (
            <>
              <button onClick={clearTrades} disabled={clearing || resetting} style={{
                padding:'3px 7px', background:'rgba(255,77,109,0.12)', border:'1px solid rgba(255,77,109,0.4)',
                borderRadius:3, color:'var(--sell)', fontSize:9, fontWeight:700, cursor:clearing?'wait':'pointer',
                fontFamily:'var(--ui)', letterSpacing:0.5
              }}>{clearing ? 'CLEARING...' : 'CLEAR'}</button>
              <button onClick={resetAll} disabled={resetting || clearing} style={{
                padding:'3px 7px', background:'rgba(255,214,0,0.12)', border:'1px solid rgba(255,214,0,0.4)',
                borderRadius:3, color:'var(--gold)', fontSize:9, fontWeight:700, cursor:resetting?'wait':'pointer',
                fontFamily:'var(--ui)', letterSpacing:0.5
              }}>{resetting ? 'RESETTING...' : 'RESET ALL'}</button>
            </>
          )}
          <button onClick={onRefresh} style={{
            padding:'3px 8px', background:'var(--bg4)', border:'1px solid var(--border)',
            borderRadius:3, color:'var(--text3)', fontSize:9, cursor:'pointer', fontFamily:'var(--ui)'
          }}>↻</button>
        </div>
      </div>
      <div style={{display:'grid', gridTemplateColumns:'1.2fr 1fr 0.6fr 0.9fr 0.9fr', padding:'5px 12px', fontSize:9, color:'var(--text3)', letterSpacing:1.5, fontFamily:'var(--ui)', fontWeight:700, borderBottom:'1px solid var(--border)'}}>
        {['TIME','PRICE','QTY','BUYER','SELLER'].map(h => <span key={h}>{h}</span>)}
      </div>
      {trades.length === 0 ? (
        <div style={{color:'var(--text3)', fontSize:11, textAlign:'center', padding:'28px 0', fontFamily:'var(--ui)'}}>
          No trades yet
        </div>
      ) : trades.slice(0,60).map((t, i) => (
        <div key={t.id} style={{
          display:'grid', gridTemplateColumns:'1.2fr 1fr 0.6fr 0.9fr 0.9fr',
          padding:'5px 12px', fontSize:11,
          borderBottom:'1px solid rgba(26,45,70,0.4)',
          background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.012)',
          animation: t.id === latestId && i === 0 ? 'flashUp 0.8s ease' : 'none'
        }}>
          <span style={{color:'var(--text3)', fontFamily:'var(--ui)', fontSize:9}}>
            {t.timestamp ? new Date(t.timestamp).toLocaleTimeString() : '--'}
          </span>
          <span style={{color:'var(--accent)', fontWeight:700}}>₹{fmt(t.price)}</span>
          <span style={{color:'var(--text2)'}}>{t.quantity}</span>
          <span style={{color:'var(--buy)', fontSize:10, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>{t.buyer}</span>
          <span style={{color:'var(--sell)', fontSize:10, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>{t.seller}</span>
        </div>
      ))}
    </div>
  );
}

function StatusDot({ wsStatus }) {
  return (
    <div style={{display:'flex', alignItems:'center', gap:5}}>
      <div style={{
        width:7, height:7, borderRadius:'50%',
        background: wsStatus==='live'?'var(--buy)':wsStatus==='reconnecting'?'var(--gold)':'#555',
        animation: wsStatus==='live'?'pulse 2.5s infinite':'none',
        boxShadow: wsStatus==='live'?'0 0 8px rgba(0,230,118,0.7)':'none'
      }}/>
      <span style={{fontSize:9, color:'var(--text3)', fontFamily:'var(--ui)', fontWeight:700, letterSpacing:1.5}}>
        {wsStatus.toUpperCase()}
      </span>
    </div>
  );
}

// ── MAIN TERMINAL ─────────────────────────────────────────────────────────────
function MainTerminal({ token, username, onLogout }) {
  const [products,  setProducts]  = useState([]);
  const [selPid,    setSelPid]    = useState(null);
  const [history,   setHistory]   = useState([]);
  const [liveTrades, setLiveTrades] = useState([]);
  const [book,      setBook]      = useState({bids:[],asks:[]});
  const [portfolio, setPortfolio] = useState(null);
  const [rightTab,  setRightTab]  = useState("trade");
  const [wsStatus,  setWsStatus]  = useState("connecting");
  const [notification, setNotif]  = useState(null);
  const [resetTick, setResetTick] = useState(0);
  const [resettingAll, setResettingAll] = useState(false);
  const wsRef = useRef(null);
  const lastBookFetchRef = useRef(0);

  const isAdmin    = portfolio?.role === "admin";
  const activePid  = selPid ?? products[0]?.pid ?? null;
  const selProduct = products.find(p => p.pid === activePid);
  const lastPrice  = history.length > 0 ? history[history.length-1].price : selProduct?.last_price;

  const loadProducts  = useCallback(() =>
    fetch(`${API}/products`).then(r=>r.ok?r.json():[]).then(d=>{ if(Array.isArray(d)) setProducts(d); }).catch(()=>{}), []);
  const loadBook      = useCallback(() => {
    if (!activePid) return;
    const now = Date.now();
    if (now - lastBookFetchRef.current < 450) return;
    lastBookFetchRef.current = now;
    fetch(`${API}/order-book/${activePid}`).then(r=>r.ok?r.json():null).then(d=>{ if(d) setBook(d); }).catch(()=>{});
  }, [activePid]);
  const loadHistory   = useCallback(() => {
    if (!activePid) return;
    fetch(`${API}/price-history/${activePid}`).then(r=>r.ok?r.json():null).then(d=>{ if(Array.isArray(d)) setHistory(d); }).catch(()=>{});
  }, [activePid]);
  const loadLiveTrades = useCallback(() => {
    if (!activePid) return;
    fetch(`${API}/trade-history/${activePid}`, {headers:{ 'Authorization': `Bearer ${token}` }})
      .then(r => {
        if (r.status === 401) { onLogout(); return null; }
        return r.ok ? r.json() : null;
      })
      .then(d => { if (Array.isArray(d)) setLiveTrades(d); })
      .catch(() => {});
  }, [activePid, token, onLogout]);
  const loadPortfolio = useCallback(() =>
    fetch(`${API}/portfolio`, {headers:{ 'Authorization': `Bearer ${token}` }}).then(r => {
      if (r.status === 401) { onLogout(); return null; }
      return r.ok ? r.json() : null;
    }).then(d => { if (d) setPortfolio(d); }).catch(()=>{}), [token, onLogout]);

  const refreshAll = useCallback(() => {
    loadProducts(); loadBook(); loadHistory(); loadLiveTrades(); loadPortfolio();
  }, [loadProducts, loadBook, loadHistory, loadLiveTrades, loadPortfolio]);

  const handleAdminReset = useCallback(async () => {
    if (!isAdmin || resettingAll) return;
    setResettingAll(true);
    try {
      const r = await fetch(`${API}/reset-all`, {
        method: "POST",
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (r.status === 401) { onLogout(); return; }
      if (r.ok) {
        setHistory([]);
        setLiveTrades([]);
        setBook({ bids: [], asks: [] });
        setResetTick(t => t + 1);
        refreshAll();
      }
    } finally {
      setResettingAll(false);
    }
  }, [isAdmin, resettingAll, token, onLogout, refreshAll]);

  useEffect(() => {
    let active = true;
    fetch(`${API}/products`).then(r=>r.ok?r.json():null).then(d=>{ if(active && Array.isArray(d)) setProducts(d); }).catch(()=>{});
    fetch(`${API}/portfolio`, {headers:{ 'Authorization': `Bearer ${token}` }}).then(r => {
      if (r.status === 401) { onLogout(); return null; }
      return r.ok ? r.json() : null;
    }).then(d => { if (active && d) setPortfolio(d); }).catch(()=>{});
    return () => { active = false; };
  }, [token, onLogout]);

  useEffect(() => {
    if (!activePid) return;
    let active = true;
    fetch(`${API}/order-book/${activePid}`).then(r=>r.ok?r.json():null).then(d=>{ if(active && d) setBook(d); }).catch(()=>{});
    fetch(`${API}/price-history/${activePid}`).then(r=>r.ok?r.json():null).then(d=>{ if(active && Array.isArray(d)) setHistory(d); }).catch(()=>{});
    fetch(`${API}/trade-history/${activePid}`, {headers:{ 'Authorization': `Bearer ${token}` }})
      .then(r=>r.ok?r.json():null)
      .then(d=>{ if(active && Array.isArray(d)) setLiveTrades(d); })
      .catch(()=>{});
    return () => { active = false; };
  }, [activePid, token]);

  // WebSocket connection
  useEffect(() => {
    let alive = true;
    const connect = () => {
      if (!alive) return;
      const ws = new WebSocket(WS);
      wsRef.current = ws;
      ws.onopen  = () => setWsStatus("live");
      ws.onclose = () => { setWsStatus("reconnecting"); if (alive) setTimeout(connect, 2500); };
      ws.onerror = () => ws.close();
      ws.onmessage = (e) => {
        try {
          const msg = JSON.parse(e.data);
          if (msg.type === "TRADE") {
            setProducts(prev => prev.map(p =>
              p.pid === msg.product_id ? { ...p, last_price: msg.price } : p
            ));
            if (msg.product_id === activePid) {
              setHistory(h => {
                const next = [...h, { price:msg.price, qty:msg.quantity, ts:msg.timestamp }];
                return next.slice(-200);
              });
              if (msg.buyer === username || msg.seller === username) {
                setLiveTrades(prev => [{
                  id: `${msg.timestamp}-${Math.random()}`,
                  price: msg.price,
                  quantity: msg.quantity,
                  buyer: msg.buyer,
                  seller: msg.seller,
                  timestamp: msg.timestamp
                }, ...prev].slice(0, 100));
              }
              setNotif(msg);
              setTimeout(() => setNotif(null), 3000);
            }
            if (msg.buyer === username || msg.seller === username) {
              loadPortfolio();
            } else {
              setPortfolio(prev => {
                if (!prev || !Array.isArray(prev.holdings)) return prev;
                let changed = false;
                const nextHoldings = prev.holdings.map(h => {
                  if (h.product_id !== msg.product_id) return h;
                  changed = true;
                  const lp = msg.price;
                  const val = h.quantity * lp;
                  const unrealized = val - h.invested;
                  const pnlPct = h.invested ? (unrealized / h.invested) * 100 : 0;
                  return { ...h, last_price: lp, value: val, unrealized_pnl: unrealized, pnl_pct: pnlPct };
                });
                if (!changed) return prev;
                const hVal = nextHoldings.reduce((s, h) => s + h.value, 0);
                const totUnreal = nextHoldings.reduce((s, h) => s + h.unrealized_pnl, 0);
                return {
                  ...prev,
                  holdings: nextHoldings,
                  holdings_value: hVal,
                  total_unrealized: totUnreal,
                  total_pnl: totUnreal + prev.total_realized,
                  net_worth: prev.wallet + hVal,
                };
              });
            }
          }
          if (msg.type === "UPDATE_BOOK" || msg.type === "BOT_ORDER") loadBook();
          if (msg.type === "TRADES_CLEARED") {
            if (!msg.product_id || msg.product_id === activePid) {
              setHistory([]);
              setLiveTrades([]);
            }
            setBook({ bids: [], asks: [] });
            setResetTick(t => t + 1);
            loadProducts(); loadPortfolio(); loadBook(); loadLiveTrades();
          }
        } catch { /* ignore malformed ws frame */ }
      };
    };
    connect();
    return () => { alive = false; wsRef.current?.close(); };
  }, [activePid, username, loadBook, loadLiveTrades, loadPortfolio, loadProducts]);

  return (
    <div style={{width:'100vw', height:'100vh', display:'flex', flexDirection:'column', overflow:'hidden', background:'var(--bg)'}}>
      {/* ── TOPBAR ── */}
      <div style={{
        height:46, display:'flex', alignItems:'center', padding:'0 14px', gap:14,
        background:'var(--bg2)', borderBottom:'1px solid var(--border)', flexShrink:0, zIndex:10
      }}>
        {/* Logo */}
        <div style={{
          fontFamily:'var(--ui)', fontWeight:900, fontSize:15, letterSpacing:2.5, flexShrink:0,
          background:'linear-gradient(130deg, #00b4d8, #00e676)',
          WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent'
        }}>⬡ QUANT v11</div>
        <div style={{width:1, height:22, background:'var(--border)', flexShrink:0}}/>
        <StatusDot wsStatus={wsStatus}/>
        <div style={{width:1, height:22, background:'var(--border)', flexShrink:0}}/>

        {/* Market ticker row */}
        <div style={{flex:1, display:'flex', gap:12, overflow:'hidden', alignItems:'center'}}>
          {products.map(p => (
            <div key={p.pid} onClick={() => setSelPid(p.pid)} style={{
              display:'flex', gap:7, alignItems:'center', cursor:'pointer',
              padding:'4px 10px', borderRadius:4, flexShrink:0, transition:'all 0.2s',
              background: activePid===p.pid ? 'var(--bg4)' : 'transparent',
              border: `1px solid ${activePid===p.pid ? 'var(--border2)' : 'transparent'}`
            }}>
              <span style={{fontFamily:'var(--ui)', fontWeight:700, fontSize:11, color: selPid===p.pid?'var(--accent)':'var(--text2)'}}>{p.name}</span>
              <span style={{fontWeight:700, fontSize:12}}>{p.last_price ? `₹${fmt(p.last_price)}` : '--'}</span>
              <span style={{fontSize:10, color:clr(p.change_pct)}}>{fmtPct(p.change_pct)}</span>
            </div>
          ))}
        </div>

        {/* Live trade notification */}
        {notification && (
          <div style={{
            padding:'4px 10px', borderRadius:4, fontSize:10, animation:'slideIn 0.2s',
            background: notification.buyer===username ? 'var(--buy-bg)' : 'var(--sell-bg)',
            border:`1px solid ${notification.buyer===username ? 'rgba(0,200,83,0.3)' : 'rgba(255,77,109,0.3)'}`,
            color: notification.buyer===username ? 'var(--buy)' : 'var(--sell)',
            fontFamily:'var(--ui)', fontWeight:700, letterSpacing:0.5, flexShrink:0
          }}>
            TRADE ₹{fmt(notification.price)} ×{notification.quantity}
          </div>
        )}

        <div style={{width:1, height:22, background:'var(--border)', flexShrink:0}}/>
        <div style={{display:'flex', alignItems:'center', gap:10, flexShrink:0}}>
          {isAdmin && (
            <button onClick={handleAdminReset} disabled={resettingAll} style={{
              padding:'5px 10px', background:'rgba(255,214,0,0.12)', border:'1px solid rgba(255,214,0,0.45)',
              borderRadius:4, color:'var(--gold)', fontSize:10, cursor:resettingAll?'wait':'pointer',
              fontFamily:'var(--ui)', fontWeight:800, letterSpacing:1, transition:'all 0.2s'
            }}>
              {resettingAll ? 'RESETTING...' : '⚡ ADMIN RESET'}
            </button>
          )}
          <div style={{textAlign:'right'}}>
            <div style={{fontSize:12, fontFamily:'var(--ui)', fontWeight:700, color:'var(--text)'}}>{username}</div>
            <div style={{fontSize:10, color:'var(--text3)'}}>₹{portfolio ? fmt(portfolio.wallet) : '--'}</div>
          </div>
          <button onClick={onLogout} style={{
            padding:'5px 12px', background:'transparent', border:'1px solid var(--border)',
            borderRadius:4, color:'var(--text3)', fontSize:10, cursor:'pointer',
            fontFamily:'var(--ui)', fontWeight:700, letterSpacing:1, transition:'all 0.2s'
          }}
            onMouseEnter={e=>{e.target.style.borderColor='var(--sell)'; e.target.style.color='var(--sell)';}}
            onMouseLeave={e=>{e.target.style.borderColor='var(--border)'; e.target.style.color='var(--text3)';}}>
            EXIT
          </button>
        </div>
      </div>

      {/* ── MAIN BODY ── */}
      <div style={{flex:1, display:'flex', overflow:'hidden'}}>
        {/* LEFT SIDEBAR: Products */}
        <div style={{
          width:174, borderRight:'1px solid var(--border)', flexShrink:0,
          display:'flex', flexDirection:'column', overflow:'hidden', background:'var(--bg2)'
        }}>
          <div style={{padding:'8px 12px', fontSize:9, color:'var(--text3)', letterSpacing:3, fontFamily:'var(--ui)', fontWeight:800, borderBottom:'1px solid var(--border)'}}>
            MARKETS
          </div>
          {products.map(p => (
            <div key={p.pid} onClick={() => setSelPid(p.pid)} style={{
              padding:'10px 12px', cursor:'pointer', transition:'all 0.15s',
              background: activePid===p.pid ? 'var(--bg4)' : 'transparent',
              borderLeft:`3px solid ${activePid===p.pid ? 'var(--accent)' : 'transparent'}`,
              borderBottom:'1px solid rgba(26,45,70,0.5)'
            }}>
              <div style={{display:'flex', justifyContent:'space-between', alignItems:'baseline'}}>
                <span style={{fontFamily:'var(--ui)', fontWeight:700, fontSize:12, color: activePid===p.pid?'var(--accent)':'var(--text)'}}>{p.name}</span>
                <span style={{fontSize:10, color:clr(p.change_pct)}}>{fmtPct(p.change_pct)}</span>
              </div>
              <div style={{fontSize:14, fontWeight:700, color:'var(--text)', marginTop:2, fontFamily:'var(--mono)'}}>
                ₹{p.last_price ? fmt(p.last_price) : '--'}
              </div>
            </div>
          ))}
        </div>

        {/* CENTER: Chart + Book */}
        <div style={{flex:1, display:'flex', flexDirection:'column', overflow:'hidden', minWidth:0}}>
          {/* Chart header */}
          <div style={{
            padding:'8px 16px', borderBottom:'1px solid var(--border)',
            display:'flex', alignItems:'center', gap:14, flexShrink:0, background:'var(--bg2)'
          }}>
            <div>
              <span style={{fontFamily:'var(--ui)', fontWeight:900, fontSize:18, color:'var(--text)'}}>{selProduct?.name || '—'}</span>
            </div>
            <div style={{fontFamily:'var(--mono)', fontSize:24, fontWeight:700, color:'var(--accent)', letterSpacing:0.5}}>
              ₹{lastPrice ? fmt(lastPrice) : '—'}
            </div>
            {history.length >= 2 && (() => {
              const chg    = lastPrice - history[0].price;
              const chgPct = (chg / history[0].price) * 100;
              return (
                <span style={{fontSize:13, fontWeight:700, color:clr(chg)}}>
                  {chg >= 0 ? '▲' : '▼'} {fmtPct(chgPct)}
                </span>
              );
            })()}
            <div style={{flex:1}}/>
            <button onClick={refreshAll} style={{
              padding:'5px 11px', background:'var(--bg4)', border:'1px solid var(--border)',
              borderRadius:4, color:'var(--text3)', fontSize:10, cursor:'pointer', fontFamily:'var(--ui)', fontWeight:700
            }}>↻ REFRESH</button>
          </div>

          {/* Chart + Order Book */}
          <div style={{flex:1, display:'flex', overflow:'hidden', minHeight:0}}>
            <div style={{flex:1, padding:'8px 10px 4px', overflow:'hidden', minWidth:0}}>
              <PriceChart history={history}/>
            </div>
            <div style={{
              width:188, borderLeft:'1px solid var(--border)', flexShrink:0,
              background:'var(--bg2)', overflow:'hidden', display:'flex', flexDirection:'column'
            }}>
              <div style={{padding:'6px 10px', fontSize:9, color:'var(--text3)', letterSpacing:2.5, fontFamily:'var(--ui)', fontWeight:800, borderBottom:'1px solid var(--border)'}}>
                ORDER BOOK
              </div>
              <div style={{flex:1, overflow:'hidden'}}>
                <OrderBook orderBook={book} lastPrice={lastPrice}/>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: Action Panel */}
        <div style={{
          width:326, borderLeft:'1px solid var(--border)', flexShrink:0,
          display:'flex', flexDirection:'column', overflow:'hidden', background:'var(--bg2)'
        }}>
          {/* Tabs */}
          <div style={{display:'flex', borderBottom:'1px solid var(--border)', flexShrink:0}}>
            {[['trade','TRADE'],['orders','ORDERS'],['portfolio','PNL'],['history','HISTORY']].map(([id, label]) => (
              <button key={id} onClick={() => setRightTab(id)} style={{
                flex:1, padding:'11px 0', border:'none', background:'none',
                borderBottom: rightTab===id ? '2px solid var(--accent)' : '2px solid transparent',
                color: rightTab===id ? 'var(--accent)' : 'var(--text3)',
                fontFamily:'var(--ui)', fontWeight:800, fontSize:10, letterSpacing:1.5,
                cursor:'pointer', transition:'all 0.2s', marginBottom:-1
              }}>{label}</button>
            ))}
          </div>
          <div style={{flex:1, overflow:'hidden'}}>
            {rightTab === 'trade'     && <TradePanel product={selProduct} token={token} lastPrice={lastPrice} onDone={refreshAll} onLogout={onLogout}/>}
            {rightTab === 'orders'    && <MyOrdersPanel key={`orders-${resetTick}`} token={token} onRefresh={refreshAll} onLogout={onLogout}/>}
            {rightTab === 'portfolio' && <PortfolioPanel portfolio={portfolio}/>}
            {rightTab === 'history'   && <TradeHistoryPanel key={`history-${activePid}-${resetTick}`} product={selProduct} token={token} isAdmin={isAdmin} trades={liveTrades} onRefresh={loadLiveTrades} onCleared={refreshAll} onLogout={onLogout}/>}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── ROOT ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [token,    setToken]    = useState(() => localStorage.getItem('qt_token') || null);
  const [username, setUsername] = useState(() => localStorage.getItem('qt_user')  || '');

  const handleAuth = (tok, name) => {
    setToken(tok); setUsername(name);
    localStorage.setItem('qt_token', tok);
    localStorage.setItem('qt_user',  name);
  };
  const handleLogout = () => {
    setToken(null); setUsername('');
    localStorage.removeItem('qt_token');
    localStorage.removeItem('qt_user');
  };

  return (
    <>
      <GlobalStyle/>
      {token
        ? <MainTerminal token={token} username={username} onLogout={handleLogout}/>
        : <AuthScreen onAuth={handleAuth}/>
      }
    </>
  );
}
