#!/usr/bin/env node
/*
 * build_informe_pdf.cjs — genera docs/entrega/ReCircula_Campus_Informe_DevOps.pdf
 * a partir de docs/entrega/INFORME_DEVOPS.md, sin dependencias externas.
 *
 * Por qué existe: en este entorno no hay pandoc, weasyprint, wkhtmltopdf ni
 * md-to-pdf. Sí hay Chrome/Edge, que imprime HTML a PDF en modo headless.
 *
 * Cómo se resuelven las imágenes: el Markdown usa rutas relativas a
 * docs/entrega/ (../../artifacts/...). Antes de imprimir, este script lee cada
 * PNG y lo incrusta como data URI base64. Así el PDF no depende del directorio
 * de trabajo ni de un --resource-path del conversor, que era la causa de que
 * las capturas aparecieran rotas.
 *
 * Uso (desde la raíz del repositorio):
 *   node scripts/build_informe_pdf.cjs
 *   node scripts/build_informe_pdf.cjs --html-only
 *   CHROME_PATH="C:\ruta\chrome.exe" node scripts/build_informe_pdf.cjs
 *
 * Requisitos: Node.js 18+ y Chrome o Edge instalado.
 */

'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const MD_PATH = path.join(ROOT, 'docs', 'entrega', 'INFORME_DEVOPS.md');
const OUT_PDF = path.join(ROOT, 'docs', 'entrega', 'ReCircula_Campus_Informe_DevOps.pdf');
const BUILD_DIR = path.join(ROOT, 'docs', 'entrega', '.build');
const OUT_HTML = path.join(BUILD_DIR, 'INFORME_DEVOPS.html');

const htmlOnly = process.argv.includes('--html-only');

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function inline(text) {
  const codes = [];
  let out = text.replace(/`([^`]+)`/g, (_, code) => {
    codes.push(code);
    return `\u0000${codes.length - 1}\u0000`;
  });

  out = escapeHtml(out);

  // Enlaces Markdown [texto](url)
  out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2">$1</a>');
  // Negrita y cursiva
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');

  out = out.replace(/\u0000(\d+)\u0000/g, (_, index) => `<code>${escapeHtml(codes[Number(index)])}</code>`);
  return out;
}

function splitRow(line) {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

function isSeparatorRow(line) {
  return /^\|[\s:|-]+\|$/.test(line.trim()) && line.includes('-');
}

function renderTable(lines, start) {
  const header = splitRow(lines[start]);
  const aligns = splitRow(lines[start + 1]).map((cell) => {
    const left = cell.startsWith(':');
    const right = cell.endsWith(':');
    if (left && right) return 'center';
    if (right) return 'right';
    return 'left';
  });

  let index = start + 2;
  const rows = [];
  while (index < lines.length && lines[index].trim().startsWith('|')) {
    rows.push(splitRow(lines[index]));
    index += 1;
  }

  const th = header
    .map((cell, i) => `<th style="text-align:${aligns[i] || 'left'}">${inline(cell)}</th>`)
    .join('');
  const body = rows
    .map((row) => {
      const tds = row
        .map((cell, i) => `<td style="text-align:${aligns[i] || 'left'}">${inline(cell)}</td>`)
        .join('');
      return `<tr>${tds}</tr>`;
    })
    .join('\n');

  return { html: `<table>\n<thead><tr>${th}</tr></thead>\n<tbody>\n${body}\n</tbody>\n</table>`, next: index };
}

function markdownToHtml(markdown) {
  const lines = markdown.split(/\r?\n/);
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Bloques de código cercados
    if (/^```/.test(trimmed)) {
      const lang = trimmed.slice(3).trim();
      const code = [];
      i += 1;
      while (i < lines.length && !/^```/.test(lines[i].trim())) {
        code.push(lines[i]);
        i += 1;
      }
      i += 1;
      out.push(
        `<pre><code${lang ? ` class="language-${escapeHtml(lang)}"` : ''}>${escapeHtml(code.join('\n'))}</code></pre>`,
      );
      continue;
    }

    // HTML en bloque (div, figure, p con clase, etc.)
    if (/^<[a-zA-Z]/.test(trimmed)) {
      const block = [];
      while (i < lines.length && lines[i].trim() !== '') {
        block.push(lines[i]);
        i += 1;
      }
      out.push(block.join('\n'));
      continue;
    }

    // Encabezados
    const heading = trimmed.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      out.push(`<h${level}>${inline(heading[2])}</h${level}>`);
      i += 1;
      continue;
    }

    // Regla horizontal
    if (/^(-{3,}|\*{3,})\s*$/.test(trimmed)) {
      out.push('<hr>');
      i += 1;
      continue;
    }

    // Tablas
    if (trimmed.startsWith('|') && i + 1 < lines.length && isSeparatorRow(lines[i + 1])) {
      const table = renderTable(lines, i);
      out.push(table.html);
      i = table.next;
      continue;
    }

    // Citas
    if (/^>\s?/.test(trimmed)) {
      const quote = [];
      while (i < lines.length && /^>\s?/.test(lines[i].trim())) {
        quote.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      out.push(`<blockquote><p>${inline(quote.join(' '))}</p></blockquote>`);
      continue;
    }

    // Listas
    if (/^[-*]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i += 1;
      }
      out.push(`<ul>\n${items.map((item) => `<li>${inline(item)}</li>`).join('\n')}\n</ul>`);
      continue;
    }
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      out.push(`<ol>\n${items.map((item) => `<li>${inline(item)}</li>`).join('\n')}\n</ol>`);
      continue;
    }

    // Párrafo: une líneas consecutivas
    const paragraph = [];
    while (i < lines.length) {
      const current = lines[i].trim();
      if (!current || /^(#{1,6}\s|```|>|\||[-*]\s|\d+\.\s|<[a-zA-Z])/.test(current)) break;
      paragraph.push(current);
      i += 1;
    }
    out.push(`<p>${inline(paragraph.join(' '))}</p>`);
  }

  return out.join('\n');
}

