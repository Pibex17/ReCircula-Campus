#!/usr/bin/env node
"use strict";

const http = require('http');
const fs = require('fs');
const path = require('path');

const port = parseInt(process.env.PORT, 10) || 8080;
const host = '127.0.0.1';
const distDir = path.join(__dirname, '..', 'dist');
const logsDir = path.join(__dirname, '..', 'logs');
const logFilePath = path.join(logsDir, 'serve_local.log');

// Asegurar que la carpeta logs exista
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Función para registrar en consola y archivo
function logRequest(method, url, code) {
  const line = `[${new Date().toISOString()}] ${method} ${url} → ${code}`;
  console.log(line);
  try {
    fs.appendFileSync(logFilePath, line + '\n');
  } catch (e) {
    // Si falla el archivo, seguimos; la consola ya mostró el mensaje.
  }
}

// Solo la raíz "/" y "/index.html" sirven el HTML; el resto devuelve 404.
const indexPath = path.join(distDir, 'index.html');
let indexContent;
try {
  indexContent = fs.readFileSync(indexPath, 'utf8');
} catch (err) {
  console.error('ERROR: no se puede leer dist/index.html', err);
  process.exit(1);
}

const server = http.createServer((req, res) => {
  const url = req.url;
  let code = 404;
  let responseBody = '404 Not Found';

  if (url === '/' || url === '/index.html') {
    code = 200;
    responseBody = indexContent;
  }

  // Registrar petición
  logRequest(req.method, url, code);

  // Headers básicos
  res.writeHead(code, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(responseBody);
});

// Escucha solo en loopback: el sitio no queda expuesto en la red local.
server.listen(port, host, () => {
  console.log(`Servidor local escuchando en http://${host}:${port}`);
  console.log(`Servir contenido de: dist/index.html`);
});

// Cierre graceful después de 300 segundos (previene fugas)
setTimeout(() => {
  server.close();
  console.log('Servidor cerrado automáticamente después de 300 s.');
}, 300000);
