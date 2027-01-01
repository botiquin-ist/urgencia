'use strict';
/* =====================================================================
   Botiquín Urgencia — app web sin dependencias.
   Datos: registro de movimientos (solo se agregan, nunca se sobrescriben),
   así varias personas pueden trabajar a la vez desde distintos equipos.
   ===================================================================== */
const VERSION = '2.11.0';
const CFG = Object.assign({ api: '', titulo: 'Botiquín Urgencia', subtitulo: '', cambioDia: '08:00', cambioNoche: '20:00' }, window.BOTIQUIN || {});

/* ---------- Catálogo inicial (planilla en papel) ---------- */
const CATALOGO_BASE = [
  ['6250072', '6250072', 'BETAMETASONA 4MG / 1ML', 'AMP', 10],
  ['6100021', '6100021', 'CEFAZOLINA 1GR', 'FRASCO', 10],
  ['6100043', '6100043', 'CLINDAMICINA 600MG / 4ML', 'AMP', 3],
  ['6250125', '6250125', 'CLORFENAMINA 10MG / 1ML', 'AMP', 2],
  ['6250141', '6250141', 'DICLOFENACO SODICO 75MG / 3ML', 'AMP', 5],
  ['6100092', '6100092', 'GENTAMICINA 80MG / 2ML', 'AMP', 3],
  ['6250385', '6250385', 'HIDROCORTISONA 100 MG', 'FRASCO', 5],
  ['6250378', '6250378', 'KETOROLACO 30MG / 1 ML', 'AMP', 20],
  ['6250168', '6250168', 'LIDOCAINA 2% 5ML', 'AMP', 5],
  ['6250176', '6250176', 'METAMIZOL SODICO 1GR / 2ML', 'AMP', 20],
  ['6250257', '6250257', 'ONDANSETRON 4MG / 2ML', 'AMP', 5],
  ['6251002', '6251002', 'PARACETAMOL 1GR / 100ML', 'FRASCO', 5],
  ['6250529', '6250529', 'RANITIDINA 50MG / 2 ML', 'AMP', 2],
  ['6250460', '6250460', 'TRAMADOL 100MG / 2ML', 'AMP', 2],
  ['6350132', '6350132', 'LAGRIMAS ARTIFICIALES', 'COLIRIO', 2],
  ['6350210', '6350210', 'XOLOF', 'COLIRIO', 2],
  ['6350211', '6350211', 'XOLOF D', 'COLIRIO', 3],
  ['X-XOLOFUNG', '', 'XOLOF UNGÜENTO D', 'OCULAR', 1],
  ['6100008', '6100008', 'AMOX. 875MG + AC. CLAV. 125MG', 'COMP', 42],
  ['6150020', '6150020', 'CAPTOPRIL 25MG', 'COMP', 15],
  ['6100022', '6100022', 'CEFADROXILO 500MG', 'COMP', 40],
  ['6157001', '6157001', 'CELECOXIB 200MG', 'COMP', 250],
  ['6150079', '6150079', 'CICLOBENZAPRINA 10MG', 'COMP', 20],
  ['6150325', '6150325', 'CIPROFLOXACINO 500MG', 'COMP', 24],
  ['6150312', '6150312', 'CLONIXINATO DE LISINA (NEFERSIL) 125MG', 'COMP', 100],
  ['6150090', '6150090', 'CLORFENAMINA MALEATO 4MG', 'COMP', 20],
  ['6150030', '6150030', 'DOLUTEGRAVIR / LAMIVUDINA', 'COMP', 60],
  ['6150140', '6150140', 'DOMPERIDONA 20MG', 'COMP', 20],
  ['6150429', '6150429', 'KETOROLACO TROMETANOL 10MG', 'COMP', 150],
  ['6150240', '6150240', 'LORATADINA 10MG', 'COMP', 30],
  ['6150369', '6150369', 'OMEPRAZOL 20MG', 'COMP', 30],
  ['6150480', '6150480', 'PARACETAMOL 500 MG', 'COMP', 600],
  ['6150379', '6150379', 'PREDNISONA 20MG', 'COMP', 20],
  ['6150384', '6150384', 'PREGABALINA 75MG', 'COMP', 50],
  ['6150477', '6150477', 'QUETIAPINA 25MG', 'COMP', 30],
  ['X-SALBUTAMOL', '', 'SALBUTAMOL', 'VO', 1],
  ['6150403', '6150403', 'SERRAPEPTASA (DAMIZEN) 5MG', 'COMP', 60],
  ['6150011', '6150011', 'SERTRALINA 50MG', 'COMP', 30],
  ['6150017', '6150017', 'STRESAM 50MG', 'COMP', 60],
  ['6150460', '6150460', 'TRAMADOL + PARACETAMOL (DOLOTEN)', 'COMP', 300],
  ['6150479', '6150479', 'VITAMINA C 500MG', 'COMP', 32],
  ['6150482', '6150482', 'ZOPICLONA 7.5MG', 'COMP', 30],
  ['6350074', '6350074', 'BETAMETASONA CREMA 0,5%', 'TOPICO', 3],
  ['6350137', '6350137', 'CENTELLA ASIATICA 1% CREMA', 'TOPICO', 2],
  ['6350050', '6350050', 'DICLOFENACO GEL', 'TOPICO', 4],
  ['X-NEOLUCID', '', 'NEOLUCID', 'TOPICO', 1],
  ['6350055', '6350055', 'DIPHOTERINE 500CC', 'MATRAZ', 2]
].map(([id, cod, nom, pres, stock]) => ({ id, cod, nom, pres, stock, act: true }));

const PRESENTACIONES = ['AMP', 'FRASCO', 'COLIRIO', 'OCULAR', 'COMP', 'VO', 'TOPICO', 'MATRAZ', 'OTRO'];
const GRUPOS = { AMP: 'Inyectables', FRASCO: 'Inyectables', COLIRIO: 'Oftálmicos', OCULAR: 'Oftálmicos', COMP: 'Orales', VO: 'Orales', TOPICO: 'Tópicos' };
const grupo = p => GRUPOS[p] || 'Otros';
const ICONOS = { Inyectables: ['💉', 'g-iny'], Oftálmicos: ['👁️', 'g-oft'], Orales: ['💊', 'g-ora'], Tópicos: ['🧴', 'g-top'], Otros: ['🧪', 'g-otr'] };
const icono = p => { const [e, c] = ICONOS[grupo(p)]; return `<span class="ico ${c}" aria-hidden="true">${e}</span>`; };
const UNIDAD = { COMP: 'comp', AMP: 'amp', FRASCO: 'fco', COLIRIO: 'fco', OCULAR: 'tubo', TOPICO: 'tubo', MATRAZ: 'matraz', VO: 'unid' };
const unidad = p => UNIDAD[p] || 'unid';

/* Pasos del día. rl = Recibe Turno Largo, rn = Recibe Turno Noche */
const CONTEOS = {
  rl: { turno: 'L', titulo: 'Recibe Turno Largo', corto: 'Recibe Largo', esperadoTxt: 'Entregó noche anterior' },
  rn: { turno: 'N', titulo: 'Recibe Turno Noche', corto: 'Recibe Noche', esperadoTxt: 'Entrega día' }
};
const TURNOS = { L: 'Turno Largo', N: 'Turno Noche' };

/* ---------- Utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = {
  get(k, d) { try { const v = localStorage.getItem('bq_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('bq_' + k, JSON.stringify(v)); } catch (e) { console.warn(e); } },
  del(k) { localStorage.removeItem('bq_' + k); }
};
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
const hm = s => { const [h, m] = String(s).split(':').map(Number); return h * 60 + (m || 0); };
const fmtFecha = (s, opt = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) => new Intl.DateTimeFormat('es-CL', opt).format(parseYmd(s));
const fmtHora = ms => { const d = new Date(ms); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const n0 = v => (v == null ? '—' : String(v));
const sign = n => (n > 0 ? '+' + n : String(n));
const fmtQ = q => (Number.isInteger(q) ? String(q) : String(+q.toFixed(2)).replace('.', ','));

/* Los turnos siempre se reciben a las 08:00 (Turno Largo) y a las 20:00 (Turno Noche). */
const CAMBIO_DIA = '08:00', CAMBIO_NOCHE = '20:00';
LS.del('cambioDia'); LS.del('cambioNoche'); LS.del('personal'); // versiones anteriores permitían cambiarlo por equipo
function turnoActual(d = new Date()) {
  const o = LS.get('adelanto', null);   // turno recibido antes de la hora
  if (o && d.getTime() < o.hasta) return { fecha: o.fecha, turno: o.turno, antes: o.desde };
  return turnoReal(d);
}
function turnoReal(d = new Date()) {
  const mins = d.getHours() * 60 + d.getMinutes();
  const a = hm(CAMBIO_DIA), b = hm(CAMBIO_NOCHE);
  if (mins < a) { const y = new Date(d); y.setDate(y.getDate() - 1); return { fecha: ymd(y), turno: 'N' }; }
  return { fecha: ymd(d), turno: mins < b ? 'L' : 'N' };
}

/* ---------- Estado ---------- */
const urlApi = new URLSearchParams(location.search).get('api');
if (urlApi) LS.set('api', urlApi);
const API_URL = CFG.api || LS.get('api', '');
const REMOTE = !!API_URL;
const ahora = turnoActual();

const S = {
  user: LS.get('user', ''),
  clave: LS.get('clave', ''),
  fecha: ahora.fecha,
  view: LS.get('view', 'inicio'),
  guia: null,
  campo: ahora.turno === 'L' ? 'rl' : 'rn',
  turnoRx: ahora.turno,
  filtro: 'todos', q: '',
  cat: LS.get('cat', null) || CATALOGO_BASE,
  personal: [],   // la lista de personal solo la recibe el administrador (clave maestra)
  maestro: null, mcfg: null, ctrl: null, ctrlHist: null, gtoken: null, duenoDe: null, dueno: false,   // clave maestra y su configuración: solo en memoria, nunca se guardan en el equipo
  cv: LS.get('cv', -1),
  srv: LS.get('srv', {}),       // fecha -> movimientos confirmados por el servidor
  pending: LS.get('pending', []),
  sync: { st: REMOTE ? 'idle' : 'demo', msg: '' },
  rxSel: null, rxQ: '', calc: null, masSub: null, catEdit: null, days: null
};
LS.del('scfg'); // versiones anteriores guardaban los correos en el equipo

/* =====================================================================
   Cálculo del día a partir de los movimientos
   ===================================================================== */
function opsDe(fecha) {
  const seen = new Set(), out = [];
  for (const o of (S.srv[fecha] || [])) if (!seen.has(o.id)) { seen.add(o.id); out.push(o); }
  for (const o of S.pending) if (o.fecha === fecha && !seen.has(o.id)) { seen.add(o.id); out.push(o); }
  return out;
}
function reducir(ops) {
  const d = { resp: { L: null, N: null }, c: { rl: {}, rn: {} }, rx: new Map(), close: {}, ops };
  for (const o of ops) {
    switch (o.t) {
      case 'resp': d.resp[o.k] = o.val ? { name: o.val, by: o.by, ts: o.cts } : null; break;
      case 'count':
        if (o.val === '' || o.val == null) delete d.c[o.k][o.item];
        else d.c[o.k][o.item] = { v: Number(o.val), by: o.by, ts: o.cts };
        break;
      case 'rx': d.rx.set(o.id, { id: o.id, turno: o.k, item: o.item, q: Number(o.val), ref: o.ref, ind: o.ind || '', by: o.by, ts: o.cts }); break;
      case 'rxdel': d.rx.delete(o.ref); break;
      case 'close': d.close[o.k] = { by: o.by, ts: o.cts }; break;
      case 'reopen': d.close[o.k] = null; break;
    }
  }
  return d;
}
const memo = new Map();
function invalidar() { memo.clear(); }
function dia(fecha) {
  if (!memo.has(fecha)) {
    const d = reducir(opsDe(fecha));
    const items = activos(), m = {};
    const sumRx = { L: {}, N: {} };
    for (const r of d.rx.values()) sumRx[r.turno][r.item] = (sumRx[r.turno][r.item] || 0) + r.q;
    for (const it of S.cat) {
      const rl = d.c.rl[it.id]?.v ?? null, rn = d.c.rn[it.id]?.v ?? null;
      const rxL = sumRx.L[it.id] || 0, rxN = sumRx.N[it.id] || 0;
      const entD = rl == null ? null : rl - rxL;
      const entN = rn == null ? null : rn - rxN;
      m[it.id] = { rl, rn, rxL, rxN, entD, entN, difN: rn != null && entD != null ? rn - entD : null };
    }
    d.m = m; d.items = items;
    d.tieneDatos = d.ops.length > 0;
    memo.set(fecha, d);
  }
  return memo.get(fecha);
}
/* Fila calculada con el día anterior (para Recibe Turno Largo) */
function filaCompleta(fecha, id) {
  const r = dia(fecha).m[id] || {};
  const p = dia(addDays(fecha, -1));
  const prevEntN = p.tieneDatos ? (p.m[id]?.entN ?? null) : null;
  const difL = r.rl != null && prevEntN != null ? r.rl - prevEntN : null;
  return { ...r, prevEntN, difL };
}
function activos() { return S.cat.filter(i => i.act !== false); }
function itemPorId(id) { return S.cat.find(i => i.id === id) || { id, cod: '', nom: id, pres: '', stock: 0 }; }

/* Resumen de un conteo (rl o rn) */
function resumenConteo(fecha, campo) {
  const items = activos(); let contados = 0, dif = [], bajo = [], repo = [];
  for (const it of items) {
    const f = filaCompleta(fecha, it.id);
    const v = f[campo];
    if (v == null) continue;
    contados++;
    if (v < it.stock) bajo.push({ it, v, falta: it.stock - v });
    if (campo === 'rn' && f.difN) dif.push({ it, esp: f.entD, v, d: f.difN });
    if (campo === 'rl' && f.difL) (f.difL < 0 ? dif : repo).push({ it, esp: f.prevEntN, v, d: f.difL });
  }
  return { total: items.length, contados, dif, bajo, repo };
}

/* =====================================================================
   Servidor (Google Apps Script) o modo demostración local
   ===================================================================== */
async function api(action, payload = {}) {
  if (!REMOTE) return localApi(action, { user: S.user, equipo: equipoTxt(), ...payload });
  const ctrl = new AbortController(); const to = setTimeout(() => ctrl.abort(), 25000), claveUsada = S.clave;
  try {
    const res = await fetch(API_URL, {
      method: 'POST', redirect: 'follow', signal: ctrl.signal,
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action, clave: S.clave, user: S.user, equipo: equipoTxt(), ...payload })
    });
    const j = await res.json();
    if (!j.ok) { const e = new Error(j.error || 'Error del servidor'); e.code = j.code; e.claveUsada = claveUsada; throw e; }
    return j;
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('El servidor no respondió');
    if (e instanceof TypeError) throw new Error('Sin conexión');
    throw e;
  } finally { clearTimeout(to); }
}
function localDb() { return LS.get('db', { ops: [], cat: CATALOGO_BASE, personal: [], cfg: { correos: '' }, cv: 1 }); }
async function localApi(action, p) {
  const db = localDb();
  const ret = x => { LS.set('db', db); return Object.assign({ ok: true, cv: db.cv }, x); };
  switch (action) {
    case 'abrir': case 'hello': {
      const d = new Date(); db.ing = db.ing || [];
      db.ing.unshift({ f: ymd(new Date()), h: d.toTimeString().slice(0, 8), n: p.user, t: action === 'hello' ? 'Entró con su clave' : p.bio ? 'Abrió la app (huella o cara)' : 'Abrió la app', e: p.equipo || '' });
      db.ing = db.ing.slice(0, 600);
      if (action === 'abrir') return ret({});
    }
      if (p.user && !db.personal.includes(p.user)) { db.personal.push(p.user); db.cv++; }
      return ret({ items: db.cat, personal: db.personal });
    case 'catalog': return ret({ items: db.cat, personal: db.personal });
    case 'getPersonal': return ret({ personal: db.personal });
    case 'getIngresos': return ret({ ingresos: db.ing || [] });
    case 'getConfig': return ret({ cfg: Object.assign({ correos: '', horaReporte: '8:40', alertas: true, fijo: 'correo del maestro', automatico: true, ultimo: '', error: '' }, db.cfg) });
    case 'sync': {
      const ids = new Set(db.ops.map(o => o.id));
      for (const o of p.ops || []) if (!ids.has(o.id)) db.ops.push({ ...o, sts: new Date().toISOString() });
      const out = {};
      for (const f of p.fechas) out[f] = db.ops.filter(o => o.fecha === f);
      return ret({ ops: out, alertas: [] });
    }
    case 'days': return ret({ days: resumenDias(db.ops) });
    case 'saveCatalog': db.cat = p.items; db.cv++; return ret({});
    case 'saveVence': { const it = db.cat.find(i => i.id === p.id); if (it) it.vence = p.vence; db.cv++; return ret({}); }
    case 'savePersonal': db.personal = p.personal; db.cv++; return ret({});
    case 'saveConfig': db.cfg = p.cfg; db.cv++; return ret({});
    case 'saveClaves': return ret({ avisados: 0 });
    case 'saveClaveEquipo': return ret({ avisados: 0 });
    case 'cambiarMiClave': return ret({});
    case 'restablecerClave': return ret({});
    case 'recuperar': return ret({ msg: 'En modo demostración no se envían correos.' });
    case 'getRecuperacion': return ret({ correo: (db.recup || {})[p.user] || '' });
    case 'saveRecuperacion': db.recup = db.recup || {}; db.recup[p.user] = p.correo; return ret({ correo: p.correo });
    case 'getUsuarios': return ret({ usuarios: db.personal.map(n => ({ nombre: n, acceso: '', correo: (db.recup || {})[n] || '', bloqueado: (db.bloq || []).includes(n) })) });
    case 'bloquear': db.bloq = (db.bloq || []).filter(x => x !== p.nombre); if (p.bloquear) db.bloq.push(p.nombre); return ret({});
    case 'sendSemanal': return ret({ msg: 'En modo demostración no se envían correos.' });
    case 'sendReport': return ret({ msg: 'En modo demostración no se envían correos.' });
    case 'dosis': return ret({ items: DZ_DEMO });
    case 'getControlados': return ret({ controlados: Object.assign({ items: CTRL_BASE, actualizado: '', por: '', base: 'datos de ejemplo' }, db.ctrl || {}, { correo: { nombre: 'Ejemplo', para: 'destino@ejemplo.cl', desde: '' } }), historial: db.ctrlHist || [] });
    case 'saveControlados': {
      const ahora = new Date(), f = `${ymd(ahora)} ${pad(ahora.getHours())}:${pad(ahora.getMinutes())}`;
      db.ctrl = { items: p.items, actualizado: f, por: p.user }; db.ctrlHist = [{ fecha: f, quien: p.user, que: 'Actualizó la lista', detalle: '' }].concat(db.ctrlHist || []).slice(0, 30);
      return ret({ controlados: db.ctrl, historial: db.ctrlHist });
    }
    case 'controladosEnviado': { const ahora = new Date(); db.ctrlHist = [{ fecha: `${ymd(ahora)} ${pad(ahora.getHours())}:${pad(ahora.getMinutes())}`, quien: p.user, que: 'Envió el reporte', detalle: 'A ' + p.para }].concat(db.ctrlHist || []).slice(0, 30); return ret({ historial: db.ctrlHist }); }
  }
  throw new Error('Acción desconocida');
}
function resumenDias(ops) {
  const by = {};
  for (const o of ops) {
    const d = by[o.fecha] || (by[o.fecha] = { fecha: o.fecha, n: 0, L: '', N: '', close: {} });
    d.n++;
    if (o.t === 'resp') d[o.k] = o.val;
    if (o.t === 'close') d.close[o.k] = 1;
    if (o.t === 'reopen') delete d.close[o.k];
  }
  return Object.values(by).sort((a, b) => b.fecha.localeCompare(a.fecha));
}

/* ---------- Sincronización ---------- */
let syncing = false, again = false, syncTimer = null;
function programarSync(ms = 400) { clearTimeout(syncTimer); syncTimer = setTimeout(sincronizar, ms); }
async function sincronizar() {
  if (!S.user) return;
  if (syncing) { again = true; return; }
  syncing = true; setSync(REMOTE ? 'saving' : 'demo');
  const enviados = S.pending.slice();
  try {
    const fechas = [S.fecha, addDays(S.fecha, -1)];
    const r = await api('sync', { ops: enviados, fechas, cv: S.cv });
    const ids = new Set(enviados.map(o => o.id));
    S.pending = S.pending.filter(o => !ids.has(o.id)); LS.set('pending', S.pending);
    for (const f in r.ops) S.srv[f] = r.ops[f];
    const keep = Object.keys(S.srv).sort().slice(-14), nuevo = {};
    for (const k of keep) nuevo[k] = S.srv[k];
    S.srv = nuevo; LS.set('srv', S.srv);
    if (r.cv !== S.cv) await cargarCatalogo();
    if (r.alertas && r.alertas.length) toast(r.alertas.join(' · '), 5000);
    setSync(REMOTE ? 'ok' : 'demo');
  } catch (e) {
    if (e.code === 'clave' && e.claveUsada !== S.clave) again = true; // se cambió la clave en este equipo mientras viajaba: reintentar con la nueva
    else {
      if (e.code === 'clave') { S.clave = ''; LS.set('clave', ''); mostrarLogin('Tu clave cambió. Ingrésala de nuevo.'); }
      if (e.code === 'bloqueado') mostrarLogin(e.message);
      setSync('error', e.message);
    }
  } finally {
    syncing = false; invalidar(); renderSeguro();
    if (again) { again = false; programarSync(200); }
  }
}
async function cargarCatalogo() {
  const r = await api('catalog');
  if (r.items && r.items.length) { S.cat = r.items; LS.set('cat', S.cat); }
  S.cv = r.cv; LS.set('cv', S.cv);
  invalidar();
}
function setSync(st, msg = '') {
  S.sync = { st, msg };
  const pill = $('#syncPill'), n = S.pending.length;
  pill.className = 'syncpill ' + st;
  const txt = { idle: 'Conectando…', saving: 'Guardando…', ok: 'Guardado', error: n ? `Sin conexión · ${n} pendiente${n > 1 ? 's' : ''}` : 'Sin conexión', demo: 'Demo' }[st];
  pill.querySelector('span').textContent = txt;
  pill.title = msg || txt;
}

/* ---------- Registrar movimientos ---------- */
function registrar(t, campos) {
  const o = { id: uid(), fecha: S.fecha, by: S.user, cts: Date.now(), t, k: '', item: '', val: '', ref: '', ind: '', desc: '', ...campos };
  S.pending.push(o); LS.set('pending', S.pending);
  invalidar(); programarSync(250);
  return o;
}

/* =====================================================================
   Render — estilo iOS: títulos grandes, listas agrupadas, un botón
   principal por pantalla y lenguaje simple.
   ===================================================================== */
const main = () => $('#main');
const sv = (vb, d, extra = '') => `<svg viewBox="${vb}" ${extra}>${d}</svg>`;
const ST = 'fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';
const SVG = {
  chev: sv('0 0 8 13', '<path d="M1.5 1.5 6.5 6.5l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>', 'class="chev"'),
  chevL: sv('0 0 11 18', '<path d="M2 1.5 9.5 9 2 16.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'),
  check: sv('0 0 16 16', `<path d="m3.5 8.5 3 3 6-7" ${ST} stroke-width="2.2"/>`),
  excl: sv('0 0 16 16', '<path d="M8 3.5v5.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="8" cy="12.3" r="1.3" fill="currentColor"/>'),
  x: sv('0 0 10 10', '<path d="m2 2 6 6M8 2 2 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'),
  lupa: sv('0 0 24 24', '<circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="m20 20-4.5-4.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'),
  sol: sv('0 0 16 16', `<circle cx="8" cy="8" r="3"/><path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1"/>`, `${ST} stroke-width="1.6"`),
  luna: sv('0 0 16 16', `<path d="M13.5 10.2A6 6 0 0 1 5.8 2.5a6 6 0 1 0 7.7 7.7z"/>`, `${ST} stroke-width="1.6"`),
  // íconos blancos para los cuadrados de color (estilo Ajustes)
  doc: sv('0 0 20 20', '<path d="M5 2.5h6.5L15 6v11.5H5z"/><path d="M8 10h4.5M8 13h4.5"/>', `${ST} stroke-width="1.7"`),
  cal: sv('0 0 20 20', '<rect x="3" y="4.5" width="14" height="12.5" rx="2"/><path d="M3 8.5h14M7 2.5v3M13 2.5v3"/>', `${ST} stroke-width="1.7"`),
  list: sv('0 0 20 20', '<path d="M7.5 5.5h9M7.5 10h9M7.5 14.5h9"/><circle cx="4" cy="5.5" r=".6"/><circle cx="4" cy="10" r=".6"/><circle cx="4" cy="14.5" r=".6"/>', `${ST} stroke-width="1.8"`),
  mail: sv('0 0 20 20', '<rect x="2.5" y="4.5" width="15" height="11" rx="2"/><path d="m3 5.5 7 5.5 7-5.5"/>', `${ST} stroke-width="1.7"`),
  pill: sv('0 0 20 20', '<rect x="2" y="7" width="16" height="6" rx="3" transform="rotate(-40 10 10)"/><path d="m8 6.6 4 6.8"/>', `${ST} stroke-width="1.7"`),
  people: sv('0 0 20 20', '<circle cx="7.5" cy="7" r="2.8"/><path d="M2.5 16.5c.6-2.8 2.6-4.2 5-4.2s4.4 1.4 5 4.2"/><path d="M13 4.6a2.6 2.6 0 0 1 0 5M14.5 12.5c1.6.4 2.6 1.7 3 4"/>', `${ST} stroke-width="1.7"`),
  gear: sv('0 0 20 20', '<circle cx="10" cy="10" r="2.6"/><path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M4.7 15.3l1.4-1.4M13.9 6.1l1.4-1.4"/>', `${ST} stroke-width="1.8"`),
  calc: sv('0 0 20 20', '<rect x="4" y="2.5" width="12" height="15" rx="2"/><path d="M7 6h6M7 10h.01M10 10h.01M13 10h.01M7 13.5h.01M10 13.5h.01M13 13.5h.01"/>', `${ST} stroke-width="1.8"`),
  box: sv('0 0 20 20', '<path d="M3 6.5 10 3l7 3.5v7L10 17l-7-3.5z"/><path d="M3 6.5 10 10l7-3.5M10 10v7"/>', `${ST} stroke-width="1.6"`),
  cloud: sv('0 0 20 20', '<path d="M6 15.5h8.5a3.5 3.5 0 0 0 .3-7A5 5 0 0 0 5 9.5a3 3 0 0 0 1 6z"/>', `${ST} stroke-width="1.7"`),
  lock: sv('0 0 20 20', '<rect x="4" y="9" width="12" height="8.5" rx="2"/><path d="M6.8 9V6.5a3.2 3.2 0 0 1 6.4 0V9"/>', `${ST} stroke-width="1.7"`),
  play: sv('0 0 20 20', '<path d="M6.5 4.5v11l9-5.5z"/>', `${ST} stroke-width="1.7"`),
  finger: sv('0 0 20 20', '<path d="M5.5 8.5a4.5 4.5 0 0 1 9 0v2.5"/><path d="M8 17c.6-1.6 1-3.6 1-6V9.5a1 1 0 0 1 2 0V11c0 2.2-.3 4.2-1 6"/><path d="M3.5 11.5V8.5a6.5 6.5 0 0 1 11.7-3.9M14.5 13.5c-.2 1.3-.6 2.5-1 3.5M12.2 9.8V11"/>', `${ST} stroke-width="1.6"`),
  heart: sv('0 0 20 20', '<path d="M10 16.8S3 12.6 3 7.9A3.6 3.6 0 0 1 10 6.3a3.6 3.6 0 0 1 7 1.6c0 4.7-7 8.9-7 8.9z"/><path d="M5.5 10.2h2.3l1.2-2 2 4 1.2-2h2.3"/>', `${ST} stroke-width="1.5"`),
  down: sv('0 0 20 20', '<path d="M10 3v10M5.5 9 10 13.5 14.5 9"/><path d="M4 16.5h12"/>', `${ST} stroke-width="1.8"`)
};
const lt = (t, sub = '', extra = '') => `<header class="lt"><div><h1>${t}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${extra}</header>`;
const gh = (t, extra = '') => `<div class="gh"><span>${t}</span>${extra ? `<span class="spacer"></span>${extra}` : ''}</div>`;
const gf = t => `<div class="gf">${t}</div>`;
// Campo para claves de encargado/maestra: no es type=password para que el celular no rellene solo la clave de entrada guardada
const campoClave = (id, ph = 'Requerida', val = '') => `<span class="clv"><input id="${id}" type="text" class="rin clv-in" placeholder="${ph}" value="${esc(val)}" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" data-lpignore="true" data-1p-ignore name="x-${id}-${Date.now()}"><button type="button" class="btn sm clv-ver" data-act="verClave" data-for="${id}">Ver</button></span>`;
const pl = (n, s, p = s + 's') => `${n} ${n === 1 ? s : p}`;
const iniciales = n => String(n || '').trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase();
const primerNombre = n => String(n || '').trim().split(/\s+/)[0] || '';
const filaMenu = (act, attrs, color, icon, t, s = '', cls = '') =>
  `<button class="row tap ind ${cls}" data-act="${act}" ${attrs}><span class="sq ${color}">${icon}</span><div class="grow"><div class="t">${t}</div>${s ? `<div class="s">${s}</div>` : ''}</div>${SVG.chev}</button>`;

