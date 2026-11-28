# Integración con la práctica integradora — ReCircula Campus

**Curso:** Modelado Ágil de Software (IS-505), Unidad 4 · **Periodo:** 2026-2  
**Propósito:** resumen breve y verificable de las evidencias DevOps que se incorporan al informe de la práctica integradora.

## 1. Qué se integró

| Componente | Aporte a la práctica integradora | Evidencia |
|---|---|---|
| Integración continua | Valida reglas de negocio en cada PR hacia `main` | `.github/workflows/ci.yml`; 4 ejecuciones en Actions |
| Pruebas de dominio | 30 reglas de V3 y 15 pruebas históricas de V2 | `evidencias/verificacion_paquete/*.tap` |
| Regresión R01 | Demuestra que V2 entrega recursos averiados y que V3 lo impide | `6511cbc` (rojo) → `04c0225` (verde) |
| Ciclo rojo→verde | Evidencia de detección, corrección y reejecución | Runs `46088647642` → `46089813291` |
| Despliegue local reproducible | Sustituye al despliegue en la nube con pasos verificables | `scripts/build_local.cjs`, `serve_local.cjs`, `verificar_local.cjs` |
| Pruebas de navegador | Recorrido funcional B01–B06 | `artifacts/browser-tests/functional/` |
| Accesibilidad | 46 PASS, 3 WARN, 0 FAIL, con limitaciones declaradas | `artifacts/browser-tests/accessibility/` |
| Documentación | Informe, matriz, guion y texto Moodle | `docs/entrega/` |
| Revisión entre pares | Revisión real con "Cambios solicitados" en los PR #11, #12 y #13 | [review #11](https://github.com/Pibex17/ReCircula-Campus/pull/11#pullrequestreview-6095017928), [review #12](https://github.com/Pibex17/ReCircula-Campus/pull/12#pullrequestreview-6095121106), [review #13](https://github.com/Pibex17/ReCircula-Campus/pull/13#pullrequestreview-6095121106) |

## 2. Cifras verificables

- **CI:** 4 ejecuciones remotas en PRs #11, #12 y #13; ninguna en `main`.
- **Pruebas:** 30/30 V3, 15/15 V2, 1/1 R01 V3, 0/1 R01 V2 (fallo esperado).
- **Run rojo:** P18 con 29/30; mensaje recibido `'Listo: Entrega registrada.'`.
- **Corrección:** `04c0225`, +1 −1 en el prototipo.
- **Navegador:** 6/6 PASS; 0 errores JavaScript y 0 de consola.
- **Accesibilidad:** PASS=46, WARN=3, FAIL=0 (contraste de bordes 1.62:1 y 1.66:1; foco vuelve a `BODY`).
- **Despliegue local:** `GET /` 200, `GET /ruta-inexistente` 404, SHA256 coincidente.
- **PDF:** 6 páginas, 0.36 MB.

## 3. Qué no se integra todavía

- Firebase Hosting no se desplegó: sin Project ID, sin recursos de Google Cloud, sin URL pública.
- No hay auditoría WCAG 2.1 AA completa ni pruebas con participantes.
- Los aportes individuales distintos de la revisión entre pares siguen como propuesta por confirmar.
- La revisión del PR #13 y de `docs/informe-final` está pendiente.
- El workflow de navegador no se ejecutó en GitHub Actions.

## 4. Cómo citarlo en el informe integrador

> El proyecto ReCircula Campus incorporó un flujo DevOps con integración continua en GitHub Actions sobre Node.js 22, sin dependencias externas. El pipeline ejecuta 30 pruebas de dominio, 15 pruebas históricas, una regresión en verde y una regresión con fallo esperado. Un ciclo rojo→verde documentado (P18, run 46088647642) demuestra la detección de una regresión y su corrección mediante `git revert` (run 46089813291). El despliegue se resolvió con un entorno local reproducible verificado por HTTP y SHA256, mientras Firebase Hosting quedó preparado pero no ejecutado. Las pruebas de navegador (6/6) y las comprobaciones automatizadas de accesibilidad (46 PASS, 3 WARN, 0 FAIL) complementan la evidencia, con sus limitaciones declaradas.

## 5. Enlaces

- Repositorio: https://github.com/Pibex17/ReCircula-Campus
- Run rojo: https://github.com/Pibex17/ReCircula-Campus/actions/runs/46088647642
- Run verde: https://github.com/Pibex17/ReCircula-Campus/actions/runs/46089813291
- Run de despliegue local: https://github.com/Pibex17/ReCircula-Campus/actions/runs/46092977153
- Informe: `docs/entrega/INFORME_DEVOPS.md`
- Matriz: `docs/entrega/MATRIZ_EVIDENCIAS.md`
- Revisión PR #11: https://github.com/Pibex17/ReCircula-Campus/pull/11#pullrequestreview-6095017928
- Revisión PR #12: https://github.com/Pibex17/ReCircula-Campus/pull/12#pullrequestreview-6095121106
- Revisión PR #13: https://github.com/Pibex17/ReCircula-Campus/pull/13#pullrequestreview-6095121106
- Demostración: **[PENDIENTE: enlace del video]**
