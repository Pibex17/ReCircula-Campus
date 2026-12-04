#!/usr/bin/env node
"use strict";

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execSync } = require('child_process');

// Ruta al prototipo original
const htmlSrc = path.join(__dirname, '..', 'prototipo', 'ReCircula_Campus_Prototipo_v3.html');
// dist/ debe contener SOLO index.html, igual que el job build de deploy-firebase.yml
const distDir = path.join(__dirname, '..', 'dist');
// VERSION.txt vive fuera de dist/ para no publicarse
const evidenceDir = path.join(__dirname, '..', 'evidencias', 'despliegue_local');
const versionFile = path.join(evidenceDir, 'VERSION.txt');

// --- 1. Borrar y recrear dist/
try {
  if (fs.existsSync(distDir)) {
    fs.rmSync(distDir, { recursive: true, force: true });
  }
  fs.mkdirSync(distDir, { recursive: true });
} catch (err) {
  console.error('ERROR al crear dist/:', err.message);
  process.exit(1);
}

// --- 2. Copiar el HTML como dist/index.html
try {
  const htmlContent = fs.readFileSync(htmlSrc, 'utf8');
  const indexPath = path.join(distDir, 'index.html');
  fs.writeFileSync(indexPath, htmlContent, 'utf8');
  console.log('Copiado prototipo/ReCircula_Campus_Prototipo_v3.html → dist/index.html');
} catch (err) {
  console.error('ERROR al copiar el HTML:', err.message);
  process.exit(1);
}

// --- 3. Verificaciones idénticas al workflow
// 3a. test -s dist/index.html
const indexPath = path.join(distDir, 'index.html');
if (!fs.existsSync(indexPath) || fs.statSync(indexPath).size === 0) {
  console.error('ERROR: dist/index.html vacío o inexistente.');
  process.exit(1);
} else {
  console.log('✓ dist/index.html existe y no está vacío.');
}

// 3b. test "$(find dist -type f | wc -l)" -eq 1
const fileCount = fs.readdirSync(distDir).length;
if (fileCount !== 1) {
  console.error(`ERROR: se esperaban 1 archivo en dist/, hallados ${fileCount}.`);
  process.exit(1);
} else {
  console.log('✓ exactamente 1 archivo en dist/ (solo index.html).');
}

// 3c. test ! -e dist/docs, dist/originales, dist/evidencias
const forbiddenDirs = ['docs', 'originales', 'evidencias'];
for (const d of forbiddenDirs) {
  const fullPath = path.join(distDir, d);
  if (fs.existsSync(fullPath)) {
    console.error(`ERROR: existe carpeta no permitida dist/${d}.`);
    process.exit(1);
  } else {
    console.log(`✓ dist/${d} no existe.`);
  }
}

// 3d. No haber .pdf, .docx, .md en dist/
const pdfFiles = fs.readdirSync(distDir).filter(f => f.endsWith('.pdf') || f.endsWith('.docx') || f.endsWith('.md'));
if (pdfFiles.length > 0) {
  console.error(`ERROR: dist/ contiene documentos no permitidos: ${pdfFiles.join(', ')}.`);
  process.exit(1);
} else {
  console.log('✓ dist/ no contiene .pdf, .docx ni .md.');
}

// 3e. Listado de archivos
console.log('Archivos en dist/:');
const files = fs.readdirSync(distDir);
files.forEach(f => console.log(`  - ${f}`));

// --- 4. Calcular los dos hashes SHA256 ---

// 4a. Hash del blob de Git (contenido lógico LF): leer el prototipo original,
// reemplazar \r\n por \n (simular lo que Git almacenaría como blob con LF).
let contentLogicalLF = '';
try {
  // Leer el prototipo como texto y normalizar saltos de línea a LF
  const raw = fs.readFileSync(htmlSrc, 'utf8');
  contentLogicalLF = raw.replace(/\r\n/g, '\n');
} catch (err) {
  console.error('ERROR al leer prototipo para hash LF:', err.message);
  process.exit(1);
}
const sha256_blob_lf = crypto.createHash('sha256').update(contentLogicalLF).digest('hex');
console.log(`SHA256 (blob Git, LF): ${sha256_blob_lf}`);

// 4b. Hash del archivo en disco (bytes tal cual, con CRLF por autocrlf)
let sha256_disco = '';
try {
  const indexContent = fs.readFileSync(indexPath);
  sha256_disco = crypto.createHash('sha256').update(indexContent).digest('hex');
  console.log(`SHA256 (archivo en disco, bytes): ${sha256_disco}`);
} catch (err) {
  console.error('ERROR al calcular hash del archivo en disco:', err.message);
  process.exit(1);
}

// --- 5. Obtener SHA del commit actual ---
let commitSha = '';
try {
  commitSha = execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim();
  console.log(`SHA del commit actual: ${commitSha}`);
} catch (err) {
  console.error('ERROR al obtener SHA del commit:', err.message);
  process.exit(1);
}

// --- 6. Fecha en hora de Bogotá (UTC-5) ---
// Obtener fecha/hora UTC y restar 5 horas
const nowUTC = new Date();
const bogotaOffset = 5 * 60 * 60 * 1000; // 5 horas en milisegundos
const nowBogota = new Date(nowUTC.getTime() - bogotaOffset);
const dateBogota = nowBogota.toISOString().split('T')[0]; // formato YYYY-MM-DD
console.log(`Fecha (hora de Bogotá): ${dateBogota}`);

// --- 7. Escribir VERSION.txt fuera de dist/ ---
try {
  fs.mkdirSync(evidenceDir, { recursive: true });
  const versionContent = `commit=${commitSha}\nsha256_blob_lf=${sha256_blob_lf}\nsha256_archivo_disco=${sha256_disco}\ndate=${dateBogota}\n`;
  fs.writeFileSync(versionFile, versionContent, 'utf8');
  console.log(`Escrito ${versionFile}`);
} catch (err) {
  console.error('ERROR al escribir VERSION.txt:', err.message);
  process.exit(1);
}

// Salir con código 1 si falló alguna verificación
process.exit(0);
