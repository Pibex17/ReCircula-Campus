#!/usr/bin/env node
"use strict";

const crypto = require('crypto');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const port = parseInt(process.env.PORT, 10) || 8080;
const host = '127.0.0.1';
const distDir = path.join(__dirname, '..', 'dist');
const indexPath = path.join(distDir, 'index.html');
const evidenceDir = path.join(__dirname, '..', 'evidencias', 'despliegue_local');
const versionFile = path.join(evidenceDir, 'VERSION.txt');
const logsDir = path.join(__dirname, '..', 'logs');
const logFilePath = path.join(logsDir, 'verificacion_local.txt');

// Hash de referencia del contenido lógico (LF), acordado con CI e informe.
const REF_SHA_LF = '2320630bbc84fcc668492450125d4aab2973c77a94d593be3a995abc5acb83b0';

function sha256(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

// Fecha en hora de Bogotá (UTC-5), sin depender de la zona del sistema.
function formatBogota(date) {
  const bogota = new Date(date.getTime() - 5 * 60 * 60 * 1000);
  return bogota.toISOString().replace('T', ' ').slice(0, 19);
}

// Asegurar que VERSION.txt (generado por build_local) exista
if (!fs.existsSync(versionFile)) {
  console.error('ERROR: VERSION.txt no encontrado en evidencias/despliegue_local/. Ejecuta build_local.cjs primero.');
  process.exit(1);
}

// Leer los hashes registrados por build_local
let versionLf = '';
let versionDisk = '';
try {
  const vContent = fs.readFileSync(versionFile, 'utf8');
  const lfMatch = vContent.match(/^sha256_blob_lf=(.+)$/m);
  const diskMatch = vContent.match(/^sha256_archivo_disco=(.+)$/m);
  if (!lfMatch || !diskMatch) {
    console.error('ERROR: VERSION.txt no contiene sha256_blob_lf y sha256_archivo_disco.');
    process.exit(1);
  }
  versionLf = lfMatch[1].trim();
  versionDisk = diskMatch[1].trim();
} catch (err) {
  console.error('ERROR al leer VERSION.txt:', err.message);
  process.exit(1);
}

let allOk = true;

// Petición GET que conserva el cuerpo como Buffer (bytes exactos).
function doGet(urlPath) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      { hostname: host, port, path: urlPath, method: 'GET' },
      (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          resolve({ statusCode: res.statusCode, body: Buffer.concat(chunks), headers: res.headers });
        });
      },
    );
    req.on('error', reject);
    req.end();
  });
}

console.log('Iniciando servidor local en 127.0.0.1...');
const serverProc = spawn(process.execPath, [path.join(__dirname, 'serve_local.cjs')], {
  stdio: ['ignore', 'pipe', 'pipe'],
  env: { ...process.env, PORT: String(port) },
});

setTimeout(async () => {
  const startedAt = new Date();
  const lines = [];
  const record = (line) => {
    console.log(line);
    lines.push(line);
  };

  try {
    // 1. GET / → 200 y contenido esperado
    const rootRes = await doGet('/');
    record(`GET / → status: ${rootRes.statusCode}`);
    if (rootRes.statusCode !== 200) {
      record('ERROR: se esperaba 200.');
      allOk = false;
    } else if (!rootRes.body.toString('utf8').includes('ReCircula')) {
      record('ERROR: el cuerpo no contiene "ReCircula".');
      allOk = false;
    } else {
      record('OK: GET / devuelve 200 y contiene "ReCircula".');
    }

    // 2. GET a ruta inexistente → 404
    const badRes = await doGet('/ruta-inexistente');
    record(`GET /ruta-inexistente → status: ${badRes.statusCode}`);
    if (badRes.statusCode !== 404) {
      record('ERROR: se esperaba 404.');
      allOk = false;
    } else {
      record('OK: GET /ruta-inexistente devuelve 404.');
    }

    // 3. SHA256 del CUERPO HTTP recibido (bytes) frente al archivo en disco
    const bodySha = sha256(rootRes.body);
    const fileSha = sha256(fs.readFileSync(indexPath));
    record(`SHA256 cuerpo HTTP (bytes):   ${bodySha}`);
    record(`SHA256 dist/index.html:       ${fileSha}`);
    if (bodySha === fileSha) {
      record('OK: el cuerpo HTTP coincide byte a byte con dist/index.html.');
    } else {
      record('ERROR: el cuerpo HTTP NO coincide con dist/index.html.');
      allOk = false;
    }

    // 4. SHA256 del cuerpo normalizado a LF frente a la referencia
    const bodyLfSha = sha256(Buffer.from(rootRes.body.toString('utf8').replace(/\r\n/g, '\n'), 'utf8'));
    record(`SHA256 cuerpo normalizado LF: ${bodyLfSha}`);
    record(`SHA256 referencia LF:         ${REF_SHA_LF}`);
    if (bodyLfSha === REF_SHA_LF) {
      record('OK: el cuerpo normalizado a LF coincide con la referencia 2320630b…c83b0.');
    } else {
      record('ERROR: el cuerpo normalizado a LF NO coincide con la referencia.');
      allOk = false;
    }

    // 5. Coherencia con lo registrado por build_local
    record(`VERSION.txt sha256_archivo_disco: ${versionDisk}`);
    record(`VERSION.txt sha256_blob_lf:       ${versionLf}`);
    if (versionDisk !== fileSha) {
      record('ERROR: VERSION.txt no coincide con dist/index.html.');
      allOk = false;
    }
    if (versionLf !== REF_SHA_LF) {
      record('ERROR: VERSION.txt no coincide con la referencia LF.');
      allOk = false;
    }
  } catch (err) {
    record(`ERROR durante la verificación: ${err.message}`);
    allOk = false;
  }

  // 6. Registrar el resultado con hora de Bogotá y UTC
  const status = allOk ? 'OK' : 'FAIL';
  const block = [
    '---',
    `Verificación: ${status}`,
    `Fecha (Bogotá, UTC-5): ${formatBogota(startedAt)}`,
    `Fecha (UTC): ${startedAt.toISOString()}`,
    ...lines,
  ].join('\n');

  try {
    if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir, { recursive: true });
    fs.appendFileSync(logFilePath, block + '\n');
    console.log(`Resultado guardado en ${logFilePath}`);
  } catch (err) {
    console.error('ERROR al guardar el resultado:', err.message);
  }

  // 7. Apagar el servidor y salir con código 1 si algo falló
  try { serverProc.kill(); } catch (e) {}
  console.log('Servidor detenido.');
  process.exit(allOk ? 0 : 1);
}, 2000);
