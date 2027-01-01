/* =====================================================================
   Protocolos de emergencia (2.10.0)
   Sección propia de «Más», aparte de la calculadora. Contenido fijo:
   algoritmos AHA 2025 (adulto y pediátrico), atragantamiento y shock.
   Nada se guarda: el peso y el cronómetro quedan solo en memoria.
   ===================================================================== */
const PR_FUENTES = {
  aha: ['Algoritmos AHA 2025', 'https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/algorithms'],
  ssc: ['Surviving Sepsis Campaign 2021 (adulto)', 'https://doi.org/10.1097/CCM.0000000000005337'],
  sscp: ['Surviving Sepsis Campaign 2020 (niños)', 'https://doi.org/10.1097/PCC.0000000000002198'],
  wao: ['World Allergy Organization 2020 (anafilaxia)', 'https://doi.org/10.1016/j.waojou.2020.100472'],
  hem: ['Guía europea de sangrado mayor en trauma 2023', 'https://doi.org/10.1186/s13054-023-04327-7'],
  crash: ['CRASH-2 (ácido tranexámico)', 'https://doi.org/10.1016/S0140-6736(10)60835-5']
};
const PR_LISTA = [
  ['Paro cardíaco', [
    ['paroA', 'red', 'RCP avanzada adulto', 'Paro: FV / TV sin pulso · asistolia / AESP'],
    ['paroN', 'pink', 'RCP avanzada pediátrica', 'Dosis y descargas calculadas con el peso'],
    ['post', 'green', 'Después del paro (adulto)', 'Cuando vuelve el pulso']]],
  ['Arritmias con pulso', [
    ['bradiA', 'blue', 'Bradicardia adulto', 'Pulso lento con síntomas'],
    ['taquiA', 'orange', 'Taquicardia adulto', 'Pulso rápido · cardioversión'],
    ['bradiN', 'blue', 'Bradicardia pediátrica', 'Con el peso del niño'],
    ['taquiN', 'orange', 'Taquicardia pediátrica', 'Con el peso del niño']]],
  ['Atragantamiento', [
    ['heim', 'teal', 'Atragantamiento (Heimlich)', 'Adulto · niño · lactante']]],
  ['Shock', [
    ['shock', 'indigo', 'Shock: reconocer y primeros pasos', 'Todos los tipos de shock', 'rec'],
    ['shock', 'red', 'Hipovolémico / hemorrágico', 'Sangrado, deshidratación', 'hipo'],
    ['shock', 'orange', 'Séptico', 'Infección grave', 'sep'],
    ['shock', 'pink', 'Anafiláctico', 'Alergia grave', 'ana'],
    ['shock', 'blue', 'Neurogénico', 'Lesión de columna', 'neu'],
    ['shock', 'gray', 'Cardiógeno', 'Falla del corazón', 'car'],
    ['shock', 'green', 'Obstructivo', 'Neumotórax a tensión · taponamiento · TEP', 'obs']]]
];
const PR_TIT = { paroA: 'RCP avanzada adulto', paroN: 'RCP avanzada pediátrica', post: 'Después del paro', bradiA: 'Bradicardia adulto', taquiA: 'Taquicardia adulto',
  bradiN: 'Bradicardia pediátrica', taquiN: 'Taquicardia pediátrica', heim: 'Atragantamiento', shock: 'Shock' };

const prEst = () => S.pr || (S.pr = { id: null, ramal: 'fv', ramalN: 'fv', heim: 'a', tipo: 'rec', pac: 'a', peso: '', edad: '', pesoA: '', pesoS: '', cr: null });

/* ---------- Piezas del esquema ---------- */
const prLi = xs => xs && xs.length ? `<ul>${xs.map(x => `<li>${x}</li>`).join('')}</ul>` : '';
const prPaso = (n, t, xs, c = 'blue') => `<div class="pr-paso ${c}"><div class="pr-t">${n ? `<span class="pr-n">${n}</span>` : ''}<span>${t}</span></div>${prLi(xs)}</div>`;
const prFl = (t = '', c = '') => `<div class="pr-fl ${c}">${t ? `<span>${t}</span>` : ''}</div>`;
const prPreg = (t, xs) => `<div class="pr-preg"><div class="pr-pt">${t}</div>${prLi(xs)}</div>`;
const prRamas = (si, no, tSi = 'SÍ', tNo = 'NO') => `<div class="pr-ramas"><div class="pr-rama"><div class="pr-rh si">${tSi}</div>${si}</div><div class="pr-rama"><div class="pr-rh no">${tNo}</div>${no}</div></div>`;
const prVuelta = t => `<div class="pr-vuelta">↻ ${t}</div>`;
const prCaja = (t, html, c = '') => `<div class="pr-caja ${c}"><div class="pr-ct">${t}</div>${html}</div>`;
const prLey = () => `<div class="pr-ley"><span class="pr-c blue">Acción</span><span class="pr-c red">Descarga</span><span class="pr-c orange">Medicamento</span><span class="pr-c pink">Pregunta</span><span class="pr-c green">Estabilizar</span></div>`;
const prFuentes = ks => `<div class="pr-fuente">Fuente: ${ks.map(k => `<a href="${PR_FUENTES[k][1]}" target="_blank" rel="noopener">${PR_FUENTES[k][0]}</a>`).join(' · ')}</div>
  <div class="dz-guia-s"><b>⚠ Es una guía rápida.</b> No reemplaza la indicación del médico ni el protocolo de tu servicio.</div>`;
const prSeg = (k, opts) => `<div class="seg pr-seg">${opts.map(([v, t]) => `<button data-pr="set" data-k="${k}" data-v="${v}" class="${S.pr[k] === v ? 'on' : ''}">${t}</button>`).join('')}</div>`;
const prF = (n, d = 2) => dzF(Math.round(n * 1000) / 1000, d);

