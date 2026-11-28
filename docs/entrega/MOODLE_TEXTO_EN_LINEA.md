# ReCircula Campus — Texto en línea para Moodle

**Curso:** Modelado Ágil de Software (IS-505), Unidad 4  
**Periodo:** 2026-2  
**Fecha de generación:** 2026-11-27

---

## 1. Enlaces principales

| Recurso | Enlace |
|---|---|
| Repositorio | https://github.com/Pibex17/ReCircula-Campus |
| Workflow de CI | https://github.com/Pibex17/ReCircula-Campus/blob/docs/informe-final/.github/workflows/ci.yml |
| Informe editable | https://github.com/Pibex17/ReCircula-Campus/blob/docs/informe-final/docs/entrega/INFORME_DEVOPS.md |
| Matriz de evidencias editable | https://github.com/Pibex17/ReCircula-Campus/blob/docs/informe-final/docs/entrega/MATRIZ_EVIDENCIAS.md |
| Guía de despliegue local | https://github.com/Pibex17/ReCircula-Campus/blob/docs/informe-final/docs/entrega/DESPLIEGUE_LOCAL.md |
| PDF del informe | `docs/entrega/ReCircula_Campus_Informe_DevOps.pdf` (6 páginas, 0.36 MB) |
| Demostración en video | **[PENDIENTE: pegar aquí el enlace de la demo]** |

> **Nota:** `main` todavía no contiene `.github/workflows/` ni `docs/entrega/` (confirmado con `git ls-tree origin/main`). Por eso los enlaces apuntan a la rama `docs/informe-final`. Cuando se fusionen los PR, sustituir `docs/informe-final` por `main`. Los enlaces de runs y PR son permanentes.

## 2. Descripción del trabajo

ReCircula Campus es un prototipo académico de préstamo y reutilización de recursos tecnológicos en el campus. El prototipo V3 es un archivo HTML autocontenido con CSS y JavaScript inline; los datos son ficticios y viven en memoria. No hay backend, base de datos ni autenticación real.

La práctica implementa:

- Integración continua con GitHub Actions (`.github/workflows/ci.yml`, Node.js 22, sin `package.json`).
- Pruebas de dominio P01–P30, suite histórica V2, regresión R01 en V3 y fallo esperado de R01 en V2.
- Un ciclo rojo→verde real: regresión detectada por P18, corrección con `git revert` y nueva ejecución verde.
- Un entorno local reproducible que construye `dist/` y lo sirve en `http://localhost:8080`.
- Firebase Hosting preparado con OIDC, **no ejecutado** (sin Project ID, sin recursos de Google Cloud y sin URL pública).

## 3. Ejecuciones de GitHub Actions

| # | PR | Commit | Resultado | Enlace |
|---|---|---|---|---|
| 1 | #11 (`feature/devops-ci` → `main`) | `50d4fd2` | success (9 s) | https://github.com/Pibex17/ReCircula-Campus/actions/runs/46086242297 |
| 2 | #12 (`fix/r01-fallo-controlado` → `main`) | `6511cbc` | failure (P18, 29/30) | https://github.com/Pibex17/ReCircula-Campus/actions/runs/46088647642 |
| 3 | #12 (revert) | `04c0225` | success | https://github.com/Pibex17/ReCircula-Campus/actions/runs/46089813291 |
| 4 | #13 (`feature/despliegue-local` → `main`) | `ced66cc` | success (9 s) | https://github.com/Pibex17/ReCircula-Campus/actions/runs/46092977153 |

