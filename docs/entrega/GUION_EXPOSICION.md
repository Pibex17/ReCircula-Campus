# Guion de exposición — ReCircula Campus DevOps

**Duración objetivo:** 4 minutos 30 segundos (rango permitido: 3–5 minutos).  
**Modalidad:** demostración en vivo desde el repositorio local. No se despliega nada.

> **Antes de empezar:** no mostrar tokens, secretos, correos personales ni datos de Google Cloud. No ejecutar `firebase deploy`, `git push` ni `git commit`. Si el navegador local falla, usar las capturas y los archivos de resultados existentes, indicando que son evidencias locales.

## 1. Preparación (fuera del tiempo)

1. Abrir una terminal en la raíz del repositorio.
2. Abrir en pestañas:
   - `README.md`
   - `DEVOPS_ESTADO.md`
   - `docs/entrega/INFORME_DEVOPS.md`
   - `docs/entrega/MATRIZ_EVIDENCIAS.md`
   - `artifacts/browser-tests/functional/05_conflicto.png`
   - `artifacts/browser-tests/accessibility/03_foco_teclado.png`
3. Verificar que Node.js responde:
   ```bash
   node -v
   ```
4. No preparar el despliegue ni abrir la consola de Firebase.

## 2. Guion cronometrado

| Tiempo | Turno | Qué mostrar | Qué decir |
|---|---|---|---|
| 0:00–0:30 | A | Portada del informe y `README.md` | «ReCircula Campus es un prototipo académico de préstamo de recursos. En esta práctica implementamos CI, preparamos Firebase Hosting y añadimos pruebas de navegador y accesibilidad. Todo lo que verán es local; no hay URL pública ni despliegue.» |
| 0:30–1:15 | A | `DEVOPS_ESTADO.md` y `.github/workflows/ci.yml` | «El CI usa Node.js 22. Ejecuta P01–P30 de V3, 15 pruebas históricas de V2, R01 V3 y R01 V2 con fallo controlado. Los TAP se guardan como artefacto `tap-logs`. Si una prueba falla, no se construye ni se despliega.» |
| 1:15–2:00 | B | Terminal: V3 y V2 | Ejecutar `node --test pruebas/dominio_v3.test.cjs` y `node --test pruebas/historicas/v2.test.cjs`. Mostrar «30/30» y «15/15». Decir: «Las pruebas de dominio se ejecutan con el runner nativo de Node, sin npm ni dependencias externas.» |
| 2:00–2:45 | B | Terminal: R01 V3 y R01 V2 | Ejecutar `node --test pruebas/regresion_entrega.cjs` y luego `PROTOTIPO_VERSION=v2 node --test pruebas/regresion_entrega.cjs`. Mostrar el PASS de V3 y el `not ok 1 - R01` de V2. Decir: «V2 sobrescribe el estado Averiado al entregar; V3 revalida y bloquea la entrega. El workflow exige que V2 falle y que el TAP contenga `not ok 1 - R01`; si no, el job falla.» |
| 2:45–3:30 | C | `artifacts/browser-tests/functional/resultado.txt` y captura `05_conflicto.png` | «B01–B06 pasaron en Chromium 159.0.8154.6, con 0 errores JavaScript y 0 errores de consola. B03 comprueba el conflicto de fechas. Estas son pruebas automatizadas, no sesiones con participantes.» |
| 3:30–4:00 | C | `artifacts/browser-tests/accessibility/resultado.txt`, `hallazgos.txt` y captura `03_foco_teclado.png` | «Accesibilidad automatizada: 46 PASS, 3 WARN y 0 FAIL. Los bordes miden 1.62:1 en claro y 1.66:1 en oscuro; el foco vuelve a BODY tras filtrar. No afirmamos WCAG 2.1 AA completo ni pruebas con personas.» |
| 4:00–4:30 | D | `firebase.json`, `deploy-firebase.yml` y matriz de evidencias | «Firebase Hosting está preparado con `public: dist`, OIDC y Firebase CLI 15.37.0, pero no se ha desplegado: faltan Project ID, APIs, cuenta de servicio, WIF y secretos. La recuperación prevista es un `git revert` controlado que vuelve a ejecutar el pipeline. La matriz separa lo local de lo pendiente.» |

## 3. Cierre (incluido en el último bloque)

«En resumen: el proyecto tiene CI reproducible, un fallo de regresión documentado y controlado, pruebas de navegador y accesibilidad con evidencias reales, y un despliegue preparado pero no ejecutado. Las mejoras pendientes son publicar en Firebase, ejecutar los workflows en GitHub y corregir las advertencias de accesibilidad. No se realizó commit, push ni despliegue.»

## 4. Comandos exactos para la demostración

```bash
node -v

node --test pruebas/dominio_v3.test.cjs
node --test pruebas/historicas/v2.test.cjs
node --test pruebas/regresion_entrega.cjs

PROTOTIPO_VERSION=v2 node --test pruebas/regresion_entrega.cjs
```

La última ejecución debe fallar de forma intencional. No ejecutar `firebase deploy`.

## 5. Contingencias

| Situación | Respuesta |
|---|---|
| Node.js no está disponible | Mostrar los TAP de `evidencias/verificacion_paquete/` y explicar que son ejecuciones locales registradas. |
| El navegador no abre | Mostrar las capturas de `artifacts/browser-tests/` y los archivos `resultado.txt`. |
| Preguntan por la URL pública | Responder: «No existe; Firebase Hosting está preparado, pero no se ha desplegado.» |
| Preguntan por aportes individuales | Responder: «La distribución del informe es una propuesta; cada integrante debe confirmar su aporte real.» |
| Preguntan por WCAG | Responder: «Solo hay comprobaciones automatizadas; no es una auditoría completa ni una certificación.» |

## 6. Mensajes que no se deben decir

- «La aplicación está publicada en Firebase».
- «La URL es …».
- «Cumplimos WCAG 2.1 AA».
- «Hicimos pruebas con usuarios» (si no se realizaron).
- «El backend y PostgreSQL están implementados».
- «Los workflows ya corren en GitHub Actions» (si no se han publicado).
