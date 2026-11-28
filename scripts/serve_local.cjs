#!/usr/bin/env node
"use strict";

const http = require('http');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const port = parseInt(process.env.PORT, 10) || 8080;
const distDir = path.join(__dirname, '..', 'dist');
const logFilePath = path.join(__dirname, '..', 'logs', 'serve_local.log');

// Asegurar que la carpeta logs exista
const logsDir = path.join(__dirname, '..', 'logs');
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

// Servir index.html para cualquier petición (solo la raíz "/" servirá el HTML;
 // las demás devolverán 404, pero para simplicidad servimos el mismo archivo).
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

 server.listen(port, () => {
   console.log(`Servidor local escuchando en http://localhost:${port}`);
   console.log(`Servir contenido de: dist/index.html`);
 });

 // Cierre graceful después de 300 segundos (previene fugas)
 setTimeout(() => {
   server.close();
   console.log('Servidor cerrado automáticamente después de 300 s.');
 }, 300000);