/* Nombres legibles: "PARACETAMOL 500 MG" → "Paracetamol 500 mg" (la planilla impresa mantiene el original) */
const UNIDADES = /^(mg|ml|gr|g|cc|ui|mcg)$/;
function lindo(s) {
  let cap = true;
  return String(s || '').toLowerCase().split(/(\s+|\/|\+|\(|\))/).map(w => {
    if (!w) return w;
    if (/^\s+$/.test(w)) return w;
    if (/^[\/+(]$/.test(w)) { cap = true; return w; }
    if (w === ')') return w;
    const u = w.match(/^(\d+(?:[.,]\d+)?)(mg|ml|gr|g|cc|ui|mcg)$/);
    let out;
    if (u) out = u[1] + ' ' + (u[2] === 'gr' ? 'g' : u[2]);
    else if (UNIDADES.test(w)) out = w === 'gr' ? 'g' : w;
    else if (w.length === 1 && /[a-zñ]/.test(w)) out = w.toUpperCase();
    else if (cap) out = w.charAt(0).toUpperCase() + w.slice(1);
    else out = w;
    if (/[a-zñáéíóúü]/i.test(w)) cap = false;
    return out;
  }).join('');
}
const nom = it => esc(lindo(it.nom));

function fechaCorta(f) {
  const hoy = turnoActual().fecha;
  const dm = fmtFecha(f, { day: 'numeric', month: 'short' }).replace('.', '');
  if (f === hoy) return 'Hoy · ' + dm;
  if (f === addDays(hoy, -1)) return 'Ayer · ' + dm;
  const s = fmtFecha(f, { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '');
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function render() {
  const tab = S.view === 'planilla' ? 'resumen' : S.view;
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.view === tab));
  $('#fechaTxt').textContent = fechaCorta(S.fecha);
  const ta = turnoActual(), ti = $('#turnoIco');
  if (ti) { ti.hidden = S.fecha !== ta.fecha; ti.className = 'ti ' + (ta.turno === 'L' ? 'dia' : 'noche'); ti.innerHTML = ta.turno === 'L' ? SVG.sol : SVG.luna; ti.title = TURNOS[ta.turno]; }
  $('#fechaInput').value = S.fecha;
  $('#hoyBtn').hidden = S.fecha === turnoActual().fecha;
  $('#userChip').textContent = iniciales(S.user) || '·';
  main().classList.toggle('wide', S.view === 'planilla');
  ({ inicio: vInicio, conteo: vConteo, recetas: vRecetas, resumen: vResumen, planilla: vPlanilla, mas: vMas }[S.view] || vInicio)();
}
function renderSeguro() {
  const a = document.activeElement;
  if (a && main().contains(a) && a.matches('input,select,textarea')) { renderPendiente = true; return; }
  if ($('#modal').open) { renderPendiente = true; return; }
  render();
}
let renderPendiente = false;

/* ---------- Fila de responsable ---------- */
function filaResp(turno) {
  const r = dia(S.fecha).resp[turno], yo = !!r && r.name === S.user;
  return `<div class="row">
    <span class="av ${r ? '' : 'none'}">${r ? esc(iniciales(r.name)) : '?'}</span>
    <button class="grow" style="text-align:left" data-act="resp" data-turno="${turno}">
      <div class="t">${r ? esc(r.name) : 'Sin responsable'}</div>
      <div class="s">Responsable del turno${r ? ` · desde las ${fmtHora(r.ts)}` : ''}</div></button>
    ${yo ? `<button class="btn sm" data-act="resp" data-turno="${turno}">Cambiar</button>`
         : `<button class="btn sm ${r ? '' : 'primary'}" data-act="soyyo" data-turno="${turno}">Soy yo</button>`}
  </div>`;
}

/* ---------- Vista: Inicio ---------- */
function turnoVista() { const ta = turnoActual(); return S.fecha === ta.fecha ? ta.turno : S.turnoRx; }
function horarioTurno(t) {
  const a = CAMBIO_DIA, b = CAMBIO_NOCHE;
  return t === 'L' ? `${a} a ${b}` : `${b} a ${a}`;
}
/* Aviso rojo con cada medicamento descuadrado (se actualiza mientras se cuenta) */
function avisoDescuadre(fecha, campo, res, max = 6) {
  if (!res.dif.length) return '';
  const resp = campo === 'rn' ? dia(fecha).resp.L?.name : dia(addDays(fecha, -1)).resp.N?.name;
  const turno = campo === 'rn' ? 'Turno Largo' : 'Turno Noche anterior';
  const cerrado = !!dia(fecha).close[campo];
  const filas = res.dif.slice(0, max).map(x => `<button class="alerta-r" data-act="verItem" data-campo="${campo}" data-id="${esc(x.it.id)}">
      <div class="grow"><div class="t">${nom(x.it)}</div><div class="s">${campo === 'rn' ? 'Debía haber' : 'Se entregaron'} ${x.esp} · hay ${x.v}</div></div>
      <span class="dd" aria-label="${x.d < 0 ? 'Faltan ' + (-x.d) : 'Sobran ' + x.d}">${sign(x.d)}</span></button>`).join('');
  const mas = res.dif.length > max ? `<button class="alerta-r more" data-act="verDif" data-campo="${campo}"><div class="grow t">Ver los ${res.dif.length}</div>${SVG.chev}</button>` : '';
  return `<section class="alerta" role="alert">
    <div class="alerta-h"><span class="ic">${SVG.excl}</span><div class="grow"><b>${res.dif.length === 1 ? '1 medicamento descuadrado' : res.dif.length + ' medicamentos descuadrados'}</b>
      <span>Corresponde al ${turno}${resp ? ' · ' + esc(resp) : ''}. ${cerrado ? 'Ya se avisó por correo.' : 'Vuelve a contar antes de cerrar.'}</span></div></div>
    ${filas}${mas}</section>`;
}
// Medicamentos del botiquín: rojo si está vencido o vence en 30 días, naranjo si vence en los próximos 3 meses
const nivelVence = d => d < 0 ? 'bad' : d <= 30 ? 'bad' : 'low';
function porVencer(dias = 90) {
  const hoy = parseYmd(ymd(new Date())).getTime();
  return activos().filter(i => /^\d{4}-\d{2}-\d{2}$/.test(i.vence || '')).map(it => ({ it, dias: Math.round((parseYmd(it.vence).getTime() - hoy) / 864e5) }))
    .filter(v => v.dias <= dias).sort((a, b) => a.dias - b.dias);
}
const txtVence = v => v.dias < 0 ? 'vencido' : v.dias === 0 ? 'vence hoy' : `en ${pl(v.dias, 'día')}`;
function avisoVencInicio() {
  const venc = porVencer(); if (!venc.length) return '';
  const vencidos = venc.filter(v => v.dias < 0).length, pronto = venc.filter(v => v.dias >= 0 && v.dias <= 30).length, prox = venc.length - vencidos - pronto, malo = vencidos + pronto > 0;
  const partes = [vencidos && pl(vencidos, 'vencido'), pronto && `${pronto} vence${pronto > 1 ? 'n' : ''} en menos de 30 días`, prox && `${prox} próximo${prox > 1 ? 's' : ''} a vencer`].filter(Boolean).join(' · ');
  return `<div class="alerta ${malo ? 'bad' : 'low'}"><button class="row tap ind" data-act="irVenc"><span class="sq ${malo ? 'red' : 'orange'}">${SVG.cal}</span><div class="grow"><div class="t"><b>Vencimientos del botiquín</b></div><div class="s">${esc(partes)}: ${venc.slice(0, 3).map(v => `${nom(v.it)} (${txtVence(v)})`).join(', ')}${venc.length > 3 ? '…' : ''}</div></div>${SVG.chev}</button></div>`;
}
// Botón chico en cada fila del conteo: muestra la fecha o «+ Vencimiento»
function chipVence(it) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(it.vence || '')) return `<button type="button" class="ven-chip" data-act="venEditar" data-id="${esc(it.id)}">${SVG.cal}+ Vencimiento</button>`;
  const d = Math.round((parseYmd(it.vence).getTime() - parseYmd(ymd(new Date())).getTime()) / 864e5), [y, m, dd] = it.vence.split('-');
  const niv = d > 90 ? 'ok' : nivelVence(d);
  return `<button type="button" class="ven-chip tag ${niv}" data-act="venEditar" data-id="${esc(it.id)}">${SVG.cal}${d < 0 ? 'Vencido ' : 'Vence '}${dd}-${m}-${y.slice(2)}</button>`;
}
// Tocar un medicamento → poner o cambiar su fecha de vencimiento
function venEditar(id) {
  const it = S.cat.find(i => i.id === id); if (!it) return;
  const pideClave = false;   // cualquiera con sesión puede poner la fecha (queda registrado quién)
  const estado = f => { if (!/^\d{4}-\d{2}-\d{2}$/.test(f || '')) return ['low', 'Sin fecha']; const d = Math.round((parseYmd(f).getTime() - parseYmd(ymd(new Date())).getTime()) / 864e5); return d > 90 ? ['ok', 'Vigente'] : [nivelVence(d), txtVence({ dias: d }).replace(/^./, c => c.toUpperCase())]; };
  const e0 = estado(it.vence);
  modal(nom(it), `
    <label class="fld"><span>Fecha de vencimiento (la más próxima)</span><input id="veFecha" type="date" value="${esc(it.vence || '')}"></label>
    <span class="tag ${e0[0]}" id="veEst" style="align-self:flex-start">${esc(e0[1])}</span>
    ${pideClave ? `<label class="fld"><span>Clave de encargado</span>${campoClave('veClave')}</label>` : ''}
    <p class="err" id="veErr"></p>`, [
    ...(it.vence ? [{ label: 'Quitar fecha', cls: 'danger', fn: () => venGuardar(it, '', pideClave) }] : []),
    { label: 'Cancelar' },
    { label: 'Guardar', cls: 'primary', fn: () => { const f = $('#veFecha').value; if (!f) { $('#veErr').textContent = 'Elige la fecha de vencimiento'; return false; } return venGuardar(it, f, pideClave); } }
  ]);
  $('#veFecha').addEventListener('input', () => { const e = estado($('#veFecha').value); $('#veEst').className = 'tag ' + e[0]; $('#veEst').textContent = e[1]; });
}
function venGuardar(it, fecha, pideClave) {
  const clave = '';
  (async () => {
    const antes = it.vence; it.vence = fecha; invalidar(); render();
    try { await api('saveVence', { id: it.id, vence: fecha }); LS.set('cat', S.cat); toast(fecha ? `${nom(it)}: vence ${fecha.split('-').reverse().join('-')}` : `${nom(it)}: fecha quitada`); }
    catch (e) { it.vence = antes; invalidar(); render(); toast(e.message, 4500); }
  })();
}
function siguienteTurno() {
  const t = turnoReal();
  if (t.turno === 'L') return { fecha: t.fecha, turno: 'N', hasta: parseYmd(t.fecha).getTime() + hm(CAMBIO_NOCHE) * 6e4 };
  const f = addDays(t.fecha, 1);
  return { fecha: f, turno: 'L', hasta: parseYmd(f).getTime() + hm(CAMBIO_DIA) * 6e4 };
}
function recibirAntes() {
  const sg = siguienteTurno(), ahora = fmtHora(Date.now());
  modal(`Recibir el ${TURNOS[sg.turno]} ahora`, `<p class="turno-cambio ${sg.turno === 'L' ? 'dia' : 'noche'}">${sg.turno === 'L' ? SVG.sol : SVG.luna}<span>Son las ${ahora}</span></p>
    <p>El ${TURNOS[sg.turno]} empieza a las ${sg.turno === 'L' ? CAMBIO_DIA : CAMBIO_NOCHE}. Si ya llegó quien recibe, puedes empezar ahora: la app pasa al turno siguiente y se cuenta de inmediato.</p>`,
    [{ label: 'Cancelar' }, { label: 'Recibir ahora', cls: 'primary', fn: () => {
      LS.set('adelanto', { fecha: sg.fecha, turno: sg.turno, hasta: sg.hasta, desde: Date.now() });
      turnoKey = sg.fecha + sg.turno;
      setTimeout(() => {
        S.fecha = sg.fecha; S.campo = sg.turno === 'L' ? 'rl' : 'rn'; S.turnoRx = sg.turno; S.filtro = 'todos'; S.q = '';
        invalidar(); programarSync(50);
        if (dia(S.fecha).close[S.campo]) { S.view = 'inicio'; render(); toast(`${TURNOS[sg.turno]} iniciado`); }
        else { S.view = 'conteo'; LS.set('view', 'conteo'); iniciarGuia(); toast(`${TURNOS[sg.turno]} iniciado. Cuenta lo que recibes.`, 3000); }
      });
    } }]);
}
function deshacerAntes() {
  LS.del('adelanto'); const t = turnoReal(); turnoKey = t.fecha + t.turno;
  S.fecha = t.fecha; S.campo = t.turno === 'L' ? 'rl' : 'rn'; S.turnoRx = t.turno; invalidar(); render(); programarSync(50);
  toast(`De vuelta en el ${TURNOS[t.turno]}`);
}
function vInicio() {
  const t = turnoVista(), campo = t === 'L' ? 'rl' : 'rn', d = dia(S.fecha);
  const res = resumenConteo(S.fecha, campo), rxT = [...d.rx.values()].filter(x => x.turno === t);
  const h = new Date().getHours(), saludo = h >= 6 && h < 12 ? 'Buenos días' : h >= 12 && h < 20 ? 'Buenas tardes' : 'Buenas noches';
  const contado = !!d.close[campo], entregado = !!d.close[t];
  const { dif, bajo } = res;
  const paso = (n, estado, tt, ds, attrs) => `<button class="row tap ind" ${attrs}><span class="dot ${estado}">${estado === 'done' ? SVG.check : estado === 'bad' ? SVG.excl : n}</span><div class="grow"><div class="t">${tt}</div><div class="s">${ds}</div></div>${SVG.chev}</button>`;
  let cta = '';
  if (!contado) cta = res.contados && res.contados >= res.total
    ? `<button class="btn primary big" data-act="ir" data-v="conteo" data-campo="${campo}">Revisar y cerrar el conteo</button>`
    : `<button class="btn primary big" data-act="contarAhora" data-campo="${campo}">${res.contados ? `Seguir contando · faltan ${res.total - res.contados}` : 'Empezar a contar'}</button>`;
  else if (!entregado) cta = `<button class="btn primary big" data-act="ir" data-v="recetas" data-t="${t}">Registrar receta</button>`;
  main().innerHTML = `
    ${lt(`${saludo}${S.user ? ', ' + esc(primerNombre(S.user)) : ''}`, `${t === 'L' ? SVG.sol : SVG.luna}${TURNOS[t]} · ${horarioTurno(t)}`)}
    ${avisoDescuadre(S.fecha, campo, res, 4)}
    ${ctrlAvisoInicio()}
    ${avisoVencInicio()}
    ${cta ? `<div class="stack">${cta}</div>` : ''}
    <div class="group">${filaResp(t)}</div>
    ${gh('Pasos del turno')}
    <div class="group">
      ${paso(1, contado ? (dif.length ? 'bad' : 'done') : 'next', 'Recibir el turno',
        contado ? `Contado a las ${fmtHora(d.close[campo].ts)} · ${dif.length ? `<span class="bad-t">${pl(dif.length, 'descuadre')}</span>` : '<span class="ok-t">todo cuadra</span>'}` : `Contar los medicamentos · ${res.contados} de ${res.total}`,
        `data-act="ir" data-v="conteo" data-campo="${campo}"`)}
      ${paso(2, entregado ? 'done' : contado ? 'next' : '', 'Registrar recetas', `${pl(rxT.length, 'receta')} en este turno`, `data-act="ir" data-v="recetas" data-t="${t}"`)}
      ${paso(3, entregado ? 'done' : '', 'Entregar el turno',
        entregado ? `Entregado a las ${fmtHora(d.close[t].ts)} por ${esc(primerNombre(d.close[t].by))}` : 'Al terminar, cierra el turno',
        entregado ? 'data-act="ir" data-v="resumen"' : `data-act="entregarDesdeInicio" data-t="${t}"`)}
    </div>
    ${S.fecha === turnoActual().fecha ? (turnoActual().antes
      ? `<div class="group"><div class="row"><span class="sq ${t === 'L' ? 'orange' : 'indigo'}">${t === 'L' ? SVG.sol : SVG.luna}</span><div class="grow"><div class="t">${TURNOS[t]} recibido antes</div><div class="s">Desde las ${fmtHora(turnoActual().antes)}</div></div><button class="btn sm" data-act="deshacerAntes">Deshacer</button></div></div>`
      : (() => { const sg = siguienteTurno(); return `<div class="group">${filaMenu('recibirAntes', '', sg.turno === 'L' ? 'orange' : 'indigo', sg.turno === 'L' ? SVG.sol : SVG.luna, `Recibir el ${TURNOS[sg.turno]} ahora`, `Si llegó quien recibe antes de las ${sg.turno === 'L' ? CAMBIO_DIA : CAMBIO_NOCHE}`)}</div>`; })()) : ''}
    ${(() => { return bajo.length ? `${gh('Avisos')}<div class="group">
      ${bajo.length ? filaMenu('ir', 'data-v="resumen"', 'yellow', SVG.box, `Reponer ${pl(bajo.length, 'medicamento')}`, bajo.slice(0, 3).map(x => nom(x.it)).join(', ') + (bajo.length > 3 ? '…' : '')) : ''}
    </div>` : ''; })()}`;
}
function irA(v, campo, t) {
  S.view = v; if (campo) S.campo = campo; if (t) S.turnoRx = t; S.guia = null; LS.set('view', v); render(); window.scrollTo(0, 0);
}

/* ---------- Vista: Contar ---------- */
function vConteo() {
  if (S.guia) return vGuia();
  const campo = S.campo, C = CONTEOS[campo], d = dia(S.fecha);
  const res = resumenConteo(S.fecha, campo), cerrado = d.close[campo];
  const pct = res.total ? Math.round(res.contados / res.total * 100) : 0;
  const q = S.q.trim().toLowerCase();
  const grupos = new Map();
  const cuenta = { todos: 0, pend: 0, dif: 0, bajo: 0 };
  for (const it of activos()) {
    const f = filaCompleta(S.fecha, it.id);
    const v = f[campo], esp = campo === 'rl' ? f.prevEntN : f.entD;
    const dif = campo === 'rl' ? f.difL : f.difN;
    const low = v != null && v < it.stock;
    const esDif = campo === 'rn' ? !!dif : dif < 0;
    cuenta.todos++; if (v == null) cuenta.pend++; if (esDif) cuenta.dif++; if (low) cuenta.bajo++;
    if (q && !(it.nom.toLowerCase().includes(q) || lindo(it.nom).toLowerCase().includes(q) || String(it.cod).includes(q))) continue;
    if (S.filtro === 'pend' && v != null) continue;
    if (S.filtro === 'dif' && !esDif) continue;
    if (S.filtro === 'bajo' && !low) continue;
    const est = [];
    if (v != null && dif) est.push(campo === 'rl' && dif > 0 ? `<span class="info-t">Repuesto ${sign(dif)}</span>` : `<span class="bad-t">Descuadre ${sign(dif)}</span>`);
    else if (v != null && esp != null) est.push('<span class="ok-t">Cuadra</span>');
    if (low) est.push(`<span class="low-t">Bajo stock</span>`);
    const turnoC = campo === 'rl' ? 'L' : 'N', sa = stockAhora(it.id, turnoC), rxT = sa.rx, ahora = rxT ? sa.n : null;
    const g = grupo(it.pres);
    if (!grupos.has(g)) grupos.set(g, []);
    const fl = S.flash && S.flash.id === it.id && Date.now() < S.flash.hasta ? 'flash' : '';
    grupos.get(g).push(`<div class="row it ${low ? 'low' : ''} ${cerrado ? 'locked' : ''} ${fl}" data-id="${esc(it.id)}" data-esp="${esp ?? ''}" data-stock="${it.stock}">
      <div class="grow"><div class="t">${low ? `<mark>${nom(it)}</mark>` : nom(it)}</div>
        <div class="s"><span>${esp != null ? `Debería haber ${esp}` : `Stock ideal ${it.stock}`}</span>${est.join('')}</div><div class="cprog">${progresoItem(v, esp, it.stock, campo)}</div>${ahora != null ? `<div class="ahora"><span class="tag ${ahora < 0 ? 'bad' : ahora < it.stock ? 'low' : 'ok'}">Stock ahora <b>${ahora}</b></span><small>${v != null ? `${v} al recibir` : `${sa.base} ${esc(sa.fuente)}`} − ${rxT} en receta${rxT > 1 ? 's' : ''}</small></div>` : ''}${chipVence(it)}</div>
      <div class="ctl">
        ${esp != null && !cerrado ? `<button class="eq ${v === esp ? 'done' : ''}" data-act="eq" data-v="${esp}" aria-label="Coincide: hay ${esp}">Hay ${esp}</button>` : ''}
        <div class="disp"><span class="disp-l">Disponible</span><div class="stepper"><button data-act="dec" aria-label="Restar uno">−</button>
          <input class="qty" type="text" inputmode="numeric" pattern="[0-9]*" enterkeyhint="next" value="${v ?? ''}" placeholder="–" ${cerrado ? 'disabled' : ''} aria-label="Cantidad disponible de ${nom(it)}">
          <button data-act="inc" aria-label="Sumar uno">+</button></div></div>
      </div></div>`);
  }
  const listas = [...grupos].map(([g, filas]) => `${gh(g)}<div class="group">${filas.join('')}</div>`).join('');
  const faltan = res.total - res.contados;
  const segBtn = k => { const c = CONTEOS[k], dd = dia(S.fecha); return `<button data-act="campo" data-campo="${k}" class="${k === campo ? 'on' : ''}">${TURNOS[c.turno]}<small>${dd.close[k] ? 'Cerrado' : esc(primerNombre(dd.resp[c.turno]?.name) || 'Sin responsable')}</small></button>`; };
  main().innerHTML = `
    ${lt('Contar', `Lo que recibe el ${TURNOS[C.turno]}`)}
    <div class="seg">${segBtn('rl')}${segBtn('rn')}</div>
    <div class="group">
      ${filaResp(C.turno)}
      ${cerrado
        ? `<div class="row"><span class="dot done">${SVG.check}</span><div class="grow"><div class="t">Conteo cerrado</div><div class="s">Por ${esc(cerrado.by)} a las ${fmtHora(cerrado.ts)}${res.dif.length ? ` · <span class="bad-t">${pl(res.dif.length, 'descuadre')}</span>` : ''}</div></div><button class="btn sm" data-act="reabrir">Reabrir</button></div>`
        : `<div class="row"><div class="grow"><div class="t">${res.contados} de ${res.total} contados</div><div class="bar"><b style="width:${pct}%"></b></div>
            ${res.contados ? `<div class="s" style="margin-top:8px">${res.dif.length ? `<span class="tag bad">${pl(res.dif.length, 'descuadre')}</span>` : '<span class="tag ok">Sin descuadres</span>'}${res.bajo.length ? `<span class="tag low">${res.bajo.length} bajo stock</span>` : ''}${res.repo.length ? `<span class="tag info">${pl(res.repo.length, 'repuesto')}</span>` : ''}</div>` : ''}</div></div>`}
    </div>
    ${cerrado ? '' : `<div class="stack">${faltan
      ? `<button class="btn primary big" data-act="guia">${res.contados ? `Seguir uno a uno · faltan ${faltan}` : 'Contar uno a uno'}</button>`
      : `<button class="btn primary big" data-act="cerrar">Cerrar conteo</button>`}</div>`}
    ${avisoDescuadre(S.fecha, campo, res)}
    <div class="toolbar">
      <div class="search">${SVG.lupa}<input id="q" type="search" placeholder="Buscar" value="${esc(S.q)}" autocomplete="off"></div>
      <div class="chips">${[['todos', 'Todos'], ['pend', 'Pendientes'], ['dif', 'Descuadres'], ['bajo', 'Bajo stock']].map(([k, l]) => `<button data-act="filtro" data-f="${k}" class="${S.filtro === k ? 'on' : ''}">${l}<b>${cuenta[k]}</b></button>`).join('')}</div>
    </div>
    ${listas || '<div class="empty">No hay medicamentos con ese filtro.</div>'}
    ${cerrado || !faltan ? '' : `<div class="stack"><button class="btn big" data-act="cerrar">Cerrar conteo</button></div>`}
    ${cerrado ? '' : gf('El número es lo que hay disponible ahora en el botiquín: − y + lo ajustan. “Hay N” confirma que coincide con lo que debería haber. Si no queda ninguno, escribe 0.')}
    ${cerrado ? '' : `<div class="cnt-espacio"></div><div class="cnt-barra" id="cntBar">${barraConteoHtml(res)}</div>`}`;
}
/* Avance por medicamento: compara lo contado con lo que debería haber (o con el stock ideal si no hay entrega anterior).
   Ej.: «7 de 10 · faltan 3», «10 de 10 · completo», «12 de 10 · sobran 2». Se actualiza al instante con − / + o al escribir. */
function progresoItem(v, esp, stock, campo) {
  if (v === '' || v == null || isNaN(Number(v))) return '';
  const n = Number(v), meta = esp != null && esp !== '' ? Number(esp) : Number(stock), conEsp = esp != null && esp !== '';
  if (!conEsp && !meta) return `<span class="tag">Disponible: <b>${n}</b></span>`;
  if (n < meta) return `<span class="tag ${conEsp ? 'bad' : 'low'}">Disponible <b>${n}</b>&nbsp;de ${meta} · faltan <b>${meta - n}</b></span>`;
  if (n === meta) return `<span class="tag ok">Disponible <b>${n}</b>&nbsp;de ${meta} · ✓ completo</span>`;
  return `<span class="tag ${conEsp ? (campo === 'rl' ? 'info' : 'bad') : 'ok'}">Disponible <b>${n}</b>&nbsp;de ${meta} · sobra${n - meta > 1 ? 'n' : ''} <b>${n - meta}</b></span>`;
}
// Cantidades tocadas con − / + o escritas que aún no se guardan (se guardan 0,7 s después o al salir del casillero)
const draftCnt = {};
function contadosEnVivo(res) {
  const c = dia(S.fecha).c[S.campo] || {}; let n = res.contados;
  for (const id in draftCnt) { const saved = c[id]?.v, dr = draftCnt[id]; if (dr !== '' && saved == null) n++; else if (dr === '' && saved != null) n--; }
  return Math.max(0, Math.min(res.total, n));
}
function filaEnVivo(row) {
  const inp = row.querySelector('.qty'), id = row.dataset.id; if (!inp) return;
  draftCnt[id] = inp.value.trim();
  const p = row.querySelector('.cprog'); if (p) p.innerHTML = progresoItem(inp.value.trim(), row.dataset.esp, row.dataset.stock, S.campo);
  actualizarBarraConteo();
}
// Barra fija abajo mientras se cuenta: «12 de 47 contados · quedan 35»
function barraConteoHtml(res) {
  res = Object.assign({}, res, { contados: contadosEnVivo(res) });
  const faltan = res.total - res.contados, pct = res.total ? Math.round(res.contados / res.total * 100) : 0;
  return `<div class="cnt-txt"><b>${res.contados} de ${res.total}</b> contados<span class="${faltan ? '' : 'ok-t'}">${faltan ? `quedan <b>${faltan}</b>` : '✓ listos para cerrar'}</span></div><div class="bar"><b style="width:${pct}%"></b></div>`;
}
function actualizarBarraConteo() {
  const el = $('#cntBar'); if (!el) return;
  el.innerHTML = barraConteoHtml(resumenConteo(S.fecha, S.campo));
}

const debounceCnt = {};
function guardarConteo(id, valor) {
  const campo = S.campo, d = dia(S.fecha);
  delete draftCnt[id];
  if (d.close[campo]) return toast('El conteo está cerrado. Reábrelo para corregir.');
  const v = String(valor).trim();
  if (v !== '' && !/^\d{1,5}$/.test(v)) { toast('Escribe un número entero'); render(); return; }
  const actual = d.c[campo][id]?.v;
  if (v === '' && actual == null) return actualizarBarraConteo();
  if (v !== '' && Number(v) === actual) return actualizarBarraConteo();
  const it = itemPorId(id);
  registrar('count', { k: campo, item: id, val: v === '' ? '' : Number(v), desc: `${CONTEOS[campo].corto}: ${it.nom} = ${v === '' ? '(borrado)' : v}` });
  actualizarBarraConteo();
  if (v === '') return;
  const f = filaCompleta(S.fecha, id), dif = campo === 'rl' ? f.difL : f.difN;
  if (campo === 'rn' ? dif : dif < 0) {
    toast(`⚠ ${lindo(it.nom)}: ${dif < 0 ? 'falta' + (dif < -1 ? 'n ' : ' ') + (-dif) : 'sobra' + (dif > 1 ? 'n ' : ' ') + dif}`, 3500);
    try { navigator.vibrate && navigator.vibrate([80, 60, 80]); } catch (e) { /* sin vibración */ }
  }
}

/* ---------- Contar uno a uno ---------- */
function iniciarGuia() {
  const items = activos(), d = dia(S.fecha);
  const idx = items.findIndex(it => d.c[S.campo][it.id] == null);
  S.guia = { idx: idx < 0 ? 0 : idx }; render(); window.scrollTo(0, 0);
}
function guiaMover(n) {
  const items = activos(), d = dia(S.fecha);
  let i = S.guia.idx + n;
  if (n > 0) { // ir a la siguiente pendiente; si no quedan, terminar
    const sig = items.findIndex((it, k) => k >= i && d.c[S.campo][it.id] == null);
    const pend = items.findIndex(it => d.c[S.campo][it.id] == null);
    if (sig >= 0) i = sig; else if (pend >= 0) i = pend;
    else { S.guia = null; toast('Listo, contaste todo. Revisa y cierra el conteo.', 3500); render(); window.scrollTo(0, 0); return; }
  }
  S.guia.idx = Math.max(0, Math.min(items.length - 1, i)); S.guia.draft = null; render();
  setTimeout(() => { const q = $('#gq'); if (q && matchMedia('(min-width:620px)').matches) q.focus(); }, 30);
}
function guiaGuardar(valor, desdeInput) {
  const it = activos()[S.guia.idx]; const v = String(valor ?? '').trim();
  if (v === '') { if (desdeInput) return toast('Escribe la cantidad'); }
  else if (!/^\d{1,5}$/.test(v)) return toast('Escribe un número entero');
  else guardarConteo(it.id, v);
  guiaMover(1);
}
function guiaInfo(it, v) {
  const f = filaCompleta(S.fecha, it.id), esp = S.campo === 'rl' ? f.prevEntN : f.entD;
  const out = [];
  if (v !== '' && v != null) out.push(`<div class="cprog gprog">${progresoItem(v, esp, it.stock, S.campo)}</div>`);
  if (v !== '' && v != null) {
    const n = Number(v), dif = esp == null ? null : n - esp;
    if (dif && S.campo === 'rl' && dif > 0) out.push(`<div class="gwarn info">Repuesto: hay ${dif} más de lo entregado</div>`);
    else if (dif) out.push(`<div class="gwarn bad">${SVG.excl}<span>No cuadra: ${dif < 0 ? `falta${dif < -1 ? 'n' : ''} ${-dif}` : `sobra${dif > 1 ? 'n' : ''} ${dif}`}<small>Debería haber ${esp}. Cuenta otra vez antes de seguir.</small></span></div>`);
    else if (esp != null) out.push('<span class="tag ok">Cuadra</span>');
    if (n < it.stock) out.push(`<span class="tag low">Bajo stock · faltan ${it.stock - n}</span>`);
  }
  return { esp, html: out.join('') };
}
function guiaBotones(esp, v) {
  const val = String(v ?? '').trim();
  if (val !== '' && (esp == null || Number(val) !== esp)) return `<button class="btn primary big" data-act="guiaNext">Guardar ${esc(val)} y seguir</button>`;
  if (esp != null) return `<button class="btn primary big" data-act="guiaOk" data-v="${esp}">Sí, hay ${esp}</button>`;
  return '<button class="btn primary big" data-act="guiaNext">Guardar y seguir</button>';
}
function guiaEstado() {
  const it = activos()[S.guia.idx], v = $('#gq').value;
  S.guia.draft = { id: it.id, v };
  const { esp, html } = guiaInfo(it, v);
  const e = $('.guia .estado'); if (e) e.innerHTML = html;
  const b = $('.guia .gbtns'); if (b) b.innerHTML = guiaBotones(esp, v);
}
function vGuia() {
  const items = activos(), it = items[S.guia.idx], d = dia(S.fecha);
  if (d.close[S.campo] || !it) { S.guia = null; return vConteo(); }
  const dr = S.guia.draft && S.guia.draft.id === it.id ? S.guia.draft.v : null;
  const actual = dr ?? d.c[S.campo][it.id]?.v;
  const { esp, html } = guiaInfo(it, actual);
  const listos = items.filter(i => d.c[S.campo][i.id] != null).length;
  main().innerHTML = `
    <div class="guia-top"><button class="back" style="padding:0" data-act="guiaSalir">${SVG.chevL}Lista</button><span class="cnt">${listos} de ${items.length}</span></div>
    <div class="bar"><b style="width:${listos / items.length * 100}%"></b></div>
    <div class="guia">
      <div class="kind">${grupo(it.pres)} · ${esc(it.pres)}</div>
      <div class="gnm">${nom(it)}</div>
      <div class="gmeta">${it.cod ? `Código ${esc(it.cod)} · ` : ''}Stock ideal ${it.stock}</div>
      <div class="gven">${chipVence(it)}</div>
      ${esp != null ? `<div class="esp"><small>Debería haber</small><b>${esp}</b></div>` : ''}
      <div class="disp-g">¿Cuántos hay disponibles ahora?</div>
      <div class="big-step"><button class="step" data-act="gDec" aria-label="Restar uno">−</button>
        <input class="qty" id="gq" type="text" inputmode="numeric" pattern="[0-9]*" enterkeyhint="next" value="${actual ?? ''}" placeholder="–" aria-label="Cantidad disponible ahora">
        <button class="step" data-act="gInc" aria-label="Sumar uno">+</button></div>
      <div class="estado">${html}</div>
      <div class="gbtns">${guiaBotones(esp, actual)}</div>
    </div>
    <div class="guia-nav"><button class="btn plain" data-act="guiaPrev" ${S.guia.idx === 0 ? 'disabled' : ''}>Anterior</button><button class="btn plain" data-act="guiaSkip">Saltar</button></div>
    <div class="cnt-espacio"></div><div class="cnt-barra" id="cntBar">${barraConteoHtml(resumenConteo(S.fecha, S.campo))}</div>`;
}

