// Pruebas de dominio ReCircula Campus: ejecutan el código REAL del prototipo (sin copiar lógica).
// Uso:  node --test pruebas/   (desde la carpeta que contiene el HTML)
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'prototipo', 'ReCircula_Campus_Prototipo_v3.html'), 'utf8');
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
function avanzar(a,n){const rol=a.ev('role');a.rol('Coordinador');a.set('simdate',a.add(n));a.do('avanzar');a.rol(rol)}
// Crea solicitud como solicitante y devuelve su id
function solicitar(a, rid, ini, fin, rol = 'Solicitante') {
  a.rol(rol); a.set('si' + rid, a.add(ini)); a.set('sf' + rid, a.add(fin));
  a.do('solicitar', rid);
  return a.ev('nid') - 1;
}

test('P01 · US-04 · dos solicitudes superpuestas: solo una queda confirmada', () => {
  const a = cargar();
  const q1 = solicitar(a, 2, 11, 13), q2 = solicitar(a, 2, 10, 11, 'Solicitante 2');
  a.rol('Propietario');
  assert.match(a.do('aprobar', q1), /aprobada/i);
  assert.match(a.do('aprobar', q2), /No se pudo aprobar/);
  assert.equal(a.Q(q1).e, 'Aprobada'); assert.equal(a.Q(q2).e, 'Rechazada');
});
test('P02 · US-04 · rangos contiguos (fin día 10 / inicio día 11) no entran en conflicto', () => {
  const a = cargar();
  const q1 = solicitar(a, 2, 8, 10), q2 = solicitar(a, 2, 11, 12, 'Solicitante 2');
  a.rol('Propietario'); a.do('aprobar', q1); a.do('aprobar', q2);
  assert.equal(a.Q(q1).e, 'Aprobada'); assert.equal(a.Q(q2).e, 'Aprobada');
});
test('P03 · US-04 · recurso averiado no se presta', () => {
  const a = cargar();
  const id = solicitar(a, 4, 3, 4); // recurso 4 = Teclado USB (Averiado)
  assert.equal(a.ev('Q.length'), 1); // solo la solicitud de semilla: no se creó otra
  assert.match(a.msg(), /no está disponible/);
});
test('P04 · US-04 · fechas inválidas (fin < inicio y pasado) se rechazan', () => {
  const a = cargar(); a.rol('Solicitante');
  a.set('si2', a.add(5)); a.set('sf2', a.add(3)); assert.match(a.do('solicitar', 2), /anterior al inicio/);
  a.set('si2', a.add(-2)); a.set('sf2', a.add(1)); assert.match(a.do('solicitar', 2), /pasado/);
});
test('P05 · US-05 · rechazo exige motivo; con motivo libera las fechas', () => {
  const a = cargar(); const q = solicitar(a, 2, 5, 6); a.rol('Propietario');
  assert.match(a.do('rechazar', q), /obligatorio/); assert.equal(a.Q(q).e, 'Pendiente');
  a.set('mo' + q, 'No disponible esa semana'); a.do('rechazar', q);
  assert.equal(a.Q(q).e, 'Rechazada');
  assert.equal(a.ev(`busy(2,'${a.add(5)}','${a.add(6)}')`), false);
});
test('P06 · US-05 · transición inválida: una solicitud Rechazada no puede pasar a Aprobada', () => {
  const a = cargar(); const q = solicitar(a, 2, 5, 6); a.rol('Propietario');
  a.set('mo' + q, 'x'); a.do('rechazar', q);
  assert.match(a.do('aprobar', q), /Transición inválida/); assert.equal(a.Q(q).e, 'Rechazada');
});
test('P07 · US-06 · la devolución libera disponibilidad', () => {
  const a = cargar(); const q = solicitar(a, 2, 1, 2); a.rol('Propietario');
  a.do('aprobar', q); avanzar(a,1); a.do('entregar', q); assert.equal(a.R(2).e, 'En préstamo');
  a.do('devolver', q); assert.equal(a.Q(q).e, 'Devuelta'); assert.equal(a.R(2).e, 'Disponible');
});
test('P08 · US-06 · devolver algo que no está En préstamo se rechaza', () => {
  const a = cargar(); const q = solicitar(a, 2, 1, 2); a.rol('Propietario');
  assert.match(a.do('devolver', q), /Solo se puede devolver/);
});
test('P09 · US-06 · días de retraso al devolver tarde', () => {
  const a = cargar(); const q = solicitar(a, 2, 1, 2); a.rol('Propietario');
  a.do('aprobar', q); avanzar(a,1); a.do('entregar', q); a.ev(`Q.find(q=>q.id==${q}).fin=add(-3)`);
  a.do('devolver', q); assert.equal(a.Q(q).tarde, 3);
});
test('P10 · US-07 · avería con menos de 10 caracteres se rechaza; válida bloquea el recurso', () => {
  const a = cargar(); a.rol('Solicitante');
  a.set('av2', 'rota'); assert.match(a.do('averia', 2), /10 caracteres/); assert.equal(a.R(2).e, 'Disponible');
  a.set('av2', 'La rueda no responde'); a.do('averia', 2); assert.equal(a.R(2).e, 'Averiado');
});
test('P11 · US-07 · avería durante un préstamo NO se pierde al devolver (regresión del error detectado)', () => {
  const a = cargar(); const q = solicitar(a, 2, 1, 2); a.rol('Propietario');
  a.do('aprobar', q); avanzar(a,1); a.do('entregar', q);
  a.set('av2', 'Se rompió el cable USB'); a.do('averia', 2); a.do('devolver', q);
  assert.equal(a.R(2).e, 'Averiado');
});
test('P12 · Ciclo de reparación: Averiado → En reparación → Disponible; no reparable → Retirado', () => {
  const a = cargar(); a.rol('Coordinador');
  a.do('diagnosticar', 4); a.do('reparar', 4); assert.equal(a.R(4).e, 'En reparación'); a.do('reparada', 4); assert.equal(a.R(4).e, 'Disponible');
  a.rol('Solicitante'); a.set('av3', 'Placa quemada sin remedio'); a.do('averia', 3); a.rol('Coordinador'); a.do('diagnosticar', 3); a.do('reparar', 3); a.do('noreparable', 3);
  assert.equal(a.R(3).e, 'Retirado');
});
test('P13 · US-12 (cambio) · mantenimiento conserva solicitudes como «Requiere reasignación» y las reofrece', () => {
  const a = cargar(); const q = solicitar(a, 3, 2, 3); a.rol('Propietario'); a.do('aprobar', q);
  a.rol('Coordinador'); a.set('mi3', a.add(1)); a.set('mf3', a.add(5)); a.do('mant', 3);
  assert.equal(a.Q(q).e, 'Requiere reasignación'); assert.equal(a.R(3).e, 'Disponible');
  avanzar(a,1); assert.equal(a.R(3).e, 'En mantenimiento'); avanzar(a,5); a.do('fin-mant', 3); assert.equal(a.Q(q).e, 'Pendiente'); assert.equal(a.R(3).e, 'Disponible');
});
test('P14 · US-12 · no se puede solicitar en fechas de mantenimiento programado', () => {
  const a = cargar(); a.rol('Coordinador'); a.set('mi2', a.add(5)); a.set('mf2', a.add(8)); a.do('mant', 2);
  a.set('si2', a.add(6)); a.set('sf2', a.add(7)); a.rol('Solicitante');
  a.set('si2', a.add(6)); a.set('sf2', a.add(7)); assert.match(a.do('solicitar', 2), /no está disponible/);
});
test('P15 · US-03 · filtro por categoría y vistas renderizan sin error', () => {
  const a = cargar(); a.ev(`F={cat:'Calculadoras',ini:'',fin:''}`);
  const h = a.ev('vCat()'); assert.match(h, /Casio/); assert.doesNotMatch(h, /Mouse inal/);
  a.ev(`F={cat:'',ini:'',fin:''}`); assert.match(a.ev('vCat()'), /Averiado/);
  for (const v of ['vSol', 'vRec', 'vHis']) assert.ok(a.ev(`${v}()`).length > 0);
});

