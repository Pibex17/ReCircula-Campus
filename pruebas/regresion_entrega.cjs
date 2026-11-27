const test=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const version=process.env.PROTOTIPO_VERSION||'v3';
if(!['v2','v3'].includes(version))throw Error('Use v2 o v3');
const code=fs.readFileSync(path.join(__dirname,'..','prototipo',`ReCircula_Campus_Prototipo_${version}.html`),'utf8').match(/<script>([\s\S]*)<\/script>/)[1];
test('R01 · una avería después de aprobar debe impedir la entrega',()=>{
 const els={},document={getElementById:id=>els[id]??={value:'',style:{},setAttribute(){},addEventListener(){}},addEventListener(){}};
 const ctx=vm.createContext({document,setTimeout:f=>f(),clearTimeout(){},console});vm.runInContext(code,ctx);
 const ev=s=>vm.runInContext(s,ctx);
 els.si2=document.getElementById('si2');els.sf2=document.getElementById('sf2');els.si2.value=ev('add(0)');els.sf2.value=ev('add(1)');
 ev("role='Solicitante';acciones.solicitar(2);role='Propietario';acciones.aprobar(2)");
 document.getElementById('av2').value='La rueda no funciona';ev('acciones.averia(2);acciones.entregar(2)');
 assert.equal(ev('rn(2).e'),'Averiado');assert.equal(ev('Q.find(q=>q.id===2).e'),'Aprobada');
});