/* ---------- Peso (solo en memoria) ---------- */
function prPesoEdad(e) { return e < 1 ? 0.5 * e * 12 + 4 : e <= 5 ? 2 * e + 8 : 3 * e + 7; }   // fórmula APLS
function prPesoN() {
  const p = dzNum(S.pr.peso); if (p > 0 && p <= 150) return { kg: p, est: false };
  const e = dzNum(S.pr.edad); if (e != null && e >= 0 && e <= 14) return { kg: Math.round(prPesoEdad(e) * 10) / 10, est: true };
  return null;
}
const prPesoK = k => { const p = dzNum(S.pr[k]); return p > 0 && p <= 300 ? p : null; };
function prPesoHtml() {
  const w = prPesoN();
  return `<div class="pr-peso">
    <div class="pr-pf"><label>Peso del niño<span class="row-flex"><input class="rin pr-in" data-k="peso" inputmode="decimal" placeholder="kg" value="${esc(S.pr.peso)}"><span class="muted">kg</span></span></label>
      <label>o edad<span class="row-flex"><input class="rin pr-in" data-k="edad" inputmode="decimal" placeholder="años" value="${esc(S.pr.edad)}"><span class="muted">años</span></span></label></div>
    <div class="pr-pres" data-prc="pesoTxt">${prPesoTxt(w)}</div></div>`;
}
function prPesoTxt(w = prPesoN()) {
  if (!w) return 'Escribe el peso para ver las dosis en mg, ml y joules.';
  return w.est ? `Peso <b>estimado por edad: ${prF(w.kg, 1)} kg</b>. Si puedes, usa el peso real.` : `Dosis calculadas para <b>${prF(w.kg, 1)} kg</b>.`;
}
/* Dosis por kilo: muestra la regla y, si hay peso, el resultado */
const PRC = {};
function prD(key, regla, fn) {
  PRC[key] = () => { const w = prPesoN(); return w ? `${regla} → <b>${fn(w.kg)}</b>` : regla; };
  return `<span data-prc="${key}">${PRC[key]()}</span>`;
}
function prDA(key, k, regla, fn) {   // dosis por kilo de adulto (peso opcional)
  PRC[key] = () => { const p = prPesoK(k); return p ? `${regla} → <b>${fn(p)}</b>` : regla; };
  return `<span data-prc="${key}">${PRC[key]()}</span>`;
}
const prMl = (mg, conc) => `${prF(mg)} mg = ${prF(mg / conc)} ml`;
const P_ADR = p => { const mg = Math.min(0.01 * p, 1); return `${prF(mg, 3)} mg = ${prF(mg / 0.1)} ml de la dilución 0,1 mg/ml`; };
const P_AMI = p => `${prMl(Math.min(5 * p, 300), 50)} (ampolla 150 mg/3 ml)`;
const P_LID = p => `${prMl(p, 20)} de lidocaína 2 %`;
const P_ATR = p => { const mg = Math.min(Math.max(0.02 * p, 0.1), 0.5); return `${prF(mg, 3)} mg = ${prF(mg)} ml (ampolla 1 mg/1 ml)`; };
const P_ADE1 = p => prMl(Math.min(0.1 * p, 6), 3);
const P_ADE2 = p => prMl(Math.min(0.2 * p, 12), 3);
const P_J = (a, b) => p => b ? `${prF(a * p, 0)}–${prF(b * p, 0)} J` : `${prF(a * p, 0)} J`;
function prRefrescar() { document.querySelectorAll('[data-prc]').forEach(el => { const f = PRC[el.dataset.prc]; if (f) el.innerHTML = f(); }); }
PRC.pesoTxt = () => prPesoTxt();

/* ---------- Tarjetas comunes ---------- */
const prCalidadA = () => prCaja('RCP de buena calidad', prLi(['Empuja fuerte: <b>5 a 6 cm</b> y deja que el pecho vuelva completo', 'Rápido: <b>100 a 120 por minuto</b>', 'Sin pausas largas (menos de 10 s)', 'Cambia al que comprime <b>cada 2 minutos</b> o antes si se cansa',
  'Sin vía aérea avanzada: <b>30 compresiones : 2 ventilaciones</b>', 'Con tubo o dispositivo supraglótico: <b>1 ventilación cada 6 s</b> (10 por minuto) sin parar las compresiones', 'No ventiles de más', 'Capnografía: si el CO₂ espirado baja, mejora la RCP']), 'blue');
const prCalidadN = () => prCaja('RCP de buena calidad (niño)', prLi(['Empuja <b>un tercio del pecho</b>: ≈ 4 cm en lactante, ≈ 5 cm en niño', '<b>100 a 120 por minuto</b> y deja que el pecho vuelva', 'Lactante: <b>dos pulgares rodeando el pecho</b> o <b>talón de una mano</b> (ya no se usan dos dedos)',
  '<b>15:2</b> con 2 reanimadores antes de la pubertad · <b>30:2</b> con 1 reanimador o después de la pubertad', 'Con vía aérea avanzada: <b>1 ventilación cada 2–3 s</b> sin parar las compresiones', 'Cambia al que comprime cada 2 minutos']), 'blue');
const prCausas = ped => prCaja(ped ? 'Causas que se pueden tratar: 6 H y 5 T' : 'Causas que se pueden tratar: 5 H y 5 T', `<div class="pr-ht">${[
  ['Hipovolemia', 'volumen'], ['Hipoxia', 'oxígeno y vía aérea'], ['Hidrogeniones (acidosis)', 'ventilar bien'],
  ...(ped ? [['Hipoglicemia', 'glucosa']] : []), ['Hipo / hiperkalemia', 'corregir el potasio'], ['Hipotermia', 'calentar'],
  ['Neumotórax a tensión', 'descomprimir con aguja'], ['Taponamiento cardíaco', 'pericardiocentesis'], ['Tóxicos', 'antídoto'],
  ['Trombosis pulmonar (TEP)', 'trombólisis'], ['Trombosis coronaria (infarto)', 'reperfusión']].map(([a, b]) => `<div><b>${a}</b><span>→ ${b}</span></div>`).join('')}</div>`, 'gray');
const prRce = () => prCaja('¿Volvió el pulso? (RCE)', prLi(['Pulso y presión', 'Subida brusca y mantenida del CO₂ espirado', 'Se mueve, respira o tose']) + `<button class="btn sm" data-pr="abrir" data-id="post">Ver «Después del paro» ›</button>`, 'green');
const prIrCalc = t => `<button class="btn sm pr-calc" data-act="sub" data-sub="dosis">${t} ›</button>`;

