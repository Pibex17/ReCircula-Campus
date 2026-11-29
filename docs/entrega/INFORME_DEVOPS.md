# ReCircula Campus — Informe DevOps

**Práctica DevOps · Unidad 4 · Modelado Ágil de Software (IS-505) · 2026-2**

| Dato | Valor |
|---|---|
| Proyecto | ReCircula Campus: préstamo y reutilización de recursos tecnológicos en el campus |
| Asignatura | Modelado Ágil de Software (IS-505), Unidad 4 |
| Periodo | 2026-2 |
| Fecha de preparación | 2026-11-27 |
| Repositorio | [https://github.com/Pibex17/ReCircula-Campus](https://github.com/Pibex17/ReCircula-Campus) |
| URL pública | **No disponible.** Firebase Hosting está preparado, pero no se ha desplegado |

**Integrantes del equipo:** Nilo Aragundi Martínez; Jorge Castro Zambrano; Matthew Lago Santana; Brithany Macias Toala.

## 1. Introducción y preparación

### 1.1 Objetivo de la práctica

Documentar la implementación de un flujo DevOps para ReCircula Campus: integración continua con GitHub Actions, preparación del despliegue estático en Firebase Hosting y comprobaciones automatizadas de navegador y accesibilidad. El informe diferencia de forma explícita lo **validado localmente** de lo **preparado pero no ejecutado** en Google Cloud o en GitHub Actions.

### 1.2 Descripción del prototipo

ReCircula Campus simula el préstamo de recursos tecnológicos dentro de un campus. El prototipo V3 permite consultar un catálogo, crear solicitudes, aprobarlas o rechazarlas, registrar entregas y devoluciones, reportar averías, gestionar reparaciones y programar mantenimiento con reoferta de solicitudes afectadas. Los tres roles simulados son solicitante, propietario y coordinador.

El prototipo es un archivo HTML autocontenido con CSS y JavaScript inline. Los datos son ficticios y viven en memoria: al recargar se pierden. No hay backend, API, base de datos, autenticación real, persistencia ni concurrencia SQL implementados. La arquitectura objetivo Node.js/PostgreSQL descrita en los módulos de modelado es un diseño, no un sistema desplegado.

### 1.3 Repositorio y tecnologías

| Área | Tecnología o herramienta |
|---|---|
| Prototipo | HTML5, CSS3 y JavaScript vanilla; un solo archivo |
| Pruebas de dominio | Node.js 22 y el runner nativo `node:test` |
| Integración continua | GitHub Actions |
| Pruebas de navegador | Python 3.12, Playwright 1.65.2 y Chromium |
| Despliegue preparado | Firebase Hosting y Firebase CLI 15.37.0 |
| Autenticación preparada | Google Cloud Workload Identity Federation (OIDC) |
| Evidencias | TAP, capturas PNG, logs y archivos de resultados |

No se usa `package.json`, lockfile, `npm ci` ni `npm install` para las pruebas principales. Las pruebas de navegador usan `requirements-dev.txt` y un entorno Python independiente.

### 1.4 Alcance técnico y estado real

> **Aclaración de alcance:** el proyecto entrega un prototipo frontend y una práctica DevOps. No se afirma que exista un servicio backend, una base de datos, autenticación de servidor, concurrencia real ni una URL pública. El despliegue en Firebase Hosting está configurado en el repositorio, pero **no se ha ejecutado**. Al 2026-11-27, la API de GitHub reporta **0 workflows y 0 ejecuciones** en el repositorio remoto; los archivos de `.github/workflows/` todavía no se han publicado.

**Estado de las fases:** Fase 2 (CI) implementada y validada localmente; Fase 3 (Firebase Hosting) preparada, no ejecutada; Fase 4 (navegador y accesibilidad) validada localmente; Fase 5 (documentación final) completada con este informe, la matriz de evidencias y el PDF de entrega.

<div class="page-break"></div>

## 2. Arquitectura y pipeline

### 2.1 Arquitectura mínima

El sistema entregado es un sitio estático de un solo archivo. GitHub conserva el código y los workflows; GitHub Actions ejecuta las pruebas y, si se autoriza y configura, construye `dist/` y despliega en Firebase Hosting. No hay servidor de aplicación ni base de datos.

<div class="pipeline">
  <div class="node"><strong>Repositorio GitHub</strong><br><span>prototipo V3, pruebas y workflows</span></div>
  <div class="arrow">→</div>
  <div class="node"><strong>GitHub Actions</strong><br><span>test → build → deploy</span></div>
  <div class="arrow">→</div>
  <div class="node"><strong>Firebase Hosting</strong><br><span>preparado, no desplegado</span></div>
</div>

### 2.2 Flujo GitHub → GitHub Actions → Firebase Hosting

| Workflow | Disparador | Función | Estado |
|---|---|---|---|
| `.github/workflows/ci.yml` | `push`, `pull_request`, manual | Ejecuta P01–P30, V2, R01 V3 y R01 V2 controlada; guarda TAP en `tap-logs` | Implementado |
| `.github/workflows/deploy-firebase.yml` | `push` a `main`, manual | Ejecuta pruebas, construye `dist/` y despliega con OIDC | Preparado, no ejecutado |
| `.github/workflows/browser-tests.yml` | manual | Playwright/Chromium y artefactos de navegador | Implementado, no ejecutado en GitHub |
| `.github/workflows/deploy-pages.yml` | manual | Referencia histórica de GitHub Pages | Desactivado; no usar |

### 2.3 Etapas del CI

1. **Checkout** del repositorio y configuración de Node.js 22.
2. **P01–P30:** 30 pruebas de dominio sobre el HTML V3 con DOM simulado.
3. **V2 histórica:** 15 pruebas de la versión anterior.
4. **R01 V3:** una prueba de regresión que debe pasar.
5. **R01 V2:** una prueba que debe fallar de forma controlada y detectarse.
6. **Artefactos TAP:** `dominio_v3.tap`, `historica_v2.tap`, `regresion_v3.tap` y `regresion_v2.tap`.

### 2.4 Pruebas automatizadas y condición de despliegue

| Suite | Resultado local | Evidencia |
|---|---|---|
| P01–P30 V3 | 30/30 | `evidencias/verificacion_paquete/dominio_v3.tap` |
| V2 histórica | 15/15 | `evidencias/verificacion_paquete/historica_v2.tap` |
| R01 V3 | 1/1 | `evidencias/verificacion_paquete/regresion_v3.tap` |
| R01 V2 | 0/1, fallo esperado | `evidencias/verificacion_paquete/regresion_v2.tap` |

> **Condición que impide desplegar:** en `deploy-firebase.yml`, `build` depende de `test` (`needs: test`) y `deploy` depende de `build` (`needs: build`). Si cualquier prueba falla, o si R01 V2 no falla como se espera, el job de pruebas termina con error y los jobs de construcción y despliegue no se ejecutan.

### 2.5 Configuración preparada frente a ejecución real

| Preparado en el repositorio | Ejecutado realmente |
|---|---|
| Workflows de CI, despliegue y navegador | Solo ejecuciones locales de pruebas y navegador |
| `firebase.json` con `public: "dist"` | No se ejecutó `firebase deploy` |
| Pasos de OIDC y Firebase CLI 15.37.0 | No hay Project ID, cuenta de servicio ni WIF creados |
| Construcción de `dist/index.html` | Simulada localmente; no publicada |
| Workflow manual de navegador | No ejecutado en GitHub Actions |
| Documentación y matriz de evidencias | Generadas en la Fase 5 |

<div class="page-break"></div>

## 3. Fallo controlado y corrección

### 3.1 Qué comprueba R01

R01 reproduce un escenario de regresión: se crea una solicitud, se aprueba, se reporta una avería y se intenta registrar la entrega. El resultado correcto es que el recurso permanezca **Averiado** y la solicitud permanezca **Aprobada**, porque la entrega debe bloquearse. La prueba está en `pruebas/regresion_entrega.cjs` y se ejecuta contra V2 o V3 según `PROTOTIPO_VERSION`.

### 3.2 Por qué falla V2

En V2, `entregar(id)` cambia la solicitud a `En préstamo` y el recurso a `En préstamo` sin comprobar el estado actual del recurso:

```javascript
entregar(id){const q=Q.find(x=>x.id==id),r=rn(q.r);
  if(q.e!=='Aprobada')return say('Solo se entrega una solicitud «Aprobada».','er');
  q.e='En préstamo';r.e='En préstamo';log('Entrega registrada #'+id);
  say('Entrega registrada.','ok');show()},
```

Por eso, después de `averia(2)`, la entrega sobrescribe `Averiado` con `En préstamo`. El TAP real muestra:

```text
not ok 1 - R01 · una avería después de aprobar debe impedir la entrega
  error: |-
    Expected values to be strictly equal:
    + actual - expected
    + 'En préstamo'
    - 'Averiado'
```

### 3.3 Cómo lo resuelve V3

V3 revalida el estado del recurso, la existencia de un préstamo activo y el mantenimiento antes de cambiar estados:

```javascript
entregar(id){const q=qn(id),r=rn(q.r);if(role!=='Propietario')return say('Acción no autorizada.','er');
  if(q.e!=='Aprobada')return say('Solo se entrega una solicitud «Aprobada».','er');
  if(r.e!=='Disponible'||active(r.id)||maint(r,hoy,hoy)||maint(r,q.ini,q.fin))
    return say('No se puede entregar: recurso no disponible.','er');
  if(hoy<q.ini||hoy>q.fin)return say('La entrega debe ocurrir dentro de las fechas aprobadas...','er');
  change('Solicitud',q,'En préstamo');change('Recurso',r,'En préstamo');
  say('Entrega registrada.','ok');show()},
```

Con la avería, `r.e` es `Averiado`; la guarda impide la entrega, el recurso conserva su estado y la solicitud sigue `Aprobada`. La suite V3 incluye además P18 (RN-05) y P26 (no entregar fuera del periodo ni con dos préstamos activos).

### 3.4 Resultados V2 y V3

| Ejecución | Comando | Resultado |
|---|---|---|
| R01 V3 | `node --test pruebas/regresion_entrega.cjs` | 1/1 PASS |
| R01 V2 | `PROTOTIPO_VERSION=v2 node --test pruebas/regresion_entrega.cjs` | 0/1 FAIL, exit 1 |
| V2 histórica | `node --test pruebas/historicas/v2.test.cjs` | 15/15 PASS |
| V3 dominio | `node --test pruebas/dominio_v3.test.cjs` | 30/30 PASS |

### 3.5 Cómo se reconoce el fallo esperado sin hacer fallar el job

El workflow ejecuta R01 V2 con `set +e`, guarda el código de salida y exige dos condiciones: que el código sea distinto de 0 y que el TAP contenga `not ok 1 - R01`. Si V2 pasara inesperadamente, el job falla con un error explícito. Así el fallo esperado se convierte en una **aserción de regresión**, no en un fallo accidental del pipeline.

```bash
set +e
PROTOTIPO_VERSION=v2 node --test --test-reporter=tap pruebas/regresion_entrega.cjs > artifacts/regresion_v2.tap 2>&1
code=$?
set -e
if [ "$code" -eq 0 ]; then echo "::error::R01 V2 debía fallar y no falló."; exit 1; fi
grep -q '^not ok 1 - R01' artifacts/regresion_v2.tap || { echo "::error::R01 V2 no produjo el fallo esperado."; exit 1; }
```

### 3.6 Evidencias reales

- `evidencias/verificacion_paquete/regresion_v2.tap`: `not ok 1 - R01`, 0 pass, 1 fail.
- `evidencias/verificacion_paquete/regresion_v3.tap`: `ok 1 - R01`, 1 pass, 0 fail.
- `evidencias/verificacion_paquete/resultado.txt`: Node v22.16.0 y código de salida 1 para V2.
- `evidencias/modulo04/regresion_v2_rojo.tap` y `regresion_v3_verde.tap`: evidencias históricas conservadas.

<div class="page-break"></div>

## 4. Pruebas de producto y accesibilidad

### 4.1 B01–B06: recorrido funcional en navegador

Las pruebas B01–B06 se ejecutan con Playwright sobre el HTML V3 cargado en memoria. No usan una URL pública ni sustituyen pruebas con participantes.

| Prueba | Escenario | Resultado |
|---|---|---|
| B01 | Carga, interfaz y estado vacío | PASS |
| B02 | Solicitud, aprobación, entrega y devolución | PASS |
| B03 | Error por conflicto de fechas | PASS |
| B04 | Mantenimiento programado, activo y reoferta | PASS |
| B05 | Validaciones de formularios, filtros y rechazo | PASS |
| B06 | Reinicio de datos de prueba | PASS |

### 4.2 Resultados funcionales

La ejecución local registró **6/6 PASS**, con Chromium **159.0.8154.6**, **0 errores JavaScript** y **0 errores de consola**. El SHA256 del HTML V3 fue `2320630bbc84fcc668492450125d4aab2973c77a94d593be3a995abc5acb83b0`. Evidencia: `artifacts/browser-tests/functional/resultado.txt`, capturas `01_carga.png` a `11_reinicio.png` y logs del workflow.

### 4.3 Accesibilidad automatizada

| Indicador | Resultado |
|---|---|
| PASS | 46 |
| WARN | 3 |
| FAIL | 0 |
| Contraste de texto | Mínimo 6.44:1 en claro y 7.17:1 en oscuro |
| Teclado | 14 tabulaciones hasta filtros; foco visible de 3 px |
| Etiquetas | Sin campos visibles sin etiqueta en las vistas muestreadas |
| Movimiento reducido | `animation-name: none` |
| Móvil 360 px | Sin desbordamiento horizontal |
| Errores JS/consola | 0 |

### 4.4 Hallazgos

- **Contraste de bordes:** 1.62:1 en tema claro y 1.66:1 en oscuro, por debajo de 3:1 para componentes de interfaz (SC 1.4.11). Requiere revisión manual y una posible mejora del color de borde.
- **Continuidad del foco:** después de aplicar filtros, el foco vuelve a `BODY`; también se observó `BODY` tras enviar una solicitud. Es una advertencia de usabilidad y teclado, no un fallo automatizado.

> **Alcance:** estas son comprobaciones automatizadas, no una auditoría WCAG 2.1 AA completa ni pruebas con participantes. No se evaluaron lectores de pantalla, zoom 200%, texto espaciado, todos los criterios manuales ni sesiones con personas. Por tanto, **no se declara cumplimiento completo de WCAG 2.1 AA**.

### 4.5 Evidencias gráficas reales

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

<div class="page-break"></div>

## 5. Despliegue, seguridad y recuperación

### 5.1 Firebase Hosting

`firebase.json` declara `public: "dist"`. El job `build` copia únicamente `prototipo/ReCircula_Campus_Prototipo_v3.html` como `dist/index.html` y verifica que no haya documentos internos, PDF, DOCX ni Markdown. El job `deploy` autentica con OIDC, instala Firebase CLI **15.37.0** y ejecuta:

```bash
firebase deploy --only hosting --project "$FIREBASE_PROJECT_ID" --non-interactive
```

El sitio estático no requiere backend. `artifacts/` y `evidencias/` quedan fuera de `dist/` y no se publican.

### 5.2 Autenticación OIDC y configuración de GitHub

El workflow usa Workload Identity Federation mediante `google-github-actions/auth@v3`. No se almacenan claves JSON de cuenta de servicio en el repositorio. Los permisos del workflow son `contents: read` e `id-token: write`.

| Nombre | Tipo | Uso |
|---|---|---|
| `FIREBASE_PROJECT_ID` | Variable | ID real del proyecto Firebase/Google Cloud |
| `GCP_WORKLOAD_IDENTITY_PROVIDER` | Secreto | Nombre completo del proveedor OIDC |
| `GCP_SERVICE_ACCOUNT` | Secreto | Email de la cuenta de servicio |

### 5.3 Estado de configuración de Google Cloud

| Elemento | Estado |
|---|---|
| Project ID real | Pendiente; no configurado |
| APIs de Firebase, IAM, STS y Service Usage | Pendientes; no habilitadas |
| Cuenta de servicio `firebase-hosting-deployer` | Pendiente; no creada |
| Roles mínimos: `roles/firebasehosting.admin` y `roles/serviceusage.serviceUsageConsumer` | Pendientes; no asignados |
| Workload Identity Pool y proveedor OIDC | Pendientes; no creados |
| Sitio de Firebase Hosting | Pendiente; no creado ni verificado |
| Secretos y variable de GitHub | Pendientes; no configurados |
| `firebase deploy` | **No ejecutado** |
| URL pública | **No disponible** |

### 5.4 Procedimiento de despliegue cuando se autorice

1. Confirmar el Project ID y habilitar las APIs indicadas en `DEVOPS_ESTADO.md`.
2. Crear la cuenta de servicio y asignar solo los dos roles mínimos.
3. Crear el pool y el proveedor OIDC con condición sobre el repositorio.
4. Configurar la variable y los dos secretos en GitHub.
5. Hacer commit y push de los archivos de la práctica, con autorización.
6. Ejecutar `deploy-firebase.yml` y revisar el job `test → build → deploy`.
7. Verificar la URL de Firebase Hosting y guardar la evidencia real.

### 5.5 Recuperación mediante reversión controlada con Git

1. Identificar el último commit estable y el cambio que introdujo el problema.
2. Crear una rama de recuperación y ejecutar `git revert <commit>`; no usar `git reset` sobre `main` compartido.
3. Ejecutar localmente las pruebas V3, V2 y R01; revisar que R01 V2 siga fallando de forma esperada.
4. Abrir un pull request, revisar el diff y fusionar solo con autorización.
5. El push a `main` vuelve a ejecutar el pipeline y despliega la versión revertida.
6. Verificar la URL y registrar la evidencia. Si se necesita contingencia inmediata, Firebase Hosting conserva el historial de releases; la fuente de verdad sigue siendo Git.

> **Estado:** el despliegue no se ha ejecutado. No existe una URL pública verificada y no se han creado recursos en Google Cloud.

<div class="page-break"></div>

## 6. Contribuciones y conclusiones

### 6.1 Contribuciones individuales

> **Nota de verificación:** no se encontró evidencia documental suficiente para atribuir tareas individuales concretas. La siguiente distribución es una **propuesta** para completar la entrega y debe ser confirmada por cada integrante antes de la presentación.

| Integrante | Responsabilidad propuesta (por confirmar) |
|---|---|
| Nilo Aragundi Martínez | Coordinación del CI, revisión de workflows y verificación local de pruebas |
| Jorge Castro Zambrano | Revisión de las suites de dominio V2/V3 y del escenario R01 |
| Matthew Lago Santana | Pruebas de navegador B01–B06 y comprobaciones de accesibilidad |
| Brithany Macias Toala | Documentación, README, matriz de evidencias y preparación del PDF |

### 6.2 Resultados alcanzados

- CI implementado en `.github/workflows/ci.yml` con Node.js 22.
- Suite V3 con 30/30 pruebas y suite histórica V2 con 15/15.
- R01 V3 en verde y R01 V2 con fallo controlado detectado por el workflow.
- Despliegue en Firebase Hosting preparado con `firebase.json`, OIDC y Firebase CLI 15.37.0.
- Pruebas de navegador B01–B06: 6/6 PASS, 0 errores JavaScript y 0 errores de consola.
- Accesibilidad automatizada: PASS=46, WARN=3, FAIL=0.
- Evidencias TAP, capturas, logs y resultados conservados en `evidencias/` y `artifacts/browser-tests/`.

### 6.3 Limitaciones

- Firebase Hosting todavía no está publicado; no existe URL pública.
- La configuración de Google Cloud y los secretos de GitHub están pendientes.
- El workflow de navegador no se ha ejecutado remotamente.
- Persisten advertencias de contraste de bordes y continuidad del foco.
- No hay auditoría completa WCAG 2.1 AA ni pruebas con participantes.
- El prototipo no tiene backend, API, base de datos ni persistencia real.
- No se ha hecho commit ni push; los workflows no existen aún en el repositorio remoto.

### 6.4 Conclusiones

La automatización de pruebas aporta una red de seguridad reproducible: las reglas de negocio se comprueban en cada ejecución y el fallo R01 de V2 se documenta sin ocultarlo ni convertirlo en un falso positivo. La integración continua convierte esas comprobaciones en una condición objetiva para construir y desplegar, reduce el riesgo de publicar una versión rota y deja registros TAP auditables. La preparación de Firebase Hosting y OIDC completa el camino hacia una entrega estática segura, sin claves de larga duración en el repositorio, aunque la publicación siga pendiente de configuración y autorización. Las pruebas de navegador y accesibilidad amplían la verificación más allá del dominio y dejan hallazgos concretos que deben revisarse antes de afirmar conformidad.

### 6.5 Mejoras futuras

- Completar la configuración de Google Cloud y los secretos de GitHub.
- Publicar en Firebase Hosting y verificar la URL real.
- Ejecutar los workflows de CI, navegador y despliegue remotamente.
- Corregir el contraste de bordes y restaurar la continuidad del foco.
- Realizar una auditoría WCAG 2.1 AA completa y pruebas con participantes.
- Implementar backend, persistencia y concurrencia real si el alcance lo requiere.

### 6.6 Enlaces y evidencias

- **Repositorio:** [https://github.com/Pibex17/ReCircula-Campus](https://github.com/Pibex17/ReCircula-Campus)
- **Estado DevOps:** `DEVOPS_ESTADO.md`
- **Matriz de evidencias:** `docs/entrega/MATRIZ_EVIDENCIAS.md`
- **Evidencias de pruebas:** `evidencias/verificacion_paquete/`
- **Evidencias de navegador:** `artifacts/browser-tests/`
- **Prototipo local:** `prototipo/ReCircula_Campus_Prototipo_v3.html`
- **URL pública:** no disponible; no se ha desplegado en Firebase Hosting.
