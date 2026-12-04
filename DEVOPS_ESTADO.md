# Estado DevOps — ReCircula Campus

**Fecha de preparación:** 2026-11-27  
**Alcance:** Fase 2 (CI), Fase 3 (despliegue estático en Firebase Hosting) y Fase 4 (pruebas de navegador y accesibilidad).  
**Estado real del despliegue:** **NO desplegado**. No existe todavía una URL pública de Firebase Hosting verificada.

---

## 1. Resumen

- El CI de pruebas está implementado en `.github/workflows/ci.yml`.
- Se añadió un workflow de despliegue en Firebase Hosting: `.github/workflows/deploy-firebase.yml`.
- Se añadió `firebase.json` con el directorio público `dist`.
- El workflow construye `dist/index.html` a partir del prototipo V3.
- El despliegue depende de que las pruebas terminen correctamente.
- El workflow anterior de GitHub Pages quedó **desactivado**, pero no eliminado.
- No se creó ningún recurso en Google Cloud.
- No se ejecutó `firebase deploy`.
- No se guardaron credenciales, claves ni identificadores reales en el repositorio.
- No se modificó la lógica del prototipo ni las pruebas existentes.
- Fase 4: se ampliaron las pruebas de navegador y accesibilidad, se añadió un workflow manual y se generaron evidencias en `artifacts/browser-tests/`.

---

## 2. Archivos creados o modificados

| Archivo | Estado | Descripción |
|---|---|---|
| `.github/workflows/ci.yml` | Existente, sin cambios en esta fase | Ejecuta P01–P30, suite V2, R01 V3 y R01 V2 controlada. |
| `.github/workflows/deploy-firebase.yml` | **Nuevo** | Pruebas → construcción de `dist/` → despliegue con Firebase CLI y OIDC. |
| `firebase.json` | **Nuevo** | Configuración de Firebase Hosting con `public: "dist"`. |
| `.github/workflows/deploy-pages.yml` | **Modificado / desactivado** | Se quitó el disparador `push`; solo queda `workflow_dispatch` manual. No se eliminó. |
| `DEVOPS_ESTADO.md` | **Nuevo / actualizado** | Este documento; incluye la Fase 4. |
| `pruebas/navegador_v3.py` | **Modificado** | Pruebas B01–B06, salida configurable y verificación de errores JS/consola. |
| `pruebas/accesibilidad_v3.py` | **Modificado** | Comprobaciones automatizadas, contraste, teclado, movimiento reducido y evidencias. |
| `requirements-dev.txt` | **Nuevo** | Fija `playwright==1.65.2`; no añade dependencias al prototipo. |
| `.github/workflows/browser-tests.yml` | **Nuevo** | Workflow manual para Playwright/Chromium y artefactos. |
| `artifacts/browser-tests/` | **Nuevo** | Capturas, logs, resultados y hallazgos de la Fase 4. No se publica en Hosting. |
| `.firebaserc` | **No creado** | No se conoce el Project ID real. El workflow usa `--project` con una variable. |
| `dist/` | **No versionado** | Se genera dentro del workflow y se pasa como artefacto. |

### Sobre `deploy-pages.yml`

Se conserva como referencia histórica, pero ya no se ejecuta automáticamente en `push` a `main`. Solo puede lanzarse manualmente desde la pestaña Actions; no debe ejecutarse.

**Pendiente:** eliminarlo definitivamente cuando el equipo confirme que no se necesita. No se eliminó porque esa operación requiere autorización.

---

## 3. Auditoría del prototipo

| Elemento | Resultado |
|---|---|
| HTML principal | `prototipo/ReCircula_Campus_Prototipo_v3.html` |
| Tamaño | ~24 KB, 187 líneas |
| CSS | Inline, dentro de `<style>` |
| JavaScript | Inline, dentro de `<script>` |
| Recursos externos | Ninguno: sin CDN, sin imágenes externas, sin `fetch`, sin API |
| Backend requerido | Ninguno |
| Persistencia | Ninguna; datos ficticios en memoria |
| Publicación estática | Sí, es un sitio estático de un solo archivo |

El directorio público `dist/` solo necesita:

```text
dist/index.html
```

No hay archivos CSS o JavaScript separados que copiar. Si en el futuro se añaden recursos, habrá que actualizar el paso de construcción del workflow.

---

## 4. Flujo del workflow de Firebase

```text
test → build → deploy
```

### Job `test`

Ejecuta, en Node.js 22:

