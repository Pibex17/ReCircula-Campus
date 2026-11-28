# Guion de exposición — ReCircula Campus DevOps

**Duración objetivo:** 4 minutos 30 segundos (rango permitido: 3–5 minutos).  
**Modalidad:** demostración en vivo desde el repositorio local. No se despliega nada.

> **Antes de empezar:** no mostrar tokens, secretos, correos personales ni datos de Google Cloud. No ejecutar `firebase deploy`. Si el navegador local falla, usar las capturas y los archivos de resultados existentes, indicando que son evidencias locales.

## 1. Preparación (fuera del tiempo)

1. Abrir una terminal en la raíz del repositorio y comprobar Node.js:
   ```bash
   node -v
   ```
2. Construir y arrancar el sitio **antes** de empezar (dejar la terminal del servidor abierta):
   ```bash
   node scripts/build_local.cjs
   node scripts/serve_local.cjs
   ```
3. Abrir en pestañas:
   - `README.md`
   - `.github/workflows/ci.yml`
   - `docs/entrega/INFORME_DEVOPS.md` (páginas 2–3: pipeline y rojo→verde)
   - Los runs: [run 2 rojo](https://github.com/Pibex17/ReCircula-Campus/actions/runs/46088647642) y [run 3 verde](https://github.com/Pibex17/ReCircula-Campus/actions/runs/46089813291)
   - `http://localhost:8080`
   - `docs/entrega/MATRIZ_EVIDENCIAS.md`
4. No preparar la consola de Firebase.

## 2. Guion cronometrado

| Tiempo | Bloque | Qué pantalla mostrar | Qué comando ejecutar | Qué decir |
|---|---|---|---|---|
| 0:00–0:30 | Introducción | Portada del informe y `README.md` | — | «ReCircula Campus es un prototipo académico de préstamo de recursos. Implementamos CI con GitHub Actions, un entorno local reproducible y pruebas de navegador y accesibilidad. Firebase quedó preparado, no desplegado: no hay URL pública.» |
| 0:30–1:30 | Pipeline y `ci.yml` | `.github/workflows/ci.yml` y la tabla de las 4 ejecuciones del informe | — | «El CI usa Node.js 22 y no necesita `package.json`: las suites usan `node:test`. Son 9 pasos: P01–P30, V2 histórica, R01 V3, R01 V2 con fallo esperado y publicación de TAP con `if: always()`. Se dispara solo hacia `main`; por eso el PR #12 no corrió hasta cambiar la base. Hay 4 ejecuciones reales en los PR #11, #12 y #13, ninguna en `main`.» |
| 1:30–2:30 | Rojo → verde | Run 2 (rojo) y run 3 (verde); luego terminal | `node --test pruebas/dominio_v3.test.cjs` y `node --test pruebas/regresion_entrega.cjs` | «En el run 2, P18 falló: esperaba “no disponible” y recibió “Entrega registrada”, porque se quitó `r.e!=='Disponible'` de la guarda. El run quedó rojo con 29/30. Se revirtió con `04c0225` (+1 −1) y el run 3 volvió verde. No confundir con R01 V2: ese fallo es permanente y esperado; el pipeline lo exige y sigue en verde.» |
| 2:30–3:30 | B02 y B03 en localhost | Navegador en `http://localhost:8080` | Recorrido manual: (a) crear solicitud → aprobar → entregar → devolver; (b) solicitar con fechas en conflicto | «B02 es el recorrido completo; B03 es el camino de error por conflicto de fechas. Las pruebas automatizadas B01–B06 dieron 6/6 PASS en Chromium 159.0.8154.6, con 0 errores JavaScript y 0 de consola. La accesibilidad automatizada dio 46 PASS, 3 WARN y 0 FAIL; no es una auditoría WCAG completa.» |
| 3:30–4:15 | Despliegue local y recuperación | Terminal y `evidencias/despliegue_local/` | `node scripts/verificar_local.cjs` (si el servidor ya está activo, detenerlo antes) | «El despliegue real es local: `build_local`, `serve_local` y `verificar_local`. La verificación comprobó `GET /` 200, `GET /ruta-inexistente` 404 y SHA256 coincidente. Hay dos hashes porque Git usa LF y Windows escribe CRLF. El primer intento falló y su causa no quedó registrada. La recuperación es `git revert` + reconstruir + verificar: el ciclo 6511cbc → 04c0225 lo demuestra.» |
| 4:15–4:30 | Cierre y aportes | `MATRIZ_EVIDENCIAS.md` | — | «En resumen: CI reproducible, regresión detectada y corregida, pruebas de producto y un despliegue local verificable. Firebase sigue preparado, sin URL pública. Los aportes individuales están en la matriz y en el texto de Moodle.» |

## 3. Comandos exactos

```bash
node -v
node scripts/build_local.cjs
node scripts/serve_local.cjs
node scripts/verificar_local.cjs

node --test pruebas/dominio_v3.test.cjs
node --test pruebas/historicas/v2.test.cjs
node --test pruebas/regresion_entrega.cjs
PROTOTIPO_VERSION=v2 node --test pruebas/regresion_entrega.cjs
```

La última ejecución **debe fallar**: es el fallo esperado de R01 contra V2. No ejecutar `firebase deploy`.

## 4. Contingencias

| Situación | Respuesta |
|---|---|
| Node.js no está disponible | Mostrar los TAP de `evidencias/verificacion_paquete/` y explicar que son ejecuciones locales registradas. |
| El puerto 8080 está ocupado | Usar `PORT=9876 node scripts/serve_local.cjs` y abrir `http://localhost:9876`. |
| El navegador no abre | Mostrar las capturas de `artifacts/browser-tests/` y los `resultado.txt`. |
| Preguntan por la URL pública | Responder: «No existe; Firebase Hosting está preparado, pero no se desplegó». |
| Preguntan por la revisión entre pares | Responder: Jorge Luis Castro Zambrano revisó los PR #11 y #12 con «Cambios solicitados»; las observaciones se atendieron en `docs/informe-final`. Falta la revisión del PR #13. |