/* ---------- Vista: Recetas ---------- */
function vRecetas() {
  const t = S.turnoRx, d = dia(S.fecha), cerrado = d.close[t];
  const lista = [...d.rx.values()].filter(r => r.turno === t).sort((a, b) => b.ts - a.ts);
  const unidades = lista.reduce((s, r) => s + r.q, 0);
  const freq = {}; // más usados (hoy y ayer)
  for (const f of [S.fecha, addDays(S.fecha, -1)]) for (const r of dia(f).rx.values()) freq[r.item] = (freq[r.item] || 0) + 1;
  const top = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([id]) => itemPorId(id)).filter(i => i.act !== false);
  const sel = S.rxSel ? itemPorId(S.rxSel) : null;
  const disp = sel ? disponible(sel.id, t) : null;
  const q = S.rxQ.trim().toLowerCase();
  const res = q ? activos().filter(i => i.nom.toLowerCase().includes(q) || lindo(i.nom).toLowerCase().includes(q) || String(i.cod).includes(q)).slice(0, 8) : [];
  const segBtn = k => `<button data-act="turnoRx" data-t="${k}" class="${k === t ? 'on' : ''}">${TURNOS[k]}<small>${d.close[k] ? 'Entregado' : esc(primerNombre(d.resp[k]?.name) || 'Sin responsable')}</small></button>`;

  let nueva = '';
  const curso = S.rxCurso && S.rxCurso.turno === t && S.rxCurso.fecha === S.fecha ? S.rxCurso : null;
  const cursoCard = curso ? `<div class="group rx-curso"><div class="row"><span class="sq green">${SVG.check}</span><div class="grow"><div class="t"><b>Receta${curso.ref ? ' N° ' + esc(curso.ref) : ''} en curso</b> · ${pl(curso.items.length, 'medicamento')}</div><div class="s">${curso.items.map(x => `${esc(x.nom)} ×${x.q}`).join(' · ')}</div></div></div>
      <div class="row"><div class="grow s">¿Trae otro medicamento? Búscalo abajo y se agrega a esta misma receta.</div><button class="btn sm" data-act="rxTerminar">Terminar receta</button></div></div>` : '';
  if (!cerrado && !sel) nueva = `${cursoCard}${gh(curso ? 'Agregar otro medicamento a la receta' : 'Nueva receta')}
    <div class="search" style="margin-bottom:12px">${SVG.lupa}<input id="rxQ" type="search" placeholder="Buscar medicamento" value="${esc(S.rxQ)}" autocomplete="off"></div>
    ${top.length && !q ? `<div class="quick">${top.map(i => `<button data-act="rxPick" data-id="${esc(i.id)}">${nom(i)}</button>`).join('')}</div>` : ''}
    ${q ? `<div class="group pick" id="rxRes">${res.length ? res.map(i => { const dp = disponible(i.id, t); return `<button class="row tap" data-act="rxPick" data-id="${esc(i.id)}"><div class="grow"><div class="t">${nom(i)}</div><div class="s">${esc(i.pres)}${dp != null ? ` · ${dp} disponibles` : ''}</div></div>${SVG.chev}</button>`; }).join('') : '<div class="empty">Sin resultados</div>'}</div>` : '<div style="height:16px"></div>'}`;
  if (!cerrado && sel) nueva = `${cursoCard}${gh(curso ? 'Agregar otro medicamento a la receta' : 'Nueva receta')}
    <div class="group tight"><div class="row"><span class="sq pink">${SVG.pill}</span><div class="grow"><div class="t b">${nom(sel)}</div><div class="s">${esc(sel.pres)} · ${disp == null ? 'sin conteo' : `${disp} disponibles`}</div></div><button class="btn sm" data-act="rxCambiar">Cambiar</button></div></div>
    ${calculadoraHtml(sel)}
    <div class="group tight">
      <label class="row"><div class="grow t">Cantidad</div><input class="rin" id="rxCant" type="text" inputmode="numeric" value="${S.calc?.total ?? ''}" placeholder="0" aria-label="Cantidad a entregar"><span class="muted">${unidad(sel.pres)}</span></label>
      <div class="row rx-stock" id="rxStock">${rxStockHtml(sel, disp, S.calc?.total)}</div>
      <label class="row"><div class="grow t">N° de receta</div><input class="rin" id="rxRef" type="text" placeholder="Opcional" value="${esc(curso?.ref || '')}" aria-label="Número de receta o atención"></label>
    </div>
    ${S.calc?.usada ? gf(`Indicación: ${esc(calcTexto(S.calc, sel))}`) : ''}
    <div class="stack" style="margin-top:16px"><button class="btn primary big" data-act="rxAdd">${curso ? 'Agregar a la receta' : 'Agregar receta'}</button></div>`;

  main().innerHTML = `
    ${lt('Recetas', `Lo entregado en el ${TURNOS[t]}`)}
    <div class="seg">${segBtn('L')}${segBtn('N')}</div>
    ${cerrado ? `<div class="group"><div class="row"><span class="dot done">${SVG.check}</span><div class="grow"><div class="t">Turno entregado</div><div class="s">Por ${esc(cerrado.by)} a las ${fmtHora(cerrado.ts)}</div></div><button class="btn sm" data-act="reabrirT">Reabrir</button></div></div>` : ''}
    ${nueva}
    ${gh(`Recetas del ${TURNOS[t]}`, lista.length ? `${lista.length} · ${unidades} unid.` : '')}
    <div class="group">${lista.length ? lista.map(r => {
      const it = itemPorId(r.item);
      return `<div class="row rx"><div class="grow"><div class="t">${nom(it)}</div><div class="s">${fmtHora(r.ts)} · ${esc(primerNombre(r.by))}${r.ind ? ' · ' + esc(r.ind) : ''}${r.ref ? ' · N° ' + esc(r.ref) : ''}</div></div><span class="q">×${r.q}</span>${cerrado ? '' : `<button class="x" data-act="rxDel" data-id="${esc(r.id)}" aria-label="Eliminar receta">${SVG.x}</button>`}</div>`;
    }).join('') : '<div class="empty">Aún no hay recetas en este turno</div>'}</div>
    ${cerrado ? '' : `<div class="stack"><button class="btn big" data-act="entregar">Entregar el ${TURNOS[t]}</button></div>`}`;
}
// Stock en vivo al hacer una receta: «Disponible ahora 10 → quedarán 7»
function rxStockHtml(it, disp, cant) {
  const q = Number(String(cant ?? '').replace(',', '.')), u = unidad(it.pres);
  if (disp == null) return `<div class="grow s">Sin conteo de este turno: cuenta primero para que la receta descuente del stock.</div>`;
  const sa = stockAhora(it.id, S.turnoRx), origen = sa.fuente === 'contado' ? '' : ` · según ${sa.fuente}`;
  if (!(q > 0)) return `<div class="grow"><div class="t">Disponible ahora: <b>${disp}</b> ${esc(u)}</div><div class="s">Al agregar la receta se descuenta sola del stock${origen}.</div></div>`;
  const queda = disp - q;
  const cls = queda < 0 ? 'bad' : queda < it.stock ? 'low' : 'ok';
  const nota = queda < 0 ? `No alcanza: faltan ${-queda}` : queda < it.stock ? `Quedará bajo el stock ideal (${it.stock})` : 'Stock suficiente';
  return `<div class="grow"><div class="t">Disponible <b>${disp}</b> − receta <b>${q}</b> = quedarán <b class="${cls}-t">${Math.max(queda, 0)}</b> ${esc(u)}</div><div class="s"><span class="tag ${cls}">${nota}</span>${origen ? `<small class="muted"> ${esc(origen.slice(3))}</small>` : ''}</div></div>`;
}
/* Stock actual de un medicamento en un turno = último stock conocido − recetas del turno.
   Último stock conocido, en orden: lo contado al recibir el turno → lo que entregó el turno anterior → el stock ideal del botiquín.
   Así la receta SIEMPRE descuenta al instante, aunque ese medicamento aún no se haya contado. */
function stockAhora(id, turno) {
  const f = filaCompleta(S.fecha, id), it = itemPorId(id), rxL = f.rxL || 0, rxN = f.rxN || 0;
  let base, fuente;
  if (turno === 'L') {
    if (f.rl != null) { base = f.rl; fuente = 'contado'; }
    else if (f.prevEntN != null) { base = f.prevEntN; fuente = 'entregado por el Turno Noche'; }
    else { base = it.stock; fuente = 'stock ideal (sin contar)'; }
    return { n: base - rxL, base, fuente, rx: rxL };
  }
  if (f.rn != null) { base = f.rn; fuente = 'contado'; }
  else if (f.rl != null) { base = f.rl - rxL; fuente = 'entregado por el Turno Largo'; }
  else if (f.prevEntN != null) { base = f.prevEntN - rxL; fuente = 'último conteo'; }
  else { base = it.stock - rxL; fuente = 'stock ideal (sin contar)'; }
  return { n: base - rxN, base, fuente, rx: rxN };
}
function disponible(id, turno) { return stockAhora(id, turno).n; }

/* ---------- Calculadora de unidades por indicación ---------- */
const FRECS = [4, 6, 8, 12, 24];
const DURS = [[1, 'd'], [3, 'd'], [5, 'd'], [7, 'd'], [10, 'd'], [14, 'd'], [1, 'm'], [2, 'm'], [3, 'm']];
const UDUR = { d: ['día', 'días', 1], s: ['semana', 'semanas', 7], m: ['mes', 'meses', 30] };
function calcNuevo() { return { open: false, dosis: 1, cada: 8, dur: 3, u: 'd', total: null }; }
function calcTotal(c) {
  const dias = c.dur * UDUR[c.u][2];
  const tomas = Math.ceil(dias * 24 / c.cada);
  return { dias, tomas, total: Math.ceil(c.dosis * tomas) };
}
function calcTexto(c, sel) {
  const u = unidad(sel.pres), [s, p] = UDUR[c.u];
  return `${fmtQ(c.dosis)} ${u} c/${c.cada}h x ${c.dur} ${c.dur === 1 ? s : p}`;
}
function calculadoraHtml(sel) {
  const c = S.calc || (S.calc = calcNuevo());
  if (!c.open) return `<div class="group tight">${filaMenu('calcOpen', '', 'indigo', SVG.calc, 'Calcular por indicación', 'Ej: 1 comp cada 12 h por 2 meses')}</div>`;
  const r = calcTotal(c), disp = disponible(sel.id, S.turnoRx), u = unidad(sel.pres);
  const sobra = disp != null && r.total > disp;
  return `${gh('Calculadora', '<button class="btn plain sm" data-act="calcClose">Cerrar</button>')}
  <div class="group tight">
    <div class="row calc-row"><div class="lbl">Tomar por vez</div>
      <div class="row-flex"><div class="stepper"><button data-act="cDosis" data-d="-0.5" aria-label="Menos">−</button><input class="qty" id="cDosis" inputmode="decimal" value="${fmtQ(c.dosis)}" aria-label="Dosis por toma"><button data-act="cDosis" data-d="0.5" aria-label="Más">+</button></div><span class="muted">${u}</span></div></div>
    <div class="row calc-row"><div class="lbl">Cada</div>
      <div class="opts">${FRECS.map(v => `<button class="${c.cada === v ? 'on' : ''}" data-act="cSet" data-k="cada" data-v="${v}">${v} h</button>`).join('')}
        <span class="mini"><input id="cCada" inputmode="numeric" value="${FRECS.includes(c.cada) ? '' : c.cada}" placeholder="Otra" aria-label="Otra frecuencia en horas"><span class="muted">h</span></span></div></div>
    <div class="row calc-row"><div class="lbl">Durante</div>
      <div class="opts scroll">${DURS.map(([n, u2]) => `<button class="${c.dur === n && c.u === u2 ? 'on' : ''}" data-act="cDur" data-n="${n}" data-u="${u2}">${n} ${n === 1 ? UDUR[u2][0] : UDUR[u2][1]}</button>`).join('')}</div>
      <div class="mini" style="margin-top:10px"><input id="cDur" inputmode="numeric" value="${c.dur}" aria-label="Duración"><select id="cU" aria-label="Unidad de duración">${Object.entries(UDUR).map(([k, v]) => `<option value="${k}" ${c.u === k ? 'selected' : ''}>${v[1]}</option>`).join('')}</select></div></div>
    <div class="row calc-row"><div class="lbl">${esc(calcTexto(c, sel))} · ${r.tomas} tomas en ${pl(r.dias, 'día')}</div>
      <div class="row-flex"><div class="total">${r.total}<small>${u}</small></div><span class="spacer"></span>
        ${sobra && disp > 0 ? `<button class="btn sm" data-act="calcUsar" data-v="${disp}">Usar ${disp}</button>` : ''}
        <button class="btn sm primary" data-act="calcUsar" data-v="${r.total}">Usar ${r.total}</button></div>
      ${sobra ? `<div class="s bad-t" style="margin-top:6px;font-size:14px">Solo hay ${disp} disponibles en este turno</div>` : ''}</div>
  </div>`;
}

/* ---------- Vista: Cuadratura ---------- */
function vResumen() {
  const d = dia(S.fecha), rl = resumenConteo(S.fecha, 'rl'), rn = resumenConteo(S.fecha, 'rn');
  const rxL = [...d.rx.values()].filter(r => r.turno === 'L'), rxN = [...d.rx.values()].filter(r => r.turno === 'N');
  const sum = a => a.reduce((s, r) => s + r.q, 0);
  const nombreResp = (fecha, t) => dia(fecha).resp[t]?.name;
  const respL = nombreResp(S.fecha, 'L'), respNprev = nombreResp(addDays(S.fecha, -1), 'N');
  const bajo = (rn.contados ? rn : rl).bajo;
  const estado = (k, r) => d.close[k] ? (r.dif.length ? 'bad' : 'done') : r.contados ? 'wait' : '';
  const paso = (n, est, tt, ds) => `<div class="row ind"><span class="dot ${est}">${est === 'done' ? SVG.check : est === 'bad' ? SVG.excl : n}</span><div class="grow"><div class="t">${tt}</div><div class="s">${ds}</div></div></div>`;
  const quien = n => n ? esc(n) : '<span class="low-t">sin responsable</span>';
  const difs = (arr, cabEsp) => `<div class="group">${arr.map(x => `<div class="row"><div class="grow"><div class="t">${nom(x.it)}</div><div class="s">${cabEsp} ${x.esp} · hay ${x.v}</div></div><span class="v b bad-t">${sign(x.d)}</span></div>`).join('')}</div>`;
  main().innerHTML = `
    ${lt('Cuadratura', (s => s.charAt(0).toUpperCase() + s.slice(1))(fmtFecha(S.fecha, { weekday: 'long', day: 'numeric', month: 'long' })))}
    <div class="kpis">
      <div class="kpi ${rn.dif.length ? 'bad' : rn.contados ? 'ok' : ''}"><div class="l">Descuadres del Turno Largo</div><div class="v">${rn.dif.length}</div></div>
      <div class="kpi ${rl.dif.length ? 'bad' : rl.contados ? 'ok' : ''}"><div class="l">Faltantes de la noche anterior</div><div class="v">${rl.dif.length}</div></div>
      <div class="kpi ${bajo.length ? 'low' : ''}"><div class="l">Medicamentos por reponer</div><div class="v">${bajo.length}</div></div>
      <div class="kpi"><div class="l">Recetas del día · ${sum(rxL) + sum(rxN)} unid.</div><div class="v">${rxL.length + rxN.length}</div></div>
    </div>
    ${gh('Paso a paso')}
    <div class="group">
      ${paso(1, estado('rl', rl), 'Recibe Turno Largo', `${quien(respL)} · ${rl.contados} de ${rl.total} contados${rl.dif.length ? ` · <span class="bad-t">${pl(rl.dif.length, 'faltante')}</span>` : ''}${rl.repo.length ? ` · ${pl(rl.repo.length, 'repuesto')}` : ''}`)}
      ${paso(2, d.close.L ? 'done' : rxL.length ? 'wait' : '', 'Recetas Turno Largo', `${pl(rxL.length, 'receta')} · ${sum(rxL)} unid.${d.close.L ? ` · entregado ${fmtHora(d.close.L.ts)}` : ''}`)}
      ${paso(3, estado('rn', rn), 'Recibe Turno Noche', `${quien(nombreResp(S.fecha, 'N'))} · ${rn.contados} de ${rn.total} contados${rn.contados ? (rn.dif.length ? ` · <span class="bad-t">${pl(rn.dif.length, 'descuadre')}</span>` : ' · <span class="ok-t">cuadra</span>') : ''}`)}
      ${paso(4, d.close.N ? 'done' : rxN.length ? 'wait' : '', 'Recetas Turno Noche', `${pl(rxN.length, 'receta')} · ${sum(rxN)} unid.${d.close.N ? ` · entregado ${fmtHora(d.close.N.ts)}` : ''}`)}
    </div>
    ${rn.dif.length ? `${gh('Descuadre al recibir el Turno Noche')}${difs(rn.dif, 'Debía haber')}<div class="gf" style="margin:-20px 0 28px">Responsable: <b>Turno Largo</b> · ${quien(respL)}</div>` : ''}
    ${rl.dif.length ? `${gh('Faltantes al recibir el Turno Largo')}${difs(rl.dif, 'Entregó')}<div class="gf" style="margin:-20px 0 28px">Responsable: <b>Turno Noche anterior</b> · ${quien(respNprev)}</div>` : ''}
    ${bajo.length ? `${gh('Por reponer')}<div class="group">${bajo.map(x => `<div class="row"><div class="grow"><div class="t">${nom(x.it)}</div><div class="s">Hay ${x.v} de ${x.it.stock}</div></div><span class="v b">+${x.falta}</span></div>`).join('')}</div>` : ''}
    ${!d.tieneDatos ? '<div class="empty">Este día aún no tiene registros.</div>' : ''}
    <div class="group">${filaMenu('verPlanilla', '', 'blue', SVG.doc, 'Planilla completa', 'Para imprimir o descargar en Excel')}</div>`;
}