Pull requests: [#11](https://github.com/Pibex17/ReCircula-Campus/pull/11), [#12](https://github.com/Pibex17/ReCircula-Campus/pull/12) y [#13](https://github.com/Pibex17/ReCircula-Campus/pull/13). Las cuatro ejecuciones se hicieron en pull requests; **ninguna se ejecutó sobre `main`**.

### 3.1 Revisión entre pares

| PR | Revisor | Fecha | Decisión | Enlace |
|---|---|---|---|---|
| #11 | Jorge Luis Castro Zambrano (`Jorge10001`, Collaborator) | 2026-11-27 | Cambios solicitados | https://github.com/Pibex17/ReCircula-Campus/pull/11#pullrequestreview-6095017928 |
| #12 | Jorge Luis Castro Zambrano (`Jorge10001`, Collaborator) | 2026-11-27 | Cambios solicitados | https://github.com/Pibex17/ReCircula-Campus/pull/12#pullrequestreview-6095121106 |
| #13 | Jorge Luis Castro Zambrano (`Jorge10001`, Collaborator) | Cambios solicitados | https://github.com/Pibex17/ReCircula-Campus/pull/13#pullrequestreview-6095121106 | (revisión del PR #13 aún pendiente de registrarse formalmente) |
| #13 y `docs/informe-final` | Pendiente | — | — | Pendiente |

Las observaciones sobre documentación y disparadores de workflows quedaron atendidas en `docs/informe-final` (commit `3afba35`). La historia de usuario vinculada a RN-05 sigue **por confirmar**.

En el run 1, el artefacto `tap-logs` reunió 24 archivos (360 176 bytes). En el run 2, P18 esperaba `/no disponible/` y recibió `'Listo: Entrega registrada.'`; por `set -o pipefail` no corrieron los pasos posteriores, pero el artefacto se subió por `if: always()`.

## 4. Instrucciones para ejecutar en local

Guía completa: [docs/entrega/DESPLIEGUE_LOCAL.md](https://github.com/Pibex17/ReCircula-Campus/blob/docs/informe-final/docs/entrega/DESPLIEGUE_LOCAL.md)

```bash
node scripts/build_local.cjs      # construye dist/ y valida el contenido
node scripts/serve_local.cjs      # sirve en http://localhost:8080
node scripts/verificar_local.cjs  # GET /, GET /ruta-inexistente y SHA256
```

No se requiere `npm install` ni `package.json`. Node.js 22 es suficiente. El servidor se detiene con `Ctrl+C` o automáticamente a los 5 minutos.

## 5. Resultados de pruebas

| Suite | Resultado | Evidencia |
|---|---|---|
| P01–P30 V3 | 30/30 | `evidencias/verificacion_paquete/dominio_v3.tap` |
| V2 histórica | 15/15 | `evidencias/verificacion_paquete/historica_v2.tap` |
| R01 V3 | 1/1 | `evidencias/verificacion_paquete/regresion_v3.tap` |
| R01 V2 | 0/1, fallo esperado | `evidencias/verificacion_paquete/regresion_v2.tap` |
| B01–B06 navegador | 6/6 PASS | `artifacts/browser-tests/functional/resultado.txt` |
| Accesibilidad automatizada | 46 PASS / 3 WARN / 0 FAIL | `artifacts/browser-tests/accessibility/resultado.txt` |

## 6. Despliegue y estado de Firebase

| Elemento | Estado |
|---|---|
| Entorno local reproducible | Verificado (commit `ced66cc`; `GET /` 200, `GET /ruta-inexistente` 404, SHA256 coincidente) |
| SHA256 del prototipo (LF) | `2320630bbc84fcc668492450125d4aab2973c77a94d593be3a995abc5acb83b0` |
| SHA256 del archivo en disco (CRLF) | `34ab8e44e76bdd4e3ea2c24b64eaf03f691ce6f1ae702651038dd700e3c975aa` |
| Firebase Hosting | Preparado, **no ejecutado** |
| URL pública | No disponible |
| Secretos (solo nombres) | `FIREBASE_PROJECT_ID`, `GCP_WORKLOAD_IDENTITY_PROVIDER`, `GCP_SERVICE_ACCOUNT` |

El primer intento de verificación local terminó en FAIL y su causa **no quedó registrada**; el segundo intento fue OK y está documentado en `evidencias/despliegue_local/verificacion_local.txt`.

## 7. Aporte individual

> [NOMBRE]: [APORTE]. Evidencia: [ENLACE A COMMIT, PR, ARCHIVO O CAPTURA].

*Cada integrante reemplaza los marcadores con su nombre, su aporte concreto y un enlace verificable. No se deben incluir datos personales sensibles ni secretos.*

## 8. Recordatorio para la entrega

- Dar **acceso de lectura al docente** al repositorio (o confirmar que es público) antes de la fecha límite.
- Verificar que los enlaces a runs, PR y archivos abren sin iniciar sesión con otra cuenta.
- Subir el PDF del informe y pegar este texto en la tarea de Moodle.
- Completar el enlace de la demostración en video.