/* ---------- Cronómetro del paro ---------- */
let prTimer = null, prAudio = null, prLock = null;
const prMMSS = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function prCronoHtml() {
  const c = S.pr.cr;
  if (!c) return prCaja('Cronómetro del paro', `<p class="pr-p">Cuenta los ciclos de 2 minutos, avisa con sonido cuándo revisar el ritmo y te dice cuándo toca la adrenalina.</p><button class="btn primary big" data-pr="crIni">▶ Iniciar cronómetro</button>`, 'crono');
  const vivo = !c.fin;
  return prCaja('Cronómetro del paro', `
    <div class="pr-cr-top"><div><div class="pr-cr-k">Tiempo total</div><div class="pr-cr-big" id="crTot"></div></div>
      <div><div class="pr-cr-k">Ciclo de 2 min</div><div class="pr-cr-big" id="crCic"></div></div></div>
    <div class="pr-cr-msg" id="crMsg"></div>
    <div class="pr-cr-adr" id="crAdr"></div>
    ${vivo ? `<div class="pr-cr-bts">
      <button class="btn pr-b-red" data-pr="crDesc">⚡ Descarga</button>
      <button class="btn pr-b-or" data-pr="crAdr">💉 Adrenalina</button>
      <button class="btn" data-pr="crAnti">💉 Antiarrítmico</button>
      <button class="btn" data-pr="crCiclo">↻ Nuevo ciclo</button>
      <button class="btn pr-b-gr" data-pr="crRce">✓ Volvió el pulso</button>
      <button class="btn" data-pr="crFin">■ Terminar</button></div>` : `<button class="btn" data-pr="crBorrar">Borrar y empezar de nuevo</button>`}
    <div class="pr-cr-log">${c.log.slice().reverse().map(([t, x]) => `<div><b>${prMMSS(t - c.t0)}</b> ${x}</div>`).join('')}</div>`, 'crono');
}
function prTick() {
  const c = S.pr && S.pr.cr; if (!c) return;
  const ahora = c.fin || Date.now(), tot = $('#crTot'); if (!tot) return;
  tot.textContent = prMMSS(ahora - c.t0);
  const enCiclo = (ahora - c.ciclo0) % 120000, resta = 120000 - enCiclo, nCiclo = Math.floor((ahora - c.ciclo0) / 120000);
  $('#crCic').textContent = c.fin ? '—' : prMMSS(resta);
  if (!c.fin && nCiclo > c.avisados) { c.avisados = nCiclo; prBip(); }
  const msg = $('#crMsg');
  if (c.fin) { msg.className = 'pr-cr-msg'; msg.textContent = c.rce ? 'Terminado: volvió el pulso.' : 'Cronómetro detenido.'; }
  else if (resta <= 10000 || enCiclo < 8000 && nCiclo > 0) { msg.className = 'pr-cr-msg alerta'; msg.textContent = 'REVISA EL RITMO y cambia al que comprime'; }
  else { msg.className = 'pr-cr-msg'; msg.textContent = `Ciclo ${nCiclo + 1} · RCP sin parar`; }
  const a = $('#crAdr'), ult = c.adr.length ? c.adr[c.adr.length - 1] : null;
  if (!ult) { a.className = 'pr-cr-adr'; a.textContent = 'Adrenalina: aún no se ha dado'; return; }
  const d = ahora - ult;
  a.className = 'pr-cr-adr ' + (c.fin ? '' : d >= 300000 ? 'rojo' : d >= 180000 ? 'nar' : '');
  a.textContent = `Adrenalina ${c.adr.length}ª hace ${prMMSS(d)} · ` + (c.fin ? '' : d >= 300000 ? '¡YA TOCA la siguiente!' : d >= 180000 ? 'ya puedes dar la siguiente (3–5 min)' : `la siguiente en ${prMMSS(180000 - d)}`);
}
function prBip() {
  try { navigator.vibrate && navigator.vibrate([300, 150, 300]); } catch (e) {}
  try {
    if (!prAudio) return; const t = prAudio.currentTime;
    [0, 0.35].forEach(dt => { const o = prAudio.createOscillator(), g = prAudio.createGain(); o.frequency.value = 880; g.gain.value = 0.25; o.connect(g); g.connect(prAudio.destination); o.start(t + dt); o.stop(t + dt + 0.22); });
  } catch (e) {}
}
function prCrono(act) {
  const ahora = Date.now(); let c = S.pr.cr;
  const log = x => c.log.push([ahora, x]);
  if (act === 'crIni') {
    try { prAudio = prAudio || new (window.AudioContext || window.webkitAudioContext)(); prAudio.resume && prAudio.resume(); } catch (e) {}
    try { navigator.wakeLock && navigator.wakeLock.request('screen').then(l => { prLock = l; }).catch(() => {}); } catch (e) {}
    c = S.pr.cr = { t0: ahora, ciclo0: ahora, avisados: 0, adr: [], desc: 0, anti: 0, log: [], fin: null, rce: false };
    log('Inicio de RCP');
  } else if (!c) return;
  else if (act === 'crDesc') { c.desc++; log(`⚡ Descarga ${c.desc}`); c.ciclo0 = ahora; c.avisados = 0; }
  else if (act === 'crAdr') { c.adr.push(ahora); log(`💉 Adrenalina ${c.adr.length}ª dosis`); }
  else if (act === 'crAnti') { c.anti++; log(`💉 Antiarrítmico ${c.anti}ª dosis`); }
  else if (act === 'crCiclo') { log('↻ Nuevo ciclo de 2 min'); c.ciclo0 = ahora; c.avisados = 0; }
  else if (act === 'crRce' || act === 'crFin') { c.rce = act === 'crRce'; log(c.rce ? '✓ Volvió el pulso (RCE)' : '■ Terminado'); c.fin = ahora; }
  else if (act === 'crBorrar') { S.pr.cr = null; }
  if (S.pr.cr && !S.pr.cr.fin) { if (!prTimer) prTimer = setInterval(prTick, 500); }
  else { clearInterval(prTimer); prTimer = null; try { prLock && prLock.release(); } catch (e) {} prLock = null; }
  const box = $('#prCrono'); if (box) box.innerHTML = prCronoHtml();
  prTick();
}