/* ---------- Vista: Planilla (igual al papel) ---------- */
function filasPlanilla() { return activos().map(it => ({ it, f: filaCompleta(S.fecha, it.id) })); }
function vPlanilla() {
  const d = dia(S.fecha); let ult = '';
  const filas = filasPlanilla().map(({ it, f }) => {
    const g = grupo(it.pres); let h = '';
    if (g !== ult) { h = `<tr class="grp-h"><td colspan="11">${g}</td></tr>`; ult = g; }
    const cell = (v, cls = '') => `<td class="n ${cls}">${n0(v)}</td>`;
    return h + `<tr><td class="num">${esc(it.cod)}</td><td class="nm">${esc(it.nom)}</td><td>${esc(it.pres)}</td><td class="n">${it.stock}</td>
      ${cell(f.rl, f.rl != null && f.rl < it.stock ? 'hl' : f.difL < 0 ? 'dif' : '')}${cell(f.rxL || (f.rl != null ? '' : null))}${cell(f.entD, 'calc')}
      ${cell(f.rn, f.difN ? 'dif' : f.rn != null && f.rn < it.stock ? 'hl' : '')}${cell(f.rxN || (f.rn != null ? '' : null))}${cell(f.entN, 'calc')}
      <td class="n" style="color:var(--red);font-weight:600">${f.difN ? sign(f.difN) : ''}</td></tr>`;
  }).join('');
  main().innerHTML = `
    <div class="no-print"><button class="back" data-act="volverResumen">${SVG.chevL}Cuadratura</button>
    ${lt('Planilla', `Turno Largo: ${esc(d.resp.L?.name || '—')} · Turno Noche: ${esc(d.resp.N?.name || '—')}`)}
    <div class="row-flex" style="margin-bottom:16px"><button class="btn sm primary" data-act="print">Imprimir</button><button class="btn sm" data-act="csv">Descargar Excel</button><span class="spacer"></span>
      <span class="muted" style="font-size:13px"><span class="tag low">amarillo</span> bajo stock · <span class="tag bad">rojo</span> descuadre</span></div></div>
    <div class="print-head"><h1>REGISTRO DE MEDICAMENTOS BOTIQUÍN ${esc((CFG.subtitulo || '').toUpperCase())}</h1>
      <div class="ph"><span>FECHA: <b>${fmtFecha(S.fecha, { day: '2-digit', month: '2-digit', year: 'numeric' })}</b></span><span>TURNO LARGO: <b>${esc(d.resp.L?.name || '')}</b></span><span>TURNO NOCHE: <b>${esc(d.resp.N?.name || '')}</b></span></div></div>
    <div class="tw"><table class="t planilla"><thead><tr><th>Código</th><th>Medicamento</th><th>Pres.</th><th class="n">Stock</th>
      <th class="n">Recibe Largo</th><th class="n">Receta</th><th class="n">Entrega día</th><th class="n">Recibe Noche</th><th class="n">Receta</th><th class="n">Entrega Noche</th><th class="n">Dif.</th></tr></thead>
      <tbody>${filas}</tbody></table></div>
    <div class="firmas"><div>Turno Largo</div><div>Turno Noche</div></div>`;
}
function exportarCsv() {
  const d = dia(S.fecha);
  const rows = [['Fecha', S.fecha], ['Turno Largo', d.resp.L?.name || ''], ['Turno Noche', d.resp.N?.name || ''], [],
    ['Código', 'Medicamento', 'Presentación', 'Stock', 'Recibe Largo', 'Receta día', 'Entrega día', 'Recibe Noche', 'Receta noche', 'Entrega Noche', 'Diferencia', 'Bajo stock']];
  for (const { it, f } of filasPlanilla()) {
    const act = f.rn ?? f.rl;
    rows.push([it.cod, it.nom, it.pres, it.stock, f.rl ?? '', f.rxL || '', f.entD ?? '', f.rn ?? '', f.rxN || '', f.entN ?? '', f.difN || '', act != null && act < it.stock ? 'SÍ' : '']);
  }
  rows.push([], ['Recetas'], ['Hora', 'Turno', 'Medicamento', 'Cantidad', 'Indicación', 'N° receta', 'Registró']);
  for (const r of [...d.rx.values()].sort((a, b) => a.ts - b.ts)) rows.push([fmtHora(r.ts), TURNOS[r.turno], itemPorId(r.item).nom, r.q, r.ind, r.ref, r.by]);
  const csv = '﻿' + rows.map(r => r.map(c => { c = String(c ?? ''); return /[;"\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c; }).join(';')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = `botiquin_${S.fecha}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/* ---------- Vista: Más ---------- */
function vMas() {
  const sub = S.masSub;
  if (sub === 'log') return vLog();
  if (sub === 'hist') return vHist();
  if (sub === 'cat') return vCatalogo();
  if (sub === 'pers') return vPersonal();
  if (sub === 'ingresos') return vIngresos();
  if (sub === 'maestro') return vMaestro();
  if (sub === 'ctrl') return vControlados();
  if (sub === 'bio') return vBio();
  if (sub === 'recup') return vRecup();
  if (sub === 'clave') return vClave();
  if (sub === 'instalar') { S.masSub = null; instalarApp(); }
  if (sub === 'ajustes') return vAjustes();
  if (sub === 'dosis') return vDosis();
  if (sub === 'proto') return typeof vProto === 'function' ? vProto() : null;
  const m = (k, color, icon, t, s) => filaMenu('sub', `data-sub="${k}"`, color, icon, t, s);
  main().innerHTML = `
    ${lt('Más')}
    <div class="group"><div class="row"><span class="av" style="width:48px;height:48px;font-size:18px">${esc(iniciales(S.user))}</span>
      <div class="grow"><div class="t b">${esc(S.user)}</div><div class="s">${REMOTE ? 'Conectado al equipo' : 'Modo demostración'}</div></div>
      <button class="btn sm" data-act="salir">Cambiar</button></div></div>
    ${gh('Registros')}
    <div class="group">
      ${m('planilla', 'blue', SVG.doc, 'Planilla del día', 'Imprimir o descargar en Excel')}
      ${m('hist', 'red', SVG.cal, 'Días anteriores')}
      ${m('log', 'gray', SVG.list, 'Actividad', 'Quién hizo qué y a qué hora')}
    </div>
    ${gh('Herramientas')}
    <div class="group">${m('dosis', 'teal', SVG.calc, 'Calculadora de dosis', 'Dosis, ml de la ampolla, dilución, goteo · adulto y niño')}</div>
    ${gh('Emergencias')}
    <div class="group">${filaMenu('sub', 'data-sub="proto" data-pr="inicio"', 'red', SVG.heart, 'Protocolos de emergencia', 'RCP adulto y niño · arritmias · atragantamiento · shock')}</div>
    ${gh('Encargados')}
    <div class="group">
      ${m('cat', 'green', SVG.pill, 'Medicamentos', `${activos().length} en la lista`)}
    </div>
    ${gh('Mi acceso')}
    <div class="group">
      ${m('bio', 'green', SVG.finger, 'Entrar con huella o cara', LS.get('bio', null) ? 'Activado en este equipo' : 'Opcional, para no escribir la clave')}
      ${m('recup', 'blue', SVG.mail, 'Correo para recuperar la clave', 'Opcional, por si la olvidas')}
      ${m('clave', 'gray', SVG.lock, 'Cambiar mi clave', 'Solo la tuya, no la de los demás')}
      ${esInstalada() ? '' : m('instalar', 'teal', SVG.down, 'Instalar en el celular', 'Queda como app con ícono')}
    </div>
    ${esDuenoControlados() ? `<div class="group">${m('ctrl', 'red', SVG.box, 'Medicamentos controlados', 'Caja fuerte · solo tú')}</div>` : ''}
    <div class="group">${m('maestro', 'indigo', SVG.lock, 'Administración maestra', S.maestro ? 'Abierta en este equipo' : 'Solo el administrador')}</div>
    <div class="group">${m('ajustes', 'gray', SVG.gear, 'Ajustes', REMOTE ? 'Horario de turnos y conexión' : 'Modo demostración')}</div>
    <p class="gf" style="text-align:center">Botiquín Urgencia ${VERSION}</p>`;
}
const volver = (t, sub = '') => `<button class="back" data-act="sub" data-sub="">${SVG.chevL}Más</button>${lt(t, sub)}`;
/* =====================================================================
   Calculadora de dosis (2.6.0)
   Los datos (dosis, diluciones, fuentes) viven en el servidor: acción «dosis».
   Los datos del paciente NO se guardan: quedan solo en memoria.
   ===================================================================== */
const DZ_ORIG = { b: 'Botiquín', c: 'Carro de paro', k: 'Caja fuerte' };
const DZ_MASA = { g: 1e6, mg: 1e3, mcg: 1 };
const dzEsMasa = u => Object.prototype.hasOwnProperty.call(DZ_MASA, u);
const dzUniSel = (k, v) => `<select class="dz-sel" data-k="${k}" aria-label="Unidad">${['g', 'mg', 'mcg'].map(u => `<option value="${u}" ${v === u ? 'selected' : ''}>${u === 'mcg' ? 'gammas (mcg)' : u}</option>`).join('')}</select>`;
const dzGam = du => /^mcg/.test(du) ? `${du} (gammas)` : du;
const dzIU = x => dzEsMasa(x.u) ? (S.dz.iu || x.u) : x.u;
/* muestra una cantidad en la unidad del medicamento y su equivalencia (1.000 mg = 1 g) */
function dzM(n, u, du) {
  let t = `${dzF(n, 3)} ${u}`;
  if (du && du !== u && dzEsMasa(u) && dzEsMasa(du)) t += ` = ${dzF(n * DZ_MASA[u] / DZ_MASA[du], 4)} ${du}`;
  else if (u === 'mg' && n >= 1000) t += ` (${dzF(n / 1000, 3)} g)`;
  return t;
}
function dzC(n, u) {   // cantidad corta para leer de un vistazo
  if (u === 'mg' && n >= 1000) return `${dzF(n / 1000, 3)} g`;
  if (u === 'comp') return `${dzF(n, 2)} ${n === 1 ? 'comprimido' : 'comprimidos'}`;
  return `${dzF(n, 3)} ${u}`;
}
const DZ_DU = ['mcg/kg/min', 'mcg/min', 'mg/min', 'mg/h', 'mg/kg/h', 'mcg/kg/h', 'UI/h', 'UI/kg/h', 'mEq/h'];
const DZ_DEMO = [{ n: 'Paracetamol EV (ejemplo)', p: '1 g / 100 ml frasco', u: 'mg', a: 1000, v: 100, o: 'b', g: 'Ejemplo de demostración', ver: 0, max1: 1000, maxDia: 4000, maxKg: 15,
  d: [['Dolor / fiebre', '> 50 kg: 1 g cada 6 h · ≤ 50 kg: 15 mg/kg']], dil: 'Pasar en 15 min.', f: [], ped: { kg: [15, 15], tope: 1000, ver: 0, txt: '15 mg/kg cada 6 h' } }];
const dzNum = v => { const s = String(v ?? '').replace(',', '.').trim(); if (!s) return null; const n = Number(s); return isFinite(n) ? n : null; };
const dzF = (n, d = 2) => n == null || !isFinite(n) ? '—' : n.toLocaleString('es-CL', { maximumFractionDigits: d });
const dzTxt = n => n == null ? '' : String(n).replace('.', ',');
function dzEstado() {
  return S.dz || (S.dz = { tab: 'med', ped: false, q: '', filtro: '', sel: null, peso: '', talla: '', edad: '', sexo: 'H', crea: '',
    dosis: '', porKg: false, fr: '', du: '', cu: '', iu: '', dsol: '', dml: '', dmin: '', isol: '', ca: '', cv: '', id: '', ia: '', iv: '', vol: '', t: '', tu: 'min', got: 20, ga: '', gu: 'mg', gv: '', gd: '', gdu: 'mcg/kg/min' });
}
const dzSelX = () => S.dz && S.dz.sel && (S.dosis || []).find(e => e.n === S.dz.sel);
const dzTags = x => x.o.split('').filter(c => DZ_ORIG[c] && (c !== 'k' || esDuenoControlados()))
  .map(c => `<span class="tag ${c === 'c' ? 'bad' : c === 'k' ? 'low' : 'info'} dz-tag">${DZ_ORIG[c]}</span>`).join('');
const dzIn = (k, ph = '', w = '') => `<input class="rin dz-n" data-k="${k}" inputmode="decimal" value="${esc(S.dz[k] ?? '')}" placeholder="${ph}" aria-label="${k}"${w ? ` style="width:${w}"` : ''}>`;
const dzSeg = (k, opts) => `<div class="seg dz-seg">${opts.map(([v, t]) => `<button data-act="dzSet" data-k="${k}" data-v="${v}" class="${String(S.dz[k]) === String(v) ? 'on' : ''}">${t}</button>`).join('')}</div>`;
const dzAlertas = av => av.map(([c, t]) => `<div class="dz-alerta ${c}">${c === 'bad' ? '⚠ ' : ''}${esc(t)}</div>`).join('');

async function vDosis() {
  const z = dzEstado();
  if (!S.dosis || S.dosisDe !== S.user) {
    main().innerHTML = volver('Calculadora de dosis') + '<div class="group"><div class="empty">Cargando medicamentos…</div></div>';
    try { S.dosis = (await api('dosis')).items || []; } catch (e) { S.dosis = []; toast(e.message, 4000); }
    S.dosisDe = S.user;
    if (S.view === 'mas' && S.masSub === 'dosis') vDosis();
    return;
  }
  const tabs = [['med', 'Medicamentos'], ['got', 'Goteo'], ['pac', 'Paciente']];
  const cuerpo = z.tab === 'got' ? dzGoteoHtml() : z.tab === 'pac' ? dzPacHtml() : dzSelX() ? dzFichaHtml(dzSelX()) : dzListaHtml();
  main().innerHTML = volver('Calculadora de dosis', 'Botiquín, carro de paro' + (esDuenoControlados() ? ' y caja fuerte' : '')) + `
    <div class="dz-guia" role="note"><b>⚠ Esta calculadora es solo una guía.</b> Confirma siempre la dosis con el médico.</div>
    <div class="seg">${tabs.map(([k, t]) => `<button data-act="dzSet" data-k="tab" data-v="${k}" class="${z.tab === k ? 'on' : ''}">${t}</button>`).join('')}</div>
    <div class="group tight"><button class="row tap dz-modo ${z.ped ? 'on' : ''}" data-act="dzPed"><div class="grow"><div class="t b">${z.ped ? 'Modo pediátrico ACTIVADO' : 'Modo pediátrico'}</div><div class="s">${z.ped ? 'Dosis por kilo con tope máximo · toca para volver a adulto' : 'Toca para calcular dosis de niños por kilo'}</div></div><span class="dz-sw ${z.ped ? 'on' : ''}"></span></button></div>
    
    <div id="dz">${cuerpo}</div>`;
}

/* ---------- Lista con buscador ---------- */
function dzLista() {
  const z = S.dz, q = normNombre(z.q), dueno = esDuenoControlados();
  return (S.dosis || []).filter(x => (dueno || /[bc]/.test(x.o)) && (!z.filtro || x.o.includes(z.filtro)) && (!q || normNombre(`${x.n} ${x.p} ${x.g}`).includes(q)));
}
function dzListaHtml() {
  const z = S.dz, chips = [['', 'Todos'], ['b', 'Botiquín'], ['c', 'Carro de paro']].concat(esDuenoControlados() ? [['k', 'Caja fuerte']] : []);
  return `<div class="search" style="margin-bottom:10px">${SVG.lupa}<input id="dzQ" type="search" placeholder="Buscar medicamento" value="${esc(z.q)}" autocomplete="off"><button class="dz-x" data-act="dzLimpiarQ" aria-label="Borrar búsqueda">${SVG.x}</button></div>
    <div class="opts scroll dz-chips">${chips.map(([k, t]) => `<button class="${z.filtro === k ? 'on' : ''}" data-act="dzSet" data-k="filtro" data-v="${k}">${t}</button>`).join('')}</div>
    <div id="dzLista">${dzListaItems()}</div>`;
}
function dzListaItems() {
  const l = dzLista(), z = S.dz;
  if (!(S.dosis || []).length) return `<div class="group"><div class="empty">No se pudieron cargar los medicamentos.</div><div class="stack"><button class="btn" data-act="dzRecargar">Reintentar</button></div></div>`;
  if (!l.length) return '<div class="group"><div class="empty">No se encontró. Prueba con otra palabra.</div></div>';
  const grupos = {}; l.forEach(x => (grupos[x.g] = grupos[x.g] || []).push(x));
  return Object.entries(grupos).map(([g, xs]) => gh(esc(g)) + `<div class="group">${xs.map(x => {
    const sub = z.ped ? (x.ped ? (x.ped.no ? '<span class="bad-t">No usar en niños</span>' : 'Tiene dosis pediátrica') : '<span class="muted">Sin dosis pediátrica de referencia</span>') : esc(x.p);
    return `<button class="row tap" data-act="dzSel" data-n="${esc(x.n)}"><div class="grow"><div class="t">${esc(x.n)}</div><div class="s">${sub}</div></div>${dzTags(x)}${SVG.chev}</button>`;
  }).join('')}</div>`).join('');
}

/* ---------- Ficha del medicamento: primero el cálculo, después la información ---------- */
function dzFichaHtml(x) {
  const z = S.dz, P = x.ped;
  const link = ([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`;
  const sec = (t, v, cls = '') => v ? `<div class="row dz-sec ${cls}"><div class="grow"><div class="dz-k">${t}</div><div class="dz-v">${esc(v)}</div></div></div>` : '';
  const verif = (ver, f) => `<div class="row dz-sec"><div class="grow">${ver ? '<span class="tag ok">✓ Dosis confirmada con la fuente</span>' : '<span class="tag low">Dosis de referencia: revisa la ficha técnica</span>'}${(f || []).length ? `<div class="s dz-f">Fuente: ${f.map(link).join(' · ')}</div>` : ''}</div></div>`;
  let dosisHtml, aviso = '';
  if (z.ped) {
    dosisHtml = P ? sec(P.no ? '⚠ En niños' : 'Dosis pediátrica', P.txt, P.no ? 'dz-no' : 'dz-pedsec') + verif(P.ver, P.f || x.f) : '';
    if (!P) aviso = dzVeredicto('max', 'Sin dosis pediátrica de referencia', 'No calcular: consultar al médico.');
    else if (P.no) aviso = dzVeredicto('max', 'No usar en niños', P.txt);
  } else dosisHtml = x.d.map(([i, t]) => sec(esc(i), t)).join('') + verif(x.ver, x.f);
  const calc = x.a == null || x.soloInf ? '' : z.ped ? (P && P.kg && !P.no ? dzCalcHtml(x) : '') : dzCalcHtml(x);
  const inf = z.ped ? (P && P.inf && x.inf ? dzInfHtml(x) : '') : (x.inf ? dzInfHtml(x) : '');
  const sinCalc = !calc && !inf && !aviso ? `<div class="dz-alerta mute">Este producto no lleva cálculo de dosis: revisa abajo cómo se usa.</div>` : '';
  return `<div class="dz-top"><button class="btn plain sm dz-volver" data-act="dzSel" data-n="">${SVG.chevL}Todos</button><button class="btn sm dz-nueva" data-act="dzNueva">${SVG.lupa}Borrar y nueva búsqueda</button></div>
    <div class="group"><div class="row"><div class="grow"><div class="t b dz-nom">${esc(x.n)}</div><div class="s">${esc(x.p)}</div><div class="dz-tags">${dzTags(x)}${z.ped ? '<span class="tag low dz-tag">Modo niño</span>' : ''}</div></div></div></div>
    ${aviso}${sinCalc}${calc}${inf}
    ${gh('Indicaciones, dilución y precauciones')}
    <div class="group">${dosisHtml}${sec('Dilución y administración', x.dil)}${sec('Riñón', x.renal)}${sec('Precauciones', x.ojo)}</div>
    <div class="dz-guia dz-guia-s">⚠ Solo una guía: confirma siempre la dosis con el médico.</div>
    <div class="stack dz-fin"><button class="btn" data-act="dzNueva">${SVG.lupa}Borrar y hacer nueva búsqueda</button></div>`;
}

/* ---------- Modelo de alertas (como las bombas inteligentes · ISMP) ----------
   mínimo habitual → habitual → MÁXIMO. Bajo el mínimo: amarillo. Sobre lo habitual: naranja (confirmar).
   Sobre el MÁXIMO: rojo (no administrar). Número que calza con otra unidad: «¿error de unidad?». */
function dzModelo(x, peso) {
  const z = S.dz, P = x.ped;
  if (z.ped) {
    if (!P || !P.kg) return null;
    const lo = peso > 0 ? Math.max(P.kg[0] * peso, P.minAbs || 0) : null;
    let mx = peso > 0 ? P.kg[1] * peso : null, topado = false;
    if (mx != null && P.tope != null && P.tope < mx) { mx = P.tope; topado = true; }
    return { lo: lo != null && mx != null ? Math.min(lo, mx) : lo, hab: mx, max: mx, kgTxt: [P.kg[0], P.kg[1]], tope: P.tope, topado, dia: [null, null], necesitaPeso: true };
  }
  const r = x.r || [x.min1 ?? null, x.hab1 ?? x.max1 ?? null, x.max1 ?? null];
  let k = x.rKg || (x.maxKg != null ? [null, null, x.maxKg] : null);
  if (k && x.kgHasta && peso > x.kgHasta) k = null;   // p. ej. paracetamol: por kilo solo hasta 50 kg
  const usa = (i) => k && k[i] != null && peso > 0 ? k[i] * peso : r[i];
  const lo = usa(0), hab = usa(1);
  let max = [r[2], k && k[2] != null && peso > 0 ? k[2] * peso : null, x.tope].filter(v => v != null);
  max = max.length ? Math.min(...max) : null;
  const dia = x.dia || [null, x.maxDia ?? null];
  const h2 = hab != null && max != null ? Math.min(hab, max) : (hab ?? max);
  return { lo: lo != null && h2 != null ? Math.min(lo, h2) : lo, hab: h2, max, k, r, dia, necesitaPeso: !!(k && r.every(v => v == null)) };
}
const DZ_NIV = {
  ok: ['✓', 'Dosis correcta'],
  bajo: ['⚠', 'Dosis baja'],
  alto: ['⚠', 'Dosis alta'],
  max: ['⛔', 'No administrar'],
  unidad: ['⛔', '¿Te equivocaste de unidad?'],
  sin: ['ⓘ', 'Sin rango de referencia'],
  peso: ['⚠', 'Falta el peso']
};
function dzVeredicto(niv, titulo, sub, extra = '') {
  const [ic, t] = DZ_NIV[niv];
  return `<div class="dz-ver dz-ver-${niv}" role="status"><div class="dz-ver-t"><span class="dz-ver-i">${ic}</span>${esc(titulo || t)}</div>${sub ? `<div class="dz-ver-s">${esc(sub)}</div>` : ''}${extra}</div>`;
}
function dzEvaluar(x, tot, peso) {
  const z = S.dz, m = dzModelo(x, peso), u = x.u, du = dzEsMasa(u) ? (z.du || u) : u, e = Math.max(tot * 1e-5, 1e-9), mot = [];
  if (!m) return { niv: 'sin', mot };
  if (m.necesitaPeso && !(peso > 0)) return { niv: 'peso', sub: 'Esta dosis se revisa por kilo: escribe el peso del paciente (más abajo).', mot };
  const q = v => du !== u && dzEsMasa(du) ? dzC(v * DZ_MASA[u] / DZ_MASA[du], du) : dzC(v, u);
  // 1) ¿error de unidad? (mg ↔ g, mcg ↔ mg): el número calza con el rango si fuera la otra unidad
  if (dzEsMasa(u)) {
    const ref = m.lo ?? m.hab ?? m.max, tope = m.max ?? m.hab;
    if (ref && tope) {
      const paso = { mcg: ['mg', null], mg: ['g', 'mcg'], g: [null, 'mg'] }[du];
      if (tot < ref * 0.5 && paso[0] && tot * 1000 >= ref * 0.5 && tot * 1000 <= tope * 1.01)
        return { niv: 'unidad', sub: `Escribiste ${dzF(dzNum(z.dosis), 3)} ${du}. Es muy poco para este medicamento. ¿Quisiste decir ${dzF(dzNum(z.dosis), 3)} ${paso[0] === 'mcg' ? 'gammas' : paso[0] === 'g' ? 'g (gramos)' : paso[0]}?`, cambio: paso[0], mot };
      if (tot > tope * 2 && paso[1] && tot / 1000 >= ref * 0.5 && tot / 1000 <= tope * 1.01)
        return { niv: 'unidad', sub: `Escribiste ${dzF(dzNum(z.dosis), 3)} ${du}. Es muchísimo para este medicamento. ¿Quisiste decir ${dzF(dzNum(z.dosis), 3)} ${paso[1] === 'mcg' ? 'gammas (mcg)' : paso[1]}?`, cambio: paso[1], mot };
    }
  }
  // 2) ¿escribió la dosis total donde se pedía «por kilo»?
  const d0 = dzNum(z.dosis), porKg = z.ped || z.porKg;
  if (porKg && peso > 1 && m.max != null && tot > m.max + e) {
    const tot2 = d0 * (dzEsMasa(u) ? DZ_MASA[du] / DZ_MASA[u] : 1);
    if (tot2 <= m.max + e && tot2 >= (m.lo ?? 0) * 0.5)
      return { niv: 'unidad', titulo: '¿Escribiste la dosis total?', sub: `Aquí va la dosis POR KILO: ${dzF(d0, 3)} ${du}/kg × ${dzF(peso, 1)} kg = ${q(tot)}, que pasa el máximo. Si ${dzF(d0, 3)} ${du} es el total, equivale a ${dzF(d0 / peso, 3)} ${du}/kg.`, porKgA: String(+(d0 / peso).toPrecision(6)).replace(".", ","), mot };
  }
  let niv = 'ok';
  const sube = n => { const o = ['ok', 'bajo', 'alto', 'max']; if (o.indexOf(n) > o.indexOf(niv)) niv = n; };
  if (m.max != null && tot > m.max + e) { sube('max'); mot.push(m.topado ? `Tope por dosis ${q(m.max)}: no pasar aunque el peso dé más` : `Máximo por dosis: ${q(m.max)}${z.ped ? ` (${dzTxt(m.kgTxt[1])} ${u}/kg)` : ''}`); }
  else if (m.hab != null && tot > m.hab + e) { sube('alto'); mot.push(`Lo habitual es hasta ${q(m.hab)} por dosis${m.max != null ? `; el máximo es ${q(m.max)}` : ''}`); if (x.habTxt) mot.push(x.habTxt); }
  if (m.lo != null && tot < m.lo - e) { sube('bajo'); mot.push(x.minTxt || `Lo habitual es desde ${q(m.lo)} por dosis`); }
  // por día
  const fr = Number(z.fr) || 0, veces = fr ? 24 / fr : 1, alDia = tot * veces;
  if (m.dia[1] != null && alDia > m.dia[1] + e) { sube('max'); mot.push(fr ? `Cada ${fr} h son ${dzF(veces, 1)} dosis = ${q(alDia)} al día: pasa el máximo de ${q(m.dia[1])} al día` : `Esta sola dosis pasa el máximo de ${q(m.dia[1])} al día`); }
  else if (fr && m.dia[0] != null && alDia > m.dia[0] + e) { sube('alto'); mot.push(`Cada ${fr} h son ${q(alDia)} al día: sobre lo habitual (${q(m.dia[0])} al día)`); }
  // pacientes mayores o de bajo peso
  if (!z.ped && x.mayor && ((dzNum(z.edad) || 0) >= 65 || (peso > 0 && peso < 50)) && tot > x.mayor + e) { sube('max'); mot.push(`En ≥ 65 años o < 50 kg la dosis es ${q(x.mayor)}`); }
  if (!z.ped && x.imMax != null && tot > x.imMax + e) mot.push(`Si es IM (anafilaxia), la dosis es ${q(x.imMax)}`);
  if (!z.ped && x.pesoIdeal) { const pc = dzPaciente(); if (pc.ajustado) mot.push(`Paciente con sobrepeso: calcula con el peso ajustado ${dzF(pc.ajustado, 1)} kg (pestaña Paciente)`); }
  return { niv, mot, m, alDia, fr, veces };
}
/* Texto del rango, siempre visible bajo la dosis */
function dzRangoTxt(x, peso) {
  const z = S.dz, m = dzModelo(x, peso), u = x.u, du = dzEsMasa(u) ? (z.du || u) : u;
  const q = v => du !== u && dzEsMasa(du) ? dzC(v * DZ_MASA[u] / DZ_MASA[du], du) : dzC(v, u);
  if (!m) return '';
  const p = [];
  if (z.ped) {
    p.push(`${m.kgTxt[0] === m.kgTxt[1] ? dzTxt(m.kgTxt[1]) : dzTxt(m.kgTxt[0]) + '–' + dzTxt(m.kgTxt[1])} ${u}/kg por dosis`);
    if (peso > 0) p.push(`Para ${dzF(peso, 1)} kg: ${Math.abs(m.lo - m.max) < 1e-9 ? q(m.max) : q(m.lo) + ' a ' + q(m.max)}`);
    if (m.tope != null) p.push(`Nunca más de ${q(m.tope)} por dosis`);
  } else {
    const k = m.k;
    if (k && (k[0] != null || k[1] != null)) p.push(`Habitual: ${k[0] != null ? dzTxt(k[0]) + '–' : 'hasta '}${dzTxt(k[1] ?? k[2])} ${u}/kg${peso > 0 ? ` (para ${dzF(peso, 1)} kg: ${m.lo != null ? q(m.lo) + ' a ' : 'hasta '}${q(m.hab)})` : ''}`);
    else if (m.hab != null) p.push(`Habitual: ${m.lo != null && m.lo < m.hab ? q(m.lo) + ' a ' : 'hasta '}${q(m.hab)} por dosis`);
    if (m.max != null && (m.hab == null || m.max > m.hab + 1e-9)) p.push(`Máximo: ${q(m.max)}${k && k[2] != null ? ` (${dzTxt(k[2])} ${u}/kg)` : ''}`);
    if (m.dia[0] != null || m.dia[1] != null) p.push(`Al día: hasta ${q(m.dia[0] ?? m.dia[1])}${m.dia[1] != null && m.dia[0] != null && m.dia[1] > m.dia[0] ? ` (máximo ${q(m.dia[1])})` : ''}`);
  }
  return p.length ? `<div class="dz-rango"><b>Dosis de referencia</b><br>${p.map(esc).join('<br>')}</div>` : '';
}
/* Barra: zona amarilla (baja) · verde (habitual) · naranja (sobre lo habitual) · roja (sobre el máximo) */
function dzBarra(m, tot) {
  if (!m || (m.max == null && m.hab == null)) return '';
  const fin = Math.max((m.max ?? m.hab) * 1.35, tot * 1.05), pc = v => Math.max(0, Math.min(100, v / fin * 100));
  const lo = m.lo ?? 0, hab = m.hab ?? m.max, max = m.max ?? hab * 1.35;
  const seg = (a, b, c) => b > a ? `<span class="dz-b-${c}" style="left:${pc(a)}%;width:${pc(b) - pc(a)}%"></span>` : '';
  return `<div class="dz-barra" aria-hidden="true">${seg(0, lo, 'bajo')}${seg(lo, hab, 'ok')}${seg(hab, max, 'alto')}${seg(max, fin, 'max')}<i style="left:${pc(tot)}%"></i></div><div class="dz-ley"><span><em class="dz-b-bajo"></em>baja</span><span><em class="dz-b-ok"></em>habitual</span><span><em class="dz-b-alto"></em>alta</span><span><em class="dz-b-max"></em>pasa el máximo</span></div>`;
}

/* ---------- Cálculo de dosis → ml / ampollas / comprimidos ---------- */
function dzChips(x) {
  const z = S.dz, m = dzModelo(x, dzNum(z.peso)), out = [];
  if (z.ped) return x.ped?.kg ? [...new Set(x.ped.kg)].map(v => `<button data-act="dzUsar" data-v="${dzTxt(v)}">${dzTxt(v)} ${esc(x.u)}/kg</button>`).join('') : '';
  const k = x.rKg, r = x.r || [];
  if (k && k[0] != null) [...new Set([k[0], k[1]].filter(v => v != null))].forEach(v => out.push(`<button data-act="dzUsarD" data-v="${dzTxt(v)}" data-kg="1">${dzTxt(v)} ${esc(x.u)}/kg</button>`));
  else [...new Set([r[0], r[1]].filter(v => v != null))].forEach(v => out.push(`<button data-act="dzUsarD" data-v="${dzTxt(v)}">${esc(dzC(v, x.u))}</button>`));
  return out.join('');
}
function dzCalcHtml(x) {
  const z = S.dz, iny = x.v != null, kgFijo = z.ped, masa = dzEsMasa(x.u), du = masa ? (z.du || x.u) : x.u, peso = dzNum(z.peso);
  const m = dzModelo(x, peso), conDia = !z.ped && m && (m.dia[0] != null || m.dia[1] != null);
  const unidades = masa ? `<div class="seg dz-seg dz-uni">${['g', 'mg', 'mcg'].map(v => `<button data-act="dzSet" data-k="du" data-v="${v}" class="${du === v ? 'on' : ''}">${v === 'g' ? 'gramos' : v === 'mcg' ? 'gammas (mcg)' : v}</button>`).join('')}</div>` : `<span class="muted">${esc(x.u === 'comp' ? 'comprimidos' : x.u)}</span>`;
  const chips = dzChips(x);
  const pesoRow = `<div class="row calc-row"><div class="lbl">${z.ped ? '<b>1.</b> Peso del niño (obligatorio)' : 'Peso del paciente <span class="muted">(si la dosis es por kilo)</span>'}</div><div class="row-flex dz-in">${dzIn('peso', '—')}<span class="muted">kg</span>${z.ped ? '' : `<span class="muted">· edad</span>${dzIn('edad', '—', '64px')}<span class="muted">años</span>`}</div></div>`;
  return gh(z.ped ? 'Calcular dosis del niño' : 'Calcular dosis') + `<div class="group dz-calc">
    ${z.ped ? pesoRow : ''}
    <div class="row calc-row"><div class="lbl">${z.ped ? '<b>2.</b> ' : ''}Dosis indicada</div><div class="row-flex dz-in">${dzIn('dosis', '0')}${unidades}${kgFijo ? '<span class="muted">por kg</span>' : ''}</div>
      ${kgFijo ? '' : `<div class="seg dz-seg dz-kg"><button data-act="dzSet" data-k="porKg" data-v="" class="${z.porKg ? '' : 'on'}">Dosis total</button><button data-act="dzSet" data-k="porKg" data-v="1" class="${z.porKg ? 'on' : ''}">Por kilo (${esc(du)}/kg)</button></div>`}
      ${chips ? `<div class="opts dz-chips2"><span class="muted">Rápido:</span>${chips}</div>` : ''}</div>
    ${iny ? dzPreHtml(x) : ''}
    <div class="row calc-row dz-res" id="dzRes">${dzCalcRes(x)}</div>
    <div class="row calc-row"><div class="grow" id="dzRango">${dzRangoTxt(x, peso)}</div></div>
    ${conDia ? `<div class="row calc-row"><div class="lbl">¿Cada cuántas horas? <span class="muted">Revisa el total del día</span></div>${dzSeg('fr', [['', 'Una vez'], ['4', '4 h'], ['6', '6 h'], ['8', '8 h'], ['12', '12 h'], ['24', '24 h']])}</div>` : ''}
    ${z.ped ? '' : pesoRow}
    ${iny ? dzAmpHtml(x) : ''}
    ${iny ? dzDilHtml(x) : ''}
  </div>`;
}
function dzAmpHtml(x) {
  const z = S.dz, masa = dzEsMasa(x.u), polvo = dzPolvo(x), cambiada = z.ampEdit || dzNum(z.ca) !== x.a || (!polvo && dzNum(z.cv) !== x.v) || (z.cu && z.cu !== x.u);
  const campos = `<div class="row-flex dz-in" style="margin-top:8px">${dzIn('ca')}${masa ? dzUniSel('cu', z.cu || x.u) : `<span class="muted">${esc(x.u)}</span>`}<span class="muted">en</span>${dzIn('cv')}<span class="muted">ml</span></div>`;
  if (polvo) return `<div class="row calc-row"><div class="lbl">${polvo ? 'Frasco' : 'Ampolla'} del botiquín</div><div class="dz-amp"><b>${esc(x.p)}</b></div>
    <div class="row-flex dz-in" style="margin-top:8px"><span class="muted">Lo disuelvo con</span>${dzIn('cv', 'ml', '70px')}<span class="muted">ml de agua</span></div>
    ${dzNum(z.cv) !== x.v ? `<div class="s">Recomendado: ${dzTxt(x.v)} ml. Si usas otra cantidad, los ml a sacar cambian.</div>` : ''}</div>`;
  return `<div class="row calc-row"><div class="lbl">Ampolla del botiquín</div><div class="dz-amp"><b>${esc(x.p)}</b>
    ${cambiada ? `<button class="btn sm" data-act="dzAmpVolver">Volver a la del botiquín</button>` : `<button class="btn sm" data-act="dzSet" data-k="ampEdit" data-v="1">¿Tu ampolla es otra?</button>`}</div>
    ${cambiada ? `<div class="s bad-t">Estás usando otra ampolla: revisa los números.</div>${campos}` : ''}</div>`;
}
function dzCalcRes(x) {
  const z = S.dz, peso = dzNum(z.peso), porKg = z.ped || z.porKg, u = x.u, iny = x.v != null, masa = dzEsMasa(u);
  const du = masa ? (z.du || u) : u, cu = masa ? (z.cu || u) : u, d0 = dzNum(z.dosis);
  const d = d0 == null ? null : d0 * (masa ? DZ_MASA[du] / DZ_MASA[u] : 1);
  const ca = iny ? (dzNum(z.ca) || 0) * (masa ? DZ_MASA[cu] / DZ_MASA[u] : 1) : x.a, cv = iny ? dzNum(z.cv) : null;
  const espera = t => `<div class="grow dz-espera">${t}</div>`;
  if (z.ped && !(peso > 0)) return espera('Escribe el <b>peso del niño</b> (arriba) para calcular.');
  if (!(d > 0)) return espera(`Escribe la <b>dosis indicada</b> y aquí verás ${iny ? 'cuántos ml sacar de la ampolla, cómo diluirlo' : 'cuánto dar'} y si la dosis está bien.`);
  if (porKg && !(peso > 0)) return espera('Escribe el <b>peso del paciente</b> (más abajo) para calcular por kilo.');
  if (iny && !(ca > 0 && cv > 0)) return espera('<span class="bad-t">Revisa la concentración de la ampolla.</span>');
  const tot = porKg ? d * peso : d, ev = dzEvaluar(x, tot, peso), notas = [];
  // cuánto cargar / dar
  let grande, detalle, pasos = null;
  if (iny) {
    const c = ca / cv, ml = tot / c;
    pasos = dzPasos(x, tot, ca, cv);
    grande = `<span class="dz-dosisT">Dosis: <b>${esc(dzM(tot, u, du))}</b></span>`;
    detalle = porKg ? `${dzTxt(d0)} ${esc(du)}/kg × ${dzF(peso, 1)} kg` : '';
    if (ml < 0.1 && !(pasos.ef && pasos.ef.k === 'amp')) notas.push('Menos de 0,1 ml: diluye primero para medir con exactitud');
  } else {
    const n = tot / x.a, uni = u === 'puff' ? 'puff' : n === 1 ? 'comprimido' : 'comprimidos';
    grande = `Dar <b>${dzF(n)} ${uni}</b>`;
    detalle = `${dzM(tot, u, du)}${porKg ? ` (${dzTxt(d0)} ${du}/kg × ${dzF(peso, 1)} kg)` : ''}`;
    if (u !== 'comp' && u !== 'puff' && Math.abs(n * 2 - Math.round(n * 2)) > 1e-6) notas.push('No da un número exacto de comprimidos (mínimo medio comprimido)');
  }
  if (ev.fr && ev.niv !== 'unidad') detalle += ` · cada ${ev.fr} h = ${dzM(ev.alDia, u, du)} al día`;
  // veredicto
  let ver;
  if (ev.niv === 'unidad' && ev.porKgA) ver = dzVeredicto('unidad', ev.titulo, ev.sub, `<button class="btn sm dz-ver-b" data-act="dzSet" data-k="dosis" data-v="${ev.porKgA}">Sí, es el total: usar ${ev.porKgA} ${esc(du)}/kg</button>`);
  else if (ev.niv === 'unidad') ver = dzVeredicto('unidad', '', ev.sub, `<button class="btn sm dz-ver-b" data-act="dzSet" data-k="du" data-v="${ev.cambio}">Sí, cambiar a ${ev.cambio === 'g' ? 'gramos' : ev.cambio === 'mcg' ? 'gammas (mcg)' : ev.cambio}</button>`);
  else if (ev.niv === 'peso') ver = dzVeredicto('peso', '', ev.sub);
  else if (ev.niv === 'sin') ver = dzVeredicto('sin', '', 'Confirma la dosis con la indicación médica.');
  else ver = dzVeredicto(ev.niv, '', { ok: 'Puedes administrar. Revisa paciente, vía y hora.', bajo: 'Es menos de lo habitual. Confirma con el médico antes de administrar.', alto: 'Es más de lo habitual. Confirma con el médico antes de administrar.', max: 'Pasa el máximo permitido. Revisa la indicación con el médico.' }[ev.niv]);
  const motivos = ev.mot.concat(notas);
  if (ev.niv === 'unidad') return `<div class="grow">${ver}</div>`;
  let dil = '';
  if (pasos && pasos.h.length) {
    const malos = pasos.h.filter(e => e && e[0] !== 'ok');
    if (malos.length) dil = dzVerLista(pasos.h, { bajo: 'Faltan datos', alto: 'Revisa la preparación', max: 'Preparación incorrecta', unidad: 'Revisa los números' }, DZ_SUB_DIL).html;
    else dil = `<div class="dz-dilok">✓ Dilución y velocidad correctas${pasos.h.filter(e => e && e[2] && e[0] === 'ok' && !/correcto para/.test(e[2])).map(e => ` · ${esc(e[2])}`).join('')}</div>`;
  }
  if (pasos) return `<div class="grow">${ver}
    <div class="dz-cargar">${grande}</div>${detalle ? `<div class="s">${detalle}</div>` : ''}
    <div class="dz-prep"><div class="dz-prep-t">Cómo prepararlo</div>${pasos.html}</div>${dil}
    ${dzBarra(ev.m, tot)}
    ${motivos.length ? `<ul class="dz-mot">${motivos.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}</div>`;
  return `<div class="grow">${ver}
    <div class="dz-cargar">${grande}</div><div class="s">${detalle}</div>
    ${ev.niv !== 'unidad' ? dzBarra(ev.m, tot) : ''}
    ${motivos.length ? `<ul class="dz-mot">${motivos.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}</div>`;
}

/* ---------- Dilución: con qué suero, en cuántos ml y en cuántos minutos ---------- */
const DZ_SOL = [['SF', 'Suero fisiológico 0,9 %'], ['SG', 'Suero glucosado 5 %'], ['RL', 'Ringer lactato'], ['AD', 'Agua para inyectables']];
const DZ_SOLN = Object.fromEntries(DZ_SOL);
const DZ_ORD = ['ok', 'bajo', 'alto', 'unidad', 'max'];
const dzSolSel = k => `<select class="dz-sel dz-solsel" data-k="${k}" aria-label="Suero"><option value="">— elige el suero —</option>${DZ_SOL.map(([v, t]) => `<option value="${v}" ${S.dz[k] === v ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
const dzSolOk = sol => sol && sol.ok ? sol.ok.map(c => DZ_SOLN[c]).join(' o ') : '';
/* revisa el suero elegido: devuelve [nivel, título, texto] o null */
function dzSolCheck(sol, code, ml) {
  if (!code) return null;
  if (sol && sol.no && sol.no[code]) return ['max', 'Suero incorrecto', `${DZ_SOLN[code]}: ${sol.no[code]}`];
  if (code === 'AD' && ml >= 100) return ['max', 'Suero incorrecto', 'Agua para inyectables sola en volumen grande rompe los glóbulos rojos: usa suero fisiológico o glucosado'];
  if (sol && sol.av && sol.av[code]) return ['alto', 'Revisa el suero', sol.av[code]];
  if (sol && sol.ok && !sol.ok.includes(code)) return ['alto', 'Revisa el suero', `${DZ_SOLN[code]} no está entre los sueros indicados para este medicamento (${dzSolOk(sol)}). Confirma con farmacia o el médico`];
  return ['ok', '', `${DZ_SOLN[code]}: correcto para este medicamento`];
}
/* arma el aviso a partir de varios hallazgos [nivel, título, texto] */
function dzVerLista(lista, titulos, subs) {
  const hall = lista.filter(Boolean);
  let niv = 'ok'; hall.forEach(([n]) => { if (DZ_ORD.indexOf(n) > DZ_ORD.indexOf(niv)) niv = n; });
  const prim = hall.find(h => h[0] === niv && h[1]);
  const ver = dzVeredicto(niv, prim ? prim[1] : titulos[niv] || '', subs[niv] || '');
  const mot = hall.filter(h => h[0] !== 'ok' || !h[1]).map(h => h[2]).filter(Boolean);
  return { niv, html: ver + (mot.length ? `<ul class="dz-mot">${mot.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '') };
}
const DZ_SUB_DIL = { ok: 'Puedes preparar así.', bajo: 'Revisa antes de preparar.', alto: 'Confirma con el médico o farmacia antes de preparar.', max: 'Así NO. Corrige la preparación.', unidad: 'Revisa los números antes de preparar.' };
/* dosis total del bolo en la unidad del medicamento (o null) */
function dzTot(x) {
  const z = S.dz, peso = dzNum(z.peso), porKg = z.ped || z.porKg, u = x.u, masa = dzEsMasa(u), du = masa ? (z.du || u) : u, d0 = dzNum(z.dosis);
  if (!(d0 > 0) || (porKg && !(peso > 0))) return null;
  const d = d0 * (masa ? DZ_MASA[du] / DZ_MASA[u] : 1);
  return porKg ? d * peso : d;
}
const dzTieneDil = D => !!(D && (D.sol || D.cmax || D.vmax || D.sinDil || D.pre || D.soloIM || D.noDir || D.tmin));
const dzVel = (r, u) => u === 'mEq' ? `${dzF(r * 60, 1)} mEq por hora` : `${dzF(r, 3)} ${u} por minuto`;
const dzConc = (c, u) => u === 'mEq' ? `${dzF(c * 1000, 1)} mEq por litro` : `${dzF(c, c >= 10 ? 1 : c >= 1 ? 2 : 3)} ${u} por ml`;
const DZ_SOLC = { SF: 'suero fisiológico', SG: 'suero glucosado 5 %', RL: 'Ringer lactato', AD: 'agua para inyectables' };
const dzPolvo = x => /polvo|liofiliz/i.test(x.p || '');
/* concentración de la ampolla en la unidad del medicamento (la del botiquín o la que escribió) */
function dzCa(x) { const z = S.dz, u = x.u; return (dzNum(z.ca) || 0) * (dzEsMasa(u) ? DZ_MASA[z.cu || u] / DZ_MASA[u] : 1); }
function dzPreTit(p, x) {
  const [k, sol, ml] = p;
  if (k === 'dir') return x.v >= 50 ? 'Tal como viene' : 'Directo lento';
  if (k === 'bolsa') return `En ${ml} ml de ${sol === 'SG' ? 'glucosado' : 'suero'}`;
  if (k === 'jer') return `En jeringa de ${ml} ml`;
  return `Ampolla diluida a ${ml} ml`;
}
/* forma de pasarlo que rige el cálculo: la opción elegida o lo que escribió en «Otra forma» */
function dzDilEf(x) {
  const D = x.dil2, z = S.dz, tot = dzTot(x), ca = dzCa(x), cv = dzNum(z.cv);
  if (!D || D.sinDil || D.soloIM) return null;
  const mlDroga = tot && ca > 0 && cv > 0 ? tot / (ca / cv) : null;
  const pre = D.pre && z.dpre !== 'otra' ? D.pre[+z.dpre || 0] : null;
  if (pre) {
    const [k, sol, ml, min0] = pre;
    let min = min0 || 0;
    if (tot && D.vmax) min = Math.max(min, Math.ceil(tot / D.vmax - 1e-9));
    if (k !== 'dir' && D.tmin) min = Math.max(min, D.tmin);
    if (min > 60) min = Math.ceil(min / 5) * 5;
    if (k === 'dir') return { k, sol: null, vol: mlDroga, min, conc: mlDroga ? tot / mlDroga : null, mlDroga };
    if (k === 'bolsa') {   // bolsa más grande si la dosis queda muy concentrada; más tiempo si la bomba no alcanza
      let bolsa = ml;
      if (tot && D.cmax) { const need = tot / D.cmax - (mlDroga || 0); bolsa = [100, 250, 500, 1000].find(b => b >= ml && b + 1e-9 >= need) || Math.max(ml, Math.ceil(need / 100) * 100); }
      const peso = dzNum(z.peso);
      if (z.ped && peso > 0 && bolsa > 10 * peso) {   // niño chico: en jeringa, no en bolsa
        const need = Math.max(tot && D.cmax ? tot / D.cmax : 0, (mlDroga || 0) * 1.5), j = [10, 20, 50].find(v => v + 1e-9 >= need);
        if (j) return { k: 'jer', sol, vol: j, min, conc: tot ? tot / j : null, mlDroga, nino: true };
      }
      const vol = mlDroga != null ? bolsa + mlDroga : bolsa;
      min = Math.max(min, Math.ceil(vol * 60 / 500));
      if (min > 60) min = Math.ceil(min / 5) * 5;
      return { k, sol, bolsa, vol, min, conc: tot && mlDroga != null ? tot / vol : null, mlDroga, agrandada: bolsa > ml };
    }
    if (k === 'jer') return { k, sol, vol: ml, min, conc: tot ? tot / ml : null, mlDroga };
    const n = tot && ca > 0 ? Math.max(1, Math.ceil(tot / ca - 1e-9)) : 1, c = ca > 0 ? ca / ml : null;   // amp
    return { k, sol, nAmp: n, jer: n * ml, vol: c && tot ? tot / c : null, min, conc: c, mlDroga: n * (cv || 0) };
  }
  if (!D.sol && !D.cmax && !D.vmax && !D.pre) return null;
  const vol = dzNum(z.dml), min = dzNum(z.dmin);
  return { k: 'man', sol: z.dsol, vol, min, conc: tot && vol > 0 ? tot / vol : null, mlDroga, vacio: !z.dsol && !(vol > 0) && !(min > 0) };
}
/* revisa la forma de pasarlo: devuelve la lista de hallazgos [nivel, título, texto] */
function dzDilChecks(x, ef) {
  const D = x.dil2, tot = dzTot(x), u = x.u, z = S.dz, h = [], peso = dzNum(z.peso);
  if (!ef || !tot) return h;
  if (ef.k === 'man') {
    if (!ef.sol) h.push(['bajo', 'Falta el suero', 'Elige con qué suero lo vas a diluir']);
    if (ef.vol != null && !(ef.vol > 0)) h.push(['unidad', 'Revisa los ml', 'Los ml de la dilución deben ser mayores que cero']);
    if (dzNum(z.dmin) != null && !(ef.min > 0)) h.push(['unidad', 'Revisa los minutos', 'Los minutos deben ser mayores que cero']);
  }
  if (ef.sol) h.push(dzSolCheck(D.sol, ef.sol, ef.k === 'bolsa' ? ef.bolsa : ef.vol));
  const sinDiluir = ef.k === 'dir' || (ef.k === 'man' && ef.vol > 0 && ef.mlDroga != null && ef.vol <= ef.mlDroga * 1.2 + 1e-9);
  if (D.noDir && sinDiluir) h.push(['max', 'No se pasa en bolo', D.noDir]);
  else if (ef.k === 'dir' && D.sol && !D.pre) h.push(['max', 'No se pasa directo', 'Este medicamento se diluye antes de pasarlo']);
  else if (D.dmin && ef.k !== 'dir' && !ef.nino && !(z.ped && peso > 0 && peso < 20) && ef.vol > 0 && ef.vol + 1e-9 < D.dmin) h.push(['alto', 'Poco diluido', `Son ${dzF(ef.vol, 0)} ml: diluye en al menos ${D.dmin} ml`]);
  if (ef.k === 'man' && ef.vol > 0 && ef.mlDroga != null && ef.vol + 1e-9 < ef.mlDroga) h.push(['unidad', 'Revisa los ml', `El volumen total (${dzF(ef.vol, 1)} ml) es menor que lo que sacas de la ampolla (${dzF(ef.mlDroga, 2)} ml). Escribe el volumen total de la mezcla`]);
  else if (ef.k === 'jer' && ef.mlDroga != null && ef.mlDroga > ef.vol + 1e-9) h.push(['unidad', 'No cabe en la jeringa', `La dosis son ${dzF(ef.mlDroga, 2)} ml: no cabe en ${dzF(ef.vol, 0)} ml. Usa otra forma`]);
  else if (ef.conc != null && D.cmax && ef.conc > D.cmax * (1 + 1e-6)) h.push(['max', 'Muy concentrado', `Queda a ${dzConc(ef.conc, u)}; el máximo es ${dzConc(D.cmax, u)}. Diluye en al menos ${dzF(Math.ceil(tot / D.cmax - 1e-9), 0)} ml`]);
  else if (ef.conc != null && ef.vol > 0) h.push(['ok', '', `Concentración: ${dzConc(ef.conc, u)}${D.cmax ? ` (máx ${dzConc(D.cmax, u)})` : ''}`]);
  if (ef.min > 0) {
    const r = tot / ef.min;
    if (D.vmax && r > D.vmax * (1 + 1e-6)) h.push(['max', 'Muy rápido', `Pasa a ${dzVel(r, u)}; el máximo es ${dzVel(D.vmax, u)}. Pásalo en al menos ${dzF(Math.ceil(tot / D.vmax - 1e-9), 0)} min`]);
    else if (D.vmax) h.push(['ok', '', `Velocidad: ${dzVel(r, u)} (máx ${dzVel(D.vmax, u)})`]);
    if (D.tmin && !sinDiluir && ef.min + 1e-9 < D.tmin) h.push(['max', 'Muy rápido', `En ${dzF(ef.min, 0)} min es muy rápido: pásalo en al menos ${D.tmin} min`]);
  }
  if ((ef.k === 'bolsa' || ef.k === 'jer' || ef.k === 'man') && ef.vol > 0 && ef.min > 0 && ef.vol / ef.min * 60 > 999) h.push(['max', 'Imposible de programar', `Serían ${dzF(ef.vol / ef.min * 60, 0)} ml/h: alarga el tiempo o usa menos volumen`]);
  if (z.ped && peso > 0 && ef.k === 'bolsa' && ef.bolsa > 10 * peso) h.push(['alto', 'Mucho volumen para el peso', `${ef.bolsa} ml son ${dzF(ef.bolsa / peso, 1)} ml/kg: usa una bolsa más chica o la jeringa`]);
  return h;
}
/* selector «¿Cómo lo vas a pasar?» (va antes del resultado) */
function dzPreHtml(x) {
  const D = x.dil2, z = S.dz;
  if (!dzTieneDil(D)) return '';
  const fte = D.f ? `<div class="s dz-fte">${esc(D.f)}</div>` : '';
  if (D.sinDil) return `<div class="row calc-row"><div class="grow">${dzVeredicto('max', 'No se diluye', D.sinDil)}${fte}</div></div>`;
  if (D.soloIM) return `<div class="row calc-row"><div class="grow dz-rango"><b>Vía IM</b><br>${esc(D.soloIM)}${fte}</div></div>`;
  const ops = (D.pre || []).map((p, i) => [String(i), dzPreTit(p, x)]).concat([['otra', D.pre ? 'Otra forma' : 'Escribir cómo']]);
  const sel = D.pre ? (z.dpre === 'otra' ? 'otra' : String(+z.dpre || 0)) : 'otra';
  const man = sel === 'otra' ? `<div class="row-flex dz-in" style="margin-top:8px">${dzSolSel('dsol')}</div>
      <div class="row-flex dz-in" style="margin-top:8px"><span class="muted">en</span>${dzIn('dml', 'ml')}<span class="muted">ml en total · pasar en</span>${dzIn('dmin', 'min', '64px')}<span class="muted">min</span></div>` : '';
  return `<div class="row calc-row"><div class="lbl">¿Cómo lo vas a pasar?</div>
    ${D.pre ? `<div class="opts dz-pre">${ops.map(([v, t]) => `<button data-act="dzPre" data-v="${v}" class="${sel === v ? 'on' : ''}">${esc(t)}</button>`).join('')}</div>` : ''}${man}</div>`;
}
/* compatibilidad: el bloque antiguo de dilución ahora solo muestra la recomendación */
function dzDilHtml(x) { return dzTieneDil(x.dil2) && !x.dil2.sinDil && !x.dil2.soloIM ? `<div class="row calc-row"><div class="grow" id="dzDilSug">${dzDilSug(x)}</div></div>` : ''; }
function dzDilSug(x) {
  const D = x.dil2, tot = dzTot(x), p = [];
  if (!dzTieneDil(D) || D.sinDil || D.soloIM) return '';
  if (D.noDir) p.push('No se pasa en bolo');
  if (D.sol) p.push(`Suero: ${dzSolOk(D.sol)}`);
  const mlMin = Math.max(tot && D.cmax ? Math.ceil(tot / D.cmax - 1e-9) : 0, D.dmin || 0), mMin = Math.max(tot && D.vmax ? Math.ceil(tot / D.vmax - 1e-9) : 0, D.tmin || 0);
  if (mlMin) p.push(`Diluir en al menos ${dzF(mlMin, 0)} ml`);
  if (mMin) p.push(`Pasar en al menos ${dzF(mMin, 0)} min`);
  if (D.txt) p.push(D.txt);
  return p.length ? `<div class="dz-rango"><b>Dilución recomendada</b><br>${p.map(esc).join('<br>')}${D.f ? `<div class="s dz-fte">${esc(D.f)}</div>` : ''}</div>` : '';
}
function dzDilRes(x) { return ''; }
/* jeringa sugerida y cómo se reparte entre ampollas */
const dzJer = ml => ml <= 1 ? 1 : ml <= 3 ? 3 : ml <= 5 ? 5 : ml <= 10 ? 10 : ml <= 20 ? 20 : 60;
const dzMl = ml => dzF(ml, ml < 10 ? 2 : 1);
function dzFrac(n) {
  const f = [[0.25, 'un cuarto'], [1 / 3, 'un tercio'], [0.5, 'la mitad'], [2 / 3, 'dos tercios'], [0.75, 'tres cuartos']].find(([v]) => Math.abs(n - v) < 0.01);
  return f ? f[1] : null;
}
function dzAmpTxt(tot, ca, cv, polvo, nombre) {
  const n = tot / ca, un = polvo ? 'frasco' : 'ampolla', k = Math.round(n), ml = tot / (ca / cv);
  const comp = m => polvo ? (m > 1 ? 'completos' : 'completo') : (m > 1 ? 'completas' : 'completa');
  if (Math.abs(n - k) < 0.005 && k >= 1) return `= ${k} ${un}${k > 1 ? 's' : ''} ${comp(k)} de ${nombre}`;
  if (n < 1) { const fr = dzFrac(n); return `= ${fr ? fr + ' de' : 'parte de'} 1 ${un} de ${nombre} · desecha lo que sobra (${dzMl(cv - ml)} ml)`; }
  const f = Math.floor(n + 1e-9); return `= ${f} ${un}${f > 1 ? 's' : ''} ${comp(f)} + ${dzMl(ml - f * cv)} ml de otra (${nombre})`;
}
/* pasos para preparar: devuelve html (lista numerada) y los hallazgos de la dilución */
function dzPasos(x, tot, ca, cv) {
  const z = S.dz, u = x.u, polvo = dzPolvo(x), ef = dzDilEf(x), ml = tot / (ca / cv), D = x.dil2 || {};
  const nombre = `${dzC(ca, u)} en ${dzTxt(cv)} ml`, pasos = [];
  const mlh = (v, m) => `${dzF(v / m * 60, 1)} ml/h en bomba · ${dzF(v * 20 / m, 0)} gotas por minuto (macrogotero)`;
  if (polvo) pasos.push(`Disuelve el frasco con <b>${dzTxt(cv)} ml de agua para inyectables</b> <span class="s">(queda ${esc(dzConc(ca / cv, u))})</span>`);
  if (ef && ef.k === 'amp') {
    const c = ef.conc;
    pasos.push(`Saca ${ef.nAmp === 1 ? 'la ampolla completa' : `${ef.nAmp} ampollas completas`} (${dzMl(ef.nAmp * cv)} ml) y completa con ${DZ_SOLC[ef.sol]} hasta <b>${dzTxt(ef.jer)} ml</b> en la jeringa <span class="s">(queda ${esc(dzConc(c, u))})</span>`);
    pasos.push(`Da <b>${dzMl(ef.vol)} ml</b> de esa jeringa = ${esc(dzM(tot, u, S.dz.du || u))}${ef.min ? `, lento en ${dzF(ef.min, 0)} min` : ''}`);
  } else {
    pasos.push(`Saca <b>${dzMl(ml)} ml</b> con una jeringa de ${dzJer(ml)} ml<div class="s">${esc(dzAmpTxt(tot, ca, cv, polvo, nombre))}</div>`);
    if (ef && ef.k === 'bolsa') pasos.push(`Agrégalos a una bolsa de <b>${ef.bolsa} ml de ${DZ_SOLC[ef.sol]}</b> y mezcla <span class="s">(≈ ${dzF(ef.vol, 0)} ml en total${ef.agrandada ? ' · bolsa más grande porque la dosis es alta' : ''})</span>`);
    if (ef && ef.k === 'jer') pasos.push(`Completa con ${DZ_SOLC[ef.sol]} hasta <b>${dzTxt(ef.vol)} ml</b> en la jeringa${ef.nino ? ' <span class="s">(niño: en jeringa y bomba de jeringa, no en bolsa, para no pasar mucho volumen)</span>' : ''}`);
    if (ef && ef.k === 'man' && !ef.vacio && ef.vol > 0 && ef.sol) pasos.push(`Diluye en ${DZ_SOLC[ef.sol]} hasta <b>${dzF(ef.vol, 1)} ml</b> en total`);
    if (ef && ef.min > 0) pasos.push(ef.k === 'dir' ? `Inyecta <b>lento, en ${dzF(ef.min, 0)} min</b> <span class="s">(≈ ${dzMl(ml / ef.min)} ml por minuto)</span>` : `Pásalo en <b>${dzF(ef.min, 0)} min</b><div class="s">${esc(mlh(ef.vol, ef.min))}</div>`);
    if (ef && ef.k === 'man' && ef.vacio) pasos.push('<span class="muted">Elige el suero y escribe ml y minutos para revisar la dilución.</span>');
  }
  if (D.soloIM) pasos.push('Inyecta <b>IM profundo</b> en el glúteo');
  return { html: `<ol class="dz-pasos">${pasos.map(t => `<li>${t}</li>`).join('')}</ol>`, h: dzDilChecks(x, ef), ef };
}

/* ---------- Infusión continua ---------- */
function dzInfHtml(x) {
  const z = S.dz, i = Object.assign({}, x.inf, z.ped ? x.ped.inf : {});
  return gh('Infusión continua') + `<div class="group">
    <div class="row calc-row"><div class="lbl">Preparación sugerida: ${esc(x.inf.txt || '')}</div><div class="row-flex dz-in">${dzIn('ia')}${dzEsMasa(x.u) ? dzUniSel('iu', dzIU(x)) : `<span class="muted">${esc(x.u)}</span>`}<span class="muted">en</span>${dzIn('iv')}<span class="muted">ml</span></div>
      <div class="row-flex dz-in" style="margin-top:8px"><span class="muted">Diluido en</span>${dzSolSel('isol')}</div></div>
    <div class="row calc-row"><div class="lbl">Dosis (rango ${dzTxt(i.min)}–${dzTxt(i.max)} ${esc(dzGam(i.du))})</div><div class="row-flex dz-in">${dzIn('id', '0')}<span class="muted">${esc(dzGam(i.du))}</span></div>
      ${/kg/.test(i.du) ? `<div class="s" style="margin-top:6px">Con el peso escrito arriba: ${dzNum(z.peso) ? dzF(dzNum(z.peso), 1) + ' kg' : '<span class="bad-t">falta el peso</span>'}</div>` : ''}</div>
    <div class="row calc-row" id="dzInfRes">${dzInfRes(dzIU(x), i.du, z.ia, z.iv, z.id, z.peso, i, x)}</div></div>`;
}
const DZ_SUB_INF = { ok: 'Puedes programar la bomba. Revisa paciente, vía y bolsa.', bajo: 'Revisa la indicación antes de programar.', alto: 'Confirma con el médico antes de programar.', max: 'No programes así. Revisa la indicación y la preparación.', unidad: 'Revisa los números antes de programar.' };
function dzInfRes(u, du, a, v, d, peso, rango, x) {
  a = dzNum(a); v = dzNum(v); d = dzNum(d); peso = dzNum(peso);
  const espera = t => `<div class="grow dz-espera">${t}</div>`, solo = (n, t, s) => `<div class="grow">${dzVeredicto(n, t, s)}</div>`;
  const m = String(du).match(/^(mcg|mg|g|UI|mEq)(\/kg)?\/(min|h)$/);
  if (!(a > 0 && v > 0)) return espera('Escribe la preparación (cantidad y ml de la bolsa).');
  if (!(d > 0)) return espera('Escribe la dosis para ver los ml/h de la bomba.');
  if (!m) return solo('unidad', 'Unidad no reconocida', 'Revisa la unidad de la dosis.');
  const k = m[1] === u ? 1 : dzEsMasa(m[1]) && dzEsMasa(u) ? DZ_MASA[m[1]] / DZ_MASA[u] : null;
  if (!k) return solo('unidad', 'Las unidades no calzan', `La dosis está en ${m[1]} y la preparación en ${u}. Revisa las unidades.`);
  if (m[2] && !(peso > 0)) return solo('peso', '', 'Esta infusión es por kilo: escribe el peso del paciente.');
  const porHora = d * (m[2] ? peso : 1) * (m[3] === 'min' ? 60 : 1) * k, c = a / v, mlh = porHora / c, h = [];
  if (rango && rango.max != null && d > rango.max * (1 + 1e-6)) h.push(['max', 'No administrar', `Pasa el rango: máximo ${dzTxt(rango.max)} ${dzGam(du)}`]);
  else if (rango && rango.min != null && d < rango.min * (1 - 1e-6)) h.push(['bajo', 'Dosis baja', `Bajo el rango habitual: mínimo ${dzTxt(rango.min)} ${dzGam(du)}`]);
  else if (rango && rango.max != null) h.push(['ok', '', `Dosis dentro del rango habitual (${dzTxt(rango.min)}–${dzTxt(rango.max)} ${dzGam(du)})`]);
  if (x && x.inf) {
    const I = x.dil2 && x.dil2.inf, f = dzEsMasa(u) && dzEsMasa(x.u) ? DZ_MASA[u] / DZ_MASA[x.u] : 1, cx = c * f;
    if (x.inf.a && x.inf.v) {
      const sug = x.inf.a / x.inf.v, rr = cx / sug;
      if (rr >= 300 || rr <= 1 / 300) h.push(['unidad', '¿Te equivocaste de unidad?', `La bolsa queda a ${dzConc(cx, x.u)}: ${rr > 1 ? dzF(rr, 0) + ' veces más' : dzF(1 / rr, 0) + ' veces menos'} que la sugerida (${dzConc(sug, x.u)}). Revisa si es g, mg o gammas, y los ml`]);
      else if (rr > 2.01 || rr < 0.49) h.push(['alto', 'Preparación distinta', `La bolsa queda a ${dzConc(cx, x.u)}; la sugerida es ${dzConc(sug, x.u)}. Si es a propósito, rotula la bolsa con su concentración`]);
    }
    if (I && I.cmax && cx > I.cmax * (1 + 1e-6)) h.push([I.suave ? 'alto' : 'max', I.suave ? 'Revisa la vía' : 'Muy concentrado', `${dzConc(cx, x.u)} pasa el máximo de ${dzConc(I.cmax, x.u)}${I.cmaxTxt ? '. ' + I.cmaxTxt : ''}`]);
    h.push(S.dz.isol ? dzSolCheck(I && I.sol, S.dz.isol, v) : ['ok', '', `Elige el suero para revisar si sirve${I && I.sol ? ` (indicado: ${dzSolOk(I.sol)})` : ''}`]);
  }
  if (mlh > 999) h.push(['max', 'Velocidad imposible', `${dzF(mlh, 0)} ml/h: la bomba no llega a esa velocidad. Revisa la preparación y la dosis`]);
  else if (mlh > 300) h.push(['alto', 'Velocidad muy alta', `${dzF(mlh, 0)} ml/h es mucho para una infusión continua. Revisa la preparación y la dosis`]);
  if (mlh < 0.5) h.push(['alto', 'Velocidad muy baja', `${dzF(mlh, 2)} ml/h es muy poco para que la bomba sea exacta: prepara más diluido`]);
  const hay = h.some(e => e[0] !== 'ok'), r = (x || rango || hay) ? dzVerLista(h, { ok: 'Infusión correcta' }, DZ_SUB_INF) : { html: '' };
  return `<div class="grow">${r.html}<div class="dz-cargar">Programar <b>${dzF(mlh, 1)} ml/h</b></div>
    <div class="s">${dzF(porHora, 4)} ${esc(u)}/h · bolsa a ${dzF(c, 4)} ${esc(u)}/ml${u === 'g' ? ` (${dzF(c * 1000, 3)} mg/ml)` : ''} · la bolsa dura ${dzF(v / mlh, 1)} h</div></div>`;
}

/* ---------- Goteo ---------- */
function dzGoteoHtml() {
  const z = S.dz;
  return gh('Goteo por volumen y tiempo') + `<div class="group">
    <div class="row calc-row"><div class="lbl">Volumen a pasar</div><div class="row-flex dz-in">${dzIn('vol', '0')}<span class="muted">ml</span></div></div>
    <div class="row calc-row"><div class="lbl">En cuánto tiempo</div><div class="row-flex dz-in">${dzIn('t', '0')}${dzSeg('tu', [['min', 'minutos'], ['h', 'horas']])}</div></div>
    <div class="row calc-row"><div class="lbl">Equipo</div>${dzSeg('got', [[20, 'Macrogotero · 20 gotas/ml'], [60, 'Microgotero · 60']])}</div>
    <div class="row calc-row" id="dzGotRes">${dzGotRes()}</div></div>
  ${gh('Infusión por dosis · cualquier medicamento')}<div class="group">
    <div class="row calc-row"><div class="lbl">Preparación</div><div class="row-flex dz-in">${dzIn('ga', 'cantidad')}<select class="dz-sel" data-k="gu" aria-label="Unidad">${['g', 'mg', 'mcg', 'UI', 'mEq'].map(u => `<option value="${u}" ${z.gu === u ? 'selected' : ''}>${u === 'mcg' ? 'gammas (mcg)' : u}</option>`).join('')}</select><span class="muted">en</span>${dzIn('gv', 'ml')}<span class="muted">ml</span></div></div>
    <div class="row calc-row"><div class="lbl">Dosis</div><div class="row-flex dz-in">${dzIn('gd', '0')}<select class="dz-sel" data-k="gdu" aria-label="Unidad de dosis">${DZ_DU.map(u => `<option value="${u}" ${z.gdu === u ? 'selected' : ''}>${dzGam(u)}</option>`).join('')}</select></div></div>
    <div class="row calc-row"><div class="lbl">Peso (si la dosis es por kilo)</div><div class="row-flex dz-in">${dzIn('peso', '—')}<span class="muted">kg</span></div></div>
    <div class="row calc-row" id="dzGenRes">${dzInfRes(z.gu, z.gdu, z.ga, z.gv, z.gd, z.peso, null)}</div></div>
  <div class="stack dz-fin"><button class="btn" data-act="dzNueva" data-v="got">${SVG.x}Borrar y calcular de nuevo</button></div>`;
}
function dzGotRes() {
  const z = S.dz, vol = dzNum(z.vol), t = dzNum(z.t);
  if (!(vol > 0 && t > 0)) return '<div class="s">Escribe el volumen y el tiempo.</div>';
  const min = t * (z.tu === 'h' ? 60 : 1), mlh = vol / min * 60, gpm = vol * Number(z.got) / min, h = [];
  if (mlh > 1000) h.push(['alto', 'Muy rápido', `Más de 1 litro por hora (${dzF(mlh, 0)} ml/h): confirma con el médico`]);
  if (gpm > 100) h.push(['alto', 'Difícil de contar', `${dzF(gpm, 0)} gotas por minuto es demasiado para contar: usa bomba o pasa con el suero abierto solo si el médico lo indica`]);
  if (gpm < 3) h.push(['alto', 'Muy lento', `Menos de 3 gotas por minuto no se controla bien: usa microgotero o bomba`]);
  const av = h.length ? dzVerLista(h, {}, { alto: 'Revisa antes de conectar.' }).html : '';
  return `<div class="grow">${av}<div class="dz-big">${dzF(mlh, 1)} ml/h</div><div class="s"><b>${dzF(gpm, 0)} gotas por minuto</b> (${dzF(gpm / 4, 1)} cada 15 s)${gpm > 0 ? ` · 1 gota cada ${dzF(60 / gpm, 1)} s` : ''}</div></div>`;
}

/* ---------- Paciente: IMC, peso ideal/ajustado, superficie, función renal ---------- */
function dzPaciente() {
  const z = S.dz, peso = dzNum(z.peso), talla = dzNum(z.talla), edad = dzNum(z.edad), crea = dzNum(z.crea), r = {};
  if (peso > 0 && talla > 0) {
    const m = talla / 100; r.imc = peso / (m * m);
    r.ideal = Math.max((z.sexo === 'M' ? 45.5 : 50) + 0.9055 * (talla - 152.4), 1);
    if (peso > 1.2 * r.ideal) r.ajustado = r.ideal + 0.4 * (peso - r.ideal);
    r.sc = Math.sqrt(talla * peso / 3600);
  }
  if (peso > 0 && edad > 0 && crea > 0) {
    const pu = r.ajustado || peso; r.clcr = (140 - edad) * pu / (72 * crea) * (z.sexo === 'M' ? 0.85 : 1); r.pesoCl = r.ajustado ? 'ajustado' : 'real';
  }
  return r;
}
function dzPacHtml() {
  return gh('Datos del paciente') + `<div class="group">
    <div class="row calc-row"><div class="lbl">Peso y talla</div><div class="row-flex dz-in">${dzIn('peso', '—')}<span class="muted">kg</span>${dzIn('talla', '—')}<span class="muted">cm</span></div></div>
    <div class="row calc-row"><div class="lbl">Edad y sexo</div><div class="row-flex dz-in">${dzIn('edad', '—', '64px')}<span class="muted">años</span>${dzSeg('sexo', [['H', 'Hombre'], ['M', 'Mujer']])}</div></div>
    <div class="row calc-row"><div class="lbl">Creatinina (para la función renal)</div><div class="row-flex dz-in">${dzIn('crea', '—')}<span class="muted">mg/dl</span></div></div>
    <div class="row calc-row" id="dzPacRes">${dzPacRes()}</div></div>
    <div class="stack dz-fin"><button class="btn" data-act="dzNueva" data-v="pac">${SVG.x}Borrar datos del paciente</button></div>
    ${gf('Estos datos no se guardan: se borran al cerrar la app. Fórmulas: IMC; peso ideal de Devine; peso ajustado = ideal + 0,4 × (real − ideal); superficie de Mosteller; Cockcroft-Gault.')}`;
}
function dzPacRes() {
  const r = dzPaciente(), out = [];
  if (r.imc) {
    const cat = r.imc < 18.5 ? ['low', 'bajo peso'] : r.imc < 25 ? ['ok', 'normal'] : r.imc < 30 ? ['low', 'sobrepeso'] : ['bad', 'obesidad'];
    out.push(`<div class="dz-fila"><span>IMC</span><b>${dzF(r.imc, 1)}</b> <span class="tag ${cat[0]}">${cat[1]}</span></div>`);
    out.push(`<div class="dz-fila"><span>Peso ideal</span><b>${dzF(r.ideal, 1)} kg</b></div>`);
    if (r.ajustado) out.push(`<div class="dz-fila"><span>Peso ajustado</span><b>${dzF(r.ajustado, 1)} kg</b> <span class="s">(usar en gentamicina y otros por kilo)</span></div>`);
    out.push(`<div class="dz-fila"><span>Superficie corporal</span><b>${dzF(r.sc, 2)} m²</b></div>`);
  }
  if (r.clcr) {
    const c = r.clcr, est = c >= 90 ? ['ok', 'normal'] : c >= 60 ? ['ok', 'leve baja'] : c >= 30 ? ['low', 'moderada: revisar ajustes'] : c >= 15 ? ['bad', 'grave: ajustar dosis'] : ['bad', 'falla renal'];
    out.push(`<div class="dz-fila"><span>Función renal (ClCr)</span><b>${dzF(c, 0)} ml/min</b> <span class="tag ${est[0]}">${est[1]}</span></div><div class="s">Con peso ${r.pesoCl}. Los ajustes por riñón aparecen en la ficha de cada medicamento.</div>`);
  }
  return out.length ? `<div class="grow">${out.join('')}</div>` : '<div class="s">Escribe peso y talla (y edad y creatinina para la función renal).</div>';
}
function dzRefrescar() {
  const x = dzSelX(), set = (id, f) => { const el = $('#' + id); if (el) el.innerHTML = f(); };
  if (x) { set('dzRes', () => dzCalcRes(x)); set('dzRango', () => dzRangoTxt(x, dzNum(S.dz.peso))); set('dzDilSug', () => dzDilSug(x)); set('dzDilRes', () => dzDilRes(x)); if (x.inf) { const i = Object.assign({}, x.inf, S.dz.ped && x.ped ? x.ped.inf : {}); set('dzInfRes', () => dzInfRes(dzIU(x), i.du, S.dz.ia, S.dz.iv, S.dz.id, S.dz.peso, i, x)); } }
  set('dzGotRes', dzGotRes); set('dzGenRes', () => dzInfRes(S.dz.gu, S.dz.gdu, S.dz.ga, S.dz.gv, S.dz.gd, S.dz.peso, null)); set('dzPacRes', dzPacRes);
}
function dzNueva(que) {
  const z = dzEstado(), campos = que === 'got' ? ['vol', 't', 'ga', 'gv', 'gd', 'peso'] : que === 'pac' ? ['peso', 'talla', 'edad', 'crea'] : ['q', 'filtro', 'dosis', 'id', 'peso', 'edad', 'du', 'cu', 'iu', 'fr', 'dsol', 'dml', 'dmin', 'isol'];
  campos.forEach(k => { z[k] = ''; });
  if (!que) { z.sel = null; z.porKg = false; z.tab = 'med'; }
  render(); window.scrollTo(0, 0);
  toast(que === 'pac' ? 'Datos del paciente borrados' : que === 'got' ? 'Goteo borrado' : 'Listo para una nueva búsqueda');
  if (!que) setTimeout(() => { const q = $('#dzQ'); if (q) q.focus(); }, 60);
}
function dzElegir(n) {
  const z = dzEstado(), x = (S.dosis || []).find(e => e.n === n);
  z.sel = x ? n : null; z.dosis = ''; z.porKg = false; z.fr = ''; z.id = ''; z.du = ''; z.cu = ''; z.iu = ''; z.dsol = ''; z.dml = ''; z.dmin = ''; z.isol = ''; z.dpre = '0'; z.ampEdit = '';
  if (x) { z.ca = dzTxt(x.a); z.cv = dzTxt(x.v); z.ia = dzTxt(x.inf?.a); z.iv = dzTxt(x.inf?.v); }
  render(); window.scrollTo(0, 0);
}

function vLog() {
  const ops = opsDe(S.fecha).slice().reverse();
  main().innerHTML = volver('Actividad', fechaCorta(S.fecha)) + `<div class="group log">${ops.length ? ops.map(o => `<div class="row"><time>${fmtHora(o.cts)}</time><div class="grow"><div class="t"><b>${esc(o.by)}</b> · ${esc(o.desc || o.t)}</div>${o.sts ? '' : '<div class="s"><span class="tag low">Pendiente de enviar</span></div>'}</div></div>`).join('') : '<div class="empty">Sin actividad este día</div>'}</div>`;
}
async function vHist() {
  if (!S.days) {
    main().innerHTML = volver('Días anteriores') + '<div class="group"><div class="empty">Cargando…</div></div>';
    try { S.days = (await api('days')).days; } catch (e) { S.days = []; toast(e.message); }
    if (S.view === 'mas' && S.masSub === 'hist') vHist();
    return;
  }
  main().innerHTML = volver('Días anteriores') + `<div class="group">${S.days.length ? S.days.map(x => {
    const f = fmtFecha(x.fecha, { weekday: 'long', day: 'numeric', month: 'long' });
    return `<button class="row tap" data-act="irDia" data-f="${x.fecha}"><div class="grow"><div class="t">${f.charAt(0).toUpperCase() + f.slice(1)}</div><div class="s">Largo: ${esc(x.L || '—')} · Noche: ${esc(x.N || '—')}</div></div><span class="v" style="font-size:15px">${x.close.rn ? 'Cerrado' : 'En curso'}</span>${SVG.chev}</button>`;
  }).join('') : '<div class="empty">Aún no hay días registrados</div>'}</div>`;
}
function vCatalogo() {
  if (!S.catEdit) {
    const hoy = parseYmd(ymd(new Date())).getTime();
    const fila = i => { const d = i.vence ? Math.round((parseYmd(i.vence).getTime() - hoy) / 864e5) : null, e = d == null ? ['', 'Sin fecha'] : d > 90 ? ['ok', i.vence.split('-').reverse().join('-')] : [nivelVence(d), `${i.vence.split('-').reverse().join('-')} · ${txtVence({ dias: d })}`];
      return `<button class="row tap ind" data-act="venEditar" data-id="${esc(i.id)}"><div class="grow"><div class="t">${nom(i)}</div><div class="s">${esc(i.pres)} · stock ${i.stock}</div></div><span class="tag ${e[0]} ven-tag">${SVG.cal}${esc(e[1])}</span>${SVG.chev}</button>`; };
    const lista = activos().slice().sort((a, b) => (a.vence || '9999').localeCompare(b.vence || '9999'));
    main().innerHTML = volver('Medicamentos', `${activos().length} en la lista`) + `
      ${avisoVencInicio()}
      ${gh('Fechas de vencimiento')}
      <div class="group">${lista.map(fila).join('')}</div>
      ${gf('Toca un medicamento para poner o cambiar su fecha de vencimiento (también desde Contar). Rojo: vencido o vence en menos de 30 días. Naranjo: vence en los próximos 3 meses.')}
      ${gh('Cambiar la lista')}
      <div class="group tight"><label class="row"><div class="grow t">Clave de encargado</div>${campoClave('admClave')}</label></div>
      <div class="stack" style="margin-top:12px"><button class="btn big" data-act="catUnlock">Agregar, quitar o renombrar medicamentos</button></div>`;
    return;
  }
  const ed = S.catEdit.items;
  main().innerHTML = volver('Editar medicamentos') + `<div class="card">
    ${ed.map((i, n) => `<div class="cat-ed ${i.act === false ? 'off' : ''}" data-n="${n}">
      <input data-k="cod" value="${esc(i.cod)}" placeholder="Código" inputmode="numeric" aria-label="Código">
      <input class="c-nom" data-k="nom" value="${esc(i.nom)}" placeholder="Nombre" aria-label="Nombre">
      <select data-k="pres" aria-label="Presentación">${PRESENTACIONES.map(p => `<option ${p === i.pres ? 'selected' : ''}>${p}</option>`).join('')}</select>
      <input data-k="stock" value="${i.stock}" inputmode="numeric" placeholder="Stock" aria-label="Stock ideal">
      <input class="c-venc" data-k="vence" type="date" value="${esc(i.vence || '')}" aria-label="Fecha de vencimiento" title="Vencimiento (opcional)">
      <button class="btn sm" data-act="catUp" title="Subir" aria-label="Subir">↑</button>
      <button class="btn sm ${i.act === false ? '' : 'danger'}" data-act="catAct" title="${i.act === false ? 'Activar' : 'Desactivar'}" aria-label="${i.act === false ? 'Activar' : 'Desactivar'}">${i.act === false ? '↺' : '✕'}</button>
    </div>`).join('')}</div>
    ${gf('✕ oculta un medicamento sin borrar su historial. ↑ cambia el orden. La fecha es el vencimiento más próximo (opcional): avisa 3 meses antes.')}
    <div class="stack" style="margin-top:16px"><button class="btn big" data-act="catAdd">Agregar medicamento</button>
      <div class="pair"><button class="btn big" data-act="catCancel">Cancelar</button><button class="btn primary big" data-act="catSave">Guardar</button></div></div>`;
}
const volverM = (t, sub = '') => `<button class="back" data-act="sub" data-sub="maestro">${SVG.chevL}Administración</button>${lt(t, sub)}`;
function vPersonal() {
  if (!S.maestro) { S.masSub = 'maestro'; return vMaestro(); }   // solo con la clave maestra
  main().innerHTML = volverM('Personal', 'Solo con la clave maestra') + `
    <div class="group">${S.personal.map((p, n) => `<div class="row"><span class="av">${esc(iniciales(p))}</span><div class="grow t">${esc(p)}</div><button class="btn sm danger" data-act="persDel" data-n="${n}">Quitar</button></div>`).join('') || '<div class="empty">Sin personal</div>'}</div>
    ${gh('Agregar persona')}
    <div class="group tight"><div class="row"><input class="rin" id="persNew" placeholder="Nombre" style="text-align:left;width:100%"></div></div>
    <div class="stack" style="margin-top:12px"><button class="btn big" data-act="persAdd">Agregar</button></div>
    ${gf('Las personas se agregan solas al ingresar. Esta lista solo se ve y se cambia con la clave maestra.')}`;
}
/* ---------- Registro de ingresos (solo maestra) ---------- */
const ING_PROB = /incorrecta|bloqueado/i;
function vIngresos() {
  if (!S.maestro) { S.masSub = 'maestro'; return vMaestro(); }
  if (!S.ingresos) {
    main().innerHTML = volverM('Registro de ingresos') + '<div class="group"><div class="empty">Cargando…</div></div>';
    api('getIngresos', { maestro: S.maestro }).then(r => { S.ingresos = r.ingresos || []; }).catch(e => { S.ingresos = []; toast(e.message, 4000); }).then(() => { if (S.view === 'mas' && S.masSub === 'ingresos') render(); });
    return;
  }
  const hoy = ymd(new Date()), deHoy = S.ingresos.filter(i => i.f === hoy), prob = S.ingresos.filter(i => ING_PROB.test(i.t)).length;
  const chips = [['', 'Todos'], ['entro', 'Inicios de sesión'], ['prob', `Alertas${prob ? ' (' + prob + ')' : ''}`]];
  main().innerHTML = volverM('Registro de ingresos', 'Quién entró, qué día y a qué hora') + `
    <div class="group tight"><div class="row"><div class="grow"><div class="t">Hoy</div><div class="s">${pl(deHoy.length, 'ingreso')} · ${pl(new Set(deHoy.map(i => i.n.toLowerCase())).size, 'persona')}</div></div><button class="btn sm" data-act="ingAct">Actualizar</button></div></div>
    <div class="search" style="margin:14px 0 10px">${SVG.lupa}<input id="ingQ" type="search" placeholder="Buscar por nombre" value="${esc(S.ingQ || '')}" autocomplete="off"></div>
    <div class="opts scroll dz-chips">${chips.map(([k, t]) => `<button class="${(S.ingF || '') === k ? 'on' : ''}" data-act="ingF" data-v="${k}">${t}</button>`).join('')}</div>
    <div id="ingLista">${ingLista()}</div>
    ${gf('Se anota cada vez que alguien entra con su clave, abre la app (a lo más una vez cada 30 min), se equivoca de clave o entra a esta administración. Se guardan los últimos 600 aquí; el historial completo queda en la hoja «Ingresos» del servidor.')}`;
}
function ingLista() {
  const q = normNombre(S.ingQ || ''), f = S.ingF || '';
  const l = (S.ingresos || []).filter(i => (!q || normNombre(i.n).includes(q)) && (!f || (f === 'prob' ? ING_PROB.test(i.t) : /^Entró/.test(i.t))));
  if (!l.length) return '<div class="group"><div class="empty">Sin ingresos registrados</div></div>';
  const dias = {}; l.forEach(i => (dias[i.f] = dias[i.f] || []).push(i));
  const hoy = ymd(new Date());
  return Object.entries(dias).map(([d, xs]) => gh(esc((d === hoy ? 'Hoy · ' : '') + new Date(d + 'T12:00').toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))) +
    `<div class="group">${xs.map(i => `<div class="row"><div class="ing-h">${esc(i.h.slice(0, 5))}</div><span class="av">${esc(iniciales(i.n))}</span><div class="grow"><div class="t">${esc(i.n)}</div><div class="s">${esc(i.t)}${i.e ? ' · ' + esc(i.e) : ''}</div></div>${ING_PROB.test(i.t) ? '<span class="tag bad">Alerta</span>' : ''}</div>`).join('')}</div>`).join('');
}
function equipoTxt() {
  const u = navigator.userAgent;
  const so = /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Android/.test(u) ? 'Android' : /Macintosh/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : 'Otro equipo';
  return so + (esInstalada() ? ' · app instalada' : ' · navegador');
}
function avisarApertura(bio) {   // anota «abrió la app» a lo más una vez cada 30 min por equipo
  if (!S.user || (REMOTE && !S.clave)) return;
  const ult = Number(LS.get('ultAbrir', 0)); if (Date.now() - ult < 30 * 60000) return;
  LS.set('ultAbrir', Date.now());
  api('abrir', { bio: !!bio }).catch(() => {});
}
function vMaestro() {
  const clave = `<div class="group tight"><label class="row"><div class="grow t">Clave maestra</div>${campoClave('mClave')}</label></div>`;
  if (!S.maestro) {
    main().innerHTML = volver('Administración maestra') + `
      ${clave}
      <div class="stack" style="margin-top:16px"><button class="btn primary big" data-act="mEntrar">Entrar</button></div>
      ${gf('Solo para el usuario maestro. Aquí se configuran el reporte diario, los correos y las claves. Los encargados no tienen acceso.')}`;
    setTimeout(() => $('#mClave')?.focus(), 50);
    return;
  }
  const c = S.mcfg || {};
  const campo = (id, t, ph) => `<label class="row"><div class="grow t">${t}</div><input id="${id}" class="rin" placeholder="${ph}" autocomplete="off" autocapitalize="off" spellcheck="false"></label>`;
  const mm = (k, color, icon, t, s) => filaMenu('sub', `data-sub="${k}"`, color, icon, t, s);
  main().innerHTML = volver('Administración maestra', 'Solo tú ves esta sección') + `
    ${gh('Registro y personal')}
    <div class="group">
      ${mm('ingresos', 'indigo', SVG.list, 'Registro de ingresos', 'Quién entró, qué día y a qué hora')}
      ${mm('pers', 'orange', SVG.people, 'Personal', pl(S.personal.length, 'persona'))}
    </div>
    <div style="height:22px"></div>
    ${gh('Reporte diario automático')}
    <div class="group tight">
      <div class="row"><div class="grow"><div class="t">Se envía siempre a</div><div class="s">${esc(c.fijo || '')}</div></div><span class="tag ok">Fijo</span></div>
      <label class="row"><div class="grow"><div class="t">Hora de envío</div><div class="s">Todos los días, con la planilla del día anterior (Google lo envía ±15 min)</div></div>
        <span class="mini"><select id="cfgHora" aria-label="Hora del reporte">${['7', '8', '8:40', '9', '10', '12', '18', '21'].map(h => `<option value="${h}" ${String(c.horaReporte || '8:40') === h ? 'selected' : ''}>${pad(+h.split(':')[0])}:${h.split(':')[1] || '00'}</option>`).join('')}</select></span></label>
      <label class="row"><div class="grow"><div class="t">Alerta de descuadre</div><div class="s">Al cerrar un conteo con diferencias, indica el turno responsable</div></div>
        <input type="checkbox" class="switch" id="cfgAlerta" ${c.alertas === false ? '' : 'checked'}></label>
      <label class="row"><div class="grow"><div class="t">Resumen semanal</div><div class="s">Lunes ~9:00: descuadres por responsable y vencimientos${c.ultimoSemanal ? ' · Último: ' + esc(c.ultimoSemanal) : ''}</div></div>
        <input type="checkbox" class="switch" id="cfgSemanal" ${c.semanal === false ? '' : 'checked'}></label>
      <div class="row"><div class="grow"><div class="t">Estado</div><div class="s">${c.automatico ? 'Programado todos los días' : 'Se programa en la próxima conexión'}${c.ultimo ? ' · Último: ' + esc(c.ultimo) : ''}</div>${c.error ? `<div class="s" style="color:var(--red)">Error: ${esc(c.error)}</div>` : ''}</div></div>
    </div>
    ${gh('Otros correos (opcional)')}
    <div class="group tight"><div class="row"><input class="rin" id="cfgCorreos" value="${esc(c.correos || '')}" placeholder="correo@ejemplo.cl, otro@ejemplo.cl" style="text-align:left;width:100%" inputmode="email" autocomplete="off" aria-label="Otros correos"></div></div>
    ${gf('Reciben también el reporte y las alertas. Separa varios con coma.')}
    <div class="stack" style="margin-top:12px"><button class="btn primary big" data-act="cfgSave">Guardar</button><button class="btn big" data-act="reporteAhora">Enviar reporte de este día ahora</button><button class="btn big" data-act="semanalAhora">Enviar resumen semanal ahora</button></div>
    <div style="height:22px"></div>
    ${gh('Personal y accesos')}
    <div class="group">${(S.musers || []).map(u => `<div class="row"><span class="av ${u.bloqueado ? 'none' : ''}">${esc(iniciales(u.nombre))}</span><div class="grow"><div class="t">${esc(u.nombre)}${u.bloqueado ? ' <span class="tag bad">Bloqueado</span>' : ''}${u.propia ? ' <span class="tag mute">Clave propia</span>' : ''}</div><div class="s">${u.acceso ? 'Último acceso ' + esc(u.acceso.slice(8, 10) + '-' + u.acceso.slice(5, 7) + ' ' + u.acceso.slice(11)) : 'Sin accesos registrados'}${u.correo ? ' · ' + esc(u.correo) : ''}</div></div>
      ${u.propia ? `<button class="btn sm" data-act="mReset" data-n="${esc(u.nombre)}" title="Volver a la clave inicial">Restablecer</button>` : ''}
      <button class="btn sm ${u.bloqueado ? '' : 'danger'}" data-act="mBloq" data-n="${esc(u.nombre)}" data-b="${u.bloqueado ? '' : '1'}">${u.bloqueado ? 'Desbloquear' : 'Bloquear'}</button></div>`).join('') || '<div class="empty">Sin personal</div>'}</div>
    ${gf('Bloquear impide entrar con ese nombre. «Restablecer» devuelve a esa persona a la clave inicial. El correo es el que cada uno dejó para recuperar su clave.')}
    <div style="height:22px"></div>
    ${gh('Claves')}
    <div class="group tight">${campo('clvEquipo', 'Clave inicial', 'Dejar igual')}${campo('clvAdmin', 'Clave de encargado', 'Dejar igual')}${campo('clvMaestra', 'Clave maestra', 'Dejar igual')}</div>
    ${gf('Escribe solo las que quieras cambiar. Inicial: la que usa cada persona nueva hasta poner la suya (mín. 4). Encargado: lista de medicamentos (mín. 6). Maestra: solo tú (mín. 8).')}
    <div class="stack" style="margin-top:12px"><button class="btn big" data-act="clvSave">Guardar claves</button><button class="btn big" data-act="mSalir">Cerrar administración maestra</button></div>
    ${REMOTE ? '' : gf('En modo demostración no se envían correos ni se usan claves.')}`;
}
/* ---------- Medicamentos controlados (caja fuerte): solo el dueño, con la clave maestra ---------- */
const DUENO_HASH = '6191f6937b9e59151cf5642dbc72f3afa03835daabb9dc365503faba011f98ca';   // huella del nombre del dueño (el servidor vuelve a comprobarlo)
const normNombre = n => String(n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
async function sha256hex(t) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
function esDuenoControlados() {
  if (S.duenoDe !== S.user) {
    S.duenoDe = S.user; S.dueno = !REMOTE;   // en modo demostración se ve para probarla
    if (REMOTE && window.crypto && crypto.subtle) sha256hex(normNombre(S.user)).then(h => { if (S.duenoDe === S.user) { S.dueno = h === DUENO_HASH; if (S.dueno && S.view === 'mas' && !S.masSub) render(); } }).catch(() => {});
  }
  return S.dueno;
}
const CTRL_CORREO = { para: '', cc: '', asunto: 'Medicamentos controlados', texto: 'Estimada:\n\nJunto con saludar, envío reporte actualizado de los medicamentos controlados de la caja fuerte de Urgencia.\n\nSaludos cordiales,' };
const ctrlDatosCorreo = () => Object.assign({}, CTRL_CORREO, (S.ctrl && S.ctrl.correo) || {});
const CTRL_GRUPOS = ['Estupefacientes y benzodiacepinas', 'Shock anafiláctico y respiratorio', 'Otros'];
const CTRL_BASE = [[0, 'Ejemplo A', '10 mg / 1 ml', 2, 'amp', [['2027-08', 2]], ''], [0, 'Ejemplo B', '5 mg', 3, 'comp', [['2026-05', 1]], 'Ejemplo de nota'], [1, 'Ejemplo C', '1 mg / 1 ml', 1, 'amp', [['2027-02', 1]], '']]
  .map((r, i) => ({ id: 'c' + (i + 1), grupo: CTRL_GRUPOS[r[0]], nom: r[1], dosis: r[2], ideal: r[3], unidad: r[4], lotes: r[5].map(l => ({ mes: l[0], n: l[1] })), nota: r[6] }));   // solo para el modo demostración; la lista real está en el servidor

const mesTxt = m => m ? m.split('-').reverse().join('/') : 's/f';
function mesMas(n) { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + n); return d.getFullYear() + '-' + pad(d.getMonth() + 1); }
function estadoCtrl(i) {
  const hoy = mesMas(0), pronto = mesMas(3);
  const actual = i.lotes.reduce((a, l) => a + l.n, 0);
  const vencidos = i.lotes.filter(l => l.mes && l.mes < hoy);
  const esteMes = i.lotes.filter(l => l.mes === hoy);
  const prox = i.lotes.filter(l => l.mes && l.mes > hoy && l.mes <= pronto);
  const sinFecha = i.lotes.some(l => !l.mes);
  const falta = Math.max(0, i.ideal - actual);
  const etiquetas = [];
  if (vencidos.length) etiquetas.push(['bad', `Vencido ${vencidos.map(l => mesTxt(l.mes)).join(', ')}`]);
  if (falta) etiquetas.push(['bad', `Falta${falta > 1 ? 'n' : ''} ${falta}`]);
  if (esteMes.length) etiquetas.push(['bad', 'Vence este mes']);
  if (prox.length) etiquetas.push(['low', `Vence ${prox.map(l => mesTxt(l.mes)).join(', ')}`]);
  if (sinFecha) etiquetas.push(['low', 'Sin fecha']);
  const nivel = etiquetas.some(e => e[0] === 'bad') ? 'bad' : etiquetas.length ? 'low' : 'ok';
  if (!etiquetas.length) etiquetas.push(['ok', 'Completo']);
  return { actual, falta, nivel, etiquetas };
}
function estadoMes(m) {
  if (!m) return ['low', 'Sin fecha'];
  const hoy = mesMas(0);
  if (m < hoy) return ['bad', 'Vencido'];
  if (m === hoy) return ['bad', 'Vence este mes'];
  if (m <= mesMas(3)) return ['low', 'Próximo a vencer'];
  return ['ok', 'Vigente'];
}
function ctrlItems() { return (S.ctrl && S.ctrl.items) || []; }
// Lista de alertas: vencidos, vencen este mes o en los próximos 3 meses
function ctrlAlertas(items = ctrlItems()) {
  const out = [];
  items.forEach((it, n) => it.lotes.forEach(l => { const e = estadoMes(l.mes); if (e[0] !== 'ok' && l.mes) out.push({ n, nom: it.nom, dosis: it.dosis, mes: l.mes, cant: l.n, unidad: it.unidad, nivel: e[0], txt: e[1] }); }));
  return out.sort((a, b) => a.mes.localeCompare(b.mes));
}
// Resumen que queda en este equipo (solo del dueño) para avisar en Inicio sin pedir la clave
function ctrlGuardarAviso() {
  if (!S.ctrl) return;
  const a = ctrlAlertas();
  LS.set('ctrlAviso', { al: a.map(x => ({ nom: x.nom, mes: x.mes, nivel: x.nivel })), ts: Date.now(), de: normNombre(S.user) });
}
function ctrlAvisoInicio() {
  if (!esDuenoControlados()) return '';
  const g = LS.get('ctrlAviso', null); if (!g || g.de !== normNombre(S.user)) return '';
  const al = g.al.map(x => Object.assign({}, x, { nivel: estadoMes(x.mes)[0], txt: estadoMes(x.mes)[1] })).filter(x => x.nivel !== 'ok');
  if (!al.length) return '';
  const venc = al.filter(x => x.mes < mesMas(0)).length, mes = al.filter(x => x.mes === mesMas(0)).length, prox = al.length - venc - mes;
  const partes = [venc && pl(venc, 'vencido'), mes && `${mes} vence${mes > 1 ? 'n' : ''} este mes`, prox && `${prox} próximo${prox > 1 ? 's' : ''} a vencer`].filter(Boolean).join(' · ');
  return `<div class="alerta ${venc || mes ? 'bad' : 'low'}"><button class="row tap ind" data-act="irCtrl"><span class="sq ${venc || mes ? 'red' : 'orange'}">${SVG.box}</span><div class="grow"><div class="t"><b>Medicamentos controlados</b></div><div class="s">${esc(partes)}: ${esc(al.slice(0, 3).map(x => x.nom + ' ' + mesTxt(x.mes)).join(', '))}${al.length > 3 ? '…' : ''}</div></div>${SVG.chev}</button></div>`;
}
function vControlados() {
  if (!esDuenoControlados()) { S.masSub = null; return vMas(); }
  if (!S.maestro || !S.ctrl) {
    main().innerHTML = volver('Medicamentos controlados', 'Caja fuerte · solo tú') + `
      <div class="group tight"><label class="row"><div class="grow t">Clave maestra</div>${campoClave('cClave', 'Requerida', S.maestro && S.maestro !== 'demo' ? esc(S.maestro) : '')}</label></div>
      <div class="stack" style="margin-top:16px"><button class="btn primary big" data-act="ctrlEntrar">Entrar</button></div>
      ${gf('Solo tú ves esta sección. Se abre con la clave maestra.')}`;
    if (!S.maestro) setTimeout(() => $('#cClave')?.focus(), 50);
    return;
  }
  gisPrecargar();
  const items = ctrlItems(), est = items.map(estadoCtrl);
  const nBad = est.filter(e => e.nivel === 'bad').length, nLow = est.filter(e => e.nivel === 'low').length, nOk = est.length - nBad - nLow;
  const grupos = [...new Set(items.map(i => i.grupo))];
  const act = S.ctrl.actualizado ? `Actualizado ${esc(S.ctrl.actualizado.slice(8, 10) + '-' + S.ctrl.actualizado.slice(5, 7) + '-' + S.ctrl.actualizado.slice(0, 4) + ' ' + S.ctrl.actualizado.slice(11))}` : esc('Datos de partida: ' + (S.ctrl.base || 'registro de julio de 2026') + '. Corrígelos con lo que hay hoy.');
  main().innerHTML = volver('Medicamentos controlados', 'Caja fuerte · solo tú') + `
    <div class="ctrl-res">
      <div class="ctrl-k ok"><b>${nOk}</b><span>Completos</span></div>
      <div class="ctrl-k low"><b>${nLow}</b><span>Por vencer</span></div>
      <div class="ctrl-k bad"><b>${nBad}</b><span>Vencidos o faltan</span></div>
    </div>
    ${gf(act)}
    ${(() => { const al = ctrlAlertas(); if (!al.length) return ''; const malo = al.some(x => x.nivel === 'bad');
      return `<div class="alerta ${malo ? 'bad' : 'low'} ctrl-alerta"><div class="alerta-h">${SVG.excl}<b>${malo ? 'Atención: hay medicamentos vencidos o que vencen este mes' : 'Hay medicamentos próximos a vencer'}</b></div>
        ${al.map(x => `<button class="row tap" data-act="ctrlEditar" data-n="${x.n}"><span class="ctrl-dot ${x.nivel}"></span><div class="grow"><div class="t"><b>${esc(x.nom)}</b> ${esc(x.dosis)}</div><div class="s">${x.cant} ${esc(x.unidad)} · vence ${esc(mesTxt(x.mes))}</div></div><span class="tag ${x.nivel}">${esc(x.txt)}</span></button>`).join('')}</div>`; })()}
    ${grupos.map(g => `${gh(esc(g))}<div class="group">${items.map((it, n) => ({ it, n, e: est[n] })).filter(x => x.it.grupo === g).map(({ it, n, e }) => `
      <button class="row tap ctrl-it ${e.nivel}" data-act="ctrlEditar" data-n="${n}">
        <span class="ctrl-dot ${e.nivel}"></span>
        <div class="grow"><div class="t"><b>${esc(it.nom)}</b> ${esc(it.dosis)}</div>
          <div class="s">${e.etiquetas.map(t => `<span class="tag ${t[0]}">${esc(t[1])}</span>`).join('')}${it.lotes.length ? `<span class="ctrl-v">Vence ${it.lotes.map(l => esc(mesTxt(l.mes)) + (l.n > 1 ? ' (x' + l.n + ')' : '')).join(', ')}</span>` : ''}</div>
          ${it.nota ? `<div class="s ctrl-nota">${esc(it.nota)}</div>` : ''}</div>
        <span class="ctrl-q"><b>${e.actual}</b>/${it.ideal}<small>${esc(it.unidad)}</small></span>${SVG.chev}
      </button>`).join('')}</div>`).join('')}
    ${gf('Toca un medicamento para corregir la cantidad, las fechas de vencimiento o la nota. Rojo: vencido, falta o vence este mes. Amarillo: vence en los próximos 3 meses.')}
    <div class="stack" style="margin-top:14px">
      <button class="btn primary big" data-act="ctrlCorreo">${SVG.mail} Enviar reporte${ctrlDatosCorreo().nombre ? ' a ' + esc(ctrlDatosCorreo().nombre) : ''}</button>
      <button class="btn big" data-act="ctrlAgregar">Agregar medicamento</button>
    </div>
    <div style="height:22px"></div>
    ${gh('Historial')}
    <div class="group log">${(S.ctrlHist || []).length ? S.ctrlHist.slice(0, 15).map(h => `<div class="row"><time>${esc(h.fecha.slice(8, 10) + '-' + h.fecha.slice(5, 7) + ' ' + h.fecha.slice(11))}</time><div class="grow"><div class="t"><b>${esc(h.quien)}</b> · ${esc(h.que)}</div>${h.detalle && h.que !== 'Actualizó la lista' ? `<div class="s">${esc(h.detalle)}</div>` : ''}</div></div>`).join('') : '<div class="empty">Todavía no hay cambios guardados</div>'}</div>`;
}
function ctrlLoteFila(l = { mes: '', n: 1 }) {
  const e = estadoMes(l.mes);
  return `<div class="ctrl-lote"><input type="month" value="${esc(l.mes)}" aria-label="Fecha de vencimiento (mes y año)"><input type="number" min="1" max="999" value="${l.n}" inputmode="numeric" aria-label="Cantidad"><button type="button" class="btn sm danger" data-act="ctrlLoteQuitar" aria-label="Quitar fecha">✕</button><span class="tag ${e[0]} ctrl-lote-e">${esc(e[1])}</span></div>`;
}
function ctrlEditar(n) {
  const nuevo = n == null, it = nuevo ? { id: '', grupo: CTRL_GRUPOS[0], nom: '', dosis: '', ideal: 1, unidad: 'amp', lotes: [{ mes: '', n: 1 }], nota: '' } : ctrlItems()[n];
  const grupos = [...new Set(CTRL_GRUPOS.concat(ctrlItems().map(i => i.grupo)))];
  modal(nuevo ? 'Agregar medicamento' : it.nom, `
    ${nuevo ? `<label class="fld"><span>Medicamento</span><input id="ceNom" autocomplete="off"></label>` : ''}
    <div class="ctrl-2"><label class="fld"><span>Dosis</span><input id="ceDosis" value="${esc(it.dosis)}" autocomplete="off"></label>
      <label class="fld"><span>Stock ideal</span><input id="ceIdeal" type="number" min="0" max="999" inputmode="numeric" value="${it.ideal}"></label>
      <label class="fld"><span>Unidad</span><input id="ceUni" value="${esc(it.unidad)}" list="ceUniL" autocomplete="off"><datalist id="ceUniL"><option value="amp"><option value="comp"><option value="FA"><option value="frasco"><option value="inhalador"></datalist></label></div>
    <div class="fld"><span>Fecha de vencimiento y cantidad (una fila por cada fecha distinta)</span><div id="ceLotes">${it.lotes.map(ctrlLoteFila).join('')}</div>
      <button type="button" class="btn sm" data-act="ctrlLoteAgregar" style="align-self:flex-start">+ Agregar fecha</button></div>
    <label class="fld"><span>Grupo</span><select id="ceGrupo">${grupos.map(g => `<option ${g === it.grupo ? 'selected' : ''}>${esc(g)}</option>`).join('')}</select></label>
    <label class="fld"><span>Nota (opcional)</span><input id="ceNota" value="${esc(it.nota)}" placeholder="Ej.: pendiente reposición" autocomplete="off"></label>
    <p class="err" id="ceErr"></p>`, [
    ...(nuevo ? [] : [{ label: 'Quitar', cls: 'danger', fn: () => { if (!confirm(`¿Quitar ${it.nom} de la lista?`)) return false; const items = ctrlItems().slice(); items.splice(n, 1); ctrlGuardar(items, `${it.nom} quitado`); } }]),
    { label: 'Cancelar' },
    { label: 'Guardar', cls: 'primary', fn: () => {
      const nom = nuevo ? $('#ceNom').value.trim() : it.nom;
      if (!nom) { $('#ceErr').textContent = 'Escribe el nombre del medicamento'; return false; }
      const lotes = [...document.querySelectorAll('#ceLotes .ctrl-lote')].map(r => ({ mes: r.children[0].value, n: parseInt(r.children[1].value, 10) || 0 })).filter(l => l.n > 0);
      if (lotes.some(l => !l.mes)) { $('#ceErr').textContent = 'Falta la fecha de vencimiento en una fila (o quítala con ✕)'; return false; }
      const nuevoIt = { id: it.id || ('c' + Date.now()), grupo: $('#ceGrupo').value, nom, dosis: $('#ceDosis').value.trim(), ideal: Math.max(0, parseInt($('#ceIdeal').value, 10) || 0), unidad: $('#ceUni').value.trim() || 'amp', lotes: lotes.sort((a, b) => a.mes.localeCompare(b.mes)), nota: $('#ceNota').value.trim() };
      const items = ctrlItems().slice(); if (nuevo) items.push(nuevoIt); else items[n] = nuevoIt;
      ctrlGuardar(items, `${nom} guardado`);
    } }
  ]);
  $('#ceLotes').addEventListener('input', ev => { const f = ev.target.closest('.ctrl-lote'); if (!f) return; const e = estadoMes(f.children[0].value), t = f.querySelector('.ctrl-lote-e'); t.className = 'tag ' + e[0] + ' ctrl-lote-e'; t.textContent = e[1]; });
  if (nuevo) setTimeout(() => $('#ceNom')?.focus(), 50);
}
async function ctrlGuardar(items, msg) {
  const antes = S.ctrl;
  S.ctrl = Object.assign({}, S.ctrl, { items }); render();
  try { const r = await api('saveControlados', { maestro: S.maestro, items }); S.ctrl = r.controlados; S.ctrlHist = r.historial; ctrlGuardarAviso(); toast(msg); render(); }
  catch (e) { S.ctrl = antes; render(); toast(e.message, 4500); }
}

/* Correo del reporte: se envía desde la cuenta de Google con la que inicias sesión (Gmail) */
function ctrlCorreoHtml(texto) {
  const items = ctrlItems(), grupos = [...new Set(items.map(i => i.grupo))];
  const color = { ok: '#1e7e34', low: '#b45309', bad: '#c62828' };
  const fondo = { ok: '#ffffff', low: '#fff8e6', bad: '#fdecec' };
  const p = texto.split(/\n\s*\n/), cierre = p.length > 1 ? p.pop() : '';
  const parr = t => `<p style="margin:0 0 14px">${esc(t).replace(/\n/g, '<br>')}</p>`;
  const th = 'padding:9px 10px;text-align:left;font-size:13px;background:#2b6cb0;color:#fff;border:1px solid #2b6cb0';
  const td = 'padding:8px 10px;font-size:13px;border:1px solid #e2e8f0;vertical-align:top';
  const filas = grupos.map(g => `<tr><td colspan="4" style="${td};background:#edf2f7;font-weight:bold;text-transform:uppercase;font-size:12px">${esc(g)}</td></tr>` +
    items.filter(i => i.grupo === g).map(i => { const e = estadoCtrl(i);
      return `<tr style="background:${fondo[e.nivel]}"><td style="${td}"><b>${esc(i.nom)}</b> ${esc(i.dosis)}</td><td style="${td};text-align:center">${i.ideal} ${esc(i.unidad)}</td>
        <td style="${td};text-align:center">${i.lotes.length ? i.lotes.map(l => esc(mesTxt(l.mes)) + (l.n > 1 ? ' (x' + l.n + ')' : '')).join('<br>') : '—'}</td>
        <td style="${td};text-align:center;color:${color[e.nivel]};font-weight:bold">${e.actual} ${esc(i.unidad)}${e.nivel === 'ok' ? '' : '<br><span style="font-weight:normal">' + esc(e.etiquetas.map(t => t[1]).join(' · ')) + '</span>'}${i.nota ? '<br><span style="font-weight:normal;color:#4a5568">' + esc(i.nota) + '</span>' : ''}</td></tr>`; }).join('')).join('');
  return `<div style="font-family:Arial,Helvetica,sans-serif;color:#1a202c;font-size:14px;line-height:1.45">${p.map(parr).join('')}
    <p style="margin:18px 0 6px;font-weight:bold;color:#2b6cb0">Medicamentos controlados · Caja fuerte Urgencia CAI General Salvo – Providencia · ${esc(fmtFecha(ymd(new Date()), { day: '2-digit', month: '2-digit', year: 'numeric' }))}</p>
    <table cellspacing="0" cellpadding="0" style="border-collapse:collapse;width:100%;max-width:680px;margin-bottom:16px"><tr><th style="${th}">Medicamento</th><th style="${th};text-align:center">Stock ideal</th><th style="${th};text-align:center">Vencimiento</th><th style="${th};text-align:center">Stock actual / Estado</th></tr>${filas}</table>
    ${cierre ? parr(cierre) : ''}</div>`;
}
function ctrlCorreoTexto(texto) {
  const p = texto.split(/\n\s*\n/), cierre = p.length > 1 ? p.pop() : '';
  const lineas = ctrlItems().map(i => { const e = estadoCtrl(i); return `- ${i.nom} ${i.dosis}: ${e.actual}/${i.ideal} ${i.unidad}${i.lotes.length ? ' · vence ' + i.lotes.map(l => mesTxt(l.mes) + (l.n > 1 ? ' (x' + l.n + ')' : '')).join(', ') : ''}${e.nivel === 'ok' ? '' : ' · ' + e.etiquetas.map(t => t[1]).join(', ')}${i.nota ? ' · ' + i.nota : ''}`; });
  return p.join('\n\n') + '\n\n' + lineas.join('\n') + (cierre ? '\n\n' + cierre : '');
}
function ctrlCorreo() {
  const c = Object.assign(ctrlDatosCorreo(), LS.get('ctrlMail', {})), dc = ctrlDatosCorreo();
  const sesion = S.gtoken && S.gtoken.exp > Date.now() ? S.gtoken.email : '';
  modal(`Enviar reporte${dc.nombre ? ' a ' + esc(dc.nombre) : ''}`, `
    <label class="fld"><span>Para</span><input id="cmPara" value="${esc(c.para)}" inputmode="email" autocomplete="off" autocapitalize="off"></label>
    <label class="fld"><span>Copia (opcional)</span><input id="cmCc" value="${esc(c.cc)}" inputmode="email" autocomplete="off" autocapitalize="off" placeholder="otro@correo.cl"></label>
    <label class="fld"><span>Asunto</span><input id="cmAsunto" value="${esc(c.asunto)}" autocomplete="off"></label>
    <label class="fld"><span>Mensaje (la tabla va antes de «Saludos cordiales»)</span><textarea id="cmTexto" class="inp ctrl-txt" rows="6">${esc(c.texto)}</textarea></label>
    <div class="ctrl-prev">${ctrlCorreoHtml(c.texto)}</div>
    <p class="gf" style="margin:10px 4px 0">${CFG.googleClientId ? (sesion ? `Sesión iniciada: <b>${esc(sesion)}</b>. El correo sale desde esa cuenta.` : `Al enviar, Google te pedirá iniciar sesión${dc.desde ? ': elige <b>' + esc(dc.desde) + '</b>' : ''}. El correo sale desde esa cuenta y queda en tus Enviados.`) : 'El inicio de sesión con Google aún no está configurado: usa «Abrir en mi correo».'}</p>
    <p class="err" id="cmErr"></p>`, [
    { label: 'Cancelar' },
    { label: 'Abrir en mi correo', fn: () => { const d = ctrlLeerCorreo(); if (!d) return false; location.href = `mailto:${encodeURIComponent(d.para)}?${d.cc ? 'cc=' + encodeURIComponent(d.cc) + '&' : ''}subject=${encodeURIComponent(d.asunto)}&body=${encodeURIComponent(ctrlCorreoTexto(d.texto))}`; } },
    ...(CFG.googleClientId ? [{ label: sesion ? 'Enviar' : 'Iniciar sesión y enviar', cls: 'primary', fn: () => { const d = ctrlLeerCorreo(); if (!d) return false; gmailEnviar(d); } }] : [])
  ]);
  $('#cmTexto').addEventListener('input', () => { $('.ctrl-prev').innerHTML = ctrlCorreoHtml($('#cmTexto').value); });
}
function ctrlLeerCorreo() {
  const d = { para: $('#cmPara').value.trim(), cc: $('#cmCc').value.trim(), asunto: $('#cmAsunto').value.trim() || ctrlDatosCorreo().asunto, texto: $('#cmTexto').value.trim() || ctrlDatosCorreo().texto };
  const ok = x => x.split(/[,;]/).map(s => s.trim()).filter(Boolean).every(s => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s));
  if (!d.para || !ok(d.para)) { $('#cmErr').textContent = 'Revisa el correo de destino'; return null; }
  if (d.cc && !ok(d.cc)) { $('#cmErr').textContent = 'Revisa el correo de copia'; return null; }
  LS.set('ctrlMail', d);
  return d;
}
/* Google Identity Services: inicia sesión y entrega un permiso para enviar correo (dura ~1 hora) */
let gisCarga = null, gisCliente = null, gisEspera = null;
function gisPrecargar() {
  if (!CFG.googleClientId || gisCarga) return gisCarga;
  gisCarga = new Promise((ok, mal) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = ok; s.onerror = () => { gisCarga = null; mal(new Error('No se pudo cargar el inicio de sesión de Google')); }; document.head.appendChild(s); });
  return gisCarga;
}
function gisToken() {
  if (S.gtoken && S.gtoken.exp > Date.now() + 60000) return Promise.resolve(S.gtoken);
  if (!window.google || !google.accounts || !google.accounts.oauth2) return Promise.reject(new Error('El inicio de sesión de Google aún está cargando. Intenta de nuevo en unos segundos.'));
  return new Promise((ok, mal) => {
    gisEspera = { ok, mal };
    if (!gisCliente) gisCliente = google.accounts.oauth2.initTokenClient({
      client_id: CFG.googleClientId, scope: 'https://www.googleapis.com/auth/gmail.send openid email', login_hint: ctrlDatosCorreo().desde || undefined,
      callback: async r => {
        const w = gisEspera; gisEspera = null; if (!w) return;
        if (r.error) return w.mal(new Error(r.error === 'access_denied' ? 'No se dio permiso para enviar el correo' : 'No se pudo iniciar sesión: ' + r.error));
        const t = { token: r.access_token, exp: Date.now() + (Number(r.expires_in) || 3600) * 1000, email: '' };
        try { t.email = (await (await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: 'Bearer ' + t.token } })).json()).email || ''; } catch (e) {}
        S.gtoken = t; w.ok(t);
      },
      error_callback: e => { const w = gisEspera; gisEspera = null; if (w) w.mal(new Error(e && e.type === 'popup_closed' ? 'Se cerró la ventana de Google' : 'No se pudo abrir la ventana de Google (revisa que no esté bloqueada)')); }
    });
    gisCliente.requestAccessToken({ prompt: '' });
  });
}
const b64utf8 = s => { const b = new TextEncoder().encode(s); let t = ''; for (let i = 0; i < b.length; i += 0x8000) t += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(t); };
function mimeCorreo(d) {
  const lim = 'botiquin' + Math.random().toString(36).slice(2), corta = s => s.replace(/.{1,76}/g, '$&\r\n');
  return [`To: ${d.para}`, d.cc ? `Cc: ${d.cc}` : '', `Subject: =?UTF-8?B?${b64utf8(d.asunto)}?=`, 'MIME-Version: 1.0', `Content-Type: multipart/alternative; boundary="${lim}"`, '',
    `--${lim}`, 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64', '', corta(b64utf8(ctrlCorreoTexto(d.texto))),
    `--${lim}`, 'Content-Type: text/html; charset=UTF-8', 'Content-Transfer-Encoding: base64', '', corta(b64utf8('<!DOCTYPE html><html><body>' + ctrlCorreoHtml(d.texto) + '</body></html>')),
    `--${lim}--`, ''].filter((x, i) => x !== '' || i > 2).join('\r\n');
}
async function gmailEnviar(d) {
  try {
    const t = await gisToken();
    toast('Enviando…', 8000);
    const raw = btoa(mimeCorreo(d)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const r = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', { method: 'POST', headers: { Authorization: 'Bearer ' + t.token, 'Content-Type': 'application/json' }, body: JSON.stringify({ raw }) });
    if (!r.ok) { if (r.status === 401) S.gtoken = null; const j = await r.json().catch(() => ({})); throw new Error('Gmail no aceptó el correo' + (j.error && j.error.message ? ': ' + j.error.message : '')); }
    toast(`Reporte enviado a ${d.para}${t.email ? ' desde ' + t.email : ''}`, 5000);
    try { S.ctrlHist = (await api('controladosEnviado', { maestro: S.maestro, para: d.para + (d.cc ? ', cc ' + d.cc : ''), desde: t.email })).historial; render(); } catch (e) {}
  } catch (e) { toast(e.message, 6000); }
}

/* ---------- Cambiar mi clave (cada persona la suya) ---------- */
function vClave() {
  main().innerHTML = volver('Cambiar mi clave', esc(S.user)) + `
    <div class="group tight">
      <label class="row"><div class="grow t">Nueva clave</div><input id="nvClave" type="password" class="rin" placeholder="Mínimo 4 caracteres" autocomplete="new-password"></label>
      <label class="row"><div class="grow t">Repetir</div><input id="nvClave2" type="password" class="rin" placeholder="Igual a la anterior" autocomplete="new-password"></label>
    </div>
    ${gf('Cambia solo tu clave. La de los demás sigue igual. Si la olvidas, toca «¿Olvidaste la clave?» al entrar y te llegará una nueva al correo que registres.')}
    <div class="stack" style="margin-top:12px"><button class="btn primary big" data-act="nvGuardar">Guardar mi clave</button></div>
    ${REMOTE ? '' : gf('En modo demostración no se usan claves.')}`;
  setTimeout(() => $('#nvClave')?.focus(), 50);
}
/* ---------- Correo de recuperación (opcional) ---------- */
async function vRecup() {
  if (S.recup == null) {
    main().innerHTML = volver('Correo para recuperar la clave') + '<div class="group"><div class="empty">Cargando…</div></div>';
    try { S.recup = (await api('getRecuperacion')).correo || ''; } catch (e) { S.recup = ''; toast(e.message); }
    if (S.view === 'mas' && S.masSub === 'recup') vRecup();
    return;
  }
  main().innerHTML = volver('Correo para recuperar la clave') + `
    <div class="group tight"><div class="row"><input class="rin" id="rcCorreo" type="email" value="${esc(S.recup)}" placeholder="tucorreo@ejemplo.cl" style="text-align:left;width:100%" inputmode="email" autocomplete="email" aria-label="Tu correo"></div></div>
    ${gf(`Opcional. Si olvidas tu clave, toca «¿Olvidaste la clave?» al entrar y te llegará una clave nueva a este correo. Queda a nombre de <b>${esc(S.user)}</b>.`)}
    <div class="stack" style="margin-top:12px"><button class="btn primary big" data-act="rcGuardar">Guardar</button>${S.recup ? '<button class="btn big danger" data-act="rcQuitar">Quitar mi correo</button>' : ''}</div>`;
}
/* ---------- Huella o cara (WebAuthn del propio equipo) ---------- */
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function bioDisponible() {
  try { return !!(window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()); } catch { return false; }
}
async function vBio() {
  const on = LS.get('bio', null), ok = await bioDisponible();
  if (S.view !== 'mas' || S.masSub !== 'bio') return;
  main().innerHTML = volver('Entrar con huella o cara') + `
    <div class="group tight"><div class="row"><span class="sq ${on ? 'green' : 'gray'}">${SVG.finger}</span><div class="grow"><div class="t">${on ? 'Activado en este equipo' : 'Desactivado'}</div><div class="s">${ok ? 'Al abrir la app se pide tu huella o cara en vez de la clave' : 'Este equipo o navegador no tiene huella ni reconocimiento facial disponible'}</div></div></div></div>
    ${gf('Es opcional. La huella no sale del celular: solo confirma que eres tú. Si falla, siempre puedes entrar con la clave del equipo.')}
    <div class="stack" style="margin-top:12px">${on ? '<button class="btn big danger" data-act="bioOff">Desactivar</button>' : `<button class="btn primary big" data-act="bioOn" ${ok ? '' : 'disabled'}>Activar huella o cara</button>`}</div>`;
}
async function bioActivar() {
  try {
    const cred = await navigator.credentials.create({ publicKey: {
      challenge: crypto.getRandomValues(new Uint8Array(32)), rp: { name: CFG.titulo },
      user: { id: crypto.getRandomValues(new Uint8Array(16)), name: S.user || 'usuario', displayName: S.user || 'Usuario' },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' }, timeout: 60000
    } });
    LS.set('bio', { id: b64u(cred.rawId), user: S.user }); toast('Huella o cara activada'); render();
  } catch (e) { toast(e.name === 'NotAllowedError' ? 'Se canceló' : 'No se pudo activar: ' + e.message, 4000); }
}
async function bioVerificar() {
  const b = LS.get('bio', null); if (!b) return true;
  try {
    await navigator.credentials.get({ publicKey: { challenge: crypto.getRandomValues(new Uint8Array(32)), allowCredentials: [{ type: 'public-key', id: unb64u(b.id) }], userVerification: 'required', timeout: 60000 } });
    return true;
  } catch { return false; }
}
function mostrarBloqueo() {
  let el = $('#bioLock');
  if (!el) {
    el = document.createElement('div'); el.id = 'bioLock'; el.className = 'login';
    el.innerHTML = `<div class="login-card"><img src="assets/ist-logo.png" alt="IST" class="login-logo"><h1>Botiquín</h1><p class="muted">Hola, ${esc(primerNombre(S.user))}</p>
      <button class="btn primary big" id="bioBtn">${SVG.finger}<span>Entrar con huella o cara</span></button>
      <button class="btn big" id="bioClave" style="margin-top:10px">Usar la clave</button><p class="err" id="bioErr"></p></div>`;
    document.body.appendChild(el);
    $('#bioBtn').onclick = async () => { if (await bioVerificar()) { el.remove(); avisarApertura(true); } else $('#bioErr').textContent = 'No se pudo verificar. Intenta otra vez o usa la clave.'; };
    $('#bioClave').onclick = () => { el.remove(); S.clave = ''; LS.set('clave', ''); mostrarLogin(); };
  }
  setTimeout(() => $('#bioBtn')?.click(), 300);
}
/* ---------- Instalar como app ---------- */
let pedidoInstalar = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); pedidoInstalar = e; });
const esInstalada = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
async function instalarApp() {
  if (pedidoInstalar) { pedidoInstalar.prompt(); const r = await pedidoInstalar.userChoice.catch(() => ({})); pedidoInstalar = null; if (r.outcome === 'accepted') toast('Instalada'); render(); return; }
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  modal('Instalar en el celular', ios
    ? '<p>En Safari:</p><ul><li>Toca <b>Compartir</b> (el cuadrado con la flecha hacia arriba).</li><li>Elige <b>Agregar a pantalla de inicio</b>.</li><li>Toca <b>Agregar</b>.</li></ul>'
    : '<p>En Chrome:</p><ul><li>Toca el menú <b>⋮</b> arriba a la derecha.</li><li>Elige <b>Instalar app</b> o <b>Agregar a pantalla principal</b>.</li></ul>', [{ label: 'Listo', cls: 'primary' }]);
  render();
}
function vAjustes() {
  main().innerHTML = volver('Ajustes') + `
    ${gh('Horario de turnos')}
    <div class="group tight">
      <div class="row"><span class="sq orange">${SVG.sol}</span><div class="grow t">Turno Largo</div><span class="v" style="font-size:15px">${CAMBIO_DIA} a ${CAMBIO_NOCHE}</span></div>
      <div class="row"><span class="sq indigo">${SVG.luna}</span><div class="grow t">Turno Noche</div><span class="v" style="font-size:15px">${CAMBIO_NOCHE} a ${CAMBIO_DIA}</span></div>
    </div>
    ${gf('La app cambia de turno sola a las 08:00 y a las 20:00. El Turno Noche usa la planilla del día en que empieza: a las 03:00 se sigue anotando en la de ayer.')}
    <div style="height:22px"></div>
    ${gh('Conexión')}
    <div class="group tight"><div class="row"><span class="sq ${REMOTE ? 'green' : 'gray'}">${SVG.cloud}</span><div class="grow"><div class="t">${REMOTE ? 'Conectado' : 'Modo demostración'}</div><div class="s">${REMOTE ? 'Los datos se comparten con todo el equipo' : 'Los datos quedan solo en este equipo'}</div></div></div>
      ${CFG.api ? '' : `<div class="row"><input id="ajApi" class="rin" value="${esc(LS.get('api', ''))}" placeholder="URL del servidor (termina en /exec)" style="text-align:left;width:100%"></div>`}</div>
    ${CFG.api ? '<div style="height:22px"></div>' : '<div class="stack" style="margin-top:12px"><button class="btn big" data-act="ajApi">Conectar</button></div>'}
    ${REMOTE ? '' : `${gh('Demostración')}<div class="group">
      <button class="row tap t-tint" data-act="demoCargar"><div class="grow t">Cargar ejemplo del 10/12/2026</div></button>
      <button class="row tap t-red" data-act="demoBorrar"><div class="grow t">Borrar datos de demostración</div></button></div>`}`;
}

/* =====================================================================
   Acciones
   ===================================================================== */
function modal(titulo, html, acciones) {
  const dlg = $('#modal');
  $('#modalTitle').textContent = titulo; $('#modalBody').innerHTML = html;
  const box = $('#modalActions'); box.innerHTML = '';
  for (const a of acciones) {
    const b = document.createElement('button'); b.className = 'btn ' + (a.cls || ''); b.textContent = a.label; b.value = a.label;
    b.addEventListener('click', ev => { if (a.fn && a.fn() === false) ev.preventDefault(); });
    box.appendChild(b);
  }
  dlg.showModal();
}
$('#modal').addEventListener('close', () => { if (renderPendiente) { renderPendiente = false; render(); } });
let toastT;
function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms); }

