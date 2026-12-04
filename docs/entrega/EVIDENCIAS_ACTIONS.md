# Evidencia de ejecución en GitHub Actions

| Campo | Valor |
|---|---|
| Workflow | CI (`.github/workflows/ci.yml`) |
| Evento | pull_request |
| Pull request | #11 (`feature/devops-ci` → `main`) |
| URL de la ejecución | https://github.com/Pibex17/ReCircula-Campus/actions/runs/46086242297 |
| Commits del PR | `ead05cc`, `50d4fd2` |
| SHA completo | 50d4fd2e86d10f090c41eefb653dc559c0df2357 |
| Fecha y hora | Nov 27, 2026 |
| Resultado | success |
| Duración | 9 s |

## Job
| Job | Resultado | Duración |
|---|---|---|
| Pruebas Node.js | success | 9 s |

## Pasos
| Paso | Resultado | Detalle |
|---|---|---|
| Checkout, Configurar Node.js 22, Verificar Node.js, Preparar carpeta de artefactos | success | — |
| P01-P30 · dominio V3 | success | 30 pass, 0 fail |
| Pruebas históricas V2 | success | 15 pass, 0 fail |
| R01 · regresión V3 | success | 1 pass, 0 fail |
| R01 · V2 (fallo esperado) | success | `not ok 1 - R01` (actual 'En préstamo', esperado 'Averiado'); el paso confirmó "R01 V2 falló como se esperaba (código 1)" |
| Subir artefactos | success | `tap-logs`, 24 archivos, 360 176 bytes |

## Artefactos
- `tap-logs` (ID 15239156912): https://github.com/Pibex17/ReCircula-Campus/actions/runs/46086242297/artifacts/15239156912

## Anotaciones
- 1 warning: PENDIENTE (copiar el texto). No bloquea la ejecución.
- Avisos DEP0040 y DEP0169 de Node emitidos por `actions/upload-artifact@v4`; sin efecto en el resultado.

## Estado
- Ejecución remota de CI: verificada.
- Ciclo fallida → corregida en Actions: pendiente (Tarea 4).
- Despliegue en Firebase: no ejecutado.

## Datos reales de la ejecución roja

| Campo | Valor |
|---|---|
| Workflow | CI (`.github/workflows/ci.yml`) |
| Run ID | `46088647642` |
| URL | https://github.com/Pibex17/ReCircula-Campus/actions/runs/46088647642/job/140804081601?pr=12 |
| Evento | `pull_request` |
| Pull request | #12 (`fix/r01-fallo-controlado` → `main`) |
| Commit rojo | `6511cbc` |
| SHA completo | PENDIENTE (copiar de la página de la ejecución) |
| Fecha y hora | PENDIENTE (cursor sobre "hace X" en Summary) |
| Job | Pruebas Node.js |
| Resultado del job | failure (falló tras 8 s) |
| Paso fallido | P01-P30 · dominio V3 |
| Resultado de la suite | 30 pruebas: 29 pass, 1 fail (salida con código 1) |
| Prueba fallida | P18 · RN-05: avería posterior a aprobación impide entregar |
| Artefacto `tap-logs` | PENDIENTE (confirmar en Summary; el paso tiene `if: always()`) |

## Fragmento del log

    not ok 18 - P18 · RN-05: avería posterior a aprobación impide entregar
      failureType: 'testCodeFailure'
      error: The input did not match the regular expression /no disponible/.
             Input: 'Listo: Entrega registrada.'
      actual: 'Listo: Entrega registrada.'
      operator: 'match'
    # tests 30
    # pass 29
    # fail 1
    Error: Process completed with exit code 1.

## Cambio que provocó el fallo

En `prototipo/ReCircula_Campus_Prototipo_v3.html`, función `entregar(id)`, el commit `6511cbc` eliminó la condición `r.e!=='Disponible'` de la guarda de no disponibilidad. El resto de la guarda (`active(r.id)||maint(...)`) se conservó.

## Análisis

- **Qué detectó la prueba:** P18 esperaba un mensaje con "no disponible" y recibió "Entrega registrada". Es decir, `entregar()` registró la entrega de un recurso averiado.
- **Causa raíz:** `entregar()` dejó de validar el estado actual del recurso. Es el mismo defecto que explica el fallo de R01 sobre V2 histórica (regla RN-05).
- **Alcance:** las otras 29 pruebas pasaron, lo que muestra que el cambio fue mínimo y localizado, y que P18 lo detectó antes de cualquier fusión.
- **Pasos no ejecutados:** por `set -o pipefail`, al fallar P01-P30 el job se detuvo y no corrieron los pasos de V2 histórica, R01 V3 ni R01 V2. Por eso R01 V3 no aparece en esta ejecución; su fallo se observó solo en la ejecución local.
- **Diferencia entre fallos:**
  - Fallo esperado permanente: R01 contra V2 histórica (el pipeline lo detecta y sigue en verde).
  - Fallo controlado de este ciclo: se rompe a propósito la guarda en V3, CI queda en rojo, y se corrige con un `git revert`.

## Estado del ciclo

- Ejecución roja: registrada (esta).
- Commit verde (`git revert 6511cbc`): pendiente.
- Ejecución verde: pendiente.

## Ejecuciones registradas

| # | Evento | PR | Commit | Resultado | URL |
|---|---|---|---|---|---|
| 1 | pull_request | #11 | `50d4fd2` | success (13 s) | https://github.com/Pibex17/ReCircula-Campus/actions/runs/46086242297 |
| 2 | pull_request | #12 | `6511cbc` | failure (P18, 29/30) | https://github.com/Pibex17/ReCircula-Campus/actions/runs/46088647642 |
| 3 | pull_request | #12 | `04c0225` | success | https://github.com/Pibex17/ReCircula-Campus/actions/runs/46089813291 |

Artefacto `tap-logs`: subido en las ejecuciones (paso con `if: always()`). Run 1: ID 15239156912, 24 archivos, 360 176 bytes.
Anotación (run 1): aviso de Node.js 20 deprecado en acciones v4; sin efecto en el resultado.