```bash
node --test pruebas/dominio_v3.test.cjs
node --test pruebas/historicas/v2.test.cjs
node --test pruebas/regresion_entrega.cjs
```

Además ejecuta R01 contra V2 y comprueba que:

- el código de salida sea distinto de 0;
- el resultado contenga el fallo esperado `not ok 1 - R01`.

Si las pruebas fallan, `build` y `deploy` no se ejecutan.

### Job `build`

- Crea `dist/`.
- Copia `prototipo/ReCircula_Campus_Prototipo_v3.html` como `dist/index.html`.
- Verifica que `dist/` contenga exactamente un archivo.
- Verifica que no existan `dist/docs`, `dist/originales` ni `dist/evidencias`.
- Rechaza PDF, DOCX y Markdown dentro de `dist/`.
- Publica `dist/` como artefacto `firebase-dist`.

### Job `deploy`

- Descarga `firebase-dist` en `dist/`.
- Verifica que existan `firebase.json` y `dist/index.html`.
- Autentica en Google Cloud con Workload Identity Federation.
- Instala `firebase-tools@15.37.0`.
- Ejecuta:

```bash
firebase deploy --only hosting --project "$FIREBASE_PROJECT_ID" --non-interactive
```

No se usan acciones de GitHub Pages en este workflow.

---

## 5. Configuración de Firebase incluida

`firebase.json`:

```json
{
  "hosting": {
    "public": "dist",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ]
  }
}
```

No contiene credenciales ni Project ID.

### `.firebaserc`

No se creó porque no se conoce el ID real del proyecto Firebase. El workflow no lo necesita porque pasa `--project "$FIREBASE_PROJECT_ID"`.

Si se desea usar Firebase CLI localmente con un proyecto por defecto, se puede crear `.firebaserc` cuando exista el ID real:

```json
{
  "projects": {
    "default": "PROJECT_ID_REAL"
  }
}
```

El Project ID no es un secreto, pero no se inventó ningún valor.

---

## 6. Configuración pendiente en Google Cloud

> **No ejecutar estos comandos sin autorización.** Crean recursos y modifican IAM.  
> Los valores `PROJECT_ID`, `PROJECT_NUMBER`, `SA_EMAIL` y `GITHUB_REPO` son marcadores; no son datos reales del proyecto.

### 6.1 Variables de trabajo

```bash
export PROJECT_ID="TU_PROJECT_ID"
export PROJECT_NUMBER="$(gcloud projects describe "$PROJECT_ID" --format='value(projectNumber)')"
export SA_NAME="firebase-hosting-deployer"
export SA_EMAIL="${SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com"
export GITHUB_REPO="Pibex17/ReCircula-Campus"
```

### 6.2 Habilitar APIs

```bash
gcloud services enable \
  firebase.googleapis.com \
  firebasehosting.googleapis.com \
  iam.googleapis.com \
  iamcredentials.googleapis.com \
  sts.googleapis.com \
  serviceusage.googleapis.com \
  cloudresourcemanager.googleapis.com \
  --project="$PROJECT_ID"
```

### 6.3 Crear la cuenta de servicio

```bash
gcloud iam service-accounts create "$SA_NAME" \
  --project="$PROJECT_ID" \
  --display-name="Firebase Hosting deployer"
```

### 6.4 Permisos mínimos de la cuenta de servicio

```bash
gcloud projects add-iam-policy-binding "$PROJECT_ID" \
  --member="serviceAccount:${SA_EMAIL}" \
  --role="roles/firebasehosting.admin"

gcloud projects add-iam-policy-binding "$PROJECT_ID" \
  --member="serviceAccount:${SA_EMAIL}" \
  --role="roles/serviceusage.serviceUsageConsumer"
```

- `roles/firebasehosting.admin`: publicar versiones y releases de Hosting.
- `roles/serviceusage.serviceUsageConsumer`: usar el proyecto como consumidor de cuota.

No se conceden roles de propietario ni de editor.

### 6.5 Crear el pool y el proveedor OIDC

```bash
gcloud iam workload-identity-pools create "github-pool" \
  --project="$PROJECT_ID" \
  --location="global" \
  --display-name="GitHub Actions pool"

gcloud iam workload-identity-pools providers create-oidc "github-provider" \
  --project="$PROJECT_ID" \
  --location="global" \
  --workload-identity-pool="github-pool" \
  --display-name="GitHub Actions provider" \
  --issuer-uri="https://token.actions.githubusercontent.com" \
  --attribute-mapping="google.subject=assertion.sub,attribute.actor=assertion.actor,attribute.repository=assertion.repository,attribute.repository_owner=assertion.repository_owner,attribute.ref=assertion.ref" \
  --attribute-condition="assertion.repository=='${GITHUB_REPO}'"
```