function elegirResponsable(turno) {
  const actual = dia(S.fecha).resp[turno]?.name || '';
  modal(`Responsable del ${TURNOS[turno]}`, `<label class="fld"><span>Nombre y apellido</span><input id="respIn" value="${esc(actual || S.user)}" autocomplete="off"></label>`, [
    { label: 'Cancelar' },
    { label: 'Guardar', cls: 'primary', fn: () => { const v = $('#respIn').value.trim().replace(/\s+/g, ' '); if (v.length < 3) return false; asignar(turno, v); } }
  ]);
}
function asignar(turno, nombre) {
  registrar('resp', { k: turno, val: nombre, desc: `Responsable ${TURNOS[turno]}: ${nombre}` });
  render();
}

function cerrarConteo() {
  const campo = S.campo, C = CONTEOS[campo], r = resumenConteo(S.fecha, campo), d = dia(S.fecha);
  const faltan = r.total - r.contados;
  if (faltan) {
    modal('Aún faltan medicamentos', `<p>Quedan <b>${pl(faltan, 'medicamento')}</b> sin contar. Si de alguno no queda nada, escribe <b>0</b>.</p>`, [
      { label: 'Ver lista', fn: () => { S.guia = null; S.filtro = 'pend'; setTimeout(() => { render(); window.scrollTo(0, 0); }); } },
      { label: 'Contar', cls: 'primary', fn: () => setTimeout(iniciarGuia) }]);
    return;
  }
  const lista = arr => `<ul>${arr.slice(0, 12).map(x => `<li>${nom(x.it)}: debía haber ${x.esp}, hay ${x.v} (${sign(x.d)})</li>`).join('')}${arr.length > 12 ? `<li>y ${arr.length - 12} más…</li>` : ''}</ul>`;
  const quien = campo === 'rn' ? `Turno Largo (${esc(d.resp.L?.name || 'sin responsable')})` : `Turno Noche anterior (${esc(dia(addDays(S.fecha, -1)).resp.N?.name || 'sin responsable')})`;
  modal('Cerrar conteo', `
    <p>${C.titulo} · responsable <b>${esc(d.resp[C.turno]?.name || S.user)}</b></p>
    ${r.dif.length ? `<div class="note bad">${pl(r.dif.length, 'descuadre')}. Corresponde al ${quien}.</div>${lista(r.dif)}<p class="muted">Se avisará por correo a los encargados.</p>` : '<div class="note ok">Todo cuadra</div>'}
    ${r.bajo.length ? `<p class="muted">${pl(r.bajo.length, 'medicamento')} quedan en la lista para reponer.</p>` : ''}`, [
    { label: 'Volver' },
    { label: 'Cerrar conteo', cls: 'primary', fn: () => {
      if (!d.resp[C.turno]) asignar(C.turno, S.user);
      registrar('close', { k: campo, desc: `Cierra ${C.titulo}${r.dif.length ? ` con ${r.dif.length} descuadres` : ' (cuadra)'}` });
      toast(r.dif.length ? 'Conteo cerrado. Se avisará del descuadre.' : 'Conteo cerrado'); render();
    } }
  ]);
}
function entregarTurno() {
  const t = S.turnoRx, d = dia(S.fecha);
  modal(`Entregar el ${TURNOS[t]}`, `<p>Se cierran las recetas de este turno. ${t === 'L' ? 'El Turno Noche recibe y cuenta.' : 'El Turno Largo de mañana recibe y cuenta.'}</p>
    ${!d.resp[t] ? `<p>Quedarás como responsable: <b>${esc(S.user)}</b>.</p>` : ''}`, [
    { label: 'Cancelar' },
    { label: 'Entregar', cls: 'primary', fn: () => { if (!d.resp[t]) asignar(t, S.user); registrar('close', { k: t, desc: `Entrega ${TURNOS[t]}` }); toast('Turno entregado'); render(); } }
  ]);
}
function agregarReceta() {
  const sel = itemPorId(S.rxSel), q = Number(String($('#rxCant').value).replace(',', '.'));
  if (!Number.isInteger(q) || q <= 0) { toast('Escribe la cantidad a entregar'); $('#rxCant').focus(); return; }
  const ref = $('#rxRef').value.trim();
  const disp = disponible(sel.id, S.turnoRx);
  const ind = S.calc?.usada ? calcTexto(S.calc, sel) : '';
  const go = () => {
    registrar('rx', { k: S.turnoRx, item: sel.id, val: q, ref, ind, desc: `Receta ${TURNOS[S.turnoRx]}: ${sel.nom} x${q}${ind ? ' (' + ind + ')' : ''}${ref ? ' N° ' + ref : ''}` });
    S.rxSel = null; S.rxQ = ''; S.calc = null;
    const c = S.rxCurso, mismo = c && c.turno === S.turnoRx && c.fecha === S.fecha && c.ref === ref;
    S.rxCurso = mismo ? c : { turno: S.turnoRx, fecha: S.fecha, ref, items: [] };
    S.rxCurso.items.push({ nom: lindo(sel.nom), q });
    const quedan = disponible(sel.id, S.turnoRx);
    toast(`Receta agregada: ${lindo(sel.nom)} ×${q}${quedan != null ? ` · quedan ${quedan}` : ''}`, 3500); render();
  };
  if (disp != null && q > disp) modal('No alcanza', `<p>Según el conteo hay <b>${disp}</b> de ${nom(sel)} y vas a registrar <b>${q}</b>.</p>`, [{ label: 'Corregir' }, { label: 'Registrar igual', cls: 'danger', fn: go }]);
  else go();
}
function pedirClave(titulo, fn) {
  if (!REMOTE) return fn('');
  modal(titulo, `<label class="fld"><span>Clave de encargado</span>${campoClave('clvIn')}</label>`, [
    { label: 'Cancelar' },
    { label: 'Continuar', cls: 'primary', fn: () => { const c = $('#clvIn').value.trim(); if (!c) return false; setTimeout(() => fn(c)); } }
  ]);
  setTimeout(() => $('#clvIn')?.focus(), 50);
}


