#!/usr/bin/env node
"use strict";

const crypto = require('crypto');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const port = parseInt(process.env.PORT, 10) || 8080;
const distDir = path.join(__dirname, '..', 'dist');
const versionFile = path.join(distDir, 'VERSION.txt');
const logFilePath = path.join(__dirname, '..', 'logs', 'verificacion_local.txt');

// Asegurar que el archivo VERSION.txt exista (generado por build_local)
if (!fs.existsSync(versionFile)) {
  console.error('ERROR: VERSION.txt no encontrado. Ejecuta build_local.cjs primero.');
  process.exit(1);
}

// Leer los hashes desde VERSION.txt
let sha256_blob_lf = '';
let sha256_archivo_disco = '';
try {
  const vContent = fs.readFileSync(versionFile, 'utf8');
  const LFmatch = vContent.match(/^sha256_blob_lf=(.+)$/m);
  const DiscoMatch = vContent.match(/^sha256_archivo_disco=(.+)$/m);
  if (LFmatch) {
    sha256_blob_lf = LFmatch[1].trim();
  } else {
    console.error('ERROR: no se encontró sha256_blob_lf en VERSION.txt');
    process.exit(1);
  }
  if (DiscoMatch) {
    sha256_archivo_disco = DiscoMatch[1].trim();
  } else {
    console.error('ERROR: no se encontró sha256_archivo_disco en VERSION.txt');
    process.exit(1);
  }
} catch (err) {
  console.error('ERROR al leer VERSION.txt:', err.message);
  process.exit(1);
}

// Variables para controlar los resultados
let allOk = true;
let serverUrl = `http://localhost:${port}`;

// Función para hacer una petición GET y devolver el cuerpo
function doGet(urlPath) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: port,
      path: urlPath,
      method: 'GET',
    };
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          body: data,
          headers: res.headers,
        });
      });
    });
    req.on('error', reject);
    req.end();
  });
}

// Activar servidor (ejecutar serve_local.cjs como subprocess)
console.log('Iniciando servidor local...');
const serverProc = require('child_process').spawn('node', [
  require('path').join(__dirname, 'serve_local.cjs'),
  '--port', port.toString(),
], {
  stdio: ['ignore', 'pipe', 'pipe'],
});

// Esperar un momento para que el servidor arranque
setTimeout(async () => {
  try {
    // 1. GET a "/" esperando 200 y que contenga "ReCircula"
    const rootRes = await doGet('/');
    console.log(`GET / → status: ${rootRes.statusCode}`);
    if (rootRes.statusCode !== 200) {
      console.error('ERROR: expected 200, got', rootRes.statusCode);
      allOk = false;
    } else if (!rootRes.body.includes('ReCircula')) {
      console.error('ERROR: response body no contiene "ReCircula"');
      allOk = false;
    } else {
      console.log('✓ GET /: 200 y contiene "ReCircula".');
    }

    // 2. GET a una ruta inexistente esperando 404
    const badRes = await doGet('/ruta-inexistente');
    console.log(`GET /ruta-inexistente → status: ${badRes.statusCode}`);
    if (badRes.statusCode !== 404) {
      console.error('ERROR: expected 404, got', badRes.statusCode);
      allOk = false;
    } else {
      console.log('✓ GET /ruta-inexistente: 404.');
    }

    // 3. Comparar SHA256 servido con el de dist/index.html y mostrar hashes
    // Calculamos el SHA256 del archivo dist/index.html (bytes servidos)
    let servedSha = '';
    try {
      const indexContent = fs.readFileSync(path.join(distDir, 'index.html'));
      servedSha = crypto.createHash('sha256').update(indexContent).digest('hex');
      console.log(`SHA256 (archivo en disco, bytes servidos): ${servedSha}`);
      console.log(`SHA256 esperado (VERSION.txt, sha256_archivo_disco):    ${sha256_archivo_disco}`);
      if (servedSha === sha256_archivo_disco) {
        console.log('✓ SHA256 (archivo en disco) coincide.');
      } else {
        console.error('ERROR: SHA256 (archivo en disco) no coincide.');
        allOk = false;
      }
    } catch (err) {
      console.error('ERROR al calcular SHA256:', err.message);
      allOk = false;
    }

    // Mostrar también el hash LF (de referencia, blob Git)
    console.log(`SHA256 (blob Git, LF, referencia): ${sha256_blob_lf}`);

    // 4. Guardar resultado en logs/verificacion_local.txt
    const resultLine = `[${new Date().toISOString()}] verificación_local: ${allOk ? 'OK' : 'FAIL'}\n`;
    const logsDir = path.join(__dirname, '..', 'logs');
    if (!fs.existsSync(logsDir)) {
      fs.mkdirSync(logsDir, { recursive: true });
    }
    fs.appendFileSync(logFilePath, resultLine);
    console.log(`Resultado guardado en ${logFilePath}`);

    // 5. Apagar el servidor
    serverProc.kill();
    console.log('Servidor detenido.');

    // Código de salida
    process.exit(allOk ? 0 : 1);
  } catch (err) {
    console.error('ERROR durante la verificación:', err);
    allOk = false;
    try { serverProc.kill(); } catch (e) {}
    process.exit(1);
  }
}, 3000); // dar tiempo al servidor para iniciar