La condición limita la federación al repositorio indicado.

### 6.6 Permitir que GitHub pueda impersonar la cuenta de servicio

```bash
gcloud iam service-accounts add-iam-policy-binding "$SA_EMAIL" \
  --project="$PROJECT_ID" \
  --role="roles/iam.workloadIdentityUser" \
  --member="principalSet://iam.googleapis.com/projects/${PROJECT_NUMBER}/locations/global/workloadIdentityPools/github-pool/attribute.repository/${GITHUB_REPO}"
```

### 6.7 Obtener el nombre completo del proveedor

```bash
gcloud iam workload-identity-pools providers describe "github-provider" \
  --project="$PROJECT_ID" \
  --location="global" \
  --workload-identity-pool="github-pool" \
  --format="value(name)"
```

El resultado tiene esta forma:

```text
projects/PROJECT_NUMBER/locations/global/workloadIdentityPools/github-pool/providers/github-provider
```

Ese valor se guarda en GitHub como `GCP_WORKLOAD_IDENTITY_PROVIDER`.

### 6.8 Habilitar Firebase Hosting

En Firebase Console:

1. Abrir el proyecto.
2. Entrar en **Hosting**.
3. Crear el sitio predeterminado si todavía no existe.

El sitio predeterminado suele tener una URL similar a:

```text
https://PROJECT_ID.web.app
```

No se ha creado ni verificado ningún sitio.

---

## 7. Configuración pendiente en GitHub

En **Settings → Secrets and variables → Actions**:

### Variable

| Nombre | Tipo | Valor |
|---|---|---|
| `FIREBASE_PROJECT_ID` | Variable | ID real del proyecto Firebase/Google Cloud |

### Secretos

| Nombre | Tipo | Valor |
|---|---|---|
| `GCP_WORKLOAD_IDENTITY_PROVIDER` | Secret | Nombre completo del proveedor OIDC |
| `GCP_SERVICE_ACCOUNT` | Secret | Email de la cuenta de servicio |

No se debe escribir ningún valor real en archivos del repositorio.

### Alternativa si OIDC no es viable

Se podría usar una clave JSON de cuenta de servicio:

1. Crear una clave JSON.
2. Guardarla como secreto `GCP_SA_KEY`.
3. Cambiar el paso de autenticación a:

```yaml
- uses: google-github-actions/auth@v3
  with:
    credentials_json: ${{ secrets.GCP_SA_KEY }}
    project_id: ${{ vars.FIREBASE_PROJECT_ID }}
```

Esta alternativa es menos segura: la clave es un secreto de larga duración y debe rotarse. No se recomienda si OIDC está disponible. No se creó ninguna clave.

---

## 8. Verificaciones realizadas

| Verificación | Resultado |
|---|---|
| `firebase.json` es JSON válido | Sí, validado con `JSON.parse`. |
| El prototipo V3 existe | Sí: `prototipo/ReCircula_Campus_Prototipo_v3.html`. |
| CSS/JS externos necesarios | No existen; todo está inline. |
| Construcción de `dist/` | Simulada correctamente: solo `index.html`, 21 448 bytes. |
| Documentos internos en `dist/` | Excluidos y comprobados por el workflow. |
| Dependencia test → build → deploy | Sí: `build.needs = test`, `deploy.needs = build`. |
| R01 V2 controlada | Sí: se verifica código de salida y línea TAP `not ok 1 - R01`. |
| `deploy-pages.yml` activo en push | No: se eliminó el trigger `push`; solo queda ejecución manual. |
| Acciones de GitHub Pages en Firebase | No se usan. |
| Sintaxis YAML | Validada con `actionlint v1.7.12`: 0 errores en los tres workflows. |
| `firebase deploy` ejecutado | **No.** |
| Recursos Google Cloud creados | **No.** |
| Sitio publicado | **No.** |

---

## 9. Estado real

- La Fase 2 de CI está implementada y validada localmente.
- La Fase 3 está **preparada**, pero no ejecutada.
- La Fase 4 está implementada y validada localmente; su workflow manual aún no se ha ejecutado en GitHub.
- No hay URL de Firebase Hosting verificada.
- No hay Project ID configurado.
- No hay cuenta de servicio creada.
- No hay Workload Identity Pool creado.
- No hay secretos de GitHub configurados.
- No se ha hecho commit ni push.