// Regresiones nuevas: contra el script real, DOM simulado, no concurrencia SQL.
test('P16 · CA03.2/3: catálogo muestra daño y conflicto por rango',()=>{
 const a=cargar(); a.ev(`F={cat:'Calculadoras',ini:add(2),fin:add(4)}`);assert.match(a.ev('vCat()'),/Ocupado en esas fechas/);
 a.ev(`F={cat:'Periféricos',ini:'',fin:''}`);assert.match(a.ev('vCat()'),/Averiado/);
});
test('P17 · CA04.2: avería posterior impide confirmar',()=>{
 const a=cargar(),q=solicitar(a,2,1,3);a.set('av2','Rueda no funciona');a.do('averia',2);a.rol('Propietario');assert.match(a.do('aprobar',q),/no está disponible/);assert.equal(a.Q(q).e,'Pendiente');
});
test('P18 · RN-05: avería posterior a aprobación impide entregar',()=>{
 const a=cargar(),q=solicitar(a,2,1,3);a.rol('Propietario');a.do('aprobar',q);a.set('av2','Rueda no funciona');a.do('averia',2);avanzar(a,1);assert.match(a.do('entregar',q),/no disponible/);assert.equal(a.Q(q).e,'Aprobada');assert.equal(a.R(2).e,'Averiado');
});
test('P19 · CA12.1: conserva dos IDs y no afecta rango ajeno',()=>{
 const a=cargar(),q1=solicitar(a,3,2,3),q2=solicitar(a,3,3,4,'Solicitante 2'),q3=solicitar(a,3,8,9);a.rol('Propietario');a.do('aprobar',q1);a.rol('Coordinador');a.set('mi3',a.add(2));a.set('mf3',a.add(5));a.do('mant',3);assert.equal(a.Q(q1).id,q1);assert.equal(a.Q(q2).id,q2);assert.equal(a.Q(q1).e,'Requiere reasignación');assert.equal(a.Q(q2).e,'Requiere reasignación');assert.equal(a.Q(q3).e,'Pendiente');
});
test('P20 · CA12.2: mantenimiento futuro permite fechas fuera del rango',()=>{
 const a=cargar();a.rol('Coordinador');a.set('mi2',a.add(5));a.set('mf2',a.add(8));a.do('mant',2);assert.equal(a.R(2).e,'Disponible');a.rol('Solicitante');a.ev(`F={cat:'Periféricos',ini:add(6),fin:add(7)}`);assert.match(a.ev('vCat()'),/Mantenimiento en esas fechas/);const q=solicitar(a,2,9,10);assert.equal(a.Q(q).e,'Pendiente');a.rol('Propietario');a.do('aprobar',q);assert.equal(a.Q(q).e,'Aprobada');
});
test('P21 · CA12.3: reoferta en orden y sin autoaprobación',()=>{
 const a=cargar(),q1=solicitar(a,3,2,4),q2=solicitar(a,3,1,3,'Solicitante 2');a.rol('Coordinador');a.set('mi3',a.add(1));a.set('mf3',a.add(5));a.do('mant',3);avanzar(a,1);assert.match(a.do('fin-mant',3),/después del último día/);avanzar(a,5);a.do('fin-mant',3);assert.equal(a.Q(q1).reoferta,1);assert.equal(a.Q(q2).reoferta,2);assert.equal(a.Q(q1).e,'Pendiente');assert.equal(a.Q(q2).e,'Pendiente');assert.ok(a.Q(q1).original);assert.equal(a.R(3).e,'Disponible');
});
test('P22 · CA12.4: mantenimiento posterior al préstamo y reajuste por retraso',()=>{
 const a=cargar(),q=solicitar(a,2,1,3);a.rol('Propietario');a.do('aprobar',q);avanzar(a,1);a.do('entregar',q);a.rol('Coordinador');a.set('mi2',a.add(1));a.set('mf2',a.add(2));a.do('mant',2);assert.equal(a.R(2).m.ini,a.add(3));assert.equal(a.R(2).e,'En préstamo');avanzar(a,5);assert.equal(a.R(2).e,'En préstamo');a.do('devolver',q);assert.equal(a.R(2).m.ini,a.add(1));assert.equal(a.R(2).e,'Disponible');avanzar(a,1);assert.equal(a.R(2).e,'En mantenimiento');
});
test('P23 · CA06.2: fecha real de devolución y auditoría de transición',()=>{
 const a=cargar(),q=solicitar(a,2,1,2);a.rol('Propietario');a.do('aprobar',q);avanzar(a,1);a.do('entregar',q);avanzar(a,4);a.do('devolver',q);assert.equal(a.Q(q).real,a.add(0));assert.equal(a.Q(q).tarde,3);const l=a.ev(`L.find(x=>x.tipo==='Solicitud'&&x.id===${q}&&x.nuevo==='Devuelta')`);assert.equal(l.anterior,'En préstamo');assert.equal(l.responsable,'Propietario');assert.ok(l.fecha);
});
test('P24 · RN-07: no reparar mientras el préstamo está activo',()=>{
 const a=cargar(),q=solicitar(a,2,1,3);a.rol('Propietario');a.do('aprobar',q);avanzar(a,1);a.do('entregar',q);a.set('av2','Rueda no funciona');a.do('averia',2);a.rol('Coordinador');a.do('diagnosticar',2);a.do('reparar',2);assert.equal(a.R(2).e,'Averiado');a.do('devolver',q);a.do('diagnosticar',2);a.do('reparar',2);assert.equal(a.R(2).e,'En reparación');
});
test('P25 · RN-01: solicitante no puede aprobar desde acción directa',()=>{
 const a=cargar(),q=solicitar(a,2,1,3);assert.match(a.do('aprobar',q),/no autorizada/);assert.equal(a.Q(q).e,'Pendiente');
});
test('P26 · RN-05: no entregar fuera del periodo ni dos préstamos activos',()=>{
 const a=cargar(),q1=solicitar(a,2,1,2),q2=solicitar(a,2,3,4,'Solicitante 2');a.rol('Propietario');a.do('aprobar',q1);a.do('aprobar',q2);assert.match(a.do('entregar',q1),/dentro de las fechas/);avanzar(a,1);a.do('entregar',q1);avanzar(a,2);assert.match(a.do('entregar',q2),/no disponible/);assert.equal(a.Q(q2).e,'Aprobada');
});
test('P27 · CA04.5: revalidar mantenimiento al aprobar incluso si pendiente no fue actualizada',()=>{
 const a=cargar(),q=solicitar(a,2,2,4);a.ev(`rn(2).m={ini:add(2),fin:add(4),activo:false}`);a.rol('Propietario');assert.match(a.do('aprobar',q),/mantenimiento incompatible/);assert.equal(a.Q(q).e,'Requiere reasignación');
});
test('P28 · interfaz: estado vacío, error y confirmación',()=>{
 const a=cargar();a.rol('Solicitante 2');assert.match(a.ev('vSol()'),/Aún no hay solicitudes/);a.do('solicitar',2);assert.match(a.msg(),/Error:/);const q=solicitar(a,2,1,2,'Solicitante 2');assert.match(a.msg(),/Listo:/);assert.equal(a.Q(q).e,'Pendiente');
});
test('P29 · US-08: no saltar diagnóstico y reparación',()=>{
 const a=cargar();a.rol('Coordinador');a.do('reparada',4);assert.equal(a.R(4).e,'Averiado');a.do('reparar',4);assert.equal(a.R(4).e,'Averiado');a.do('diagnosticar',4);a.do('reparar',4);a.do('reparada',4);assert.equal(a.R(4).orden.e,'Reparada');
});
test('P30 · CA03.2: no disponible en reparación, mantenimiento activo o retirado',()=>{
 const a=cargar();a.rol('Coordinador');a.do('diagnosticar',4);a.do('reparar',4);a.ev(`F={cat:'Periféricos',ini:'',fin:''}`);assert.match(a.ev('vCat()'),/En reparación/);a.do('noreparable',4);assert.match(a.ev('vCat()'),/Retirado/);a.set('mi2',a.add(0));a.set('mf2',a.add(2));a.do('mant',2);assert.equal(a.R(2).e,'En mantenimiento');assert.match(a.ev('vCat()'),/Mantenimiento en esas fechas/);
});