/* ---------- Cada protocolo ---------- */
function prParoA() {
  const fv = S.pr.ramal === 'fv';
  const camino = fv ? [
    prPaso(2, '⚡ DESCARGA', ['Bifásico: la energía que indica el equipo (120–200 J); si no sabes, la máxima', 'Monofásico: 360 J', 'Vuelve a comprimir <b>de inmediato</b>'], 'red'), prFl(),
    prPaso(3, 'RCP 2 minutos', ['Instala vía venosa o intraósea'], 'blue'), prFl(),
    prPreg('¿El ritmo es desfibrilable?'), prFl('SÍ'),
    prPaso(4, '⚡ DESCARGA', ['Misma energía o mayor'], 'red'), prFl(),
    prPaso(5, 'RCP 2 minutos + 💉 ADRENALINA', ['<b>Adrenalina 1 mg EV/IO cada 3–5 min</b>', 'Considera vía aérea avanzada y capnografía'], 'orange'), prFl(),
    prPreg('¿El ritmo es desfibrilable?'), prFl('SÍ'),
    prPaso(6, '⚡ DESCARGA', [], 'red'), prFl(),
    prPaso(7, 'RCP 2 minutos + 💉 ANTIARRÍTMICO', ['<b>Amiodarona 300 mg</b> en bolo; 2ª dosis <b>150 mg</b>', 'o <b>Lidocaína</b> ' + prDA('lidA1', 'pesoA', '1–1,5 mg/kg', p => `${prF(p)}–${prF(1.5 * p)} mg`) + '; 2ª dosis ' + prDA('lidA2', 'pesoA', '0,5–0,75 mg/kg', p => `${prF(0.5 * p)}–${prF(0.75 * p)} mg`), 'Trata las causas (5 H y 5 T)'], 'orange'),
    prVuelta('Vuelve al paso 4: descarga → RCP 2 min → adrenalina cada 3–5 min'),
    `<p class="pr-nota">Si en cualquier control <b>NO es desfibrilable</b>: sin pulso → cambia a «Asistolia / AESP»; con pulso → «Después del paro».</p>`
  ] : [
    prPaso(2, '💉 ADRENALINA lo antes posible', ['<b>Adrenalina 1 mg EV/IO</b>', 'La asistolia <b>NO</b> se desfibrila'], 'orange'), prFl(),
    prPaso(3, 'RCP 2 minutos', ['Vía venosa o intraósea', '<b>Adrenalina 1 mg cada 3–5 min</b>', 'Considera vía aérea avanzada y capnografía'], 'blue'), prFl(),
    prPreg('¿El ritmo es desfibrilable?'), prFl('NO'),
    prPaso(4, 'RCP 2 minutos', ['Busca y trata la causa (5 H y 5 T)'], 'blue'), prFl(),
    prPreg('¿El ritmo es desfibrilable?'),
    prRamas(`<p>Sin pulso: <b>vuelve al paso 3</b>.</p><p>Con pulso: «Después del paro».</p>`, `<p>Pasa a «FV / TV sin pulso» y da una <b>descarga</b>.</p>`, 'NO', 'SÍ')
  ];
  return prLey() + `<div id="prCrono">${prCronoHtml()}</div>` +
    prPaso(0, 'No responde y no respira (o solo boquea)', ['Pide ayuda y el desfibrilador', 'Revisa el pulso en no más de 10 s'], 'gray') + prFl() +
    prPaso(1, 'Inicia RCP', ['Comprime fuerte y rápido', 'Ventila con bolsa-mascarilla y oxígeno', 'Conecta el monitor / desfibrilador'], 'blue') + prFl() +
    prPreg('¿El ritmo es desfibrilable?') +
    `<div class="seg pr-seg pr-ramal">${[['fv', 'SÍ<small>FV / TV sin pulso</small>'], ['as', 'NO<small>Asistolia / AESP</small>']].map(([v, t]) => `<button data-pr="set" data-k="ramal" data-v="${v}" class="${S.pr.ramal === v ? 'on' : ''}">${t}</button>`).join('')}</div>` +
    camino.join('') + prRce() + prCalidadA() +
    prCaja('Dosis adulto', prLi(['<b>Adrenalina</b> 1 mg EV/IO cada 3–5 min', '<b>Amiodarona</b> 300 mg; 2ª dosis 150 mg', '<b>Lidocaína</b> 1–1,5 mg/kg; 2ª dosis 0,5–0,75 mg/kg']) +
      `<label class="pr-pa">Peso (opcional, para la lidocaína) <input class="rin pr-in" data-k="pesoA" inputmode="decimal" placeholder="kg" value="${esc(S.pr.pesoA)}"> kg</label>`, 'orange') +
    prCausas(false) + prFuentes(['aha']);
}
function prParoN() {
  const fv = S.pr.ramalN === 'fv';
  const camino = fv ? [
    prPaso(2, '⚡ DESCARGA lo antes posible', [prD('j1', '1ª descarga 2 J/kg', P_J(2))], 'red'), prFl(),
    prPaso(3, 'RCP 2 minutos', ['Vía venosa o intraósea'], 'blue'), prFl(),
    prPreg('¿El ritmo es desfibrilable?'), prFl('SÍ'),
    prPaso(4, '⚡ DESCARGA', [prD('j2', '2ª descarga 4 J/kg', P_J(4))], 'red'), prFl(),
    prPaso(5, 'RCP 2 minutos + 💉 ADRENALINA', [prD('adr1', 'Adrenalina 0,01 mg/kg (máx. 1 mg)', P_ADR), 'Repite cada 3–5 min', 'Considera vía aérea avanzada y capnografía'], 'orange'), prFl(),
    prPreg('¿El ritmo es desfibrilable?'), prFl('SÍ'),
    prPaso(6, '⚡ DESCARGA', [prD('j3', 'Siguientes: 4 J/kg o más, máx. 10 J/kg o dosis de adulto', P_J(4, 10))], 'red'), prFl(),
    prPaso(7, 'RCP 2 minutos + 💉 ANTIARRÍTMICO', [prD('ami', 'Amiodarona 5 mg/kg (máx. 300 mg), hasta 3 dosis', P_AMI), prD('lid', 'o Lidocaína 1 mg/kg', P_LID), 'Trata las causas (6 H y 5 T)'], 'orange'),
    prVuelta('Vuelve al paso 4: descarga → RCP 2 min → adrenalina cada 3–5 min'),
    `<p class="pr-nota">Si en un control <b>NO es desfibrilable</b>: sin pulso → «Asistolia / AESP»; con pulso → cuidados después del paro.</p>`
  ] : [
    prPaso(2, '💉 ADRENALINA lo antes posible', [prD('adr2', 'Adrenalina 0,01 mg/kg (máx. 1 mg)', P_ADR), 'La asistolia <b>NO</b> se desfibrila'], 'orange'), prFl(),
    prPaso(3, 'RCP 2 minutos', ['Vía venosa o intraósea', 'Adrenalina cada 3–5 min', 'Considera vía aérea avanzada y capnografía'], 'blue'), prFl(),
    prPreg('¿El ritmo es desfibrilable?'), prFl('NO'),
    prPaso(4, 'RCP 2 minutos', ['Busca y trata la causa (6 H y 5 T)'], 'blue'), prFl(),
    prPreg('¿El ritmo es desfibrilable?'),
    prRamas('<p>Sin pulso: <b>vuelve al paso 3</b>.</p><p>Con pulso: cuidados después del paro.</p>', '<p>Pasa a «FV / TV sin pulso» y da una <b>descarga</b>.</p>', 'NO', 'SÍ')
  ];
  return prPesoHtml() + prLey() + `<div id="prCrono">${prCronoHtml()}</div>` +
    prPaso(1, 'Inicia RCP', ['Ventila con bolsa-mascarilla y oxígeno', 'Conecta el monitor / desfibrilador'], 'blue') + prFl() +
    prPreg('¿El ritmo es desfibrilable?') +
    `<div class="seg pr-seg pr-ramal">${[['fv', 'SÍ<small>FV / TV sin pulso</small>'], ['as', 'NO<small>Asistolia / AESP</small>']].map(([v, t]) => `<button data-pr="set" data-k="ramalN" data-v="${v}" class="${S.pr.ramalN === v ? 'on' : ''}">${t}</button>`).join('')}</div>` +
    camino.join('') + prCalidadN() +
    prCaja('Preparar la adrenalina 0,1 mg/ml', prLi(['1 ampolla de adrenalina <b>1 mg/1 ml</b> + <b>9 ml de suero fisiológico</b> = 10 ml', 'Queda <b>0,1 mg por ml</b>: la dosis es <b>0,1 ml por kilo</b>', 'Rotula la jeringa']), 'orange') +
    prCausas(true) + prFuentes(['aha']);
}
function prPost() {
  return prPaso(1, 'Volvió el pulso (RCE)', [], 'green') + prFl() +
    prPaso(2, 'Vía aérea', ['Evalúa la vía aérea', 'Instala o cambia a vía aérea avanzada si hace falta', 'Confirma la posición (capnografía)'], 'blue') + prFl() +
    prPaso(3, 'Oxígeno y ventilación', ['Oxígeno al 100 % hasta poder medir la saturación', 'Meta <b>SpO₂ 90–98 %</b> (PaO₂ 60–105 mmHg)', 'Meta <b>PaCO₂ 35–45 mmHg</b>'], 'blue') + prFl() +
    prPaso(4, 'Presión', ['Meta <b>PAM ≥ 65 mmHg</b>', 'Volumen y/o vasopresor según indicación'], 'orange') + prFl() +
    prPaso(5, 'Exámenes pronto', ['<b>ECG de 12 derivaciones</b>', 'Considera TAC y/o ecografía'], 'blue') + prFl() +
    prPaso(6, 'Trata la causa del paro', ['Coronariografía urgente si: supradesnivel del ST, shock cardiógeno, arritmias que se repiten o isquemia grave'], 'orange') + prFl() +
    prPreg('Sin sedación, ¿obedece órdenes?') +
    prRamas(prPaso(0, 'Cuidado intensivo', ['Coronariografía si corresponde'], 'green'),
      prPaso(0, 'Cuidado intensivo', ['<b>Control de temperatura: 32–37,5 °C</b>, lo antes posible', 'EEG para buscar convulsiones', 'Coronariografía si corresponde', 'Pronóstico neurológico después de 72 h'], 'green'), 'SÍ', 'NO o no se sabe') +
    prCaja('Metas siempre', prLi(['PAM ≥ 65 mmHg', 'SpO₂ 90–98 %', 'PaCO₂ 35–45 mmHg', 'Glicemia entre 70 y 180 mg/dl', 'Evitar la fiebre', 'Considera antibióticos']), 'green') + prFuentes(['aha']);
}
function prBradiA() {
  return prPaso(1, 'Pulso lento', ['Por lo general <b>menos de 50 por minuto</b>'], 'gray') + prFl() +
    prPreg('¿Tiene síntomas graves?', ['Presión baja', 'Confusión o decaimiento brusco', 'Signos de shock', 'Dolor de pecho', 'Falla cardíaca aguda']) +
    prRamas(
      prPaso(2, 'Apoyo', ['Vía aérea y oxígeno', 'Ventila si hace falta', 'Monitor, pulso, vía venosa', 'ECG de 12 derivaciones'], 'green') + prFl() +
      prPaso(3, '💉 ATROPINA', ['<b>1 mg EV en bolo</b>', 'Repite cada 3–5 min', '<b>Máximo 3 mg</b>'], 'orange') + prFl('si no sirve') +
      prPaso(4, 'Marcapaso y/o infusión', ['<b>Marcapaso transcutáneo</b>', 'y/o <b>Dopamina 5–20 mcg/kg/min</b>', 'o <b>Adrenalina 2–10 mcg/min</b>'], 'red') + prFl() +
      prPaso(5, 'Considera', ['Especialista', 'Marcapaso transvenoso'], 'blue'),
      prPaso(0, 'Observa y busca la causa', ['Oxígeno si le falta', 'ECG de 12 derivaciones', 'Sigue controlando'], 'green')) +
    prCaja('Causas frecuentes', prLi(['Infarto o isquemia', 'Fármacos: betabloqueadores, bloqueadores de calcio, digoxina', 'Falta de oxígeno', 'Potasio alto']), 'gray') +
    prIrCalc('Calcular ml/h de la infusión en la Calculadora de dosis') + prFuentes(['aha']);
}
function prTaquiA() {
  return prPaso(1, 'Pulso rápido', ['Por lo general <b>150 o más por minuto</b>'], 'gray') + prFl() +
    prPaso(2, 'Evalúa y apoya', ['Vía aérea; ventila si hace falta', 'Oxígeno si la saturación está baja', 'Monitor, presión y saturación', 'Vía venosa', 'ECG de 12 derivaciones'], 'green') + prFl() +
    prPreg('¿Tiene síntomas graves por la taquicardia?', ['Presión baja', 'Confusión brusca', 'Signos de shock', 'Dolor de pecho', 'Falla cardíaca aguda']) +
    prRamas(
      prPaso(3, '⚡ CARDIOVERSIÓN SINCRONIZADA', ['Seda si se puede', 'Si es QRS angosto y regular, puedes probar adenosina mientras preparas']) +
      prCaja('Energía (bifásico)', prLi(['Fibrilación auricular: <b>200 J</b>', 'Flutter auricular: <b>200 J</b>', 'QRS angosto regular: <b>100 J</b>', 'TV monomorfa: <b>100 J</b>', 'TV polimorfa: <b>desfibrila</b> (sin sincronizar)', 'Si no sirve, sube la energía']), 'red'),
      prPreg('¿QRS ancho? (0,12 s o más)') +
      prRamas(prPaso(0, 'QRS ancho', ['Adenosina <b>solo si es regular y monomorfa</b>', 'Antiarrítmico en infusión', 'Llama al especialista'], 'orange'),
        prPaso(0, 'QRS angosto', ['<b>Maniobras vagales</b> (si es regular)', '<b>Adenosina</b> (si es regular)', 'Betabloqueador o bloqueador de calcio', 'Especialista'], 'orange'), 'SÍ', 'NO'), 'SÍ', 'NO') +
    prCaja('Dosis', prLi(['<b>Adenosina</b> 6 mg EV en bolo rápido + 20 ml de suero de inmediato; si no sirve, <b>12 mg</b>', '<b>Amiodarona</b> 150 mg en 10 min (repite si vuelve la TV); luego 1 mg/min por 6 h', '<b>Procainamida</b> 20–50 mg/min hasta que ceda, baje la presión, el QRS se ensanche más de 50 % o llegue a 17 mg/kg; evítala con QT largo o falla cardíaca']), 'orange') +
    prCaja('Maniobra vagal modificada', prLi(['Sentado: que sople una jeringa de 10 ml con fuerza por 15 s', 'Luego acuéstalo de inmediato y levántale las piernas 15 s']), 'blue') +
    prFuentes(['aha']);
}
function prBradiN() {
  return prPesoHtml() + prPaso(1, 'Niño con pulso lento', [], 'gray') + prFl() +
    prPreg('¿Tiene compromiso?', ['Conciencia alterada', 'Signos de shock', 'Presión baja']) +
    prRamas(
      prPaso(2, 'Apoyo', ['Vía aérea', '<b>Ventila con bolsa y oxígeno</b>', 'Monitor y pulso'], 'green') + prFl() +
      prPreg('¿Sigue lento y con compromiso?') + prFl('SÍ') +
      prPaso(3, 'Si el pulso es menor de 60: RCP', ['Vía venosa o intraósea', prD('adrB', '💉 Adrenalina 0,01 mg/kg cada 3–5 min', P_ADR), prD('atrB', '💉 Atropina 0,02 mg/kg si es vagal o bloqueo AV (mín. 0,1 mg, máx. 0,5 mg; repetir 1 vez)', P_ATR)], 'orange') + prFl() +
      prPaso(4, 'Trata la causa', ['Considera marcapaso'], 'blue') + prFl() +
      prPreg('Pulso cada 2 min: ¿hay pulso?') +
      prRamas('<p>Sigue en el paso 3.</p>', '<p>Pasa a <b>RCP avanzada pediátrica</b>.</p>'),
      prPaso(0, 'Observa y busca la causa', ['Vía aérea y oxígeno si hace falta', 'ECG de 12 derivaciones'], 'green')) +
    prCaja('Causas frecuentes', prLi(['<b>Falta de oxígeno</b> (la más común)', 'Hipotermia', 'Tóxicos o medicamentos', 'Presión intracraneana alta', 'Tono vagal', 'Bloqueo cardíaco']), 'gray') + prFuentes(['aha']);
}
function prTaquiN() {
  return prPesoHtml() + prPaso(1, 'Evalúa y apoya', ['Vía aérea; ventila con oxígeno si hace falta', 'Monitor, vía venosa o intraósea', 'ECG de 12 derivaciones'], 'green') + prFl() +
    prPreg('¿Sinusal o supraventricular (TSV)?') +
    prRamas(prPaso(0, 'Probable SINUSAL', ['Onda P normal', 'RR variable', 'Lactante < 220 · niño < 180', '→ <b>busca y trata la causa</b> (fiebre, dolor, deshidratación)'], 'green'),
      prPaso(0, 'Probable TSV', ['Sin onda P o anormal', 'RR fijo', 'Lactante ≥ 220 · niño ≥ 180', 'Empieza de golpe'], 'orange'), 'SINUSAL', 'TSV / otra') + prFl() +
    prPreg('¿Tiene compromiso?', ['Conciencia alterada', 'Signos de shock', 'Presión baja']) +
    prRamas(
      prPaso(0, 'QRS angosto (≤ 0,09 s)', ['<b>Adenosina</b> si hay vía', 'o <b>⚡ cardioversión sincronizada</b>'], 'red') +
      prPaso(0, 'QRS ancho (> 0,09 s)', ['<b>⚡ Cardioversión sincronizada</b>', 'Especialista antes de más fármacos'], 'red'),
      prPaso(0, 'QRS angosto', ['<b>Maniobras vagales</b>', 'Luego <b>adenosina</b>'], 'orange') +
      prPaso(0, 'QRS ancho', ['Si es regular y monomorfa: adenosina', '<b>Llama al especialista</b>'], 'orange')) +
    prCaja('Dosis', prLi([prD('cvN', '⚡ Cardioversión: 0,5–1 J/kg; si no sirve, 2 J/kg', p => `${P_J(0.5, 1)(p)}, luego ${P_J(2)(p)}`), prD('ade1', '💉 Adenosina 0,1 mg/kg (máx. 6 mg) en bolo rápido + suero', P_ADE1), prD('ade2', '2ª dosis 0,2 mg/kg (máx. 12 mg)', P_ADE2), 'Adenosina 6 mg/2 ml = 3 mg/ml', 'Seda si hace falta, pero no atrases la cardioversión']), 'orange') +
    prCaja('Maniobras vagales en niños', prLi(['Lactante: bolsa con agua y hielo sobre la cara 15–20 s, <b>sin tapar nariz ni boca</b>', 'Niño mayor: que sople una jeringa o una bombilla tapada']), 'blue') + prFuentes(['aha']);
}
function prHeim() {
  const h = S.pr.heim;
  const grave = prPreg('¿Está grave?', ['No puede hablar, toser ni ' + (h === 'l' ? 'llorar' : 'respirar bien'), 'Tos débil o sin tos', 'Se pone morado', 'Se agarra el cuello', 'Se está desmayando']);
  const leve = prPaso(0, 'Si tose fuerte y puede ' + (h === 'l' ? 'llorar' : 'hablar'), ['Anímalo a seguir tosiendo', '<b>No le pegues</b>', 'Vigílalo: si empeora, actúa'], 'green');
  let pasos;
  if (h === 'l') pasos = [
    prPaso(1, 'Pide ayuda', ['Que llamen al equipo o a emergencias'], 'gray'), prFl(),
    prPaso(2, '5 golpes en la espalda', ['Bebé <b>boca abajo</b> sobre tu antebrazo, apoyado en tu muslo', 'Sostén la mandíbula con tu mano; <b>cabeza más baja que el cuerpo</b>', '5 golpes firmes con el <b>talón de la mano</b> entre los omóplatos'], 'blue'), prFl(),
    prPaso(3, '5 compresiones en el pecho', ['Da vuelta al bebé <b>boca arriba</b> sobre el otro antebrazo, cabeza más baja', '5 compresiones con el <b>talón de una mano</b> en el centro del pecho, justo bajo la línea de los pezones'], 'blue'), prFl(),
    prVuelta('Repite 5 golpes + 5 compresiones hasta que salga el objeto o deje de responder'),
    `<div class="pr-no">✋ En lactantes <b>NUNCA</b> compresiones en el abdomen. <b>No</b> metas el dedo a ciegas.</div>`, prFl('si deja de responder'),
    prPaso(4, 'Inicia RCP de lactante', ['Empieza con las compresiones', 'Antes de ventilar, mira la boca: saca el objeto <b>solo si lo ves</b>'], 'red')];
  else pasos = [
    prPaso(1, 'Pide ayuda', ['Pregúntale: «¿Te estás atorando?»', 'Que llamen al equipo o a emergencias'], 'gray'), prFl(),
    prPaso(2, '5 golpes en la espalda', [h === 'n' ? 'Ponte a su altura, a su lado y un poco atrás' : 'Párate a su lado, un poco atrás', 'Inclínalo hacia adelante sosteniendo su pecho con una mano', '5 golpes firmes con el <b>talón de la mano</b> entre los omóplatos'], 'blue'), prFl(),
    prPaso(3, '5 compresiones abdominales (Heimlich)', ['Párate ' + (h === 'n' ? 'o arrodíllate ' : '') + '<b>detrás</b> y rodéalo con tus brazos', 'Haz un puño y ponlo <b>sobre el ombligo</b>, bajo el esternón', 'Toma el puño con la otra mano y empuja <b>fuerte hacia adentro y arriba</b>, 5 veces'], 'blue'), prFl(),
    prVuelta('Repite 5 golpes + 5 compresiones hasta que salga el objeto o deje de responder'),
    h === 'a' ? `<div class="pr-no">🤰 <b>Embarazada o persona muy obesa:</b> compresiones en el <b>pecho</b> (mitad baja del esternón), no en el abdomen.</div>` : '',
    `<div class="pr-no">✋ <b>No</b> metas el dedo a ciegas en la boca.</div>`, prFl('si deja de responder'),
    prPaso(4, 'Acuéstalo e inicia RCP', ['Empieza con las compresiones (' + (h === 'n' ? '15:2 con 2 reanimadores, 30:2 si estás solo' : '30:2') + ')', 'Antes de ventilar, mira la boca: saca el objeto <b>solo si lo ves</b>'], 'red')];
  return prSeg('heim', [['a', 'Adulto'], ['n', 'Niño<small>1 año a pubertad</small>'], ['l', 'Lactante<small>menor de 1 año</small>']]) +
    grave + prRamas(pasos.join(''), leve) +
    prCaja('Después', prLi(['Aunque salga el objeto, <b>debe verlo un médico</b>, sobre todo si hubo compresiones', 'Vigila la respiración hasta que llegue la ayuda']), 'green') + prFuentes(['aha']);
}