Para publicar falta completar la configuración de Google Cloud, configurar GitHub y ejecutar el workflow con autorización.

---

## 10. Comandos locales de prueba

Desde la raíz del repositorio:

```bash
node -v

node --test pruebas/dominio_v3.test.cjs
node --test pruebas/historicas/v2.test.cjs
node --test pruebas/regresion_entrega.cjs

PROTOTIPO_VERSION=v2 node --test pruebas/regresion_entrega.cjs
```

El último comando debe fallar de forma intencional.

Construir `dist/` localmente:

```bash
mkdir -p dist
cp prototipo/ReCircula_Campus_Prototipo_v3.html dist/index.html
find dist -type f
```

Abrir `dist/index.html` directamente en Chrome/Edge. También se puede usar un servidor estático si está disponible:

```bash
python -m http.server 8000 --directory dist
```

Validar `firebase.json`:

```bash
node -e "JSON.parse(require('fs').readFileSync('firebase.json','utf8')); console.log('firebase.json OK')"
```

Si Firebase CLI está instalado localmente, se puede previsualizar sin desplegar:

```bash
firebase emulators:start --only hosting --project demo-recircula
```

No ejecutar `firebase deploy` sin autorización.

---

## 11. Qué falta para publicar

1. Confirmar el Project ID real de Firebase/Google Cloud.
2. Crear o seleccionar el proyecto y habilitar Firebase Hosting.
3. Habilitar las APIs indicadas.
4. Crear la cuenta de servicio y asignar los roles mínimos.
5. Crear el Workload Identity Pool y el proveedor OIDC.
6. Autorizar al repositorio de GitHub a impersonar la cuenta de servicio.
7. Configurar `FIREBASE_PROJECT_ID`, `GCP_WORKLOAD_IDENTITY_PROVIDER` y `GCP_SERVICE_ACCOUNT` en GitHub.
8. Hacer commit y push de los archivos nuevos.
9. Ejecutar `deploy-firebase.yml` y revisar el resultado.
10. Verificar la URL de Firebase Hosting.
11. Decidir si se elimina definitivamente `deploy-pages.yml`.

---

## 12. Fase 4 — Pruebas de navegador y accesibilidad

**Estado:** implementada y ejecutada localmente. El workflow manual todavía no se ha ejecutado en GitHub Actions.

### 12.1 Scripts y configuración

| Elemento | Detalle |
|---|---|
| Pruebas funcionales | `pruebas/navegador_v3.py` |
| Accesibilidad | `pruebas/accesibilidad_v3.py` |
| Dependencias | `requirements-dev.txt` |
| Workflow opcional | `.github/workflows/browser-tests.yml` |
| Salida de evidencias | `artifacts/browser-tests/` |
| Versión de Playwright | `1.65.2` |
| Python local usado | `3.14.8` con `uv` |
| Python del workflow | `3.12` |
| Chromium local | `159.0.8154.6` |
| Navegador del workflow | Chromium instalado por Playwright 1.65.2 |

No se añadieron dependencias al prototipo. `requirements-dev.txt` solo fija Playwright; `greenlet` es una dependencia transitiva.

### 12.2 Instalación local

Con `uv`:

```bash
uv venv --python 3.14.8 .venv-fase4
uv pip install --python .venv-fase4/Scripts/python.exe -r requirements-dev.txt
.venv-fase4/Scripts/python.exe -m playwright install chromium
```

Con un Python ya instalado:

```bash
python -m venv .venv-fase4
.venv-fase4\Scripts\activate
python -m pip install -r requirements-dev.txt
python -m playwright install chromium
```

En Linux/CI, para instalar también dependencias del sistema:

```bash
python -m playwright install --with-deps chromium
```

### 12.3 Ejecución local

```bash
PYTHONUTF8=1 RECIRCULA_EVIDENCE_DIR=artifacts/browser-tests/functional \
  .venv-fase4/Scripts/python.exe pruebas/navegador_v3.py

PYTHONUTF8=1 RECIRCULA_EVIDENCE_DIR=artifacts/browser-tests/accessibility \
  .venv-fase4/Scripts/python.exe pruebas/accesibilidad_v3.py
```

Si no se define `RECIRCULA_EVIDENCE_DIR`, los scripts usan:

- `artifacts/browser-tests/functional`
- `artifacts/browser-tests/accessibility`

