// pages/index.js — PlayBeat Admin Panel (Complete)
import { useState, useEffect, useCallback, useRef } from 'react';
import Head from 'next/head';

const API = process.env.NEXT_PUBLIC_API_URL || 'https://playbeat-backend-final.onrender.com/api';

// ── API HELPER ────────────────────────────────────────────────────────────────
function useApi(token) {
  const call = useCallback(async (method, path, body) => {
    const res = await fetch(API + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'HTTP ' + res.status);
    return data;
  }, [token]);
  return {
    get: (p) => call('GET', p),
    post: (p, b) => call('POST', p, b),
    patch: (p, b) => call('PATCH', p, b),
    put: (p, b) => call('PUT', p, b),
    del: (p) => call('DELETE', p),
  };
}

// ── UTILS ─────────────────────────────────────────────────────────────────────
const pkr = (n) => '₨\u00a0' + Math.round(n || 0).toLocaleString('en-PK');
const fmt = (n) => (n || 0).toLocaleString();
const fmtDate = (d) => !d ? '—' : new Date(d).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Karachi' });
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const GW_COLORS = { stripe:'#6772e5', jazzcash:'#e53935', alfalah:'#1565c0', meezan:'#00897b' };

// ── STYLE HELPERS ─────────────────────────────────────────────────────────────
const s = {
  // Layout
  shell: { display:'flex', height:'100vh', overflow:'hidden' },
  sidebar: { width:224, flexShrink:0, background:'linear-gradient(180deg,#060c18,#0a1322)', borderRight:'1px solid rgba(212,175,55,.12)', display:'flex', flexDirection:'column', height:'100vh', overflow:'hidden' },
  sbLogo: { padding:'18px 16px 14px', borderBottom:'1px solid rgba(212,175,55,.1)' },
  sbLogoMark: { display:'flex', alignItems:'center', gap:9 },
  sbBolt: { width:28, height:28, borderRadius:8, background:'linear-gradient(135deg,#7c6cff,#d4af37)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:15, flexShrink:0 },
  sbName: { fontSize:15, fontWeight:700, background:'linear-gradient(90deg,#f4d06f,#fff)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' },
  sbSub: { fontSize:10, color:'var(--text3)', letterSpacing:'.12em', textTransform:'uppercase', marginLeft:37 },
  sbNav: { flex:1, padding:'8px 0', overflowY:'auto' },
  sbLabel: { fontSize:10, color:'var(--text3)', letterSpacing:'.1em', textTransform:'uppercase', padding:'12px 16px 4px' },
  sbItem: (active) => ({ display:'flex', alignItems:'center', gap:10, padding:'8px 12px', margin:'1px 8px', fontSize:13, color: active ? 'var(--gold2)' : 'var(--text2)', cursor:'pointer', borderRadius:8, transition:'all .15s', position:'relative', border: active ? '1px solid rgba(212,175,55,.15)' : '1px solid transparent', background: active ? 'var(--gold-glow)' : 'transparent' }),
  sbBadge: { marginLeft:'auto', background:'var(--red)', color:'#fff', fontSize:10, padding:'1px 6px', borderRadius:20, fontWeight:700 },
  sbFooter: { padding:'12px 8px', borderTop:'1px solid rgba(212,175,55,.1)' },
  userRow: { display:'flex', alignItems:'center', gap:8, padding:8, borderRadius:8, cursor:'pointer' },
  avatar: { width:30, height:30, borderRadius:8, background:'linear-gradient(135deg,#7c6cff,#d4af37)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:700, flexShrink:0, color:'#000' },
  dotLive: { width:7, height:7, borderRadius:'50%', background:'var(--green)', flexShrink:0 },
  // Main
  main: { flex:1, display:'flex', flexDirection:'column', height:'100vh', overflow:'hidden', minWidth:0 },
  connBar: { padding:'5px 22px', background:'rgba(4,8,18,.9)', borderBottom:'1px solid rgba(212,175,55,.08)', display:'flex', alignItems:'center', gap:18, fontSize:11, color:'var(--text3)', flexShrink:0 },
  cdot: (color) => ({ width:6, height:6, borderRadius:'50%', background:color, display:'inline-block', marginRight:4 }),
  topbar: { padding:'13px 22px', borderBottom:'1px solid rgba(212,175,55,.1)', display:'flex', alignItems:'center', gap:12, background:'linear-gradient(90deg,#060c18,#070d1a)', flexShrink:0 },
  tbTitle: { fontSize:16, fontWeight:600, flex:1, background:'linear-gradient(90deg,#f4d06f,#fff)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' },
  content: { flex:1, overflowY:'auto', padding:22 },
  // Cards
  card: { background:'linear-gradient(160deg,#08111d,#0d1726)', border:'1px solid rgba(212,175,55,.12)', borderRadius:14, padding:18, marginBottom:14 },
  cardHd: { display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16, gap:10, flexWrap:'wrap' },
  cardTitle: { fontSize:14, fontWeight:600, color:'var(--gold2)' },
  // Metrics
  metric: { background:'linear-gradient(160deg,#080e1c,#0c1522)', border:'1px solid rgba(212,175,55,.12)', borderRadius:13, padding:16, position:'relative', overflow:'hidden' },
  mLabel: { fontSize:11, color:'var(--text3)', textTransform:'uppercase', letterSpacing:'.06em', marginBottom:6 },
  mVal: { fontSize:26, fontWeight:700, background:'linear-gradient(90deg,#f4d06f,#fff)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' },
  mDelta: { fontSize:11, marginTop:4, color:'var(--text3)' },
  // Grid
  g4: { display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:18 },
  g3: { display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12, marginBottom:18 },
  g2: { display:'grid', gridTemplateColumns:'1fr 1fr', gap:14, marginBottom:18 },
  // Pills
  pill: (type) => {
    const map = { green:['var(--green-bg)','var(--green)'], red:['var(--red-bg)','var(--red)'], amber:['var(--amber-bg)','var(--amber)'], blue:['var(--blue-bg)','var(--blue)'], gold:['var(--gold-glow)','var(--gold2)'] };
    const [bg, color] = map[type] || map.amber;
    return { fontSize:11, padding:'3px 10px', borderRadius:20, fontWeight:600, display:'inline-flex', alignItems:'center', background:bg, color, textTransform:'capitalize' };
  },
  // Buttons
  btn: (variant='') => {
    const base = { display:'inline-flex', alignItems:'center', gap:6, padding:'7px 14px', fontSize:13, border:'1px solid rgba(212,175,55,.18)', borderRadius:8, cursor:'pointer', background:'transparent', color:'var(--text)', fontFamily:'inherit', transition:'all .15s' };
    if (variant === 'primary') return { ...base, background:'linear-gradient(90deg,#8b6b14,#d4af37)', borderColor:'transparent', color:'#020a00', fontWeight:700 };
    if (variant === 'danger') return { ...base, borderColor:'rgba(255,90,90,.3)', color:'var(--red)' };
    if (variant === 'sm') return { ...base, padding:'4px 10px', fontSize:12 };
    if (variant === 'icon') return { ...base, width:30, height:30, padding:0, justifyContent:'center', borderRadius:7 };
    return base;
  },
  // Form
  fg: { marginBottom:12 },
  fLabel: { display:'block', fontSize:11, color:'var(--text3)', textTransform:'uppercase', letterSpacing:'.06em', marginBottom:5 },
  fInput: { width:'100%' },
  fRow: { display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:12 },
  // Modal
  moOverlay: { position:'fixed', inset:0, background:'rgba(0,0,0,.75)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', backdropFilter:'blur(4px)' },
  moBox: { background:'linear-gradient(160deg,#080e1c,#0d1828)', border:'1px solid rgba(212,175,55,.25)', borderRadius:18, padding:26, width:'min(560px,94vw)', maxHeight:'90vh', overflowY:'auto' },
  moHd: { display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 },
  moTitle: { fontSize:15, fontWeight:700, color:'var(--gold2)' },
  moFt: { display:'flex', justifyContent:'flex-end', gap:8, marginTop:20, paddingTop:16, borderTop:'1px solid rgba(212,175,55,.1)' },
  // Toggle
  tgl: { position:'relative', width:38, height:22, flexShrink:0, display:'inline-block' },
  // Chart
  chartBars: { display:'flex', alignItems:'flex-end', gap:5, height:130, paddingBottom:4 },
  chartBar: (h) => ({ width:'100%', borderRadius:'4px 4px 0 0', background:'linear-gradient(180deg,var(--gold),rgba(212,175,55,.4))', height:h, minHeight:4 }),
  chartLabel: { fontSize:10, color:'var(--text3)', textAlign:'center' },
  // Mini row
  mr: { display:'flex', justifyContent:'space-between', alignItems:'center', padding:'9px 0', borderBottom:'1px solid rgba(212,175,55,.06)', fontSize:13 },
  // Gw card
  gwCard: (on) => ({ border:'1px solid rgba(212,175,55,.2)', borderRadius:12, padding:14, marginBottom:10, display:'flex', alignItems:'center', gap:14, background:'rgba(8,17,30,.6)', opacity: on ? 1 : 0.5 }),
  gwIcon: { width:42, height:42, borderRadius:10, background:'rgba(212,175,55,.08)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, flexShrink:0 },
};

// ── STATUS PILL ───────────────────────────────────────────────────────────────
function StatusPill({ status }) {
  const map = { pending:'amber', processing:'blue', fulfilled:'green', cancelled:'red', paid:'green', failed:'red', refunded:'red', active:'green', inactive:'red', expired:'red' };
  return <span style={s.pill(map[status] || 'amber')}>{status}</span>;
}

// ── STOCK BADGE ───────────────────────────────────────────────────────────────
function StockBadge({ stock }) {
  if (!stock || stock === 0) return <span style={s.pill('red')}>Out of stock</span>;
  if (stock <= 10) return <span style={s.pill('amber')}>{stock} ⚠</span>;
  return <span style={s.pill('green')}>{stock} units</span>;
}

// ── MODAL ─────────────────────────────────────────────────────────────────────
function Modal({ title, onClose, children, footer }) {
  return (
    <div style={s.moOverlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={s.moBox}>
        <div style={s.moHd}>
          <span style={s.moTitle}>{title}</span>
          <button style={s.btn('icon')} onClick={onClose}>✕</button>
        </div>
        {children}
        {footer && <div style={s.moFt}>{footer}</div>}
      </div>
    </div>
  );
}

// ── TOGGLE ────────────────────────────────────────────────────────────────────
function Toggle({ checked, onChange }) {
  return (
    <label style={s.tgl}>
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} style={{ opacity:0, width:0, height:0 }} />
      <span style={{
        position:'absolute', inset:0, borderRadius:11,
        background: checked ? 'var(--green)' : 'var(--bg4)',
        border: checked ? '1px solid var(--green)' : '1px solid rgba(212,175,55,.2)',
        transition:'.2s', cursor:'pointer'
      }}>
        <span style={{ position:'absolute', width:14, height:14, borderRadius:'50%', background:'#fff', top:3, left: checked ? 20 : 3, transition:'.2s', boxShadow:'0 1px 3px rgba(0,0,0,.4)' }} />
      </span>
    </label>
  );
}

// ── CHART ─────────────────────────────────────────────────────────────────────
function RevenueChart({ data }) {
  if (!data?.length) return <div style={{ color:'var(--text3)', fontSize:12, textAlign:'center', padding:20 }}>No revenue data yet</div>;
  const mx = Math.max(...data.map(m => m.total), 1);
  return (
    <div style={s.chartBars}>
      {data.map((m, i) => {
        const h = Math.max(4, (m.total / mx) * 110);
        const mon = MONTHS[(m._id?.month || 1) - 1];
        return (
          <div key={i} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:4, flex:1, minWidth:0 }} title={`${pkr(m.total)} — ${mon}`}>
            <div style={s.chartBar(h)} />
            <div style={s.chartLabel}>{mon}</div>
          </div>
        );
      })}
    </div>
  );
}

// ── PAY BREAKDOWN ─────────────────────────────────────────────────────────────
function PayBreakdown({ data }) {
  if (!data?.length) return <div style={{ color:'var(--text3)', fontSize:12 }}>No payment data yet</div>;
  const total = data.reduce((s, g) => s + g.count, 0);
  return (
    <div>
      {data.map((g, i) => {
        const pct = Math.round((g.count / total) * 100);
        const col = GW_COLORS[g._id] || '#7c6cff';
        return (
          <div key={i} style={{ marginBottom:10 }}>
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:13, marginBottom:4 }}>
              <span style={{ color:'var(--text2)', textTransform:'capitalize' }}>{g._id}</span>
              <span>{pct}%</span>
            </div>
            <div style={{ background:'rgba(255,255,255,.06)', borderRadius:4, height:6, overflow:'hidden' }}>
              <div style={{ width:`${pct}%`, height:'100%', background:col, borderRadius:4, transition:'width .4s' }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── TOAST ─────────────────────────────────────────────────────────────────────
function Toast({ msg }) {
  return (
    <div style={{
      position:'fixed', bottom:26, right:22, zIndex:9999,
      background:'linear-gradient(135deg,#0a1828,#0d1e35)',
      border:'1px solid rgba(212,175,55,.35)', borderRadius:12,
      padding:'13px 20px', fontSize:13, color:'var(--gold2)',
      boxShadow:'0 8px 32px rgba(0,0,0,.5)',
      transform: msg ? 'translateY(0)' : 'translateY(90px)',
      opacity: msg ? 1 : 0,
      transition:'all .3s cubic-bezier(.34,1.56,.64,1)',
      pointerEvents:'none', maxWidth:340,
    }}>
      {msg}
    </div>
  );
}

// ── LOGIN SCREEN ──────────────────────────────────────────────────────────────
function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e?.preventDefault();
    if (!email || !pass) { setErr('Enter email and password'); return; }
    setLoading(true); setErr('');
    try {
      const res = await fetch(API + '/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      onLogin(data.token, data.user);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ position:'fixed', inset:0, display:'flex', alignItems:'center', justifyContent:'center', background:'radial-gradient(circle at 30% 20%,rgba(124,108,255,.12),transparent 40%),radial-gradient(circle at 80% 80%,rgba(212,175,55,.08),transparent 35%),#04060d', zIndex:50 }}>
      <div style={{ width:400, maxWidth:'94vw', background:'linear-gradient(160deg,#080e1c,#0d1626)', border:'1px solid rgba(212,175,55,.3)', borderRadius:20, padding:'36px 32px', boxShadow:'0 0 60px rgba(212,175,55,.1),0 40px 80px rgba(0,0,0,.6)', textAlign:'center' }}>
        <div style={{ fontSize:32, fontWeight:800, letterSpacing:-1, marginBottom:6 }}>
          play<span style={{ color:'var(--gold)' }}>beat</span>
        </div>
        <div style={{ fontSize:11, letterSpacing:'3px', textTransform:'uppercase', color:'var(--text3)', marginBottom:28 }}>Admin Control Panel</div>
        <form onSubmit={submit}>
          <input type="email" placeholder="admin@playbeat.gg" value={email} onChange={e => setEmail(e.target.value)}
            style={{ width:'100%', padding:'13px 16px', marginBottom:12, background:'#060c18', border:'1px solid rgba(212,175,55,.2)', borderRadius:12, color:'var(--text)', fontSize:14, fontFamily:'inherit', outline:'none' }} />
          <input type="password" placeholder="Password" value={pass} onChange={e => setPass(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && submit()}
            style={{ width:'100%', padding:'13px 16px', marginBottom:14, background:'#060c18', border:'1px solid rgba(212,175,55,.2)', borderRadius:12, color:'var(--text)', fontSize:14, fontFamily:'inherit', outline:'none' }} />
          <button type="submit" disabled={loading}
            style={{ width:'100%', padding:14, border:'none', borderRadius:12, background:'linear-gradient(90deg,#8b6b14,#d4af37,#f4d06f)', color:'#020a00', fontSize:15, fontWeight:800, cursor:'pointer' }}>
            {loading ? 'Signing in…' : 'Access Dashboard'}
          </button>
        </form>
        {err && <div style={{ color:'var(--red)', fontSize:13, marginTop:10 }}>{err}</div>}
        <div style={{ marginTop:14, fontSize:11, color:'var(--text3)', borderTop:'1px solid rgba(212,175,55,.1)', paddingTop:12 }}>
          API: <span style={{ color:'var(--gold2)' }}>{API}</span>
        </div>
      </div>
    </div>
  );
}

// ── DASHBOARD ─────────────────────────────────────────────────────────────────
function Dashboard({ api, toast }) {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    Promise.all([api.get('/admin/stats'), api.get('/admin/orders?limit=5')])
      .then(([sd, od]) => { setStats(sd.stats); setOrders(od.orders || []); })
      .catch(e => toast('⚠ ' + e.message));
  }, []);

  return (
    <>
      <div style={s.g4}>
        {[
          { label:'Total Revenue', val: stats ? pkr(stats.totalRevenue) : '—', delta: 'From paid orders' },
          { label:'Total Orders', val: stats ? fmt(stats.totalOrders) : '—', delta: stats ? `↑ ${stats.todayOrders} today` : '' },
          { label:'Customers', val: stats ? fmt(stats.totalUsers) : '—', delta: stats ? `↑ ${stats.newUsers} today` : '' },
          { label:'Pending', val: stats ? fmt(stats.pendingOrders) : '—', delta: stats?.pendingOrders > 0 ? 'Needs attention' : 'All clear' },
        ].map((m, i) => (
          <div key={i} style={s.metric}>
            <div style={s.mLabel}>{m.label}</div>
            <div style={s.mVal}>{m.val}</div>
            <div style={s.mDelta}>{m.delta}</div>
          </div>
        ))}
      </div>
      <div style={s.g2}>
        <div style={s.card}>
          <div style={s.cardHd}><span style={s.cardTitle}>Monthly Revenue</span></div>
          <RevenueChart data={stats?.monthlyRevenue} />
        </div>
        <div style={s.card}>
          <div style={s.cardHd}><span style={s.cardTitle}>Payment Methods</span></div>
          <PayBreakdown data={stats?.paymentBreakdown} />
        </div>
      </div>
      <div style={s.card}>
        <div style={s.cardHd}><span style={s.cardTitle}>Recent Orders</span></div>
        {orders.length === 0 ? <div style={{ color:'var(--text3)', fontSize:12, textAlign:'center', padding:16 }}>No orders yet</div> : (
          <table>
            <thead><tr><th>ID</th><th>Email</th><th>Total</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.orderId}>
                  <td style={{ fontFamily:'var(--mono)', fontSize:12, color:'var(--gold2)' }}>{o.orderId?.slice(-8)}</td>
                  <td style={{ color:'var(--text2)' }}>{o.email}</td>
                  <td style={{ fontFamily:'var(--mono)', fontSize:12 }}>{pkr(o.totalPKR)}</td>
                  <td><StatusPill status={o.status} /></td>
                  <td style={{ color:'var(--text3)', fontSize:12 }}>{fmtDate(o.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}

// ── ORDERS ────────────────────────────────────────────────────────────────────
function Orders({ api, toast }) {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});

  const load = useCallback(() => {
    const params = new URLSearchParams({ limit: 100 });
    if (status) params.set('status', status);
    if (q) params.set('q', q);
    api.get('/admin/orders?' + params).then(d => { setOrders(d.orders || []); setTotal(d.total || 0); }).catch(e => toast('⚠ ' + e.message));
  }, [q, status]);

  useEffect(() => { load(); }, [load]);

  async function openOrder(o) {
    try {
      const { order } = await api.get('/orders/' + o.orderId);
      setModal(order);
      setForm({ status: order.status, paymentStatus: order.paymentStatus, deliveryKey: order.items?.[0]?.deliveryKey || '', notes: order.adminNotes || '' });
    } catch (e) { toast('❌ ' + e.message); }
  }

  async function save() {
    try {
      await api.patch('/admin/orders/' + modal.orderId, form);
      toast('✅ Order updated'); setModal(null); load();
    } catch (e) { toast('❌ ' + e.message); }
  }

  async function cancel(o) {
    if (!confirm('Cancel order ' + o.orderId?.slice(-8) + '?')) return;
    try { await api.del('/admin/orders/' + o.orderId); toast('🗑 Cancelled'); load(); } catch (e) { toast('❌ ' + e.message); }
  }

  return (
    <>
      <div style={{ display:'flex', gap:8, marginBottom:14, flexWrap:'wrap', alignItems:'center' }}>
        <input placeholder="Email / name…" value={q} onChange={e => setQ(e.target.value)} style={{ width:180 }} />
        <select value={status} onChange={e => setStatus(e.target.value)} style={{ height:36 }}>
          <option value="">All statuses</option>
          {['pending','processing','fulfilled','cancelled'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <button style={s.btn('sm')} onClick={load}>↻ Refresh</button>
        <span style={{ marginLeft:'auto', color:'var(--text3)', fontSize:12 }}>{total} orders</span>
      </div>
      <div style={{ ...s.card, padding:0, overflow:'hidden' }}>
        <table>
          <thead><tr><th>ID</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th>Date</th><th></th></tr></thead>
          <tbody>
            {orders.length === 0 ? <tr><td colSpan={8} style={{ textAlign:'center', color:'var(--text3)', padding:24 }}>No orders found</td></tr> :
              orders.map(o => (
                <tr key={o.orderId}>
                  <td style={{ fontFamily:'var(--mono)', fontSize:12, color:'var(--gold2)', fontWeight:700 }}>{o.orderId?.slice(-8)}</td>
                  <td style={{ fontSize:12, color:'var(--text2)' }}>{o.email}</td>
                  <td style={{ fontSize:12 }}>{o.items?.length || 1} item(s)</td>
                  <td style={{ fontFamily:'var(--mono)', fontSize:12 }}>{pkr(o.totalPKR)}</td>
                  <td><span style={s.pill('blue')}>{o.paymentMethod}</span></td>
                  <td><StatusPill status={o.status} /></td>
                  <td style={{ color:'var(--text3)', fontSize:12 }}>{fmtDate(o.createdAt)}</td>
                  <td style={{ whiteSpace:'nowrap' }}>
                    <button style={{ ...s.btn('icon'), marginRight:4 }} onClick={() => openOrder(o)}>✎</button>
                    <button style={{ ...s.btn('icon'), borderColor:'rgba(255,90,90,.3)', color:'var(--red)' }} onClick={() => cancel(o)}>×</button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      {modal && (
        <Modal title={`Order ${modal.orderId?.slice(-8)}`} onClose={() => setModal(null)} footer={<>
          <button style={s.btn()} onClick={() => setModal(null)}>Close</button>
          <button style={s.btn('primary')} onClick={save}>Update Order</button>
        </>}>
          <div style={{ marginBottom:16 }}>
            {[['Customer', modal.email], ['Total', pkr(modal.totalPKR)], ['Payment', modal.paymentMethod], ['Items', (modal.items||[]).map(i => `${i.name} ×${i.qty}`).join(', ')], ['Placed', fmtDate(modal.createdAt)]].map(([k,v]) => (
              <div key={k} style={{ ...s.mr, borderBottom:'1px solid rgba(212,175,55,.06)' }}><span style={{ color:'var(--text3)' }}>{k}</span><span>{v}</span></div>
            ))}
          </div>
          <div style={s.fg}><label style={s.fLabel}>Order Status</label>
            <select style={s.fInput} value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
              {['pending','processing','fulfilled','cancelled'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div style={s.fg}><label style={s.fLabel}>Payment Status</label>
            <select style={s.fInput} value={form.paymentStatus} onChange={e => setForm(f => ({ ...f, paymentStatus: e.target.value }))}>
              {['pending','paid','failed','refunded'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div style={s.fg}><label style={s.fLabel}>Delivery Key / License</label>
            <input style={s.fInput} placeholder="XXXX-XXXX-XXXX-XXXX" value={form.deliveryKey} onChange={e => setForm(f => ({ ...f, deliveryKey: e.target.value }))} />
          </div>
          <div style={s.fg}><label style={s.fLabel}>Admin Notes</label>
            <textarea style={s.fInput} rows={2} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
          </div>
        </Modal>
      )}
    </>
  );
}

// ── PRODUCTS ──────────────────────────────────────────────────────────────────
function Products({ api, toast }) {
  const [products, setProducts] = useState([]);
  const [count, setCount] = useState(0);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [err, setErr] = useState('');
  const CATS = ['games','gift-cards','software','ai-tools','subscriptions','top-up','game-items','accounts'];

  const load = useCallback(() => {
    const p = new URLSearchParams({ limit: 200 });
    if (cat) p.set('cat', cat);
    if (q) p.set('q', q);
    api.get('/admin/products?' + p).then(d => { setProducts(d.products || []); setCount(d.count || 0); }).catch(e => toast('⚠ ' + e.message));
  }, [q, cat]);

  useEffect(() => { load(); }, [load]);

  const EMPTY = { name:'', category:'games', price:'', oldPrice:'', stock:50, delivery:'Instant', brand:'', emoji:'🛒', badge:'', description:'', active:true };

  function openAdd() { setModal({ mode:'add' }); setForm(EMPTY); setErr(''); }
  function openEdit(p) {
    setModal({ mode:'edit', id: p.id });
    setForm({ name:p.name, category:p.category, price:p.price, oldPrice:p.oldPrice||'', stock:p.stock??0, delivery:p.delivery||'Instant', brand:p.brand||'', emoji:p.emoji||'', badge:p.badge||'', description:p.description||'', active:p.active!==false });
    setErr('');
  }

  async function save() {
    if (!form.name) { setErr('Name required'); return; }
    const payload = { ...form, price: Number(form.price)||0, oldPrice: form.oldPrice ? Number(form.oldPrice) : undefined, stock: Number(form.stock)||0 };
    try {
      if (modal.mode === 'add') { await api.post('/admin/products', payload); toast('✅ Product added'); }
      else { await api.patch('/admin/products/' + modal.id, payload); toast('✅ Product updated'); }
      setModal(null); load();
    } catch (e) { setErr(e.message); }
  }

  async function del() {
    if (!confirm('Delete "' + form.name + '"?')) return;
    try { await api.del('/admin/products/' + modal.id); toast('🗑 Deleted'); setModal(null); load(); } catch (e) { setErr(e.message); }
  }

  const f = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  return (
    <>
      <div style={{ display:'flex', gap:8, marginBottom:14, flexWrap:'wrap', alignItems:'center' }}>
        <input placeholder="Search…" value={q} onChange={e => setQ(e.target.value)} style={{ width:150 }} />
        <select value={cat} onChange={e => setCat(e.target.value)} style={{ height:36 }}>
          <option value="">All categories</option>
          {CATS.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <button style={s.btn('primary')} onClick={openAdd}>+ Add Product</button>
        <span style={{ marginLeft:'auto', color:'var(--text3)', fontSize:12 }}>{count} products</span>
      </div>
      <div style={{ ...s.card, padding:0, overflow:'hidden' }}>
        <table>
          <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Old Price</th><th>Stock</th><th>Status</th><th>Delivery</th><th></th></tr></thead>
          <tbody>
            {products.length === 0 ? <tr><td colSpan={8} style={{ textAlign:'center', color:'var(--text3)', padding:24 }}>No products</td></tr> :
              products.map(p => (
                <tr key={p.id}>
                  <td style={{ fontWeight:600 }}>{p.emoji} {p.name}{p.badge && <span style={{ ...s.pill('amber'), fontSize:10, marginLeft:6 }}>{p.badge}</span>}</td>
                  <td><span style={s.pill('blue')}>{p.category}</span></td>
                  <td style={{ fontFamily:'var(--mono)', fontSize:12 }}>{pkr(p.price)}</td>
                  <td style={{ fontFamily:'var(--mono)', fontSize:12 }}>{p.oldPrice ? pkr(p.oldPrice) : '—'}</td>
                  <td><StockBadge stock={p.stock} /></td>
                  <td><StatusPill status={p.active === false ? 'inactive' : 'active'} /></td>
                  <td><span style={s.pill(p.delivery === 'Instant' ? 'green' : 'amber')}>{p.delivery || 'Instant'}</span></td>
                  <td><button style={s.btn('icon')} onClick={() => openEdit(p)}>✎</button></td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      {modal && (
        <Modal title={modal.mode === 'add' ? 'Add Product' : 'Edit Product'} onClose={() => setModal(null)} footer={<>
          {modal.mode === 'edit' && <button style={{ ...s.btn('danger'), marginRight:'auto' }} onClick={del}>Delete</button>}
          <button style={s.btn()} onClick={() => setModal(null)}>Cancel</button>
          <button style={s.btn('primary')} onClick={save}>Save</button>
        </>}>
          <div style={s.fRow}>
            <div style={s.fg}><label style={s.fLabel}>Name *</label><input style={s.fInput} value={form.name} onChange={e => f('name', e.target.value)} /></div>
            <div style={s.fg}><label style={s.fLabel}>Category</label>
              <select style={s.fInput} value={form.category} onChange={e => f('category', e.target.value)}>
                {CATS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div style={s.fRow}>
            <div style={s.fg}><label style={s.fLabel}>Price (PKR)</label><input type="number" style={s.fInput} value={form.price} onChange={e => f('price', e.target.value)} /></div>
            <div style={s.fg}><label style={s.fLabel}>Old Price</label><input type="number" style={s.fInput} value={form.oldPrice} onChange={e => f('oldPrice', e.target.value)} /></div>
          </div>
          <div style={s.fRow}>
            <div style={s.fg}><label style={s.fLabel}>Stock</label><input type="number" style={s.fInput} value={form.stock} onChange={e => f('stock', e.target.value)} /></div>
            <div style={s.fg}><label style={s.fLabel}>Delivery</label>
              <select style={s.fInput} value={form.delivery} onChange={e => f('delivery', e.target.value)}>
                <option>Instant</option><option>Manual</option>
              </select>
            </div>
          </div>
          <div style={s.fRow}>
            <div style={s.fg}><label style={s.fLabel}>Brand</label><input style={s.fInput} value={form.brand} onChange={e => f('brand', e.target.value)} /></div>
            <div style={s.fg}><label style={s.fLabel}>Emoji</label><input style={s.fInput} value={form.emoji} onChange={e => f('emoji', e.target.value)} /></div>
          </div>
          <div style={s.fRow}>
            <div style={s.fg}><label style={s.fLabel}>Badge</label>
              <select style={s.fInput} value={form.badge} onChange={e => f('badge', e.target.value)}>
                <option value="">None</option>{['HOT','NEW','SALE','BEST VALUE','RARE'].map(b => <option key={b}>{b}</option>)}
              </select>
            </div>
            <div style={s.fg}><label style={s.fLabel}>Status</label>
              <select style={s.fInput} value={form.active ? '1' : '0'} onChange={e => f('active', e.target.value === '1')}>
                <option value="1">Active</option><option value="0">Inactive</option>
              </select>
            </div>
          </div>
          <div style={s.fg}><label style={s.fLabel}>Description</label><textarea style={s.fInput} rows={3} value={form.description} onChange={e => f('description', e.target.value)} /></div>
          {err && <div style={{ color:'var(--red)', fontSize:12, marginTop:8 }}>{err}</div>}
        </Modal>
      )}
    </>
  );
}

// ── CUSTOMERS ─────────────────────────────────────────────────────────────────
function Customers({ api, toast }) {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState('');
  const [ordersModal, setOrdersModal] = useState(null);

  const load = useCallback(() => {
    const p = new URLSearchParams({ limit: 100 });
    if (q) p.set('q', q);
    api.get('/admin/customers?' + p).then(d => { setUsers(d.customers || d.users || []); setTotal(d.total || 0); }).catch(e => toast('⚠ ' + e.message));
  }, [q]);

  useEffect(() => { load(); }, [load]);

  async function viewOrders(u) {
    setOrdersModal({ name: u.name || u.email, orders: null });
    try {
      const d = await api.get('/admin/customers/' + encodeURIComponent(u.email));
      setOrdersModal({ name: u.name || u.email, orders: d.orders || [] });
    } catch (e) { toast('❌ ' + e.message); setOrdersModal(null); }
  }

  async function flag(u, key, val) {
    try {
      await api.patch('/admin/users/' + (u.id || u._id), { [key]: val });
      toast(`${val ? '🚫' : '✅'} ${u.name || u.email} ${key} ${val ? 'set' : 'cleared'}`);
      load();
    } catch (e) { toast('❌ ' + e.message); }
  }

  return (
    <>
      <div style={{ display:'flex', gap:8, marginBottom:14 }}>
        <input placeholder="Name / email…" value={q} onChange={e => setQ(e.target.value)} style={{ width:200 }} />
        <button style={s.btn('sm')} onClick={load}>↻</button>
        <span style={{ marginLeft:'auto', color:'var(--text3)', fontSize:12 }}>{total} customers</span>
      </div>
      <div style={{ ...s.card, padding:0, overflow:'hidden' }}>
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Orders</th><th>Spent</th><th>Joined</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {users.length === 0 ? <tr><td colSpan={7} style={{ textAlign:'center', color:'var(--text3)', padding:24 }}>No customers found</td></tr> :
              users.map((u, i) => (
                <tr key={i}>
                  <td style={{ fontWeight:600 }}>{u.name || '—'}</td>
                  <td style={{ fontFamily:'var(--mono)', fontSize:12, color:'var(--text2)' }}>{u.email}</td>
                  <td>{u.orderCount || 0}</td>
                  <td style={{ fontFamily:'var(--mono)', fontSize:12 }}>{pkr(u.totalSpent || 0)}</td>
                  <td style={{ color:'var(--text3)', fontSize:12 }}>{fmtDate(u.createdAt)}</td>
                  <td><StatusPill status={u.banned ? 'banned' : u.suspended ? 'suspended' : 'active'} /></td>
                  <td style={{ whiteSpace:'nowrap', display:'flex', gap:4 }}>
                    <button style={s.btn('sm')} onClick={() => viewOrders(u)}>Orders</button>
                    {!u.banned && <button style={{ ...s.btn('sm'), ...s.btn('danger') }} onClick={() => flag(u, 'banned', true)}>Ban</button>}
                    {u.banned && <button style={s.btn('sm')} onClick={() => flag(u, 'banned', false)}>Unban</button>}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      {ordersModal && (
        <Modal title={ordersModal.name + "'s Orders"} onClose={() => setOrdersModal(null)} footer={<button style={s.btn()} onClick={() => setOrdersModal(null)}>Close</button>}>
          {!ordersModal.orders ? <div style={{ color:'var(--text3)', padding:20, textAlign:'center' }}>Loading…</div> :
            ordersModal.orders.length === 0 ? <div style={{ color:'var(--text3)', padding:20, textAlign:'center' }}>No orders yet</div> : (
              <table>
                <thead><tr><th>ID</th><th>Total</th><th>Status</th><th>Date</th></tr></thead>
                <tbody>
                  {ordersModal.orders.map(o => (
                    <tr key={o.orderId || o._id}>
                      <td style={{ fontFamily:'var(--mono)', fontSize:12, color:'var(--gold2)' }}>{(o.orderId || o._id)?.slice(-8)}</td>
                      <td style={{ fontFamily:'var(--mono)', fontSize:12 }}>{pkr(o.total || o.totalPKR)}</td>
                      <td><StatusPill status={o.status} /></td>
                      <td style={{ color:'var(--text3)', fontSize:12 }}>{fmtDate(o.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
        </Modal>
      )}
    </>
  );
}

// ── COUPONS ───────────────────────────────────────────────────────────────────
function Coupons({ api, toast }) {
  const [coupons, setCoupons] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ code:'', type:'percent', value:'', maxUses:'', minOrder:'', expiresAt:'', description:'' });
  const [err, setErr] = useState('');

  const load = () => api.get('/admin/coupons').then(d => setCoupons(d.coupons || [])).catch(e => toast('⚠ ' + e.message));
  useEffect(() => { load(); }, []);

  async function save() {
    if (!form.code || !form.value) { setErr('Code and value required'); return; }
    try {
      await api.post('/admin/coupons', { ...form, value: Number(form.value), maxUses: form.maxUses ? Number(form.maxUses) : null, minOrder: Number(form.minOrder) || 0 });
      toast('✅ Coupon ' + form.code + ' created'); setModal(false); load();
    } catch (e) { setErr(e.message); }
  }

  async function toggle(c, active) {
    try { await api.patch('/admin/coupons/' + c._id, { active }); toast((active ? '✅' : '⏸') + ' ' + c.code); load(); } catch (e) { toast('❌ ' + e.message); }
  }

  async function del(c) {
    if (!confirm('Delete ' + c.code + '?')) return;
    try { await api.del('/admin/coupons/' + c._id); toast('🗑 ' + c.code + ' deleted'); load(); } catch (e) { toast('❌ ' + e.message); }
  }

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  return (
    <>
      <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:14 }}>
        <button style={s.btn('primary')} onClick={() => { setModal(true); setForm({ code:'', type:'percent', value:'', maxUses:'', minOrder:'', expiresAt:'', description:'' }); setErr(''); }}>+ New Coupon</button>
      </div>
      <div style={{ ...s.card, padding:0, overflow:'hidden' }}>
        <table>
          <thead><tr><th>Code</th><th>Type</th><th>Value</th><th>Used</th><th>Limit</th><th>Expires</th><th>Active</th><th></th></tr></thead>
          <tbody>
            {coupons.length === 0 ? <tr><td colSpan={8} style={{ textAlign:'center', color:'var(--text3)', padding:24 }}>No coupons yet</td></tr> :
              coupons.map(c => (
                <tr key={c._id}>
                  <td style={{ fontFamily:'var(--mono)', fontWeight:700, color:'var(--gold2)' }}>{c.code}</td>
                  <td><span style={s.pill(c.type === 'percent' ? 'blue' : 'gold')}>{c.type}</span></td>
                  <td style={{ fontFamily:'var(--mono)', fontSize:12 }}>{c.type === 'percent' ? c.value + '%' : pkr(c.value)}</td>
                  <td>{c.usedCount || 0}</td>
                  <td>{c.maxUses || '∞'}</td>
                  <td style={{ fontSize:12, color:'var(--text3)' }}>{c.expiresAt ? fmtDate(c.expiresAt) : 'No expiry'}</td>
                  <td><Toggle checked={c.active} onChange={v => toggle(c, v)} /></td>
                  <td><button style={{ ...s.btn('icon'), borderColor:'rgba(255,90,90,.3)', color:'var(--red)' }} onClick={() => del(c)}>🗑</button></td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      {modal && (
        <Modal title="New Coupon" onClose={() => setModal(false)} footer={<>
          <button style={s.btn()} onClick={() => setModal(false)}>Cancel</button>
          <button style={s.btn('primary')} onClick={save}>Create</button>
        </>}>
          <div style={s.fg}><label style={s.fLabel}>Code *</label><input style={s.fInput} value={form.code} onChange={e => f('code', e.target.value.toUpperCase())} placeholder="SAVE20" /></div>
          <div style={s.fRow}>
            <div style={s.fg}><label style={s.fLabel}>Type</label>
              <select style={s.fInput} value={form.type} onChange={e => f('type', e.target.value)}>
                <option value="percent">Percent %</option><option value="fixed">Fixed PKR</option>
              </select>
            </div>
            <div style={s.fg}><label style={s.fLabel}>Value *</label><input type="number" style={s.fInput} value={form.value} onChange={e => f('value', e.target.value)} /></div>
          </div>
          <div style={s.fRow}>
            <div style={s.fg}><label style={s.fLabel}>Max Uses (0=∞)</label><input type="number" style={s.fInput} value={form.maxUses} onChange={e => f('maxUses', e.target.value)} /></div>
            <div style={s.fg}><label style={s.fLabel}>Min Order PKR</label><input type="number" style={s.fInput} value={form.minOrder} onChange={e => f('minOrder', e.target.value)} /></div>
          </div>
          <div style={s.fg}><label style={s.fLabel}>Expiry Date</label><input type="date" style={s.fInput} value={form.expiresAt} onChange={e => f('expiresAt', e.target.value)} /></div>
          <div style={s.fg}><label style={s.fLabel}>Description</label><input style={s.fInput} value={form.description} onChange={e => f('description', e.target.value)} /></div>
          {err && <div style={{ color:'var(--red)', fontSize:12, marginTop:8 }}>{err}</div>}
        </Modal>
      )}
    </>
  );
}

// ── PAYMENTS ──────────────────────────────────────────────────────────────────
function Payments({ api, toast }) {
  const [gateways, setGateways] = useState(null);
  const GW_ICONS = { stripe:'💳', jazzcash:'📱', alfalah:'🏦', meezan:'🕌' };

  useEffect(() => {
    api.get('/admin/gateways').then(d => setGateways(d.gateways)).catch(e => toast('⚠ ' + e.message));
  }, []);

  async function toggle(id, enabled) {
    setGateways(g => ({ ...g, [id]: { ...g[id], enabled } }));
    try {
      await api.patch('/admin/gateways/' + id, { enabled });
      toast((enabled ? '✅' : '⏸') + ' ' + id + (enabled ? ' enabled' : ' disabled'));
    } catch (e) {
      toast('❌ ' + e.message);
      setGateways(g => ({ ...g, [id]: { ...g[id], enabled: !enabled } }));
    }
  }

  return (
    <>
      <div style={{ background:'rgba(79,160,255,.08)', border:'1px solid rgba(79,160,255,.25)', borderRadius:10, padding:'12px 16px', marginBottom:16, fontSize:13, color:'var(--blue)', display:'flex', gap:10 }}>
        <span style={{ fontSize:18 }}>🛡️</span>
        <span>Credentials are stored server-side in environment variables only. This panel controls visibility at checkout.</span>
      </div>
      {!gateways ? <div style={{ color:'var(--text3)', fontSize:13 }}>Loading…</div> :
        Object.entries(gateways).map(([id, gw]) => (
          <div key={id} style={s.gwCard(gw.enabled)}>
            <div style={s.gwIcon}>{GW_ICONS[id] || '💰'}</div>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:600, fontSize:13 }}>{gw.label}</div>
              <div style={{ fontSize:11, color:'var(--text3)', marginTop:2 }}>{gw.description}</div>
              <div style={{ fontSize:11, color:'var(--text3)', marginTop:4 }}>
                {(gw.secretFields || []).map(f => (
                  <span key={f.field} style={{ marginRight:12 }}>
                    <span style={{ fontFamily:'var(--mono)' }}>{f.field}</span>: {f.configured ? <span style={{ color:'var(--green)' }}>✓</span> : <span style={{ color:'var(--red)' }}>✗</span>}
                  </span>
                ))}
              </div>
            </div>
            <Toggle checked={gw.enabled} onChange={v => toggle(id, v)} />
          </div>
        ))}
    </>
  );
}

// ── ANALYTICS ─────────────────────────────────────────────────────────────────
function Analytics({ api, toast }) {
  const [data, setData] = useState(null);
  const [range, setRange] = useState(30);

  useEffect(() => {
    api.get('/admin/analytics?range=' + range)
      .then(setData)
      .catch(() => {
        // Fallback: use stats endpoint
        api.get('/admin/stats').then(d => setData({ summary: d.stats, monthlyRevenue: d.stats?.monthlyRevenue, paymentBreakdown: d.stats?.paymentBreakdown })).catch(e => toast('⚠ ' + e.message));
      });
  }, [range]);

  const stats = data?.summary || data?.stats || {};
  const monthly = data?.monthlyRevenue || data?.revenueSeries || [];
  const breakdown = data?.paymentBreakdown || data?.gwBreakdown || [];

  return (
    <>
      <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:14 }}>
        <select value={range} onChange={e => setRange(Number(e.target.value))} style={{ height:36 }}>
          <option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option>
        </select>
      </div>
      <div style={s.g4}>
        {[
          { label:'Revenue', val: pkr(stats.totalRevenue || 0) },
          { label:'Orders', val: fmt(stats.totalOrders || 0) },
          { label:'Customers', val: fmt(stats.totalUsers || 0) },
          { label:'Completed', val: fmt(stats.completedOrders || 0) },
        ].map((m, i) => (
          <div key={i} style={s.metric}><div style={s.mLabel}>{m.label}</div><div style={s.mVal}>{m.val}</div></div>
        ))}
      </div>
      <div style={s.g2}>
        <div style={s.card}>
          <div style={s.cardHd}><span style={s.cardTitle}>Monthly Revenue</span></div>
          <RevenueChart data={monthly} />
        </div>
        <div style={s.card}>
          <div style={s.cardHd}><span style={s.cardTitle}>Payment Gateway Share</span></div>
          <PayBreakdown data={breakdown} />
        </div>
      </div>
    </>
  );
}

// ── HOMEPAGE ──────────────────────────────────────────────────────────────────
function Homepage({ api, toast }) {
  const [form, setForm] = useState({ headline:'', sub:'', badge:'', ticker:'' });
  const [saved, setSaved] = useState('');

  useEffect(() => {
    api.get('/admin/homepage').then(d => {
      const c = d.config || d.homepage || {};
      setForm({ headline: c.heroBanners?.[0]?.title || c.headline || '', sub: c.heroBanners?.[0]?.subtitle || c.sub || '', badge: c.badge || '', ticker: (c.ticker?.items || c.tickerItems || []).join('\n') });
      if (c.updatedAt) setSaved('Last saved: ' + fmtDate(c.updatedAt));
    }).catch(e => toast('⚠ ' + e.message));
  }, []);

  async function save() {
    try {
      await api.patch('/admin/homepage', { headline: form.headline, sub: form.sub, badge: form.badge, 'ticker.items': form.ticker.split('\n').filter(Boolean) });
      setSaved('Last saved: ' + new Date().toLocaleString('en-PK', { timeZone:'Asia/Karachi' }));
      toast('✅ Homepage saved & published');
    } catch (e) { toast('❌ ' + e.message); }
  }

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  return (
    <>
      <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:14, gap:8 }}>
        <button style={s.btn()} onClick={() => api.get('/admin/homepage').then(() => {})}>↻ Reload</button>
        <button style={s.btn('primary')} onClick={save}>💾 Publish</button>
      </div>
      <div style={s.g2}>
        <div>
          <div style={s.card}>
            <div style={s.cardHd}><span style={s.cardTitle}>Hero Section</span></div>
            <div style={s.fg}><label style={s.fLabel}>Headline</label><input style={s.fInput} value={form.headline} onChange={e => f('headline', e.target.value)} /></div>
            <div style={s.fg}><label style={s.fLabel}>Sub-headline</label><textarea style={s.fInput} rows={2} value={form.sub} onChange={e => f('sub', e.target.value)} /></div>
            <div style={s.fg}><label style={s.fLabel}>Badge Text</label><input style={s.fInput} value={form.badge} onChange={e => f('badge', e.target.value)} placeholder="⚡ Live Marketplace" /></div>
          </div>
        </div>
        <div>
          <div style={s.card}>
            <div style={s.cardHd}><span style={s.cardTitle}>Ticker Items</span></div>
            <div style={s.fg}><label style={s.fLabel}>One item per line</label><textarea style={s.fInput} rows={8} value={form.ticker} onChange={e => f('ticker', e.target.value)} /></div>
          </div>
          <div style={s.card}>
            <div style={{ fontSize:12, color:'var(--text3)' }}>{saved || 'Not yet saved'}</div>
          </div>
        </div>
      </div>
    </>
  );
}

// ── SETTINGS ──────────────────────────────────────────────────────────────────
function Settings({ toast }) {
  const [apiUrl, setApiUrl] = useState(API);
  const [testResult, setTestResult] = useState('');

  async function testConn() {
    setTestResult('Testing…');
    try {
      const r = await fetch(apiUrl + '/health');
      setTestResult(r.ok ? '✅ Connected' : '⚠ HTTP ' + r.status);
    } catch { setTestResult('❌ Cannot reach API'); }
  }

  function saveUrl() {
    localStorage.setItem('pb_api_url', apiUrl);
    toast('✅ Saved — reload to reconnect');
  }

  return (
    <div style={{ maxWidth:600 }}>
      <div style={s.card}>
        <div style={s.cardHd}><span style={s.cardTitle}>API Configuration</span></div>
        <div style={s.fg}><label style={s.fLabel}>Backend API URL</label><input style={s.fInput} value={apiUrl} onChange={e => setApiUrl(e.target.value)} /></div>
        <div style={{ display:'flex', gap:8 }}>
          <button style={s.btn('primary')} onClick={saveUrl}>💾 Save</button>
          <button style={s.btn()} onClick={testConn}>🔌 Test Connection</button>
        </div>
        {testResult && <div style={{ marginTop:10, fontSize:12, color:'var(--text2)' }}>{testResult}</div>}
      </div>
      <div style={s.card}>
        <div style={s.cardHd}><span style={s.cardTitle}>Store Info</span></div>
        {[['Store Name','PlayBeat Digital'],['Currency','PKR (₨)'],['Timezone','Asia/Karachi (PKT UTC+5)'],['Support Email','support@playbeat.digital'],['WhatsApp','+92 339 0005715'],['Telegram','@pbeatdigi']].map(([k,v]) => (
          <div key={k} style={{ ...s.mr, borderBottom:'1px solid rgba(212,175,55,.06)' }}><span style={{ color:'var(--text2)' }}>{k}</span><span style={{ color:'var(--text3)' }}>{v}</span></div>
        ))}
      </div>
    </div>
  );
}

// ── SIDEBAR NAV ───────────────────────────────────────────────────────────────
const NAV = [
  { section:'Overview', items:[{ id:'dashboard', label:'Dashboard', icon:'📊' },{ id:'analytics', label:'Analytics', icon:'📈' }] },
  { section:'Commerce', items:[{ id:'orders', label:'Orders', icon:'🛒' },{ id:'products', label:'Products', icon:'📦' },{ id:'customers', label:'Customers', icon:'👥' },{ id:'coupons', label:'Coupons', icon:'🎟' }] },
  { section:'Finance', items:[{ id:'payments', label:'Payment Gateways', icon:'💳' }] },
  { section:'Content', items:[{ id:'homepage', label:'Homepage', icon:'🏠' }] },
  { section:'System', items:[{ id:'settings', label:'Settings', icon:'⚙️' }] },
];

// ── CLOCK ─────────────────────────────────────────────────────────────────────
function Clock() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString('en-PK', { timeZone:'Asia/Karachi', hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:false }) + ' PKT');
    tick(); const id = setInterval(tick, 1000); return () => clearInterval(id);
  }, []);
  return <span style={{ fontFamily:'var(--mono)', fontSize:11 }}>{time}</span>;
}

// ── MAIN APP ──────────────────────────────────────────────────────────────────
export default function AdminApp() {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [section, setSection] = useState('dashboard');
  const [toastMsg, setToastMsg] = useState('');
  const [apiStatus, setApiStatus] = useState('amber');
  const toastTimer = useRef(null);

  const api = useApi(token);

  // Load token from localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const t = localStorage.getItem('pb_admin_token');
    if (t) {
      setToken(t);
      // Verify token
      fetch(API + '/admin/stats', { headers: { Authorization: 'Bearer ' + t } })
        .then(r => r.ok ? r.json() : Promise.reject())
        .then(() => setApiStatus('green'))
        .catch(() => { localStorage.removeItem('pb_admin_token'); setToken(null); setApiStatus('red'); });
    }
  }, []);

  // Ping API
  useEffect(() => {
    if (!token) return;
    const ping = () => fetch(API + '/health').then(r => setApiStatus(r.ok ? 'green' : 'red')).catch(() => setApiStatus('red'));
    ping(); const id = setInterval(ping, 30000); return () => clearInterval(id);
  }, [token]);

  function toast(msg) {
    setToastMsg(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(''), 3200);
  }

  function handleLogin(t, u) {
    localStorage.setItem('pb_admin_token', t);
    setToken(t); setUser(u);
    setApiStatus('green');
  }

  function handleLogout() {
    localStorage.removeItem('pb_admin_token');
    setToken(null); setUser(null); setSection('dashboard');
  }

  const sections = { dashboard: <Dashboard api={api} toast={toast} />, orders: <Orders api={api} toast={toast} />, products: <Products api={api} toast={toast} />, customers: <Customers api={api} toast={toast} />, coupons: <Coupons api={api} toast={toast} />, payments: <Payments api={api} toast={toast} />, analytics: <Analytics api={api} toast={toast} />, homepage: <Homepage api={api} toast={toast} />, settings: <Settings toast={toast} /> };
  const sectionTitle = NAV.flatMap(g => g.items).find(i => i.id === section)?.label || 'Dashboard';

  if (!token) return (
    <>
      <Head><title>PlayBeat Admin</title><link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>⚡</text></svg>" /></Head>
      <LoginScreen onLogin={handleLogin} />
    </>
  );

  return (
    <>
      <Head><title>{sectionTitle} · PlayBeat Admin</title><link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>⚡</text></svg>" /></Head>
      <div style={s.shell}>
        {/* SIDEBAR */}
        <div style={s.sidebar}>
          <div style={s.sbLogo}>
            <div style={s.sbLogoMark}>
              <div style={s.sbBolt}>⚡</div>
              <span style={s.sbName}>PlayBeat</span>
            </div>
            <div style={s.sbSub}>Admin Console</div>
          </div>
          <nav style={s.sbNav}>
            {NAV.map(group => (
              <div key={group.section}>
                <div style={s.sbLabel}>{group.section}</div>
                {group.items.map(item => (
                  <div key={item.id} style={s.sbItem(section === item.id)} onClick={() => setSection(item.id)}>
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>
            ))}
          </nav>
          <div style={s.sbFooter}>
            <div style={s.userRow} onClick={handleLogout}>
              <div style={s.avatar}>{(user?.name || 'A').charAt(0).toUpperCase()}</div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:13, fontWeight:500, color:'var(--text)' }}>{user?.name || 'Admin'}</div>
                <div style={{ fontSize:10, color:'var(--text3)' }}>Log out</div>
              </div>
              <div style={s.dotLive} />
            </div>
          </div>
        </div>

        {/* MAIN */}
        <div style={s.main}>
          <div style={s.connBar}>
            <span><span style={s.cdot(apiStatus === 'green' ? 'var(--green)' : apiStatus === 'red' ? 'var(--red)' : 'var(--amber)')} />API: {apiStatus === 'green' ? 'Connected' : apiStatus === 'red' ? 'Offline' : 'Checking…'}</span>
            <span style={{ marginLeft:'auto' }}><Clock /></span>
          </div>
          <div style={s.topbar}>
            <div style={s.tbTitle}>{sectionTitle}</div>
            <button style={s.btn('sm')} onClick={() => setSection(section)}>↻ Refresh</button>
          </div>
          <div style={s.content}>
            {sections[section] || <div style={{ color:'var(--text3)' }}>Coming soon</div>}
          </div>
        </div>
      </div>
      <Toast msg={toastMsg} />
    </>
  );
}
