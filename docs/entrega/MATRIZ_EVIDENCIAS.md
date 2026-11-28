# Matriz de evidencias — ReCircula Campus

**Práctica DevOps · Unidad 4 · Modelado Ágil de Software (IS-505) · 2026-2**  
**Fecha de auditoría:** 2026-11-27  
**Alcance:** Fase 5, documentación final y preparación de entrega.

## Convenciones

| Estado | Significado |
|---|---|
| **Verificado en Actions** | Existe una ejecución remota registrada en GitHub Actions con su URL. |
| **Verificado localmente** | Se ejecutó en este equipo y produjo el resultado indicado. |
| **Preparado, no ejecutado** | La configuración existe, pero no se crearon recursos ni se desplegó. |
| **Pendiente** | No está disponible o no se ha realizado. |
| **Conservado** | Evidencia histórica que no se sobrescribió. |

> **Regla de lectura:** las cifras de pruebas de dominio corresponden a ejecuciones locales y a las 4 ejecuciones remotas de CI en pull requests. No existe URL pública ni despliegue en Firebase Hosting; el despliegue real de esta entrega es el entorno local reproducible.

## Matriz principal

| ID | Requisito | Implementación | Archivos | Evidencia | Estado real |
|---|---|---|---|---|---|
| E01 | CI con Node.js 22 | Workflow `CI` con checkout, setup-node 22 y 9 pasos de prueba | `.github/workflows/ci.yml` | Runs de PR #11 (`46086242297`), #12 rojo (`46088647642`), #12 revert (`46089813291`) y #13 (`46092977153`); `actionlint v1.7.12` sin errores | Verificado en Actions (runs 1–4) |
| E02 | Suite V3 P01–P30 | 30 pruebas de dominio con DOM simulado | `pruebas/dominio_v3.test.cjs` | `evidencias/verificacion_paquete/dominio_v3.tap`; 30/30 local y en run 1 | Verificado localmente y en Actions |
| E03 | Suite histórica V2 | 15 pruebas de la versión anterior | `pruebas/historicas/v2.test.cjs` | `evidencias/verificacion_paquete/historica_v2.tap`; 15/15 local y en run 1 | Verificado localmente y en Actions |
| E04 | R01 V3 en verde | Regresión de avería posterior a la aprobación | `pruebas/regresion_entrega.cjs` | `evidencias/verificacion_paquete/regresion_v3.tap`; 1/1 PASS local y en run 1 | Verificado localmente y en Actions |
| E05 | R01 V2 con fallo controlado | Ejecución de R01 contra V2 y comprobación del TAP | `pruebas/regresion_entrega.cjs`, `.github/workflows/ci.yml` | `not ok 1 - R01` en `regresion_v2.tap`; paso "R01 · regresión V2 (fallo esperado)" en verde en los runs 1, 3 y 4 | Verificado en Actions (fallo esperado) |
| E06 | Registros TAP como artefactos | `tee` de cada suite y `upload-artifact` con `if: always()` | `.github/workflows/ci.yml` | Artefacto `tap-logs` (run 1: 24 archivos, 360 176 bytes); también se sube en el run rojo por `if: always()` | Verificado en Actions |
| E07 | Configuración de Firebase Hosting | `firebase.json` con `public: "dist"` | `firebase.json` | JSON válido; revisión local | Preparado, no ejecutado |
| E08 | Construcción de `dist/` | Copia solo del HTML V3 y verificaciones de contenido | `.github/workflows/deploy-firebase.yml`, `scripts/build_local.cjs` | Job `build` del workflow; `dist/index.html` generado y validado en local | Preparado en Firebase; verificado en local |
| E09 | Autenticación OIDC sin claves | `google-github-actions/auth@v3` con WIF | `.github/workflows/deploy-firebase.yml` | Pasos de autenticación y permisos `id-token: write` | Preparado, no ejecutado |
| E10 | Despliegue estático | Firebase preparado; vía real: entorno local reproducible | `.github/workflows/deploy-firebase.yml`, `scripts/build_local.cjs`, `scripts/serve_local.cjs` | `evidencias/despliegue_local/` (`VERSION.txt`, `serve_local.log`, `verificacion_local.txt`); sin `firebase deploy` | Firebase preparado, **no ejecutado**; despliegue real = vía local |
| E11 | Pruebas de navegador B01–B06 | Playwright/Chromium sobre el HTML V3 | `pruebas/navegador_v3.py` | `artifacts/browser-tests/functional/resultado.txt`; 6/6 PASS; 0 errores JS/consola | Verificado localmente |
| E12 | Comprobaciones de accesibilidad | Contraste, etiquetas, teclado, foco, movimiento reducido y móvil | `pruebas/accesibilidad_v3.py` | `artifacts/browser-tests/accessibility/resultado.txt`; PASS=46 WARN=3 FAIL=0 | Verificado localmente |
| E13 | Hallazgos de accesibilidad | Registro separado de advertencias | `artifacts/browser-tests/accessibility/hallazgos.txt` | Contraste de bordes 1.62:1 claro y 1.66:1 oscuro; foco vuelve a `BODY` | Documentado; corrección pendiente |
| E14 | Workflow manual de navegador | `workflow_dispatch`, Python 3.12, Playwright y artefacto | `.github/workflows/browser-tests.yml` | Workflow revisado; no ejecutado en GitHub | Implementado, ejecución remota pendiente |
| E15 | Dependencias de navegador fijadas | Playwright 1.65.2 | `requirements-dev.txt` | Archivo revisado | Implementado |
| E16 | GitHub Pages desactivado | Se quitó el trigger `push`; queda manual | `.github/workflows/deploy-pages.yml` | Workflow conservado y desactivado | Desactivado; no eliminar sin autorización |
| E17 | Documentación de estado | Estado consolidado de fases 2–4 | `DEVOPS_ESTADO.md` | Documento revisado y vigente | Documentado |
| E18 | README del proyecto | Descripción, ejecución, pruebas, CI/CD y estado real | `README.md` | Estado actualizado con las 4 ejecuciones y el despliegue local | Documentado |
| E19 | Informe académico | Introducción, arquitectura, pipeline, rojo→verde, pruebas, despliegue, ramas y trazabilidad | `docs/entrega/INFORME_DEVOPS.md` | Documento fuente del PDF | Documentado |
| E20 | PDF de entrega | Generado desde el informe con Chrome headless | `docs/entrega/ReCircula_Campus_Informe_DevOps.pdf`, `scripts/build_informe_pdf.cjs` | PDF de **6 páginas, 0.36 MB**; capturas incrustadas como base64 y verificadas por rasterizado | Verificado |
| E21 | Matriz de evidencias | Relación requisito–implementación–evidencia | `docs/entrega/MATRIZ_EVIDENCIAS.md` | Este documento | Documentado |
| E22 | Guion de exposición | Demostración de 3–5 minutos | `docs/entrega/GUION_EXPOSICION.md` | Guion con tiempos, pantallas y comandos | Documentado |
| E23 | URL pública de Firebase | Sitio publicado y verificado | — | No existe URL verificada | Pendiente |
| E24 | Recursos de Google Cloud | Project ID, APIs, cuenta de servicio, roles, WIF y Hosting | — | No se creó ningún recurso | Pendiente |
| E25 | Secretos y variable de GitHub | `FIREBASE_PROJECT_ID`, `GCP_WORKLOAD_IDENTITY_PROVIDER`, `GCP_SERVICE_ACCOUNT` | — | Solo nombres definidos; sin valores ni configuración | Pendiente |
| E26 | Ejecución remota de workflows | CI en GitHub Actions | `.github/workflows/ci.yml` | **4 ejecuciones remotas en PRs #11, #12 y #13; ninguna en `main`** | Verificado en Actions |
| E27 | Pruebas con participantes | Sesiones humanas y análisis | `docs/unidad4/modulo05/Guion_Validacion_V3.md` | Guion preparado; 0 participantes observados | Pendiente |
| E28 | Auditoría WCAG 2.1 AA completa | Evaluación manual y con tecnologías de asistencia | — | Solo comprobaciones automatizadas | Pendiente |
| E29 | Evidencias históricas preservadas | B01–B04 y registros de módulos 04–05 | `evidencias/modulo04/`, `evidencias/modulo05/` | Archivos existentes; no sobrescritos | Conservado |
| E30 | Prototipo V3 sin cambios en Fase 5 | Referencia del despliegue y las pruebas | `prototipo/ReCircula_Campus_Prototipo_v3.html` | SHA256 LF `2320630bbc84fcc668492450125d4aab2973c77a94d593be3a995abc5acb83b0`; disco CRLF `34ab8e44e76bdd4e3ea2c24b64eaf03f691ce6f1ae702651038dd700e3c975aa` | Conservado |
| E31 | Sin push a `main` ni despliegue | Push autorizado solo a ramas `feature/*`, `fix/*` y `docs/*` | — | `git log` y `git status`: sin push a `main`; sin `firebase deploy`; `docs/informe-final` se publica solo con autorización expresa | Respetado |
| E32 | Ciclo rojo→verde en Actions | Regresión en V3 detectada por P18 y corregida con `git revert` | `prototipo/ReCircula_Campus_Prototipo_v3.html` | Run 2 `6511cbc` failure (P18, 29/30) → run 3 `04c0225` success (+1 −1 en el prototipo) | Verificado en Actions |
| E33 | Entorno local reproducible | `build_local.cjs`, `serve_local.cjs`, `verificar_local.cjs` y documentación | `scripts/`, `docs/entrega/DESPLIEGUE_LOCAL.md` | Commit `ced66cc`; `GET /` 200, `GET /ruta-inexistente` 404, SHA256 coincidente; primer intento FAIL con causa no registrada | Verificado localmente |
| E34 | Revisión entre pares | Revisión de otro integrante en los PR | — | [PR #11 · review 6095017928](https://github.com/Pibex17/ReCircula-Campus/pull/11#pullrequestreview-6095017928) y [PR #12 · review 6095121106](https://github.com/Pibex17/ReCircula-Campus/pull/12#pullrequestreview-6095121106): Jorge Luis Castro Zambrano (`Jorge10001`), 2026-11-27, "Cambios solicitados"; observaciones de documentación atendidas en `docs/informe-final` | Revisión realizada en #11 y #12; #13 y `docs/informe-final` pendientes |

## Evidencias principales por carpeta

| Carpeta | Contenido | Uso en el informe |
|---|---|---|
| `evidencias/verificacion_paquete/` | TAP de V3, V2, R01 V3 y R01 V2; `resultado.txt` | Resultados de CI y fallo controlado |
| `evidencias/despliegue_local/` | `VERSION.txt`, `serve_local.log`, `verificacion_local.txt` | Despliegue local reproducible |
| `evidencias/modulo04/` | TAP, capturas B01–B04 y diff V2/V3 | Evidencia histórica del módulo 4 |
| `evidencias/modulo05/` | Capturas y comprobación técnica de accesibilidad | Evidencia histórica del módulo 5 |
| `artifacts/browser-tests/functional/` | Resultado, capturas B01–B06 y logs | Resultados funcionales de Fase 4 |
| `artifacts/browser-tests/accessibility/` | Resultado, hallazgos, capturas y logs | Resultados de accesibilidad de Fase 4 |

## Ejecuciones registradas

| # | Evento | PR | Commit | Resultado | URL |
|---|---|---|---|---|---|
| 1 | `pull_request` | #11 | `50d4fd2` | success (9 s) | https://github.com/Pibex17/ReCircula-Campus/actions/runs/46086242297 |
| 2 | `pull_request` | #12 | `6511cbc` | failure (P18, 29/30) | https://github.com/Pibex17/ReCircula-Campus/actions/runs/46088647642 |
| 3 | `pull_request` | #12 | `04c0225` | success | https://github.com/Pibex17/ReCircula-Campus/actions/runs/46089813291 |
| 4 | `pull_request` | #13 | `ced66cc` | success (9 s) | https://github.com/Pibex17/ReCircula-Campus/actions/runs/46092977153 |

## Pendientes para la entrega

1. Confirmar la distribución propuesta de contribuciones individuales con el equipo.
2. Registrar la revisión del PR #13 y de `docs/informe-final` (los PR #11 y #12 ya tienen revisión con "Cambios solicitados").
3. Configurar Google Cloud y GitHub si se autoriza el despliegue en Firebase.
4. Ejecutar el workflow de navegador en GitHub Actions.
5. Corregir o justificar las advertencias de contraste y foco.
6. Realizar la auditoría WCAG 2.1 AA completa y las pruebas con participantes, si el alcance lo exige.
7. Registrar el enlace de la demostración en Moodle.