/* ---------- Shock ---------- */
const PR_SHOCK = [['rec', 'Reconocer'], ['hipo', 'Hipovolémico'], ['sep', 'Séptico'], ['ana', 'Anafiláctico'], ['neu', 'Neurogénico'], ['car', 'Cardiógeno'], ['obs', 'Obstructivo']];
function prShock() {
  const t = S.pr.tipo, n = S.pr.pac === 'n';
  const pS = () => prPesoK('pesoS');
  PRC.shPeso = () => pS() ? `Cálculos para <b>${prF(pS(), 1)} kg</b>.` : 'Escribe el peso para ver los volúmenes y dosis.';
  const dS = (key, regla, fn) => { PRC[key] = () => pS() ? `${regla} → <b>${fn(pS())}</b>` : regla; return `<span data-prc="${key}">${PRC[key]()}</span>`; };
  const ml = (a, b) => p => b ? `${prF(a * p, 0)}–${prF(b * p, 0)} ml` : `${prF(a * p, 0)} ml`;
  const adrIM = p => { const mg = Math.min(0.01 * p, n ? 0.3 : 0.5); return `${prF(mg, 2)} mg = ${prF(mg, 2)} ml sin diluir`; };
  const cab = `<div class="opts scroll pr-tipos">${PR_SHOCK.map(([k, v]) => `<button class="${t === k ? 'on' : ''}" data-pr="set" data-k="tipo" data-v="${k}">${v}</button>`).join('')}</div>` +
    prSeg('pac', [['a', 'Adulto'], ['n', 'Niño']]) +
    `<div class="pr-peso"><label class="pr-pa">Peso <input class="rin pr-in" data-k="pesoS" inputmode="decimal" placeholder="kg" value="${esc(S.pr.pesoS)}"> kg</label><div class="pr-pres" data-prc="shPeso">${PRC.shPeso()}</div></div>`;
  const base = prCaja('Primeros pasos en TODO shock', prLi(['Avisa al médico y pide ayuda', 'ABCDE: vía aérea, respiración, circulación', 'Oxígeno si la saturación está bajo 94 %', 'Monitor: pulso, presión, saturación, ECG', '<b>2 vías venosas gruesas</b>', 'Glicemia, lactato y exámenes', 'Acostado; piernas arriba si no se ahoga', 'Abrígalo; controla la orina']), 'blue');
  let c = '';
  if (t === 'rec') c = prPaso(0, '¿Cómo se ve un shock?', ['Piel <b>fría, pálida o moteada</b>, sudor', 'Llene capilar <b>más de 2 s</b>', 'Pulso <b>rápido y débil</b>', 'Confusión, agitación o sueño', 'Orina poca (menos de 0,5 ml/kg/h)', 'Respira rápido', 'Lactato mayor de 2 mmol/L'], 'gray') + prFl() +
    prCaja('Presión baja', prLi(n ? ['En niños la presión baja aparece <b>tarde</b>: fíjate antes en el pulso, el llene capilar y la conciencia', 'Presión sistólica baja: recién nacido < 60 · lactante < 70 · 1 a 10 años < 70 + (2 × edad) · más de 10 años < 90'] : ['Presión sistólica < 90 o PAM < 65 mmHg', 'o que baje más de 40 de lo habitual', 'Pulso mayor que la presión sistólica (índice de shock > 1) es mala señal']), 'pink') + prFl() + base +
    prCaja('Los 4 tipos y su pista principal', `<div class="pr-ht">${[['Hipovolémico', 'perdió sangre o líquido', 'hipo'], ['Distributivo', 'séptico · anafiláctico · neurogénico (vasos dilatados)', 'sep'], ['Cardiógeno', 'el corazón no bombea: infarto, arritmia', 'car'], ['Obstructivo', 'algo tapa o aprieta: neumotórax, taponamiento, TEP', 'obs']].map(([a, b, k]) => `<button data-pr="set" data-k="tipo" data-v="${k}"><b>${a}</b><span>${b} ›</span></button>`).join('')}</div>`, 'gray');
  else if (t === 'hipo') c = prPaso(0, 'Pistas', ['Sangrado visible u oculto (tórax, abdomen, pelvis, fémur)', 'Vómitos, diarrea, quemaduras', 'Venas del cuello planas'], 'gray') + prFl() +
    prPaso(1, 'DETÉN EL SANGRADO', ['Presión directa fuerte', 'Extremidad que no para: <b>torniquete</b> (anota la hora)', 'Fractura de pelvis: faja pélvica'], 'red') + prFl() +
    prPaso(2, 'Vías y exámenes', ['2 vías gruesas (14–16 G)', 'Grupo y Rh, pruebas cruzadas, hemoglobina, lactato'], 'blue') + prFl() +
    prPaso(3, 'Volumen', [n ? dS('vHn', 'Niño: 10–20 ml/kg de cristaloide tibio', ml(10, 20)) : 'Adulto: cristaloide tibio, <b>hasta 1 L</b> y reevalúa', '<b>Sangre pronto</b> si sigue inestable (transfusión masiva 1:1:1)', 'En trauma con sangrado, sin TEC: presión sistólica <b>80–90</b> hasta controlar el sangrado (con TEC no bajar de eso)'], 'orange') + prFl() +
    prPaso(4, '💉 Ácido tranexámico (trauma)', [n ? 'Niño: según indicación médica' : '<b>1 g EV en 10 min</b>, dentro de las primeras 3 h', n ? '' : 'Luego 1 g en 8 h'].filter(Boolean), 'orange') + prFl() +
    prPaso(5, 'Evita el frío', ['Mantas y sueros tibios'], 'green') + prFl() + prPaso(6, 'Pabellón o derivar', ['Control definitivo del sangrado'], 'blue') +
    prCaja('Deshidratación (sin sangrado)', prLi([n ? dS('vDn', 'Bolos de 10–20 ml/kg de suero', ml(10, 20)) : 'Bolos de 500–1.000 ml de suero', 'Reevalúa después de cada bolo']), 'gray') + prFuentes(['hem', 'crash']);
  else if (t === 'sep') c = prPaso(0, 'Pistas', ['Fiebre o temperatura baja', 'Foco: pulmón, orina, abdomen, piel', 'Piel caliente al inicio, luego fría', 'Confusión, respira rápido'], 'gray') + prFl() +
    prPaso(1, 'Primera hora', ['<b>Lactato</b>', '<b>Hemocultivos</b> antes del antibiótico (sin atrasarlo)', '💉 <b>Antibiótico dentro de 1 hora</b>'], 'orange') + prFl() +
    prPaso(2, 'Volumen', n ? [dS('vSn', 'Bolos de 10–20 ml/kg', ml(10, 20)), dS('vSn2', 'Hasta 40–60 ml/kg en la primera hora', ml(40, 60)), '<b>Detente</b> si aparecen crépitos o hígado grande'] :
      [dS('vSa', '<b>30 ml/kg</b> de cristaloide (Ringer lactato) en las primeras 3 h', ml(30)), 'Si hay presión baja o lactato ≥ 4', 'Reevalúa: crépitos, saturación, presión'], 'blue') + prFl() +
    prPaso(3, 'Vasopresor si sigue baja', n ? ['<b>Adrenalina o noradrenalina</b>'] : ['<b>Noradrenalina</b> de primera línea (puede partir por vía periférica)', 'Meta <b>PAM ≥ 65 mmHg</b>', 'Si necesita dosis alta: vasopresina e hidrocortisona según médico'], 'orange') + prFl() +
    prPaso(4, 'Metas', ['Presión y perfusión mejoran', 'Orina ≥ 0,5 ml/kg/h', 'Lactato bajando'], 'green') + prIrCalc('Calcular la noradrenalina en la Calculadora de dosis') + prFuentes([n ? 'sscp' : 'ssc']);
  else if (t === 'ana') c = prPaso(0, 'Pistas', ['Tras alimento, medicamento o picadura', 'Ronchas o hinchazón (no siempre)', 'Le cuesta respirar, sibilancias, ronquera', 'Presión baja, desmayo, vómitos'], 'gray') + prFl() +
    prPaso(1, '💉 ADRENALINA INTRAMUSCULAR YA', [dS('adrIM', `0,01 mg/kg, máx. ${n ? '0,3' : '0,5'} mg (ampolla 1 mg/ml sin diluir)`, adrIM), 'En la <b>cara externa del muslo</b>', '<b>Repite cada 5 min</b> si no mejora'], 'orange') + prFl() +
    prPaso(2, 'Posición', ['<b>Acostado con piernas arriba</b>; no lo pares ni lo sientes de golpe', 'Si le cuesta respirar: semisentado', 'Embarazada: de lado izquierdo'], 'blue') + prFl() +
    prPaso(3, 'Oxígeno y volumen', ['Oxígeno alto flujo', n ? dS('vAn', 'Suero 10–20 ml/kg rápido', ml(10, 20)) : 'Suero 500–1.000 ml rápido, repite según respuesta'], 'blue') + prFl() +
    prPaso(4, 'Si no mejora con 2 dosis IM', ['<b>Adrenalina en infusión</b> (médico / especialista)', 'Prepara la vía aérea: puede hincharse'], 'red') +
    `<div class="pr-no">✋ Antihistamínico y corticoide <b>nunca reemplazan</b> a la adrenalina. Obsérvalo varias horas: puede volver.</div>` + prFuentes(['wao']);
  else if (t === 'neu') c = prPaso(0, 'Pistas', ['Trauma de columna (cuello o espalda alta)', 'Presión baja <b>con pulso lento o normal</b>', 'Piel <b>caliente y seca</b>', 'Debilidad o falta de sensibilidad bajo la lesión'], 'gray') + prFl() +
    prPaso(1, 'Protege la columna', ['Restricción de movimiento de la columna', 'Moverlo en bloque'], 'blue') + prFl() +
    prPaso(2, 'Descarta sangrado primero', ['En trauma, el shock es <b>hemorrágico</b> hasta demostrar lo contrario'], 'red') + prFl() +
    prPaso(3, 'Volumen con cuidado', [n ? dS('vNn', 'Bolo de 10–20 ml/kg y reevalúa', ml(10, 20)) : 'Bolo de cristaloide y reevalúa'], 'blue') + prFl() +
    prPaso(4, 'Si sigue baja', ['<b>Vasopresor</b> (noradrenalina) según médico', '<b>Atropina</b> si el pulso lento da síntomas', 'La meta de presión la indica el médico'], 'orange') + prFuentes(['aha']);
  else if (t === 'car') c = prPaso(0, 'Pistas', ['Dolor de pecho (infarto), arritmia o falla cardíaca', 'Se ahoga acostado, crépitos', 'Venas del cuello dilatadas', 'Piel fría y sudorosa'], 'gray') + prFl() +
    prPaso(1, 'ECG de 12 derivaciones', ['En menos de 10 minutos: busca infarto y arritmias'], 'blue') + prFl() +
    prPaso(2, 'Oxígeno y posición', ['Oxígeno si la saturación está bajo 90 %', 'Semisentado si se ahoga'], 'blue') + prFl() +
    prPaso(3, 'Poco volumen', ['<b>No</b> des mucho suero', 'Solo bolos pequeños (250 ml) si <b>no</b> hay crépitos, y reevalúa'], 'orange') + prFl() +
    prPaso(4, 'Fármacos según médico', ['Noradrenalina si la presión está baja', 'Dobutamina para ayudar al corazón', 'Evita nitroglicerina y morfina con presión baja'], 'orange') + prFl() +
    prPaso(5, 'Trata la causa', ['Infarto: <b>reperfusión urgente</b>', 'Arritmia: algoritmo de bradicardia o taquicardia'], 'red') +
    `<div class="pr-bts"><button class="btn sm" data-pr="abrir" data-id="bradiA">Bradicardia ›</button><button class="btn sm" data-pr="abrir" data-id="taquiA">Taquicardia ›</button></div>` + prFuentes(['aha']);
  else if (t === 'obs') c = prPaso(0, 'Neumotórax a tensión', ['Falta de aire, <b>no entra aire de un lado</b>', 'Tráquea desviada, venas del cuello dilatadas', 'Trauma o paciente ventilado', '→ <b>Descompresión con aguja YA</b>: adulto 4º–5º espacio intercostal, línea axilar media; niño 2º espacio, línea media clavicular', 'Luego tubo pleural'], 'red') + prFl() +
    prPaso(0, 'Taponamiento cardíaco', ['Presión baja + venas del cuello dilatadas + ruidos del corazón apagados', 'Ecografía', '→ <b>Pericardiocentesis</b>; el volumen ayuda mientras'], 'orange') + prFl() +
    prPaso(0, 'TEP masivo', ['Falta de aire brusca, dolor al respirar, saturación baja', 'Cirugía reciente, reposo, pierna hinchada', '→ Oxígeno, poco volumen', '→ <b>Trombólisis</b> si hay shock (médico)'], 'blue') + prFuentes(['aha']);
  return cab + c;
}

