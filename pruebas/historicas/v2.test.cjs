// Pruebas de dominio ReCircula Campus: ejecutan el código REAL del prototipo (sin copiar lógica).
// Uso:  node --test pruebas/   (desde la carpeta que contiene el HTML)
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', '..', 'prototipo', 'ReCircula_Campus_Prototipo_v2.html'), 'utf8');
const code = html.match(/<script>([\s\S]*)<\/script>/)[1];

function cargar() {
  const vals = {}, msgs = [];
  const el = id => ({ get value() { return vals[id] ?? ''; }, set value(v) { vals[id] = v; },
    className: '', style: {}, textContent: '', innerHTML: '', setAttribute() {}, addEventListener() {} });
  const els = {};
  const document = { getElementById: id => els[id] ??= el(id), addEventListener() {} };
  const ctx = vm.createContext({ document, setTimeout: f => f(), clearTimeout() {}, console });
  vm.runInContext(code, ctx);
  const ev = s => vm.runInContext(s, ctx);
  const api = {
    vals, ev,
    set: (k, v) => { vals[k] = v; },
    rol: r => ev(`role=${JSON.stringify(r)}`),
    do: (a, id) => { ev(`acciones[${JSON.stringify(a)}](${id ?? ''})`); return els.msg.textContent; },
    msg: () => els.msg.textContent, msgClass: () => els.msg.className,
    add: n => ev(`add(${n})`), R: id => ev(`rn(${id})`), Q: id => ev(`Q.find(q=>q.id==${id})`),
  };
  return api;
}
// Crea solicitud como solicitante y devuelve su id
function solicitar(a, rid, ini, fin, rol = 'Solicitante') {
  a.rol(rol); a.set('si' + rid, a.add(ini)); a.set('sf' + rid, a.add(fin));
  a.do('solicitar', rid);
  return a.ev('nid') - 1;
}