Nunca escriben por defecto en `evidencias/modulo04` ni en `evidencias/modulo05`.

### 12.4 Resultados funcionales

| Prueba | Resultado |
|---|---|
| B01: carga, interfaz y estado vacío | PASS |
| B02: solicitud, aprobación, entrega y devolución | PASS |
| B03: error por conflicto de fechas | PASS |
| B04: mantenimiento programado, activo y reoferta | PASS |
| B05: validaciones de formularios, filtros y rechazo | PASS |
| B06: reinicio de datos de prueba | PASS |
| Errores JavaScript | 0 |
| Errores de consola | 0 |

Las pruebas B01–B04 se conservaron. B05 y B06 se añadieron para cubrir validaciones y reinicio.

### 12.5 Resultados de accesibilidad

Resumen automatizado:

```text
PASS=46  WARN=3  FAIL=0
```

Comprobaciones que pasan:

- Idioma `es`, título y un solo `h1`.
- Estructura de encabezados `H1 → H2`.
- Landmarks `header`, `main`, `nav` con nombre y `section#view`.
- Mensaje con `role` y `aria-live`.
- Pestaña activa con `aria-current="page"`.
- Controles visibles con etiquetas asociadas.
- Botones visibles con nombre accesible.
- Sin imágenes, por lo que no hay textos alternativos pendientes.
- Contraste de texto en tema claro y oscuro por encima de 4.5:1.
- Error de formulario anunciado con `role="alert"`.
- Navegación por teclado hasta los filtros y foco visible.
- Movimiento reducido respetado.
- Sin desbordamiento horizontal a 360 px.
- Sin errores JavaScript ni de consola.

Advertencias reales encontradas:

1. **Contraste de borde `bd/sf`:** 1.62:1 en tema claro y 1.66:1 en oscuro. No alcanza el 3:1 recomendado para componentes de interfaz (WCAG 1.4.11). Requiere revisión manual; no se modificó el prototipo.
2. **Foco después de aplicar filtros:** el foco vuelve a `BODY`. Requiere revisión manual de continuidad de foco.

Estas advertencias no se ocultaron ni se convirtieron en PASS. El script termina con código 0 porque no hubo fallos automatizados, pero el informe deja constancia de las advertencias.

**Alcance:** comprobación automatizada. No es una auditoría WCAG 2.1 AA completa ni una prueba con usuarios. No se evaluaron lectores de pantalla, zoom 200%, texto espaciado, todos los criterios manuales ni participantes.

### 12.6 Evidencias generadas

```text
artifacts/browser-tests/functional/
  resultado.txt
  01_carga.png
  02_vacio.png
  03_solicitud.png
  04_devolucion.png
  05_conflicto.png
  06_mantenimiento_programado.png
  07_reasignacion.png
  08_mantenimiento_activo.png
  09_reoferta.png
  10_validaciones.png
  11_reinicio.png

artifacts/browser-tests/accessibility/
  resultado.txt
  hallazgos.txt
  01_catalogo_light.png
  01_catalogo_dark.png
  02_error.png
  03_foco_teclado.png
  04_t3_reasignacion.png
  05_movil.png
```

Los logs de ejecución del workflow se generan además como:

- `navegador_v3.log`
- `accesibilidad_v3.log`

Las evidencias históricas de `evidencias/modulo04` y `evidencias/modulo05` no se sobrescribieron.

### 12.7 Workflow opcional

`.github/workflows/browser-tests.yml`:

- Se ejecuta solo con `workflow_dispatch`.
- Usa `ubuntu-latest`.
- Configura Python 3.12.
- Instala `requirements-dev.txt`.
- Instala Chromium con Playwright.
- Ejecuta ambos scripts.
- Sube `artifacts/browser-tests/` como artefacto `browser-tests-evidence`.
- No se ejecuta en `push`.
- No usa una URL pública.
- No modifica el CI principal.
- No despliega en Firebase.

### 12.8 Restricciones respetadas

- No se modificó la lógica del prototipo.
- No se modificaron P01–P30.
- No se modificaron las pruebas históricas V2.
- No se sobrescribieron las evidencias históricas B01–B04.
- No se modificó `ci.yml`.
- No se modificó `deploy-firebase.yml`.
- No se desplegó en Firebase.
- No se crearon recursos en Google Cloud.
- No se hizo commit ni push.
- No se simularon resultados: las cifras corresponden a ejecuciones locales reales.

### 12.9 Próxima fase

La siguiente fase es la documentación final y la preparación de entrega. No se avanzó a ella.

