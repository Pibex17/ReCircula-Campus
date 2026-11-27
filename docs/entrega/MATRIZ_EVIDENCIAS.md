# Matriz de evidencias — ReCircula Campus

**Práctica DevOps · Unidad 4 · Modelado Ágil de Software (IS-505) · 2026-2**  
**Fecha de auditoría:** 2026-11-27  
**Alcance:** Fase 5, documentación final y preparación de entrega.

## Convenciones

| Estado | Significado |
|---|---|
| **Verificado localmente** | Se ejecutó en este equipo y produjo el resultado indicado. |
| **Implementado, ejecución remota pendiente** | El archivo existe y fue validado localmente, pero no se ha ejecutado en GitHub Actions. |
| **Preparado, no ejecutado** | La configuración existe, pero no se crearon recursos ni se desplegó. |
| **Pendiente** | No está disponible o no se ha realizado. |
| **Conservado** | Evidencia histórica que no se sobrescribió. |

> **Regla de lectura:** todas las cifras de pruebas y navegador corresponden a ejecuciones locales. El repositorio remoto no tiene workflows publicados ni ejecuciones registradas al 2026-11-27. No se declara una URL pública ni un despliegue en Firebase Hosting.

## Matriz principal

| ID | Requisito | Implementación | Archivos | Evidencia | Estado real |
|---|---|---|---|---|---|
| E01 | CI con Node.js 22 | Workflow `CI` con checkout, setup-node 22 y pruebas | `.github/workflows/ci.yml` | Workflow revisado; `actionlint v1.7.12` sin errores | Implementado, ejecución remota pendiente |
| E02 | Suite V3 P01–P30 | 30 pruebas de dominio con DOM simulado | `pruebas/dominio_v3.test.cjs` | `evidencias/verificacion_paquete/dominio_v3.tap`; ejecución local 30/30 | Verificado localmente |
| E03 | Suite histórica V2 | 15 pruebas de la versión anterior | `pruebas/historicas/v2.test.cjs` | `evidencias/verificacion_paquete/historica_v2.tap`; ejecución local 15/15 | Verificado localmente |
| E04 | R01 V3 en verde | Regresión de avería posterior a la aprobación | `pruebas/regresion_entrega.cjs` | `evidencias/verificacion_paquete/regresion_v3.tap`; 1/1 PASS | Verificado localmente |
| E05 | R01 V2 con fallo controlado | Ejecución de R01 contra V2 y comprobación del TAP | `pruebas/regresion_entrega.cjs`, `.github/workflows/ci.yml` | `evidencias/verificacion_paquete/regresion_v2.tap`; `not ok 1 - R01`; `resultado.txt` con exit 1 | Verificado localmente; fallo esperado |
| E06 | Registros TAP como artefactos | `tee` de cada suite y `upload-artifact` | `.github/workflows/ci.yml` | Artefacto `tap-logs`; archivos TAP en `evidencias/verificacion_paquete/` | Implementado, ejecución remota pendiente |
| E07 | Configuración de Firebase Hosting | `firebase.json` con `public: "dist"` | `firebase.json` | JSON válido; revisión local | Preparado, no ejecutado |
| E08 | Construcción de `dist/` | Copia solo del HTML V3 y verificaciones de contenido | `.github/workflows/deploy-firebase.yml` | Job `build`; `dist/index.html` simulado localmente | Preparado, no ejecutado |
| E09 | Autenticación OIDC sin claves | `google-github-actions/auth@v3` con WIF | `.github/workflows/deploy-firebase.yml` | Pasos de autenticación y permisos `id-token: write` | Preparado, no ejecutado |
| E10 | Despliegue en Firebase Hosting | Firebase CLI 15.37.0 y `firebase deploy --only hosting` | `.github/workflows/deploy-firebase.yml` | Workflow revisado; no se ejecutó `firebase deploy` | Preparado, no ejecutado |
| E11 | Pruebas de navegador B01–B06 | Playwright/Chromium sobre el HTML V3 | `pruebas/navegador_v3.py` | `artifacts/browser-tests/functional/resultado.txt`; B01–B06 PASS; 0 errores JS/consola | Verificado localmente |
| E12 | Comprobaciones de accesibilidad | Contraste, etiquetas, teclado, foco, movimiento reducido y móvil | `pruebas/accesibilidad_v3.py` | `artifacts/browser-tests/accessibility/resultado.txt`; PASS=46 WARN=3 FAIL=0 | Verificado localmente |
| E13 | Hallazgos de accesibilidad | Registro separado de advertencias | `artifacts/browser-tests/accessibility/hallazgos.txt` | Contraste de bordes 1.62:1 claro y 1.66:1 oscuro; foco vuelve a `BODY` | Documentado; corrección pendiente |
| E14 | Workflow manual de navegador | `workflow_dispatch`, Python 3.12, Playwright y artefacto | `.github/workflows/browser-tests.yml` | Workflow revisado; no ejecutado en GitHub | Implementado, ejecución remota pendiente |
| E15 | Dependencias de navegador fijadas | Playwright 1.65.2 | `requirements-dev.txt` | Archivo revisado | Implementado |
| E16 | GitHub Pages desactivado | Se quitó el trigger `push`; queda manual | `.github/workflows/deploy-pages.yml` | Workflow conservado y desactivado | Desactivado; no eliminar sin autorización |
| E17 | Documentación de estado | Estado consolidado de fases 2–4 | `DEVOPS_ESTADO.md` | Documento revisado y vigente | Documentado |
| E18 | README del proyecto | Descripción, ejecución, pruebas, CI/CD y estado real | `README.md` | Archivo creado y revisado | Documentado |
| E19 | Informe académico de 6 páginas | Introducción, pipeline, R01, pruebas, despliegue y conclusiones | `docs/entrega/INFORME_DEVOPS.md` | Documento fuente del PDF | Documentado |
| E20 | PDF de entrega | Generado desde el informe | `docs/entrega/ReCircula_Campus_Informe_DevOps.pdf` | PDF de 4–6 páginas y menos de 10 MB | Pendiente de generar y verificar |
| E21 | Matriz de evidencias | Relación requisito–implementación–evidencia | `docs/entrega/MATRIZ_EVIDENCIAS.md` | Este documento | Documentado |
| E22 | Guion de exposición | Demostración de 3–5 minutos | `docs/entrega/GUION_EXPOSICION.md` | Guion con tiempos y comandos | Documentado |
| E23 | URL pública de Firebase | Sitio publicado y verificado | — | No existe URL verificada | Pendiente |
| E24 | Recursos de Google Cloud | Project ID, APIs, cuenta de servicio, roles, WIF y Hosting | — | No se creó ningún recurso | Pendiente |
| E25 | Secretos y variable de GitHub | `FIREBASE_PROJECT_ID`, `GCP_WORKLOAD_IDENTITY_PROVIDER`, `GCP_SERVICE_ACCOUNT` | — | No configurados | Pendiente |
| E26 | Ejecución remota de workflows | CI, navegador y despliegue en GitHub Actions | `.github/workflows/` | API de GitHub: 0 workflows y 0 ejecuciones | Pendiente; no hay commit/push |
| E27 | Pruebas con participantes | Sesiones humanas y análisis | `docs/unidad4/modulo05/Guion_Validacion_V3.md` | Guion preparado; 0 participantes observados | Pendiente |
| E28 | Auditoría WCAG 2.1 AA completa | Evaluación manual y con tecnologías de asistencia | — | Solo comprobaciones automatizadas | Pendiente |
| E29 | Evidencias históricas preservadas | B01–B04 y registros de módulos 04–05 | `evidencias/modulo04/`, `evidencias/modulo05/` | Archivos existentes; no sobrescritos | Conservado |
| E30 | Prototipo V3 sin cambios en Fase 5 | Referencia del despliegue y las pruebas | `prototipo/ReCircula_Campus_Prototipo_v3.html` | SHA256 `2320630bbc84fcc668492450125d4aab2973c77a94d593be3a995abc5acb83b0` | Conservado |
| E31 | Sin commit, push ni despliegue en Fase 5 | Restricción de la práctica | — | `git status` local; no se ejecutó `git push` ni `firebase deploy` | Respetado |