/* ---------- Eventos ---------- */
document.addEventListener('click', async ev => {
  const b = ev.target.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act, row = b.closest('.it');
  switch (act) {
    case 'verPlanilla': S.view = 'planilla'; render(); window.scrollTo(0, 0); break;
    case 'volverResumen': S.view = 'resumen'; render(); window.scrollTo(0, 0); break;
    case 'ir': irA(b.dataset.v, b.dataset.campo, b.dataset.t); break;
    case 'guia': iniciarGuia(); break;
    case 'contarAhora': S.view = 'conteo'; S.campo = b.dataset.campo; LS.set('view', 'conteo'); iniciarGuia(); break;
    case 'guiaSalir': S.guia = null; render(); window.scrollTo(0, 0); break;
    case 'guiaOk': guiaGuardar(b.dataset.v); break;
    case 'guiaNext': guiaGuardar($('#gq').value, true); break;
    case 'guiaPrev': S.guia.idx = Math.max(0, S.guia.idx - 1); S.guia.draft = null; render(); break;
    case 'guiaSkip': guiaMover(1); break;
    case 'gInc': case 'gDec': { const i = $('#gq'); i.value = Math.max(0, (Number(i.value) || 0) + (act === 'gInc' ? 1 : -1)); guiaEstado(); break; }

    case 'entregarDesdeInicio': S.view = 'recetas'; S.turnoRx = b.dataset.t; render(); entregarTurno(); break;
    case 'campo': for (const k in draftCnt) delete draftCnt[k]; S.campo = b.dataset.campo; S.filtro = 'todos'; render(); window.scrollTo(0, 0); break;
    case 'filtro': S.filtro = b.dataset.f; render(); break;
    case 'verDif': S.view = 'conteo'; S.campo = b.dataset.campo; S.guia = null; S.filtro = 'dif'; S.q = ''; render(); window.scrollTo(0, 0); break;
    case 'verItem': {
      S.view = 'conteo'; S.campo = b.dataset.campo; S.guia = null; S.filtro = 'todos'; S.q = ''; render();
      S.flash = { id: b.dataset.id, hasta: Date.now() + 3000 }; render(); setTimeout(renderSeguro, 3100);
      const el2 = [...document.querySelectorAll('.it')].find(x => x.dataset.id === b.dataset.id);
      if (el2) el2.scrollIntoView({ block: 'center', behavior: 'smooth' });
      break;
    }
    case 'soyyo': asignar(b.dataset.turno, S.user); break;
    case 'resp': elegirResponsable(b.dataset.turno); break;
    case 'cerrar': cerrarConteo(); break;
    case 'reabrir': modal('Reabrir conteo', '<p>Quedará registrado quién lo reabrió.</p>', [{ label: 'Cancelar' }, { label: 'Reabrir', cls: 'primary', fn: () => { registrar('reopen', { k: S.campo, desc: `Reabre ${CONTEOS[S.campo].titulo}` }); render(); } }]); break;
    case 'eq': guardarConteo(row.dataset.id, b.dataset.v); render(); break;
    case 'inc': case 'dec': {
      const inp = row.querySelector('.qty'); if (inp.disabled) return;
      const base = inp.value === '' ? 0 : Number(inp.value) || 0;
      inp.value = Math.max(0, base + (act === 'inc' ? 1 : -1));
      filaEnVivo(row);
      const id = row.dataset.id; clearTimeout(debounceCnt[id]);
      debounceCnt[id] = setTimeout(() => { guardarConteo(id, inp.value); renderSeguro(); }, 700);
      break;
    }
    case 'turnoRx': S.turnoRx = b.dataset.t; S.rxCurso = null; render(); break;
    case 'rxPick': S.rxSel = b.dataset.id; S.rxQ = ''; S.calc = null; render(); setTimeout(() => $('#rxCant')?.focus(), 30); break;
    case 'rxCambiar': S.rxSel = null; S.calc = null; render(); setTimeout(() => $('#rxQ')?.focus(), 30); break;
    case 'rxAdd': agregarReceta(); break;
    case 'dzSel': dzElegir(b.dataset.n); break;
    case 'dzPre': { const z = dzEstado(), x = dzSelX(); if (b.dataset.v === 'otra' && x && z.dpre !== 'otra') { const ef = dzDilEf(x); if (ef) { z.dsol = ef.sol || ''; z.dml = ef.vol > 0 && ef.k !== 'dir' ? dzTxt(Math.round(ef.vol * 10) / 10) : ''; z.dmin = ef.min ? dzTxt(ef.min) : ''; } } z.dpre = b.dataset.v; render(); break; }
    case 'dzAmpVolver': { const z = dzEstado(), x = dzSelX(); if (x) { z.ca = dzTxt(x.a); z.cv = dzTxt(x.v); z.cu = ''; z.ampEdit = ''; } render(); break; }
    case 'dzSet': { const z = dzEstado(), k = b.dataset.k, v = b.dataset.v; z[k] = k === 'porKg' ? !!v : k === 'got' ? Number(v) : v; render(); break; }
    case 'dzPed': { const z = dzEstado(); z.ped = !z.ped; z.dosis = ''; render(); break; }
    case 'dzUsar': S.dz.dosis = b.dataset.v; S.dz.du = ''; render(); break;
    case 'dzUsarD': S.dz.dosis = b.dataset.v; S.dz.du = ''; S.dz.porKg = !!b.dataset.kg; render(); break;
    case 'dzRecargar': S.dosis = null; render(); break;
    case 'dzNueva': dzNueva(b.dataset.v || ''); break;
    case 'dzLimpiarQ': { S.dz.q = ''; const q = $('#dzQ'); if (q) { q.value = ''; q.focus(); } const l = $('#dzLista'); if (l) l.innerHTML = dzListaItems(); break; }
    case 'rxTerminar': { const c = S.rxCurso; S.rxCurso = null; toast(c ? `Receta${c.ref ? ' N° ' + c.ref : ''} lista · ${pl(c.items.length, 'medicamento')}` : 'Receta lista'); render(); break; }
    case 'rxDel': {
      const r = dia(S.fecha).rx.get(b.dataset.id), it = itemPorId(r.item);
      const antes = disponible(r.item, r.turno);
      modal('Eliminar receta', `<p>¿Eliminar ${nom(it)} ×${r.q}? ${antes != null ? `Las ${r.q} unidades vuelven al stock (quedarán ${antes + r.q}).` : ''} Quedará anotado en la actividad.</p>`, [{ label: 'Cancelar' }, { label: 'Eliminar', cls: 'danger fill', fn: () => { registrar('rxdel', { ref: r.id, k: r.turno, item: r.item, desc: `Elimina receta ${it.nom} x${r.q}` }); const q = disponible(r.item, r.turno); toast(`Receta eliminada · vuelven ${r.q}${q != null ? ` · quedan ${q}` : ''}`, 3500); render(); } }]);
      break;
    }
    case 'entregar': entregarTurno(); break;
    case 'reabrirT': registrar('reopen', { k: S.turnoRx, desc: `Reabre ${TURNOS[S.turnoRx]}` }); render(); break;
    case 'calcOpen': S.calc = S.calc || calcNuevo(); S.calc.open = true; render(); break;
    case 'calcClose': S.calc.open = false; render(); break;
    case 'cSet': S.calc[b.dataset.k] = Number(b.dataset.v); render(); break;
    case 'cDosis': S.calc.dosis = Math.max(0.5, S.calc.dosis + Number(b.dataset.d)); render(); break;
    case 'cDur': S.calc.dur = Number(b.dataset.n); S.calc.u = b.dataset.u; render(); break;
    case 'calcUsar': S.calc.total = Number(b.dataset.v); S.calc.usada = true; S.calc.open = false; render(); break;
    case 'csv': exportarCsv(); break;
    case 'print': window.print(); break;
    case 'sub': if (b.dataset.sub === 'planilla') { S.view = 'planilla'; render(); window.scrollTo(0, 0); break; }
      S.masSub = b.dataset.sub || null; if (S.masSub === 'hist') S.days = null; if (S.masSub === 'recup') S.recup = null; render(); window.scrollTo(0, 0); break;
    case 'irDia': cambiarFecha(b.dataset.f); S.view = 'resumen'; S.masSub = null; render(); break;
    case 'salir': mostrarLogin(); break;
    case 'catUnlock': {
      const clave = ($('#admClave').value || '').trim();
      if (REMOTE && !clave) return toast('Escribe la clave de encargado');
      S.catEdit = { clave, items: S.cat.map(i => ({ ...i })) }; render(); break;
    }
    case 'catCancel': S.catEdit = null; render(); break;
    case 'catAdd': S.catEdit.items.push({ id: '', cod: '', nom: '', pres: 'COMP', stock: 0, act: true, nuevo: true }); render(); break;
    case 'catUp': { const n = +b.closest('.cat-ed').dataset.n, a = S.catEdit.items; if (n > 0) [a[n - 1], a[n]] = [a[n], a[n - 1]]; render(); break; }
    case 'catAct': { const it = S.catEdit.items[+b.closest('.cat-ed').dataset.n]; if (it.nuevo) S.catEdit.items.splice(S.catEdit.items.indexOf(it), 1); else it.act = it.act === false; render(); break; }
    case 'catSave': {
      const items = S.catEdit.items.filter(i => i.nom.trim()).map(i => {
        const it = { id: i.id, cod: String(i.cod).trim(), nom: i.nom.trim().toUpperCase(), pres: i.pres, stock: Math.max(0, parseInt(i.stock, 10) || 0), act: i.act !== false, vence: /^\d{4}-\d{2}-\d{2}$/.test(i.vence || '') ? i.vence : '' };
        if (!it.id) it.id = it.cod && !S.cat.some(x => x.id === it.cod) ? it.cod : 'X-' + uid().slice(-6).toUpperCase();
        return it;
      });
      try { await api('saveCatalog', { admin: S.catEdit.clave, items }); await cargarCatalogo(); S.catEdit = null; toast('Lista de medicamentos guardada'); render(); } catch (e) { toast(e.message, 4000); }
      break;
    }
    case 'persDel': case 'persAdd': {
      const lista = S.personal.slice();
      if (act === 'persDel') lista.splice(+b.dataset.n, 1);
      else { const v = $('#persNew').value.trim().replace(/\s+/g, ' '); if (v.length < 2) return toast('Escribe el nombre'); lista.push(v); }
      if (!S.maestro) { S.masSub = 'maestro'; render(); break; }
      try { await api('savePersonal', { maestro: S.maestro, personal: lista }); S.personal = (await api('getPersonal', { maestro: S.maestro })).personal || []; toast('Personal actualizado'); render(); } catch (e) { toast(e.message, 4000); }
      break;
    }
    case 'mEntrar': {
      const clave = ($('#mClave').value || '').trim();
      if (REMOTE && !clave) return toast('Escribe la clave maestra');
      try { S.mcfg = (await api('getConfig', { maestro: clave, entrada: true })).cfg; S.maestro = clave || 'demo'; S.ingresos = null; S.personal = (await api('getPersonal', { maestro: S.maestro })).personal || []; S.musers = (await api('getUsuarios', { maestro: S.maestro })).usuarios; render(); } catch (e) { toast(e.message, 4000); }
      break;
    }
    case 'recibirAntes': recibirAntes(); break;
    case 'deshacerAntes': deshacerAntes(); break;
    case 'semanalAhora': try { const r = await api('sendSemanal', { maestro: S.maestro }); toast(r.msg || 'Enviado', 4000); } catch (e) { toast(e.message, 4000); } break;
    case 'mBloq': try { await api('bloquear', { maestro: S.maestro, nombre: b.dataset.n, bloquear: !!b.dataset.b }); S.musers = (await api('getUsuarios', { maestro: S.maestro })).usuarios; toast(b.dataset.b ? 'Bloqueado' : 'Desbloqueado'); render(); } catch (e) { toast(e.message, 4000); } break;
    case 'bioOn': bioActivar(); break;
    case 'bioOff': LS.del('bio'); toast('Huella o cara desactivada'); render(); break;
    case 'rcGuardar': case 'rcQuitar': {
      const correo = act === 'rcQuitar' ? '' : $('#rcCorreo').value.trim();
      if (act === 'rcGuardar' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo)) return toast('Escribe un correo válido');
      try { S.recup = (await api('saveRecuperacion', { correo })).correo || ''; toast(correo ? 'Correo guardado' : 'Correo quitado'); render(); } catch (e) { toast(e.message, 4000); }
      break;
    }
    case 'nvGuardar': {
      const nueva = $('#nvClave').value.trim(), rep2 = $('#nvClave2').value.trim();
      if (nueva.length < 4) return toast('La clave debe tener al menos 4 caracteres');
      if (nueva !== rep2) return toast('Las dos claves no coinciden');
      if (!REMOTE) return toast('En modo demostración no se usan claves');
      try {
        await api('cambiarMiClave', { nueva }); S.clave = nueva; LS.set('clave', nueva);
        modal('Clave cambiada', `<p>Desde ahora entras como <b>${esc(S.user)}</b> con tu nueva clave.</p><p>Si la olvidas, toca «¿Olvidaste la clave?» al entrar.${S.recup ? '' : ' Para eso, registra tu correo en Más → Correo para recuperar la clave.'}</p>`, [{ label: 'Listo', cls: 'primary' }]);
        S.masSub = null; render();
      } catch (e) { toast(e.message, 4000); }
      break;
    }
    case 'mReset': try { await api('restablecerClave', { maestro: S.maestro, nombre: b.dataset.n }); S.musers = (await api('getUsuarios', { maestro: S.maestro })).usuarios; toast('Vuelve a la clave inicial'); render(); } catch (e) { toast(e.message, 4000); } break;
    case 'mSalir': S.maestro = null; S.mcfg = null; S.ctrl = null; S.ingresos = null; S.personal = []; S.musers = null; S.masSub = null; render(); break;
    case 'ingAct': S.ingresos = null; render(); break;
    case 'ingF': S.ingF = b.dataset.v; { const l = $('#ingLista'); if (l) l.innerHTML = ingLista(); } document.querySelectorAll('[data-act=ingF]').forEach(x => x.classList.toggle('on', x === b)); break;
    case 'ctrlEntrar': {
      const clave = ($('#cClave').value || '').trim();
      if (REMOTE && !clave) return toast('Escribe la clave maestra');
      try { const r = await api('getControlados', { maestro: clave }); S.maestro = clave || 'demo'; S.ctrl = r.controlados; S.ctrlHist = r.historial; ctrlGuardarAviso(); render(); } catch (e) { toast(e.message, 4000); }
      break;
    }
    case 'verClave': { const i = document.getElementById(b.dataset.for); if (i) { const on = i.classList.toggle('clv-vis'); b.textContent = on ? 'Ocultar' : 'Ver'; i.focus(); } break; }
    case 'irVenc': S.view = 'mas'; S.masSub = 'cat'; LS.set('view', 'mas'); render(); window.scrollTo(0, 0); break;
    case 'venEditar': venEditar(b.dataset.id); break;
    case 'irCtrl': S.view = 'mas'; S.masSub = 'ctrl'; LS.set('view', 'mas'); render(); window.scrollTo(0, 0); break;
    case 'ctrlEditar': ctrlEditar(+b.dataset.n); break;
    case 'ctrlAgregar': ctrlEditar(null); break;
    case 'ctrlCorreo': ctrlCorreo(); break;
    case 'ctrlLoteAgregar': { const h = new Date(); h.setMonth(h.getMonth() + 12); $('#ceLotes').insertAdjacentHTML('beforeend', ctrlLoteFila({ mes: h.getFullYear() + '-' + pad(h.getMonth() + 1), n: 1 })); break; }
    case 'ctrlLoteQuitar': b.closest('.ctrl-lote').remove(); break;
    case 'cfgSave': {
      const cfg = { correos: $('#cfgCorreos').value.trim(), horaReporte: $('#cfgHora').value, alertas: $('#cfgAlerta').checked, semanal: $('#cfgSemanal').checked };
      const malos = cfg.correos.split(/[,;\s]+/).filter(Boolean).filter(c => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c));
      if (malos.length) return toast('Correo no válido: ' + malos[0], 4000);
      try { await api('saveConfig', { maestro: S.maestro, cfg }); S.mcfg = (await api('getConfig', { maestro: S.maestro })).cfg; toast('Guardado'); render(); } catch (e) { toast(e.message, 4000); }
      break;
    }
    case 'clvSave': {
      const equipo = $('#clvEquipo').value.trim(), nuevaAdmin = $('#clvAdmin').value.trim(), nuevaMaestra = $('#clvMaestra').value.trim();
      if (!equipo && !nuevaAdmin && !nuevaMaestra) return toast('Escribe al menos una clave nueva');
      if (equipo && equipo.length < 4) return toast('La clave del equipo debe tener al menos 4 caracteres', 4000);
      if (nuevaAdmin && nuevaAdmin.length < 6) return toast('La clave de encargado debe tener al menos 6 caracteres', 4000);
      if (nuevaMaestra && nuevaMaestra.length < 8) return toast('La clave maestra debe tener al menos 8 caracteres', 4000);
      if (!REMOTE) return toast('En modo demostración no se usan claves');
      try {
        const rr = await api('saveClaves', { maestro: S.maestro, equipo, nuevaAdmin, nuevaMaestra });
        if (nuevaMaestra) S.maestro = nuevaMaestra;
        const txt = [equipo && `Inicial: <b>${esc(equipo)}</b> (quienes aún no tienen clave propia la pedirán al conectarse${rr.avisados ? `; se envió a ${pl(rr.avisados, 'correo')} registrado${rr.avisados > 1 ? 's' : ''}` : ''})`, nuevaAdmin && `Encargado: <b>${esc(nuevaAdmin)}</b>`, nuevaMaestra && 'Maestra: cambiada (guárdala bien)'].filter(Boolean).map(t => `<p>${t}</p>`).join('');
        modal('Claves actualizadas', txt, [{ label: 'Listo', cls: 'primary' }]);
        render();
      } catch (e) { toast(e.message, 4000); }
      break;
    }
    case 'reporteAhora': try { const r = await api('sendReport', { maestro: S.maestro, fecha: S.fecha }); toast(r.msg || 'Reporte enviado', 4000); } catch (e) { toast(e.message, 4000); } break;
    case 'ajApi': { const v = $('#ajApi').value.trim(); if (v && !/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/.test(v)) return toast('La URL debe terminar en /exec', 4000); LS.set('api', v); LS.del('srv'); LS.del('cv'); location.reload(); break; }
    case 'demoCargar': cargarEjemplo(); break;
    case 'demoBorrar': modal('Borrar datos de demostración', '<p>Se borrarán todos los registros guardados en este equipo.</p>', [{ label: 'Cancelar' }, { label: 'Borrar', cls: 'danger fill', fn: () => { ['db', 'srv', 'pending', 'cv'].forEach(k => LS.del(k)); location.reload(); } }]); break;
  }
});
document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.classList.contains('qty') && t.closest('.it')) { const id = t.closest('.it').dataset.id; clearTimeout(debounceCnt[id]); guardarConteo(id, t.value); }
  if (t.closest('.cat-ed') && S.catEdit) { S.catEdit.items[+t.closest('.cat-ed').dataset.n][t.dataset.k] = t.value; }
  if (t.id === 'cDosis') { const v = Number(t.value.replace(',', '.')); if (v > 0) S.calc.dosis = v; render(); }
  if (t.id === 'cCada') { const v = parseInt(t.value, 10); if (v > 0 && v <= 168) S.calc.cada = v; render(); }
  if (t.id === 'cDur') { const v = parseInt(t.value, 10); if (v > 0 && v <= 365) S.calc.dur = v; render(); }
  if (t.id === 'cU') { S.calc.u = t.value; render(); }
});
document.addEventListener('input', ev => {
  const t = ev.target;
  if (t.id === 'gq') guiaEstado();
  if (t.classList.contains('qty') && t.closest('.it')) filaEnVivo(t.closest('.it'));
  if (t.id === 'q') { S.q = t.value; const pos = t.selectionStart; render(); const n = $('#q'); n.focus(); n.setSelectionRange(pos, pos); }
  if (t.id === 'rxCant' && S.rxSel) { const el = $('#rxStock'); if (el) el.innerHTML = rxStockHtml(itemPorId(S.rxSel), disponible(S.rxSel, S.turnoRx), t.value); }
  if (t.id === 'ingQ') { S.ingQ = t.value; const l = $('#ingLista'); if (l) l.innerHTML = ingLista(); }
  if (t.id === 'dzQ') { S.dz.q = t.value; const l = $('#dzLista'); if (l) l.innerHTML = dzListaItems(); }
  if (t.classList.contains('dz-n') || t.classList.contains('dz-sel')) { S.dz[t.dataset.k] = t.value; dzRefrescar(); }
  if (t.id === 'rxQ') { S.rxQ = t.value; const pos = t.selectionStart; render(); const n = $('#rxQ'); n.focus(); n.setSelectionRange(pos, pos); }
});
document.addEventListener('keydown', ev => {
  const t = ev.target;
  if (ev.key === 'Enter' && t.classList.contains('qty') && t.closest('.it')) {
    ev.preventDefault();
    const all = [...document.querySelectorAll('.it .qty:not([disabled])')], i = all.indexOf(t);
    const next = all[i + 1]; const id = t.closest('.it').dataset.id;
    guardarConteo(id, t.value);
    if (next) { const nid = next.closest('.it').dataset.id; render(); const n = document.querySelector(`.it[data-id="${CSS.escape(nid)}"] .qty`); n?.focus(); n?.select(); }
    else { t.blur(); render(); }
  }
  if (ev.key === 'Enter' && t.id === 'gq') { ev.preventDefault(); guiaGuardar(t.value, true); }
  if (ev.key === 'Enter' && t.id === 'rxRef') { ev.preventDefault(); agregarReceta(); }
  if (ev.key === 'Enter' && t.id === 'rxQ') { const f = $('#rxRes button'); if (f) f.click(); }
  if (ev.key === 'Enter' && t.closest('#login')) $('#loginBtn').click();
});
document.addEventListener('focusout', () => setTimeout(() => {
  const a = document.activeElement;
  if (renderPendiente && !(a && main().contains(a) && a.matches('input,select,textarea'))) { renderPendiente = false; render(); }
}, 50));