function protectTokens(html) {
  // Evita que "browser-tests" se parta por el guion al paginar el PDF.
  // Solo actúa sobre nodos de texto: los atributos de las etiquetas quedan intactos.
  return html
    .split(/(<[^>]+>)/g)
    .map((part) => (part.startsWith('<') ? part : part.replace(/browser-tests/g, '<span class="nb">browser-tests</span>')))
    .join('');
}

const MIME = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
};

function embedImages(html) {
  const baseDir = path.dirname(MD_PATH);
  let embedded = 0;
  const missing = [];

  const result = html.replace(/<img\b([^>]*?)\bsrc="([^"]+)"([^>]*)>/gi, (match, before, src, after) => {
    if (/^(https?:|data:)/i.test(src)) return match;
    const filePath = path.resolve(baseDir, src);
    if (!fs.existsSync(filePath)) {
      missing.push(src);
      return match;
    }
    const mime = MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
    const data = fs.readFileSync(filePath).toString('base64');
    embedded += 1;
    return `<img${before}src="data:${mime};base64,${data}"${after}>`;
  });

  return { html: result, embedded, missing };
}

const CSS = `
@page { size: A4; margin: 13mm 12mm 13mm 12mm; }
* { box-sizing: border-box; }
body { font-family: "Segoe UI", Calibri, Arial, sans-serif; font-size: 9.3pt; line-height: 1.31; color: #1e293b; margin: 0; }
h1 { font-size: 19pt; line-height: 1.15; margin: 0 0 3pt; color: #0f172a; }
h2 { font-size: 12.2pt; margin: 10pt 0 4pt; padding-bottom: 2pt; border-bottom: 1.4px solid #2563eb; color: #1e3a8a; break-after: avoid; }
h3 { font-size: 10.2pt; margin: 8pt 0 3pt; color: #1e40af; break-after: avoid; }
p { margin: 0 0 4.5pt; text-align: justify; }
table { width: 100%; border-collapse: collapse; margin: 3.5pt 0 6pt; font-size: 8.2pt; break-inside: avoid; }
th { background: #e8eef8; text-align: left; }
th, td { border: 0.5pt solid #b6c2d4; padding: 2.4pt 3.6pt; vertical-align: top; }
code { background: #f1f5f9; padding: 0 1.5pt; border-radius: 2px; font-family: Consolas, "Courier New", monospace; font-size: 0.87em; }
.nb { white-space: nowrap; }
pre { background: #f8fafc; border-left: 2.4pt solid #2563eb; padding: 4.5pt 6pt; margin: 4pt 0 7pt; font-size: 7.5pt; line-height: 1.24; white-space: pre-wrap; break-inside: avoid; }
pre code { background: none; padding: 0; }
blockquote { margin: 5pt 0; padding: 4pt 7pt; background: #fffbeb; border-left: 2.4pt solid #f59e0b; font-size: 8.7pt; }
blockquote p { margin: 0; }
ul, ol { margin: 0 0 5pt; padding-left: 15pt; }
li { margin-bottom: 1.5pt; }
a { color: #1d4ed8; text-decoration: none; word-break: break-word; }
hr { border: none; border-top: 0.5pt solid #cbd5e1; margin: 7pt 0; }
.pipeline { display: flex; align-items: stretch; gap: 5pt; margin: 5pt 0 3pt; break-inside: avoid; }
.pipeline .node { flex: 1; border: 0.8pt solid #93b4e8; background: #eff6ff; border-radius: 4pt; padding: 5pt; text-align: center; font-size: 8.2pt; }
.pipeline .arrow { align-self: center; font-size: 13pt; color: #2563eb; }
.flow-note { font-size: 8.5pt; color: #475569; margin: 0 0 7pt; }
.figrow { display: flex; gap: 7pt; margin: 5pt 0 7pt; break-inside: avoid; }
.figrow figure { flex: 1; margin: 0; }
.figrow img { width: 100%; border: 0.5pt solid #cbd5e1; border-radius: 3pt; }
figcaption { font-size: 7.6pt; color: #475569; margin-top: 2pt; text-align: center; }
`;

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean);

  return candidates.find((candidate) => fs.existsSync(candidate)) || null;
}

