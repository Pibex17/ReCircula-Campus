# ReCircula Campus — Informe DevOps

**Práctica DevOps · Unidad 4 · Modelado Ágil de Software (IS-505) · 2026-2**

| Dato | Valor |
|---|---|
| Proyecto | ReCircula Campus: préstamo y reutilización de recursos tecnológicos en el campus |
| Asignatura | Modelado Ágil de Software (IS-505), Unidad 4 |
| Periodo | 2026-2 |
| Fecha de preparación | 2026-11-27 |
| Repositorio | [https://github.com/Pibex17/ReCircula-Campus](https://github.com/Pibex17/ReCircula-Campus) |
| Integrantes | Nilo Aragundi Martínez; Jorge Castro Zambrano; Matthew Lago Santana; Brithany Macias Toala |
| URL pública | **No disponible.** Firebase Hosting está preparado, pero no se ejecutó el despliegue |

## 1. Introducción

### 1.1 Objetivo

Documentar la implementación de un flujo DevOps para ReCircula Campus: integración continua (CI) con GitHub Actions, un entorno local reproducible que sustituye al despliegue en la nube y comprobaciones automatizadas de navegador y accesibilidad. El informe separa de forma explícita lo **verificado con evidencia** de lo **preparado pero no ejecutado**.

### 1.2 Descripción del prototipo

ReCircula Campus simula el préstamo de recursos tecnológicos en un campus. El prototipo V3 permite consultar un catálogo, crear solicitudes, aprobarlas o rechazarlas, registrar entregas y devoluciones, reportar averías, gestionar reparaciones y programar mantenimiento con reoferta de solicitudes afectadas. Los tres roles simulados son solicitante, propietario y coordinador.

El prototipo es un **archivo HTML autocontenido** con CSS y JavaScript inline. Los datos son ficticios y viven **en memoria**: al recargar se pierden. No hay backend, API, base de datos, autenticación real, persistencia ni concurrencia SQL implementados.

### 1.3 Tecnologías

| Área | Tecnología o herramienta |
|---|---|
| Prototipo | HTML5, CSS3 y JavaScript vanilla; un solo archivo |
| Pruebas de dominio | Node.js 22 y el runner nativo `node:test` |
| Integración continua | GitHub Actions (`.github/workflows/ci.yml`) |
| Despliegue reproducible | Node.js nativo: `scripts/build_local.cjs`, `serve_local.cjs`, `verificar_local.cjs` |
| Pruebas de navegador | Python 3.12, Playwright 1.65.2 y Chromium 159.0.8154.6 (ejecución local previa) |
| Despliegue preparado | Firebase Hosting y Firebase CLI 15.37.0, con OIDC (Workload Identity Federation) |
| Evidencias | TAP, capturas PNG, logs y archivos de resultados |

No se usa `package.json`, lockfile, `npm ci` ni `npm install`: las pruebas se ejecutan con el runner incluido en Node.js.

### 1.4 Alcance real

> **Aclaración:** se entrega un prototipo frontend y una práctica DevOps. No existe servicio backend, base de datos, autenticación de servidor ni URL pública. Firebase Hosting está configurado en el repositorio, pero **no se ha ejecutado** `firebase deploy`. El despliegue real de esta entrega es el **entorno local reproducible** en `localhost:8080`.

## 2. Arquitectura mínima del despliegue

<div class="pipeline">
  <div class="node"><strong>Repositorio GitHub</strong><br><span>prototipo V3, pruebas y workflows</span></div>
  <div class="arrow">→</div>
  <div class="node"><strong>GitHub Actions (CI)</strong><br><span>9 pasos de prueba y artefacto TAP</span></div>
  <div class="arrow">→</div>
  <div class="node"><strong>Entorno local reproducible</strong><br><span><code>dist/</code> servido en <code>localhost:8080</code></span></div>
</div>

<p class="flow-note">Ruta preparada, no ejecutada: <strong>Firebase Hosting</strong> (requiere Project ID, recursos de Google Cloud y secretos).</p>

| Componente | Función | Estado |
|---|---|---|
| Repositorio GitHub | Código, pruebas, workflows y documentación | Activo; ramas `main`, `feature/*`, `fix/*`, `docs/*` |
| GitHub Actions (CI) | Ejecuta P01–P30, V2 histórica, R01 V3 y R01 V2; publica `tap-logs` | Verificado en 4 ejecuciones reales |
| Entorno local reproducible | Construye `dist/`, sirve en `localhost:8080` y verifica respuesta y SHA256 | Verificado; commit `ced66cc` |
| Firebase Hosting | Publicación estática con OIDC | Preparado, **no ejecutado** |

## 3. Etapas del pipeline

### 3.1 Disparadores y hallazgo del filtro `branches: [main]`

`ci.yml` se dispara con `push` y `pull_request` **solo hacia `main`**, además de `workflow_dispatch`. Durante la práctica, el PR #12 se abrió con base `feature/devops-ci` y **no ejecutó CI**; al cambiar la base a `main` y reabrirlo, el workflow corrió. El hallazgo quedó documentado: un PR cuya base no sea `main` no valida el pipeline.

**Disparadores de los workflows de despliegue** (verificado leyendo el `on:` de cada archivo): `deploy-firebase.yml` se dispara con `push` a `main` **y también manualmente** (`workflow_dispatch`); `deploy-pages.yml` es **solo manual** (`workflow_dispatch`), se conserva como referencia histórica y **no debe usarse**. Esta precisión responde a una observación de la revisión entre pares.

### 3.2 Los nueve pasos de `ci.yml`

| # | Paso | Qué comprobó |
|---|---|---|
| 1 | Checkout | Descarga del repositorio en el runner |
| 2 | Configurar Node.js 22 | Versión de Node alineada con el proyecto |
| 3 | Verificar Node.js | `node -v` en el runner |
| 4 | Preparar carpeta de artefactos | Crea `artifacts/` para los TAP |
| 5 | P01-P30 · dominio V3 | 30 pruebas de reglas de negocio sobre el HTML V3 con DOM simulado |
| 6 | Pruebas históricas V2 | 15 pruebas de la versión anterior |
| 7 | R01 · regresión V3 | La avería posterior a la aprobación impide entregar (1/1) |
| 8 | R01 · regresión V2 (fallo esperado) | Exige exit distinto de 0 y `not ok 1 - R01`; si V2 pasara, el job falla |
| 9 | Publicar logs TAP | `upload-artifact` con `if: always()`; artefacto `tap-logs` |

### 3.3 Por qué no hay un paso de "instalar dependencias"

No existe `package.json`. Las suites usan únicamente módulos nativos de Node.js (`node:test`, `node:assert`, `fs`, `vm`), por lo que no hay dependencias que instalar ni caché que restaurar. Esto reduce el tiempo del job (9 s en las ejecuciones verdes registradas) y elimina el riesgo de una cadena de suministro de paquetes.

### 3.4 Las cuatro ejecuciones reales

| # | PR | Commit | Resultado | Duración | Evidencia |
|---|---|---|---|---|---|
| 1 | #11 (`feature/devops-ci` → `main`) | `50d4fd2` | success | 9 s | [run 46086242297](https://github.com/Pibex17/ReCircula-Campus/actions/runs/46086242297) |
| 2 | #12 (`fix/r01-fallo-controlado` → `main`) | `6511cbc` | failure | 8 s | [run 46088647642](https://github.com/Pibex17/ReCircula-Campus/actions/runs/46088647642) |
| 3 | #12 (revert) | `04c0225` | success | no registrada | [run 46089813291](https://github.com/Pibex17/ReCircula-Campus/actions/runs/46089813291) |
| 4 | #13 (`feature/despliegue-local` → `main`) | `ced66cc` | success | 9 s | [run 46092977153](https://github.com/Pibex17/ReCircula-Campus/actions/runs/46092977153) |

En el run 1, el artefacto `tap-logs` reunió **24 archivos (360 176 bytes)**. En el run 1 se obtuvo 30/30 en V3, 15/15 en V2, 1/1 en R01 V3 y el fallo esperado de R01 V2. Las cuatro ejecuciones ocurrieron en pull requests; **ninguna se ejecutó sobre `main`**.

## 4. Evidencia fallida y corregida

### 4.1 El run rojo (PR #12, commit `6511cbc`)

El paso "P01-P30 · dominio V3" terminó con **29 pass y 1 fail**. El log real de P18 fue:

```text
not ok 18 - P18 · RN-05: avería posterior a aprobación impide entregar
  error: The input did not match the regular expression /no disponible/.
         Input: 'Listo: Entrega registrada.'
  actual: 'Listo: Entrega registrada.'
  operator: 'match'
# tests 30
# pass 29
# fail 1
Error: Process completed with exit code 1.
```

### 4.2 Causa raíz

En `entregar(id)` del prototipo V3 se eliminó la condición `r.e!=='Disponible'` de la guarda de disponibilidad. El resto de la guarda (`active(r.id)||maint(...)`) se conservó. Con un recurso averiado, la función registró la entrega en lugar de bloquearla. La regla **RN-05** y su prueba **P18** detectaron la regresión antes de cualquier fusión.

### 4.3 Corrección

Se aplicó `git revert` del commit rojo. El commit **`04c0225`** toca únicamente el prototipo (**+1 −1**): restaura la condición eliminada. El run 3 volvió a verde con las cuatro suites en su resultado esperado.

### 4.4 Dos fallos que no deben confundirse

| Fallo | Origen | Comportamiento del pipeline |
|---|---|---|
| R01 contra V2 histórica | Defecto real y permanente de V2: sobrescribe `Averiado` al entregar | **Esperado.** El paso exige que falle y que el TAP contenga `not ok 1 - R01`; el job sigue en verde |
| P18 contra V3 en el run 2 | Regresión introducida a propósito en `entregar()` | **Controlado.** CI queda en rojo, se revierte y el run 3 vuelve a verde |

### 4.5 Limitación observada: `set -o pipefail`

En el run rojo, al fallar P01-P30 el job se detuvo y **no se ejecutaron** los pasos de V2 histórica, R01 V3 ni R01 V2. Por eso R01 V3 no aparece en esa ejecución; con el prototipo roto, R01 V3 también falla al ejecutarse en local. El artefacto `tap-logs` sí se subió por `if: always()`. La limitación es de visibilidad del diagnóstico, no de detección: el pipeline igualmente bloqueó la fusión.

## 5. Prueba del producto

### 5.1 Recorrido funcional B01–B06

Ejecución local previa con Playwright/Chromium **159.0.8154.6**, SHA256 del HTML V3 `2320630b…c83b0`, **0 errores JavaScript y 0 errores de consola**.

| Prueba | Escenario | Resultado |
|---|---|---|
| B01 | Carga, interfaz y estado vacío | PASS |
| B02 | Solicitud, aprobación, entrega y devolución | PASS |
| B03 | Error por conflicto de fechas | PASS |
| B04 | Mantenimiento programado, activo y reoferta | PASS |
| B05 | Validaciones de formularios, filtros y rechazo | PASS |
| B06 | Reinicio de datos de prueba | PASS |

**B02** demuestra el recorrido completo del producto y **B03** el camino de error: el sistema rechaza una solicitud con fechas en conflicto. Son pruebas automatizadas, no sesiones con participantes.

### 5.2 Accesibilidad automatizada

| Indicador | Resultado |
|---|---|
| PASS / WARN / FAIL | 46 / 3 / 0 |
| Contraste de texto | Mínimo 6.44:1 en claro y 7.17:1 en oscuro |
| Teclado | 14 tabulaciones hasta filtros; foco visible de 3 px |
| Movimiento reducido y móvil 360 px | `animation-name: none`; sin desbordamiento horizontal |

Los 3 WARN son: contraste de bordes **1.62:1** en claro y **1.66:1** en oscuro (SC 1.4.11, revisión manual) y el foco que vuelve a `BODY` tras aplicar filtros.

> **Alcance:** son comprobaciones automatizadas; **no** una auditoría WCAG 2.1 AA completa ni pruebas con personas. No se evaluaron lectores de pantalla, zoom 200%, texto espaciado ni todos los criterios manuales.

### 5.3 Evidencias gráficas

<div class="figrow">
  <figure>
    <img src="../../artifacts/browser-tests/functional/05_conflicto.png" alt="Captura real de la prueba B03: conflicto de fechas">
    <figcaption><strong>B03:</strong> conflicto de fechas. Captura real en <code>artifacts/browser-tests/functional/05_conflicto.png</code>.</figcaption>
  </figure>
  <figure>
    <img src="../../artifacts/browser-tests/accessibility/03_foco_teclado.png" alt="Captura real de la comprobación de foco con teclado">
    <figcaption><strong>Foco con teclado:</strong> indicador visible en filtros. Captura real en <code>artifacts/browser-tests/accessibility/03_foco_teclado.png</code>.</figcaption>
  </figure>
</div>

## 6. Despliegue y recuperación

### 6.1 Vía de cumplimiento: entorno local reproducible

La rama `feature/despliegue-local` (commit `ced66cc`) añade tres scripts sin dependencias externas:

```bash
node scripts/build_local.cjs      # copia el HTML V3 a dist/ y valida contenido
node scripts/serve_local.cjs      # sirve dist/ en http://localhost:8080
node scripts/verificar_local.cjs  # GET /, GET /ruta-inexistente y comparación SHA256
```

El detalle está en `docs/entrega/DESPLIEGUE_LOCAL.md`. Las evidencias quedaron en `evidencias/despliegue_local/`: `VERSION.txt`, `serve_local.log` y `verificacion_local.txt`.

### 6.2 Versión servida y los dos SHA256

`VERSION.txt` registra el commit `50d4fd2e86d10f090c41eefb653dc559c0df2357`. El mismo contenido produce dos hashes porque Git normaliza los saltos de línea:

| Hash | Valor | Por qué |
|---|---|---|
| Blob Git (LF) | `2320630bbc84fcc668492450125d4aab2973c77a94d593be3a995abc5acb83b0` | Contenido lógico; referencia para CI e informe |
| Archivo en disco (CRLF) | `34ab8e44e76bdd4e3ea2c24b64eaf03f691ce6f1ae702651038dd700e3c975aa` | Bytes escritos en Windows con `core.autocrlf=true` |

Además, el prototipo es idéntico en `50d4fd2` y `ced66cc`: el `git diff` de ese archivo entre ambos commits está vacío.

### 6.3 Registros y primeras verificaciones locales

`verificacion_local.txt` documenta dos intentos: el **primero terminó en FAIL** y su causa **no quedó registrada**. El segundo intento fue **OK**: `GET /` → 200 (el cuerpo contiene "ReCircula"), `GET /ruta-inexistente` → 404 y SHA256 coincidente. `serve_local.log` conserva las peticiones con marca de tiempo.

A partir de la actualización de `scripts/verificar_local.cjs`, la verificación ahora compara también:

* el SHA256 del **cuerpo HTTP recibido** (bytes) contra el de `dist/index.html`;
* el SHA256 del cuerpo **normalizado a LF** (`\r\n` → `\n`) contra la referencia `2320630bbc84fcc668492450125d4aab2973c77a94d593be3a995abc5acb83b0`.

Ambas comparaciones confirmaron coincidencia, completando la validación del cuerpo servido.

### 6.4 Recuperación

El procedimiento es `git revert` del commit problemático, reconstrucción con `build_local.cjs` y nueva verificación. El ciclo **`6511cbc` (rojo) → `04c0225` (verde)** demuestra el procedimiento completo en GitHub Actions, sin `reset` ni force push.

### 6.5 Firebase Hosting: preparado, no ejecutado

`firebase.json` declara `public: "dist"`. El workflow `deploy-firebase.yml` autentica con OIDC (`google-github-actions/auth@v3`, sin claves JSON), instala Firebase CLI 15.37.0 y ejecutaría `firebase deploy --only hosting`. Se dispara con `push` a `main` y con `workflow_dispatch` (ver 3.1); por eso no se fusiona a `main` mientras falten los secretos. `deploy-pages.yml` es solo manual y se conserva como referencia histórica: no debe usarse. **No se ejecutó** ningún despliegue: no hay Project ID, APIs habilitadas, cuenta de servicio, pool WIF ni sitio creado. Los nombres previstos son la variable `FIREBASE_PROJECT_ID` y los secretos `GCP_WORKLOAD_IDENTITY_PROVIDER` y `GCP_SERVICE_ACCOUNT` (solo nombres; sin valores). Tampoco existe URL pública.

## 7. Estrategia de ramas

| Rama | Propósito | Regla |
|---|---|---|
| `main` | Versión estable | Solo recibe fusiones por PR con CI verde y revisión de otro integrante |
| `feature/*` | Funcionalidad (CI, despliegue local) | PR hacia `main` |
| `fix/*` | Correcciones y ciclos rojo→verde | PR hacia `main`; revert si el CI falla |
| `docs/*` | Documentación de entrega | PR hacia `main`; no modifica prototipo ni pruebas |

**Precaución:** no fusionar mientras `deploy-firebase.yml` no esté configurado, porque un push a `main` lo dispararía y fallaría por falta de secretos. El CI de `ci.yml` sí puede ejecutarse en `main` sin riesgo.

## 8. Trazabilidad

| Historia / regla | Criterio | Prueba | Evidencia |
|---|---|---|---|
| RN-05: no entregar un recurso averiado | La entrega se bloquea si el recurso no está disponible | P18 y R01 | `6511cbc` → run 2 rojo; `04c0225` → run 3 verde |
| RN-05 (criterio registrado por el revisor) | Una avería posterior a la aprobación impide la entrega y el recurso permanece Averiado | R01 V3, R01 V2 y P18 | [run 1](https://github.com/Pibex17/ReCircula-Campus/actions/runs/46086242297), [run 2](https://github.com/Pibex17/ReCircula-Campus/actions/runs/46088647642) y [run 3](https://github.com/Pibex17/ReCircula-Campus/actions/runs/46089813291); [revisión PR #11](https://github.com/Pibex17/ReCircula-Campus/pull/11#pullrequestreview-6095017928) y [PR #12](https://github.com/Pibex17/ReCircula-Campus/pull/12#pullrequestreview-6095121106) |
| B03: conflicto de fechas | El sistema rechaza fechas solapadas | B03 | `artifacts/browser-tests/functional/05_conflicto.png` |
| B04 / P26: mantenimiento y reoferta | No entregar fuera del periodo ni con dos préstamos activos; reofertar solicitudes afectadas | B04, P26 | `artifacts/browser-tests/functional/06_mantenimiento_programado.png` |
| Historia de usuario vinculada a RN-05 | Por confirmar | Por confirmar | Por confirmar |

## 9. Revisión entre pares, aportes y limitaciones

### 9.1 Revisión entre pares

La revisión fue realizada por **Jorge Luis Castro Zambrano** (usuario GitHub `Jorge10001`, Collaborator) el **2026-11-27**, con decisión **"Cambios solicitados"** en los PR #11 y #12. Una decisión de ese tipo evidencia una revisión real: no fue una aprobación automática. Las observaciones sobre documentación quedaron atendidas en `docs/informe-final` (commit `3afba35`).

| PR | Revisor y fecha | Decisión | Enlace | Observaciones principales | Respuesta / estado |
|---|---|---|---|---|---|
| #11 | Jorge Luis Castro Zambrano (`Jorge10001`), 2026-11-27 | Cambios solicitados | [review #11](https://github.com/Pibex17/ReCircula-Campus/pull/11#pullrequestreview-6095017928) | CI en verde y `tap-logs` disponible (R01 V2 falla como se espera, R01 V3 pasa); sin secretos en los archivos revisados; `deploy-firebase.yml` corre con push a `main` y con `workflow_dispatch`; `deploy-pages.yml` aún permite inicio manual pese a describirse como desactivado; README, matriz y `EVIDENCIAS_ACTIONS.md` debían actualizarse con el run del PR #11; historia de usuario y vínculo con P18 por confirmar. Registró la trazabilidad: avería posterior a la aprobación → recurso Averiado → R01 V3/R01 V2 → run `46086242297`. | Documentación actualizada en `docs/informe-final` (`3afba35`); disparadores precisados en 3.1 y 6.5; historia de usuario sigue **por confirmar** |
| #12 | Jorge Luis Castro Zambrano (`Jorge10001`), 2026-11-27 | Cambios solicitados | [review #12](https://github.com/Pibex17/ReCircula-Campus/pull/12#pullrequestreview-6095121106) | Verificó el cambio mínimo en `entregar(id)` del commit rojo `6511cbc`; el run rojo falla en P18 (29 pass, 1 fail); el revert `04c0225` restaura `r.e!=='Disponible'`; tras el revert, P01–P30 30/30 y R01 V3 1/1; sin secretos; commit final verde. Observó que el PR incluye cambios heredados del PR #11 con observaciones pendientes. | Ciclo rojo→verde documentado (sección 4); observaciones del #11 atendidas en `docs/informe-final` |
| #13 y `docs/informe-final` | Jorge Luis Castro Zambrano (`Jorge10001`), 2026-11-27 | Cambios solicitados | [review #13](https://github.com/Pibex17/ReCircula-Campus/pull/13) | README y EVIDENCIAS desactualizados, B02/B03 no demostrados por logs HTTP, verificación sin hash de cuerpo, servidor a loopback, VERSION.txt dentro de dist/, fecha 28 vs 27. Estado: corregido en `feature/despliegue-local` (commit `0411918`). **Pendiente**: B02/B03 sobre el entorno servido sin capturas manuales. | **Pendiente** |

### 9.2 Aportes individuales

Jorge Luis Castro Zambrano figura como **revisor confirmado** de los PR #11 y #12. El resto de la distribución sigue siendo una **propuesta por confirmar**; no se atribuye como hecho sin evidencia documental.

| Integrante | Responsabilidad / estado |
|---|---|
| Nilo Aragundi Martínez | Coordinación del CI, workflows y verificación local (propuesta por confirmar) |
| Jorge Castro Zambrano | Revisión entre pares de los PR #11 y #12 (**confirmado**); suites V2/V3 y escenario R01 (propuesta por confirmar) |
| Matthew Lago Santana | Pruebas de navegador B01–B06 y accesibilidad (propuesta por confirmar) |
| Brithany Macias Toala | Documentación, README, matriz de evidencias y PDF (propuesta por confirmar) |

### 9.3 Limitaciones

- Firebase Hosting no está publicado y no existe URL pública.
- La configuración de Google Cloud y los secretos de GitHub están pendientes.
- El workflow de navegador no se ejecutó en GitHub Actions.
- Persisten 2 advertencias de contraste de bordes y 1 de continuidad del foco.
- No hay auditoría WCAG 2.1 AA completa ni pruebas con participantes.
- El prototipo no tiene backend, persistencia ni concurrencia real.
- El run rojo no ejecutó los pasos posteriores por `pipefail`.
- La causa del primer FAIL de verificación local no quedó registrada.

### 9.4 Mejoras futuras

Completar la configuración de Google Cloud y los secretos; publicar en Firebase Hosting y verificar la URL; ejecutar el workflow de navegador en Actions; corregir contraste de bordes y continuidad del foco; realizar auditoría WCAG y pruebas con participantes; registrar los enlaces de revisión entre pares.