## Evidencias principales por carpeta

| Carpeta | Contenido | Uso en el informe |
|---|---|---|
| `evidencias/verificacion_paquete/` | TAP de V3, V2, R01 V3 y R01 V2; `resultado.txt` | Resultados de CI y fallo controlado |
| `evidencias/modulo04/` | TAP, capturas B01–B04 y diff V2/V3 | Evidencia histórica del módulo 4 |
| `evidencias/modulo05/` | Capturas y comprobación técnica de accesibilidad | Evidencia histórica del módulo 5 |
| `artifacts/browser-tests/functional/` | Resultado, capturas B01–B06 y logs | Resultados funcionales de Fase 4 |
| `artifacts/browser-tests/accessibility/` | Resultado, hallazgos, capturas y logs | Resultados de accesibilidad de Fase 4 |

## Pendientes para la entrega

1. Generar el PDF y verificar que tenga entre 4 y 6 páginas y menos de 10 MB.
2. Confirmar la distribución propuesta de contribuciones individuales con el equipo.
3. Configurar Google Cloud y GitHub si se autoriza el despliegue.
4. Ejecutar los workflows remotamente y guardar la evidencia real.
5. Corregir o justificar las advertencias de contraste y foco.
6. Realizar la auditoría WCAG 2.1 AA completa y las pruebas con participantes, si el alcance lo exige.
7. Hacer commit y push solo con autorización expresa.