function main() {
  if (!fs.existsSync(MD_PATH)) {
    console.error(`No existe el Markdown: ${MD_PATH}`);
    process.exit(1);
  }

  const markdown = fs.readFileSync(MD_PATH, 'utf8');
  const body = protectTokens(markdownToHtml(markdown));
  const embedded = embedImages(body);

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>ReCircula Campus — Informe DevOps</title>
<style>${CSS}</style>
</head>
<body>
${embedded.html}
</body>
</html>`;

  fs.mkdirSync(BUILD_DIR, { recursive: true });
  fs.writeFileSync(OUT_HTML, html, 'utf8');

  console.log(`HTML: ${path.relative(ROOT, OUT_HTML)}`);
  console.log(`Imágenes incrustadas: ${embedded.embedded}`);
  if (embedded.missing.length) {
    console.warn(`AVISO: imágenes no encontradas (se dejan con ruta relativa): ${embedded.missing.join(', ')}`);
  }

  if (htmlOnly) return;

  const chrome = findChrome();
  if (!chrome) {
    console.error('No se encontró Chrome ni Edge. Define CHROME_PATH o convierte el .md con otra herramienta.');
    process.exit(1);
  }

  execFileSync(
    chrome,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-pdf-header-footer',
      '--virtual-time-budget=5000',
      `--print-to-pdf=${OUT_PDF}`,
      pathToFileURL(OUT_HTML).href,
    ],
    { stdio: 'inherit' },
  );

  if (!fs.existsSync(OUT_PDF)) {
    console.error('Chrome no generó el PDF.');
    process.exit(1);
  }

  const sizeMb = (fs.statSync(OUT_PDF).size / (1024 * 1024)).toFixed(2);
  console.log(`PDF: ${path.relative(ROOT, OUT_PDF)} (${sizeMb} MB)`);
  console.log('Páginas: usa pdftotext o el visor para contarlas.');
}

main();
