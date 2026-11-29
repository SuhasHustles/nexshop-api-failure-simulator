import React, { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';

const API_BASE = 'https://nexshop-api-failure-simulator.onrender.com';

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Fira+Code:wght@400;500;700&display=swap');
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
html, body, #root { height: 100%; }
body { background: #08050f; color: #e2d9f3; font-family: 'Outfit', sans-serif; -webkit-font-smoothing: antialiased; overflow-x: hidden; }
body::before { content: ''; position: fixed; inset: 0; z-index: 0; pointer-events: none; background: radial-gradient(ellipse 60% 40% at 20% 0%, rgba(124,58,237,0.22) 0%, transparent 70%), radial-gradient(ellipse 40% 30% at 85% 90%, rgba(168,85,247,0.15) 0%, transparent 60%); }
body::after { content: ''; position: fixed; inset: 0; z-index: 0; pointer-events: none; background-image: radial-gradient(circle, rgba(124,58,237,0.2) 1px, transparent 1px); background-size: 28px 28px; opacity: 0.5; }
::-webkit-scrollbar { width: 5px; } ::-webkit-scrollbar-track { background: #0d0a18; } ::-webkit-scrollbar-thumb { background: #4a2f8a; border-radius: 3px; }

.afs-shell { position: relative; z-index: 1; min-height: 100vh; display: flex; flex-direction: column; }
.afs-hdr { position: sticky; top: 0; z-index: 100; display: flex; align-items: center; justify-content: space-between; padding: 0 2.5rem; height: 64px; background: rgba(8,5,15,0.85); backdrop-filter: blur(20px); border-bottom: 1px solid #2a1f4a; }
.afs-hdr::after { content: ''; position: absolute; bottom: -1px; left: 0; right: 0; height: 1px; background: linear-gradient(90deg, transparent, #7c3aed, #a855f7, transparent); }
.afs-brand { display: flex; align-items: center; gap: 12px; }
.afs-logo-box { width: 36px; height: 36px; border-radius: 10px; background: linear-gradient(135deg, #7c3aed, #a855f7); box-shadow: 0 0 20px rgba(124,58,237,0.5); display: flex; align-items: center; justify-content: center; font-size: 1rem; }
.afs-title { font-size: 1.2rem; font-weight: 800; letter-spacing: -0.02em; }
.afs-title span { color: #9d5ff5; }
.afs-tag { font-size: 0.62rem; letter-spacing: 0.14em; text-transform: uppercase; color: #3d2f60; background: #16112a; border: 1px solid #2a1f4a; padding: 2px 10px; border-radius: 20px; }
.afs-hdr-right { display: flex; align-items: center; gap: 12px; }
.afs-badge { font-family: 'Fira Code', monospace; font-size: 0.7rem; color: #7c6fa0; }
.afs-badge b { color: #9d5ff5; }
.afs-dot { width: 8px; height: 8px; border-radius: 50%; background: #34d399; box-shadow: 0 0 10px #34d399; animation: afsPulse 2s ease-in-out infinite; }
@keyframes afsPulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.4;transform:scale(0.85)} }

.afs-main { flex: 1; display: grid; grid-template-columns: 430px 1fr; gap: 2rem; max-width: 1300px; width: 100%; margin: 0 auto; padding: 2rem 2.5rem; align-items: start; }
@media(max-width:960px){ .afs-main { grid-template-columns: 1fr; padding: 1.5rem; } }

.afs-panel { background: #110d1f; border: 1px solid #2a1f4a; border-radius: 14px; overflow: hidden; position: relative; }
.afs-panel::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 1px; background: linear-gradient(90deg, transparent, #9d5ff5, transparent); opacity: 0.6; }
.afs-panel-head { display: flex; align-items: center; gap: 10px; padding: 16px 22px; border-bottom: 1px solid #2a1f4a; background: #16112a; font-size: 0.7rem; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: #7c6fa0; }
.afs-panel-icon { width: 22px; height: 22px; border-radius: 6px; background: rgba(124,58,237,0.15); border: 1px solid #4a2f8a; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; color: #9d5ff5; }
.afs-panel-body { padding: 22px; }

.afs-field { margin-bottom: 16px; }
.afs-label { display: block; font-size: 0.68rem; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: #7c6fa0; margin-bottom: 7px; }
.afs-req { color: #ec4899; }
.afs-ctrl { width: 100%; background: #0d0a18; border: 1px solid #2a1f4a; color: #e2d9f3; font-family: 'Fira Code', monospace; font-size: 0.83rem; padding: 10px 14px; border-radius: 8px; outline: none; appearance: none; transition: border-color 0.2s, box-shadow 0.2s; }
.afs-ctrl:focus { border-color: #7c3aed; box-shadow: 0 0 0 3px rgba(124,58,237,0.15); background: #110d1f; }
.afs-ctrl::placeholder { color: #3d2f60; }
textarea.afs-ctrl { resize: vertical; min-height: 96px; line-height: 1.65; font-size: 0.78rem; }
select.afs-ctrl { cursor: pointer; }
.afs-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

.afs-type-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 8px; }
.afs-type-btn { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 12px 8px; border-radius: 8px; border: 1px solid #2a1f4a; background: #0d0a18; color: #7c6fa0; cursor: pointer; font-family: 'Outfit', sans-serif; font-size: 0.72rem; font-weight: 600; transition: all 0.18s; }
.afs-type-btn:hover { border-color: #4a2f8a; color: #e2d9f3; background: #16112a; }
.afs-type-icon { font-size: 1.2rem; line-height: 1; }
.afs-type-btn.success.on { border-color: #34d399; color: #34d399; background: rgba(52,211,153,0.1); box-shadow: 0 0 16px rgba(52,211,153,0.15); }
.afs-type-btn.delay.on   { border-color: #fbbf24; color: #fbbf24; background: rgba(251,191,36,0.1);  box-shadow: 0 0 16px rgba(251,191,36,0.15); }
.afs-type-btn.error.on   { border-color: #f87171; color: #f87171; background: rgba(248,113,113,0.1); box-shadow: 0 0 16px rgba(248,113,113,0.15); }

.afs-slider-row { display: flex; align-items: center; gap: 12px; }
input[type=range].afs-ctrl { padding: 0; border: none; box-shadow: none !important; background: transparent; cursor: pointer; accent-color: #9d5ff5; }
.afs-slider-val { min-width: 60px; text-align: right; font-family: 'Fira Code', monospace; font-size: 0.8rem; color: #9d5ff5; white-space: nowrap; }

/* Custom headers section */
.afs-headers-list { display: flex; flex-direction: column; gap: 8px; margin-bottom: 8px; }
.afs-header-row { display: grid; grid-template-columns: 1fr 1fr auto; gap: 6px; align-items: center; }
.afs-header-del { width: 30px; height: 30px; border-radius: 6px; border: 1px solid #2a1f4a; background: rgba(248,113,113,0.1); color: #f87171; cursor: pointer; font-size: 0.8rem; transition: all 0.18s; }
.afs-header-del:hover { background: rgba(248,113,113,0.2); }
.afs-add-header-btn { font-size: 0.7rem; color: #9d5ff5; background: rgba(124,58,237,0.1); border: 1px solid #4a2f8a; padding: 5px 12px; border-radius: 6px; cursor: pointer; transition: all 0.18s; font-family: 'Outfit', sans-serif; }
.afs-add-header-btn:hover { background: rgba(124,58,237,0.2); }

.afs-btn { width: 100%; padding: 13px; border: none; border-radius: 8px; background: linear-gradient(135deg, #7c3aed 0%, #a855f7 100%); color: #fff; font-family: 'Outfit', sans-serif; font-size: 0.92rem; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; cursor: pointer; margin-top: 6px; box-shadow: 0 4px 24px rgba(124,58,237,0.4); transition: all 0.2s; }
.afs-btn:hover:not(:disabled) { box-shadow: 0 6px 32px rgba(124,58,237,0.6); transform: translateY(-1px); }
.afs-btn:disabled { opacity: 0.4; cursor: not-allowed; }

.afs-msg { margin-top: 14px; padding: 10px 14px; border-radius: 8px; font-size: 0.78rem; line-height: 1.5; font-family: 'Fira Code', monospace; border-left: 3px solid; animation: afsMsgIn 0.22s ease; }
.afs-msg.ok  { background: rgba(52,211,153,0.1);  border-color: #34d399; color: #34d399; }
.afs-msg.err { background: rgba(248,113,113,0.1); border-color: #f87171; color: #f87171; }
@keyframes afsMsgIn { from{opacity:0;transform:translateY(-6px)} to{opacity:1;transform:translateY(0)} }

.afs-right-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
.afs-right-title { font-size: 0.72rem; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: #7c6fa0; }
.afs-right-actions { display: flex; gap: 8px; }
.afs-count-pill { background: rgba(124,58,237,0.15); border: 1px solid #4a2f8a; color: #9d5ff5; font-family: 'Fira Code', monospace; font-size: 0.68rem; padding: 2px 10px; border-radius: 20px; }

/* Export/Import buttons */
.afs-export-btn { font-size: 0.68rem; color: #34d399; background: rgba(52,211,153,0.1); border: 1px solid rgba(52,211,153,0.3); padding: 4px 12px; border-radius: 20px; cursor: pointer; font-family: 'Fira Code', monospace; transition: all 0.18s; }
.afs-export-btn:hover { background: rgba(52,211,153,0.2); }
.afs-import-btn { font-size: 0.68rem; color: #fbbf24; background: rgba(251,191,36,0.1); border: 1px solid rgba(251,191,36,0.3); padding: 4px 12px; border-radius: 20px; cursor: pointer; font-family: 'Fira Code', monospace; transition: all 0.18s; }
.afs-import-btn:hover { background: rgba(251,191,36,0.2); }

.afs-list { display: flex; flex-direction: column; gap: 10px; }
.afs-card { background: #110d1f; border: 1px solid #2a1f4a; border-radius: 14px; overflow: hidden; transition: border-color 0.2s, box-shadow 0.2s; }
.afs-card:hover { border-color: #4a2f8a; box-shadow: 0 4px 24px rgba(124,58,237,0.12); }
.afs-card.disabled-card { opacity: 0.5; }
.afs-card-top { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; gap: 12px; }
.afs-card-info { display: flex; align-items: center; gap: 10px; flex: 1; min-width: 0; }
.afs-method { font-family: 'Fira Code', monospace; font-size: 0.6rem; font-weight: 700; letter-spacing: 0.1em; padding: 3px 9px; border-radius: 5px; flex-shrink: 0; }
.afs-method.GET    { background: rgba(52,211,153,0.12);  color: #34d399; border: 1px solid rgba(52,211,153,0.3); }
.afs-method.POST   { background: rgba(124,58,237,0.15);  color: #9d5ff5; border: 1px solid #4a2f8a; }
.afs-method.PUT    { background: rgba(251,191,36,0.12);  color: #fbbf24; border: 1px solid rgba(251,191,36,0.3); }
.afs-method.DELETE { background: rgba(248,113,113,0.12); color: #f87171; border: 1px solid rgba(248,113,113,0.3); }
.afs-path-wrap { min-width: 0; }
.afs-path { font-family: 'Fira Code', monospace; font-size: 0.82rem; color: #e2d9f3; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.afs-chips { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 5px; }
.afs-chip { font-size: 0.6rem; font-family: 'Fira Code', monospace; padding: 1px 8px; border-radius: 20px; border: 1px solid #2a1f4a; color: #7c6fa0; }
.afs-chip.status  { border-color: #4a2f8a; color: #c4b5fd; }
.afs-chip.success { border-color: rgba(52,211,153,0.3);  color: #34d399; }
.afs-chip.delay   { border-color: rgba(251,191,36,0.3);  color: #fbbf24; }
.afs-chip.error   { border-color: rgba(248,113,113,0.3); color: #f87171; }
.afs-chip.disabled-chip { border-color: rgba(124,58,237,0.3); color: #7c3aed; }

.afs-actions { display: flex; gap: 6px; }
.afs-icon-btn { width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; border-radius: 7px; border: 1px solid #2a1f4a; background: #16112a; color: #7c6fa0; cursor: pointer; font-size: 0.8rem; transition: all 0.18s; }
.afs-icon-btn:hover       { border-color: #7c3aed; color: #9d5ff5; background: rgba(124,58,237,0.15); }
.afs-icon-btn.play:hover  { border-color: #34d399; color: #34d399; background: rgba(52,211,153,0.12); }
.afs-icon-btn.del:hover   { border-color: #f87171; color: #f87171; background: rgba(248,113,113,0.12); }
.afs-icon-btn.toggle-on   { border-color: #34d399; color: #34d399; background: rgba(52,211,153,0.12); }
.afs-icon-btn.toggle-off  { border-color: #fbbf24; color: #fbbf24; background: rgba(251,191,36,0.1); }
.afs-icon-btn:disabled    { opacity: 0.3; cursor: not-allowed; }

.afs-delay-bar { padding: 0 16px 14px; }
.afs-delay-labels { display: flex; justify-content: space-between; font-size: 0.63rem; font-family: 'Fira Code', monospace; color: #fbbf24; margin-bottom: 6px; }
.afs-delay-track { height: 3px; background: #2a1f4a; border-radius: 2px; overflow: hidden; }
.afs-delay-fill { height: 100%; border-radius: 2px; background: linear-gradient(90deg, #7c3aed, #fbbf24); box-shadow: 0 0 10px rgba(251,191,36,0.4); transition: width 50ms linear; }

.afs-result { margin: 0 16px 16px; border: 1px solid #2a1f4a; border-radius: 8px; overflow: hidden; animation: afsIn 0.2s ease; }
@keyframes afsIn { from{opacity:0;transform:translateY(4px)} to{opacity:1;transform:translateY(0)} }
.afs-result-head { display: flex; align-items: center; justify-content: space-between; padding: 8px 14px; background: #16112a; border-bottom: 1px solid #2a1f4a; font-size: 0.7rem; font-family: 'Fira Code', monospace; }
.afs-result-status { display: flex; align-items: center; gap: 8px; }
.afs-dot-sm { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
.afs-dot-sm.ok   { background: #34d399; box-shadow: 0 0 8px #34d399; }
.afs-dot-sm.warn { background: #fbbf24; box-shadow: 0 0 8px #fbbf24; }
.afs-dot-sm.err  { background: #f87171; box-shadow: 0 0 8px #f87171; }
.afs-code-ok   { color: #34d399; }
.afs-code-warn { color: #fbbf24; }
.afs-code-err  { color: #f87171; }
.afs-result-time { color: #7c6fa0; font-size: 0.65rem; }
.afs-result-body { padding: 12px 14px; font-family: 'Fira Code', monospace; font-size: 0.75rem; line-height: 1.7; color: #c4b5fd; white-space: pre-wrap; word-break: break-all; max-height: 180px; overflow-y: auto; }

.afs-empty { display: flex; flex-direction: column; align-items: center; padding: 64px 24px; text-align: center; color: #3d2f60; }
.afs-empty-icon { font-size: 3rem; margin-bottom: 16px; opacity: 0.3; }
.afs-empty-text { font-size: 0.8rem; line-height: 2; }
.afs-empty-hint { font-size: 0.68rem; font-family: 'Fira Code', monospace; margin-top: 6px; }

@keyframes afsSpin { to{transform:rotate(360deg)} }
.afs-spinner { display: inline-block; width: 14px; height: 14px; border: 2px solid rgba(255,255,255,0.15); border-top-color: #fff; border-radius: 50%; animation: afsSpin 0.65s linear infinite; }
`;

if (!document.getElementById('afs-styles')) {
  const el = document.createElement('style');
  el.id = 'afs-styles';
  el.textContent = CSS;
  document.head.appendChild(el);
}

function dotClass(code) {
  if (!code || code === 'Failed') return 'err';
  if (code >= 500) return 'err';
  if (code >= 400) return 'warn';
  return 'ok';
}

export default function ApiSimulator() {
  const [mocks, setMocks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [testing, setTesting] = useState({});
  const [progress, setProgress] = useState({});
  const [results, setResults] = useState({});
  const [toggling, setToggling] = useState({});
  const [headers, setHeaders] = useState([{ key: '', value: '' }]); // Feature 5
  const rafRefs = useRef({});
  const importRef = useRef();

  const [form, setForm] = useState({
    endpoint: '', method: 'GET', responseType: 'success',
    statusCode: 200, delay: 1000,
    responseBody: '{\n  "message": "Success"\n}',
  });

  const fetchMocks = useCallback(async () => {
    try { const r = await axios.get(`${API_BASE}/api/mocks`); setMocks(r.data); } catch { }
  }, []);

  useEffect(() => { fetchMocks(); }, [fetchMocks]);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(p => ({ ...p, [name]: ['statusCode', 'delay'].includes(name) ? (Number(value) || 0) : value }));
  };

  const setType = type => setForm(p => ({
    ...p, responseType: type,
    statusCode: type === 'error' ? 500 : type === 'success' ? 200 : p.statusCode,
  }));

  // Feature 5: header management
  const addHeader = () => setHeaders(h => [...h, { key: '', value: '' }]);
  const removeHeader = i => setHeaders(h => h.filter((_, idx) => idx !== i));
  const updateHeader = (i, field, val) => setHeaders(h => h.map((row, idx) => idx === i ? { ...row, [field]: val } : row));

  const createMock = async e => {
    e.preventDefault();
    setMessage(null); setLoading(true);
    let responseBodyObj;
    try { responseBodyObj = JSON.parse(form.responseBody); }
    catch { setMessage({ text: '✕ Response body must be valid JSON', ok: false }); setLoading(false); return; }

    // Build custom headers object from rows
    const customHeaders = {};
    headers.forEach(({ key, value }) => { if (key.trim() && value.trim()) customHeaders[key.trim()] = value.trim(); });

    try {
      const r = await axios.post(`${API_BASE}/api/create-mock`, {
        endpoint: form.endpoint, method: form.method,
        responseType: form.responseType,
        statusCode: Number(form.statusCode),
        delay: Number(form.delay),
        responseBody: responseBodyObj,
        customHeaders,
      });
      setMessage({ text: '✓ ' + r.data.message, ok: true });
      fetchMocks();
      setForm(p => ({ ...p, endpoint: '' }));
      setHeaders([{ key: '', value: '' }]);
    } catch (err) {
      setMessage({ text: '✕ ' + (err.response?.data?.error || 'Cannot connect to backend'), ok: false });
    }
    setLoading(false);
  };

  const testMock = async mock => {
    const id = mock.method + mock.endpoint;
    setTesting(t => ({ ...t, [id]: true }));
    setResults(r => ({ ...r, [id]: null }));
    setProgress(p => ({ ...p, [id]: 0 }));
    if (mock.responseType === 'delay' && mock.delay > 0) {
      const start = performance.now(), total = mock.delay;
      const tick = () => {
        const pct = Math.min(((performance.now() - start) / total) * 100, 100);
        setProgress(p => ({ ...p, [id]: pct }));
        if (pct < 100) rafRefs.current[id] = requestAnimationFrame(tick);
      };
      rafRefs.current[id] = requestAnimationFrame(tick);
    }
    const t0 = performance.now();
    try {
      const res = await axios({ method: mock.method.toLowerCase(), url: `${API_BASE}${mock.endpoint}`, validateStatus: () => true });
      cancelAnimationFrame(rafRefs.current[id]);
      setProgress(p => ({ ...p, [id]: 100 }));
      setResults(r => ({ ...r, [id]: { status: res.status, data: res.data, elapsed: Math.round(performance.now() - t0) } }));
    } catch {
      cancelAnimationFrame(rafRefs.current[id]);
      setResults(r => ({ ...r, [id]: { status: 'Failed', data: 'Cannot reach mock endpoint', elapsed: null } }));
    }
    setTesting(t => ({ ...t, [id]: false }));
  };

  const deleteMock = async (mock, index) => {
    try { await axios.delete(`${API_BASE}/api/mocks`, { data: { endpoint: mock.endpoint, method: mock.method } }); } catch { }
    setMocks(m => m.filter((_, i) => i !== index));
  };

  // Feature 6: Toggle enable/disable
  const toggleMock = async mock => {
    const id = mock.method + mock.endpoint;
    setToggling(t => ({ ...t, [id]: true }));
    try {
      const r = await axios.patch(`${API_BASE}/api/mocks/toggle`, { endpoint: mock.endpoint, method: mock.method });
      setMocks(m => m.map(mx => (mx.endpoint === mock.endpoint && mx.method === mock.method) ? { ...mx, enabled: r.data.enabled } : mx));
    } catch { }
    setToggling(t => ({ ...t, [id]: false }));
  };

  // Feature 8: Export
  const exportMocks = () => {
    window.open(`${API_BASE}/api/mocks/export`, '_blank');
  };

  // Feature 8: Import
  const importMocks = async e => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const mocks = Array.isArray(parsed) ? parsed : parsed.mocks || [];
      const r = await axios.post(`${API_BASE}/api/mocks/import`, { mocks });
      setMessage({ text: `✓ ${r.data.message}`, ok: true });
      fetchMocks();
    } catch (err) {
      setMessage({ text: '✕ Import failed: invalid file format', ok: false });
    }
    e.target.value = '';
  };

  return (
    <div className="afs-shell">
      <header className="afs-hdr">
        <div className="afs-brand">
          <div className="afs-logo-box">⚡</div>
          <div className="afs-title">API<span>FAIL</span></div>
          <div className="afs-tag">Chaos Simulator</div>
        </div>
        <div className="afs-hdr-right">
          <div className="afs-badge"><b>{mocks.length}</b> mock{mocks.length !== 1 ? 's' : ''} active</div>
          <div className="afs-dot" />
        </div>
      </header>

      <div className="afs-main">
        {/* LEFT: form */}
        <div className="afs-panel">
          <div className="afs-panel-head"><div className="afs-panel-icon">+</div>Register Endpoint</div>
          <div className="afs-panel-body">
            <form onSubmit={createMock}>

              <div className="afs-row afs-field">
                <div>
                  <label className="afs-label">Method</label>
                  <select className="afs-ctrl" name="method" value={form.method} onChange={handleChange}>
                    <option>GET</option><option>POST</option><option>PUT</option><option>DELETE</option>
                  </select>
                </div>
                <div>
                  <label className="afs-label">Status Code</label>
                  <input className="afs-ctrl" type="number" name="statusCode" value={form.statusCode} onChange={handleChange} min={100} max={599} />
                </div>
              </div>

              <div className="afs-field">
                <label className="afs-label">Endpoint Path <span className="afs-req">*</span></label>
                <input className="afs-ctrl" name="endpoint" value={form.endpoint} onChange={handleChange} placeholder="/api/your-resource" required />
              </div>

              <div className="afs-field">
                <label className="afs-label">Failure Type</label>
                <div className="afs-type-grid">
                  {[{ val: 'success', label: 'Success', icon: '✓' }, { val: 'delay', label: 'Latency', icon: '⏱' }, { val: 'error', label: 'Error', icon: '✕' }].map(({ val, label, icon }) => (
                    <button key={val} type="button"
                      className={`afs-type-btn ${val} ${form.responseType === val ? 'on' : ''}`}
                      onClick={() => setType(val)}>
                      <span className="afs-type-icon">{icon}</span>{label}
                    </button>
                  ))}
                </div>
              </div>

              {form.responseType === 'delay' && (
                <div className="afs-field">
                  <label className="afs-label">Delay Duration</label>
                  <div className="afs-slider-row">
                    <input className="afs-ctrl" type="range" name="delay" min={0} max={10000} step={100} value={form.delay} onChange={handleChange} style={{ flex: 1 }} />
                    <span className="afs-slider-val">{form.delay} ms</span>
                  </div>
                </div>
              )}

              <div className="afs-field">
                <label className="afs-label">Response Body (JSON)</label>
                <textarea className="afs-ctrl" name="responseBody" value={form.responseBody} onChange={handleChange} />
              </div>

              {/* Feature 5: Custom Headers */}
              <div className="afs-field">
                <label className="afs-label">Custom Response Headers</label>
                <div className="afs-headers-list">
                  {headers.map((h, i) => (
                    <div key={i} className="afs-header-row">
                      <input className="afs-ctrl" placeholder="X-Header-Name" value={h.key} onChange={e => updateHeader(i, 'key', e.target.value)} />
                      <input className="afs-ctrl" placeholder="value" value={h.value} onChange={e => updateHeader(i, 'value', e.target.value)} />
                      <button type="button" className="afs-header-del" onClick={() => removeHeader(i)}>✕</button>
                    </div>
                  ))}
                </div>
                <button type="button" className="afs-add-header-btn" onClick={addHeader}>+ Add Header</button>
              </div>

              <button className="afs-btn" type="submit" disabled={loading}>
                {loading ? <span className="afs-spinner" /> : '⚡ Initialize Mock'}
              </button>

              {message && <div className={`afs-msg ${message.ok ? 'ok' : 'err'}`}>{message.text}</div>}
            </form>
          </div>
        </div>

        {/* RIGHT: mock list */}
        <div>
          <div className="afs-right-head">
            <div className="afs-right-title">Active Endpoints</div>
            <div className="afs-right-actions">
              {/* Feature 8: Export/Import */}
              <button className="afs-export-btn" onClick={exportMocks}>⬇ Export</button>
              <button className="afs-import-btn" onClick={() => importRef.current.click()}>⬆ Import</button>
              <input ref={importRef} type="file" accept=".json" style={{ display: 'none' }} onChange={importMocks} />
              <div className="afs-count-pill">{mocks.length} registered</div>
            </div>
          </div>

          {mocks.length === 0 ? (
            <div className="afs-panel">
              <div className="afs-empty">
                <div className="afs-empty-icon">◈</div>
                <div className="afs-empty-text">No endpoints registered yet.</div>
                <div className="afs-empty-hint">Create one using the panel on the left.</div>
              </div>
            </div>
          ) : (
            <div className="afs-list">
              {mocks.map((mock, i) => {
                const id = mock.method + mock.endpoint;
                const res = results[id];
                const isLoading = testing[id];
                const pct = progress[id] || 0;
                const dc = dotClass(res?.status);
                const isEnabled = mock.enabled !== false;

                return (
                  <div className={`afs-card ${!isEnabled ? 'disabled-card' : ''}`} key={id}>
                    <div className="afs-card-top">
                      <div className="afs-card-info">
                        <span className={`afs-method ${mock.method}`}>{mock.method}</span>
                        <div className="afs-path-wrap">
                          <div className="afs-path">{mock.endpoint}</div>
                          <div className="afs-chips">
                            <span className="afs-chip status">HTTP {mock.statusCode}</span>
                            {mock.responseType === 'success' && <span className="afs-chip success">✓ success</span>}
                            {mock.responseType === 'delay' && <span className="afs-chip delay">⏱ {mock.delay}ms</span>}
                            {mock.responseType === 'error' && <span className="afs-chip error">✕ error</span>}
                            {!isEnabled && <span className="afs-chip disabled-chip">⏸ disabled</span>}
                            {mock.customHeaders && Object.keys(mock.customHeaders).length > 0 &&
                              <span className="afs-chip status">+{Object.keys(mock.customHeaders).length} headers</span>}
                          </div>
                        </div>
                      </div>
                      <div className="afs-actions">
                        <button className="afs-icon-btn" title="Open in browser" onClick={() => window.open(`${API_BASE}${mock.endpoint}`, '_blank')}>↗</button>
                        {/* Feature 6: Toggle button */}
                        <button
                          className={`afs-icon-btn ${isEnabled ? 'toggle-on' : 'toggle-off'}`}
                          title={isEnabled ? 'Disable mock' : 'Enable mock'}
                          onClick={() => toggleMock(mock)}
                          disabled={toggling[id]}>
                          {isEnabled ? '◉' : '○'}
                        </button>
                        <button className="afs-icon-btn play" title="Test" onClick={() => testMock(mock)} disabled={isLoading || !isEnabled}>
                          {isLoading ? <span className="afs-spinner" /> : '▶'}
                        </button>
                        <button className="afs-icon-btn del" title="Delete" onClick={() => deleteMock(mock, i)}>✕</button>
                      </div>
                    </div>

                    {isLoading && mock.responseType === 'delay' && mock.delay > 0 && (
                      <div className="afs-delay-bar">
                        <div className="afs-delay-labels">
                          <span>Simulating {mock.delay}ms latency…</span>
                          <span>{Math.round(pct)}%</span>
                        </div>
                        <div className="afs-delay-track">
                          <div className="afs-delay-fill" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    )}

                    {res && (
                      <div className="afs-result">
                        <div className="afs-result-head">
                          <div className="afs-result-status">
                            <span className={`afs-dot-sm ${dc}`} />
                            <span className={`afs-code-${dc}`}>{res.status}</span>
                          </div>
                          <span className="afs-result-time">{res.elapsed != null ? `${res.elapsed} ms` : 'N/A'}</span>
                        </div>
                        <div className="afs-result-body">{JSON.stringify(res.data, null, 2)}</div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}