$('#tabs').addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; S.view = b.dataset.view; if (S.view !== 'conteo') S.guia = null; if (S.view === 'mas') S.masSub = null; LS.set('view', S.view); render(); window.scrollTo(0, 0); });
function cambiarFecha(f) { if (!f) return; S.fecha = f; S.guia = null; S.rxSel = null; S.calc = null; invalidar(); render(); programarSync(50); }
$('#prevDay').onclick = () => cambiarFecha(addDays(S.fecha, -1));
$('#nextDay').onclick = () => cambiarFecha(addDays(S.fecha, 1));
$('#fechaInput').onchange = e => cambiarFecha(e.target.value);
$('#hoyBtn').onclick = () => { const t = turnoActual(); S.campo = t.turno === 'L' ? 'rl' : 'rn'; S.turnoRx = t.turno; cambiarFecha(t.fecha); };
$('#userChip').onclick = () => { S.view = 'mas'; S.masSub = null; render(); };
$('#syncPill').onclick = () => { toast(S.sync.msg || $('#syncPill span').textContent); programarSync(0); };

/* ---------- Ingreso ---------- */
function mostrarLogin(msg = '') {
  $('#login').hidden = false;
  $('#loginSub').textContent = CFG.subtitulo || '';
  $('#loginName').value = S.user || '';
  $('#loginClaveWrap').hidden = !REMOTE;
  $('#loginClave').value = ''; $('#loginClave').placeholder = S.clave ? 'Guardada en este equipo' : 'Primera vez: la clave inicial';
  $('#olvide').hidden = !REMOTE;
  $('#loginNames').innerHTML = '';   // sin sugerencias de nombres: la lista de personal es solo del administrador
  $('#loginErr').textContent = msg;
  setTimeout(() => $('#loginName').focus(), 50);
}
$('#loginBtn').onclick = async () => {
  const name = $('#loginName').value.trim().replace(/\s+/g, ' '), clave = $('#loginClave').value.trim();
  if (name.length < 2) { $('#loginErr').textContent = 'Escribe tu nombre'; return; }
  if (REMOTE && !clave && (!S.clave || name.toLowerCase() !== String(S.user).toLowerCase())) { $('#loginErr').textContent = 'Escribe tu clave'; return; }
  const btn = $('#loginBtn'); btn.disabled = true; btn.textContent = 'Entrando…';
  const prev = { user: S.user, clave: S.clave };
  S.user = name; if (REMOTE) S.clave = clave || (name.toLowerCase() === String(prev.user).toLowerCase() ? S.clave : '');
  try {
    const r = await api('hello'); LS.set('ultAbrir', Date.now());
    LS.set('user', S.user); LS.set('clave', S.clave);
    if (r.items?.length) { S.cat = r.items; LS.set('cat', S.cat); }
      S.cv = r.cv; LS.set('cv', S.cv);
    $('#login').hidden = true; invalidar(); render(); programarSync(0);
  } catch (e) {
    Object.assign(S, prev);
    $('#loginErr').textContent = e.code === 'clave' ? 'Clave incorrecta. ¿La olvidaste? Toca abajo.' : e.message;
  } finally { btn.disabled = false; btn.textContent = 'Entrar'; }
};