test('US-04 · dos solicitudes superpuestas: solo una queda confirmada', () => {
  const a = cargar();
  const q1 = solicitar(a, 2, 11, 13), q2 = solicitar(a, 2, 10, 11, 'Solicitante 2');
  a.rol('Propietario');
  assert.match(a.do('aprobar', q1), /aprobada/i);
  assert.match(a.do('aprobar', q2), /No se pudo aprobar/);
  assert.equal(a.Q(q1).e, 'Aprobada'); assert.equal(a.Q(q2).e, 'Rechazada');
});
test('US-04 · rangos contiguos (fin día 10 / inicio día 11) no entran en conflicto', () => {
  const a = cargar();
  const q1 = solicitar(a, 2, 8, 10), q2 = solicitar(a, 2, 11, 12, 'Solicitante 2');
  a.rol('Propietario'); a.do('aprobar', q1); a.do('aprobar', q2);
  assert.equal(a.Q(q1).e, 'Aprobada'); assert.equal(a.Q(q2).e, 'Aprobada');
});
test('US-04 · recurso averiado no se presta', () => {
  const a = cargar();
  const id = solicitar(a, 4, 3, 4); // recurso 4 = Teclado USB (Averiado)
  assert.equal(a.ev('Q.length'), 1); // solo la solicitud de semilla: no se creó otra
  assert.match(a.msg(), /no está disponible/);
});
test('US-04 · fechas inválidas (fin < inicio y pasado) se rechazan', () => {
  const a = cargar(); a.rol('Solicitante');
  a.set('si2', a.add(5)); a.set('sf2', a.add(3)); assert.match(a.do('solicitar', 2), /anterior al inicio/);
  a.set('si2', a.add(-2)); a.set('sf2', a.add(1)); assert.match(a.do('solicitar', 2), /pasado/);
});
test('US-05 · rechazo exige motivo; con motivo libera las fechas', () => {
  const a = cargar(); const q = solicitar(a, 2, 5, 6); a.rol('Propietario');
  assert.match(a.do('rechazar', q), /obligatorio/); assert.equal(a.Q(q).e, 'Pendiente');
  a.set('mo' + q, 'No disponible esa semana'); a.do('rechazar', q);
  assert.equal(a.Q(q).e, 'Rechazada');
  assert.equal(a.ev(`busy(2,'${a.add(5)}','${a.add(6)}')`), false);
});
test('US-05 · transición inválida: una solicitud Rechazada no puede pasar a Aprobada', () => {
  const a = cargar(); const q = solicitar(a, 2, 5, 6); a.rol('Propietario');
  a.set('mo' + q, 'x'); a.do('rechazar', q);
  assert.match(a.do('aprobar', q), /Transición inválida/); assert.equal(a.Q(q).e, 'Rechazada');
});
test('US-06 · la devolución libera disponibilidad', () => {
  const a = cargar(); const q = solicitar(a, 2, 1, 2); a.rol('Propietario');
  a.do('aprobar', q); a.do('entregar', q); assert.equal(a.R(2).e, 'En préstamo');
  a.do('devolver', q); assert.equal(a.Q(q).e, 'Devuelta'); assert.equal(a.R(2).e, 'Disponible');
});
test('US-06 · devolver algo que no está En préstamo se rechaza', () => {
  const a = cargar(); const q = solicitar(a, 2, 1, 2); a.rol('Propietario');
  assert.match(a.do('devolver', q), /Solo se puede devolver/);
});
test('US-06 · días de retraso al devolver tarde', () => {
  const a = cargar(); const q = solicitar(a, 2, 1, 2); a.rol('Propietario');
  a.do('aprobar', q); a.do('entregar', q); a.ev(`Q.find(q=>q.id==${q}).fin=add(-3)`);
  a.do('devolver', q); assert.equal(a.Q(q).tarde, 3);
});
test('US-07 · avería con menos de 10 caracteres se rechaza; válida bloquea el recurso', () => {
  const a = cargar(); a.rol('Solicitante');
  a.set('av2', 'rota'); assert.match(a.do('averia', 2), /10 caracteres/); assert.equal(a.R(2).e, 'Disponible');
  a.set('av2', 'La rueda no responde'); a.do('averia', 2); assert.equal(a.R(2).e, 'Averiado');
});
test('US-07 · avería durante un préstamo NO se pierde al devolver (regresión del error detectado)', () => {
  const a = cargar(); const q = solicitar(a, 2, 1, 2); a.rol('Propietario');
  a.do('aprobar', q); a.do('entregar', q);
  a.set('av2', 'Se rompió el cable USB'); a.do('averia', 2); a.do('devolver', q);
  assert.equal(a.R(2).e, 'Averiado');
});
test('Ciclo de reparación: Averiado → En reparación → Disponible; no reparable → Retirado', () => {
  const a = cargar(); a.rol('Coordinador');
  a.do('reparar', 4); assert.equal(a.R(4).e, 'En reparación'); a.do('reparada', 4); assert.equal(a.R(4).e, 'Disponible');
  a.set('av3', 'Placa quemada sin remedio'); a.do('averia', 3); a.do('reparar', 3); a.do('noreparable', 3);
  assert.equal(a.R(3).e, 'Retirado');
});
test('US-12 (cambio) · mantenimiento conserva solicitudes como «Requiere reasignación» y las reofrece', () => {
  const a = cargar(); const q = solicitar(a, 3, 2, 3); a.rol('Propietario'); a.do('aprobar', q);
  a.rol('Coordinador'); a.set('mi3', a.add(1)); a.set('mf3', a.add(5)); a.do('mant', 3);
  assert.equal(a.Q(q).e, 'Requiere reasignación'); assert.equal(a.R(3).e, 'En mantenimiento');
  a.do('fin-mant', 3); assert.equal(a.Q(q).e, 'Pendiente'); assert.equal(a.R(3).e, 'Disponible');
});
test('US-12 · no se puede solicitar en fechas de mantenimiento programado', () => {
  const a = cargar(); a.rol('Coordinador'); a.set('mi2', a.add(5)); a.set('mf2', a.add(8)); a.do('mant', 2);
  a.set('si2', a.add(6)); a.set('sf2', a.add(7)); a.rol('Solicitante');
  a.set('si2', a.add(6)); a.set('sf2', a.add(7)); assert.match(a.do('solicitar', 2), /no está disponible/);
});
test('US-03 · filtro por categoría y vistas renderizan sin error', () => {
  const a = cargar(); a.ev(`F={cat:'Calculadoras',ini:'',fin:''}`);
  const h = a.ev('vCat()'); assert.match(h, /Casio/); assert.doesNotMatch(h, /Mouse inal/);
  a.ev(`F={cat:'',ini:'',fin:''}`); assert.match(a.ev('vCat()'), /Averiado/);
  for (const v of ['vSol', 'vRec', 'vHis']) assert.ok(a.ev(`${v}()`).length > 0);
});