/* ---------- Vista ---------- */
const PR_VISTA = { paroA: prParoA, paroN: prParoN, post: prPost, bradiA: prBradiA, taquiA: prTaquiA, bradiN: prBradiN, taquiN: prTaquiN, heim: prHeim, shock: prShock };
function vProto() {
  const z = prEst();
  if (!z.id || !PR_VISTA[z.id]) {
    main().innerHTML = volver('Protocolos de emergencia', 'Guía rápida · AHA 2025') +
      `<div class="dz-guia" role="note"><b>⚠ Es una guía rápida.</b> Confirma siempre con el médico y el protocolo de tu servicio.</div>` +
      PR_LISTA.map(([g, xs]) => gh(g) + `<div class="group">${xs.map(([id, color, t, s, tipo]) =>
        `<button class="row tap ind" data-pr="abrir" data-id="${id}"${tipo ? ` data-tipo="${tipo}"` : ''}><span class="sq ${color}">${SVG.heart}</span><div class="grow"><div class="t">${t}</div><div class="s">${s}</div></div>${SVG.chev}</button>`).join('')}</div>`).join('');
    return;
  }
  main().innerHTML = `<button class="back" data-pr="menu">${SVG.chevL}Protocolos</button>${lt(PR_TIT[z.id])}<div class="pr">${PR_VISTA[z.id]()}</div>`;
  if (z.cr) prTick();
}

document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-pr]'); if (!b) return;
  const z = prEst(), a = b.dataset.pr;
  if (a === 'inicio') { z.id = null; if (S.view === 'mas' && S.masSub === 'proto') vProto(); return; }
  if (a.startsWith('cr')) { prCrono(a); return; }
  if (a === 'menu') z.id = null;
  else if (a === 'abrir') { z.id = b.dataset.id; if (b.dataset.tipo) z.tipo = b.dataset.tipo; }
  else if (a === 'set') { z[b.dataset.k] = b.dataset.v; }
  else return;
  vProto(); if (a !== 'set') window.scrollTo(0, 0);
});
document.addEventListener('input', ev => {
  const t = ev.target; if (!t.classList.contains('pr-in')) return;
  prEst()[t.dataset.k] = t.value; prRefrescar();
});