$('#olvide').onclick = () => {
  modal('¿Olvidaste la clave?', `<p>Escribe el correo que registraste en la app (Más → Correo para recuperar la clave). Te llegará una clave nueva al instante.</p>
    <label class="fld"><span>Tu correo</span><input id="olvCorreo" type="email" inputmode="email" autocomplete="email" placeholder="tucorreo@ejemplo.cl"></label>
    <p class="muted" style="font-size:14px">Si nunca registraste un correo, pide al administrador que restablezca tu clave.</p>`,
    [{ label: 'Cancelar' }, { label: 'Enviarme una clave nueva', cls: 'primary', fn: () => {
      const correo = ($('#olvCorreo').value || '').trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo)) { toast('Escribe un correo válido'); return false; }
      api('recuperar', { correo, user: $('#loginName').value.trim() }).then(r => { $('#loginErr').textContent = ''; modal('Recuperar clave', `<p>${esc(r.msg)}</p>`, [{ label: 'Listo', cls: 'primary' }]); }).catch(e => toast(e.message, 4000));
    } }]);
  setTimeout(() => $('#olvCorreo')?.focus(), 50);
};

/* ---------- Ejemplo (planilla en papel 10/12/2026) ---------- */
function cargarEjemplo() {
  const f = '2026-12-10';
  const rl = { '6250072': 10, '6100021': 10, '6100043': 0, '6250125': 2, '6250141': 5, '6100092': 3, '6250385': 5, '6250378': 20, '6250168': 7, '6250176': 20, '6250257': 6, '6251002': 5, '6250529': 0, '6250460': 2, '6350132': 3, '6350210': 0, '6350211': 3, 'X-XOLOFUNG': 2, '6100008': 35, '6150020': 15, '6100022': 40, '6157001': 230, '6150079': 20, '6150325': 24, '6150312': 100, '6150090': 20, '6150030': 60, '6150140': 19, '6150429': 105, '6150240': 30, '6150369': 26, '6150480': 522, '6150379': 13, '6150384': 50, '6150477': 30, 'X-SALBUTAMOL': 1, '6150403': 60, '6150011': 30, '6150017': 70, '6150460': 278, '6150479': 60, '6150482': 30, '6350074': 3, '6350137': 0, '6350050': 8, 'X-NEOLUCID': 1, '6350055': 2 };
  const rx = { '6157001': 34, '6150429': 15, '6150369': 14, '6150480': 117, '6350050': 1 };
  const base = parseYmd(f).getTime(), db = localDb(); let t = base + 8 * 3600e3;
  const add = (o, dt) => { t += dt; db.ops.push({ id: uid(), fecha: f, by: 'Ejemplo', cts: t, sts: new Date(t).toISOString(), k: '', item: '', val: '', ref: '', ind: '', desc: '', ...o }); };
  db.ops = db.ops.filter(o => o.fecha !== f);
  add({ t: 'resp', k: 'L', val: 'Responsable Turno Largo', desc: 'Responsable Turno Largo' }, 0);
  for (const id in rl) add({ t: 'count', k: 'rl', item: id, val: rl[id], desc: `Recibe Largo: ${itemPorId(id).nom} = ${rl[id]}` }, 5e3);
  add({ t: 'close', k: 'rl', desc: 'Cierra Recibe Turno Largo' }, 6e4);
  for (const id in rx) add({ t: 'rx', k: 'L', item: id, val: rx[id], desc: `Receta Turno Largo: ${itemPorId(id).nom} x${rx[id]}` }, 3600e3);
  add({ t: 'close', k: 'L', desc: 'Entrega Turno Largo' }, 3600e3);
  add({ t: 'resp', k: 'N', val: 'Responsable Turno Noche', desc: 'Responsable Turno Noche' }, 6e4);
  for (const id in rl) { const v = rl[id] - (rx[id] || 0); add({ t: 'count', k: 'rn', item: id, val: v, desc: `Recibe Noche: ${itemPorId(id).nom} = ${v}` }, 4e3); }
  add({ t: 'close', k: 'rn', desc: 'Cierra Recibe Turno Noche (cuadra)' }, 6e4);
  LS.set('db', db); toast('Ejemplo cargado'); cambiarFecha(f); S.view = 'resumen'; S.masSub = null; render();
}

/* ---------- Inicio ---------- */
$('#tituloApp').textContent = CFG.titulo;
document.title = CFG.titulo;
$('#demoBanner').hidden = REMOTE;
setSync(REMOTE ? 'idle' : 'demo');
render();
if (!S.user || (REMOTE && !S.clave)) mostrarLogin(); else { programarSync(0); if (LS.get('bio', null)) mostrarBloqueo(); else avisarApertura(false); }
setInterval(() => { if (document.visibilityState === 'visible') programarSync(0); }, 15000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { vigilarTurno(); programarSync(0); if (!$('#bioLock') && $('#login').hidden) avisarApertura(false); } });

/* Cambio de turno automático a las 08:00 y 20:00, aunque la app quede abierta */
let turnoKey = (t => t.fecha + t.turno)(turnoActual());
function vigilarTurno() {
  const t = turnoActual(), k = t.fecha + t.turno;
  if (k === turnoKey) return;
  const a = document.activeElement;
  if (S.guia || $('#modal').open || (a && main().contains(a) && a.matches('input,select,textarea'))) return; // no interrumpir: se revisa en 20 s
  const antes = turnoKey.slice(0, 10); turnoKey = k;
  if (!S.user || S.fecha !== antes) { render(); return; } // estaba mirando otro día: no se mueve
  S.fecha = t.fecha; S.campo = t.turno === 'L' ? 'rl' : 'rn'; S.turnoRx = t.turno; S.filtro = 'todos'; S.q = ''; S.rxSel = null; S.calc = null;
  if (S.view === 'mas' || S.view === 'planilla') S.view = 'inicio';
  invalidar(); render(); programarSync(50);
  const C = t.turno === 'L' ? 'rl' : 'rn', contado = !!dia(S.fecha).close[C];
  modal(`Empezó el ${TURNOS[t.turno]}`, `<p class="turno-cambio ${t.turno === 'L' ? 'dia' : 'noche'}">${t.turno === 'L' ? SVG.sol : SVG.luna}<span>${horarioTurno(t.turno)}</span></p>
    <p>${contado ? 'El conteo de este turno ya está cerrado.' : 'Recibe el turno contando los medicamentos del botiquín.'}</p>`,
    contado ? [{ label: 'Listo', cls: 'primary' }] : [{ label: 'Después' }, { label: 'Empezar a contar', cls: 'primary', fn: () => { setTimeout(() => { S.view = 'conteo'; S.campo = C; LS.set('view', 'conteo'); iniciarGuia(); }); } }]);
}
setInterval(vigilarTurno, 20000);
window.addEventListener('online', () => programarSync(0));
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
