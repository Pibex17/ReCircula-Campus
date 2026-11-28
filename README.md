# ReCircula Campus

Prototipo académico de economía circular para el préstamo de recursos dentro de un campus universitario. Forma parte del portafolio de la asignatura **Modelado Ágil de Software (IS-505), Unidad 4**, y de la práctica DevOps del proyecto.

## Descripción

ReCircula Campus permite simular el recorrido de un recurso reutilizable:

- Un **solicitante** consulta el catálogo y crea solicitudes de préstamo.
- Un **propietario** aprueba o rechaza solicitudes, registra entregas y devoluciones.
- Un **coordinador** gestiona averías, diagnóstico, reparación, mantenimiento y reoferta de solicitudes afectadas.

El prototipo V3 es un sitio HTML autocontenido con datos ficticios en memoria. No tiene backend, API ni base de datos implementados. La arquitectura objetivo Node.js/PostgreSQL descrita en la documentación es un diseño, no una implementación desplegada.

## Objetivo del prototipo

Validar el flujo funcional y las reglas de negocio de las historias incluidas en la Unidad 4, especialmente:

- Solicitud, aprobación, entrega y devolución.
- Prevención de conflictos de fechas.
- Averías posteriores a una aprobación.
- Mantenimiento programado y activo.
- Reoferta de solicitudes afectadas sin aprobación automática.
- Validaciones de formularios y control de roles simulados.

## Tecnologías

| Área | Tecnología |
|---|---|
| Prototipo | HTML5, CSS3 y JavaScript vanilla |
| Pruebas de dominio | Node.js 22 con `node:test` nativo |
| CI | GitHub Actions |
| Pruebas de navegador | Python, Playwright 1.65.2 y Chromium |
| Despliegue preparado | Firebase Hosting |
| Autenticación preparada | Google Cloud Workload Identity Federation (OIDC) |

No se requiere `npm install` para ejecutar las pruebas principales: no existe `package.json` ni se usan dependencias npm en el prototipo.

## Requisitos de ejecución

### Para abrir el prototipo

- Un navegador moderno: Chrome, Edge o Firefox.
- No se necesita servidor web: el HTML es autocontenido.

### Para las pruebas principales

- Node.js 22.
- Git Bash o una terminal compatible en Windows.

### Para las pruebas de navegador

- Python 3.12 o superior.
- `pip`.
- Playwright 1.65.2.
- Chromium instalado por Playwright.

## Ejecutar el prototipo

Abrir directamente:

```text
prototipo/ReCircula_Campus_Prototipo_v3.html
```

También se puede servir localmente:

```bash
python -m http.server 8000
```

Luego abrir `http://localhost:8000/prototipo/ReCircula_Campus_Prototipo_v3.html`.

## Pruebas principales

Desde la raíz del repositorio:

```bash
node -v

node --test pruebas/dominio_v3.test.cjs
node --test pruebas/historicas/v2.test.cjs
node --test pruebas/regresion_entrega.cjs
```

Resultados locales verificados:

```text
V3:       30/30
V2:       15/15
R01 V3:    1/1
R01 V2:   fallo controlado, exit 1
```

El fallo de R01 contra V2 es intencional. El workflow comprueba que el código de salida sea distinto de cero y que el TAP contenga `not ok 1 - R01`. Así se documenta la regresión sin hacer fallar el job por un resultado esperado. Los registros TAP se publican como artefacto `tap-logs`.

## Pruebas de navegador y accesibilidad

Instalación local con `uv`:

```bash
uv venv --python 3.14.8 .venv-fase4
uv pip install --python .venv-fase4/Scripts/python.exe -r requirements-dev.txt
.venv-fase4/Scripts/python.exe -m playwright install chromium
```

Ejecución:

```bash
PYTHONUTF8=1 RECIRCULA_EVIDENCE_DIR=artifacts/browser-tests/functional \
  .venv-fase4/Scripts/python.exe pruebas/navegador_v3.py

PYTHONUTF8=1 RECIRCULA_EVIDENCE_DIR=artifacts/browser-tests/accessibility \
  .venv-fase4/Scripts/python.exe pruebas/accesibilidad_v3.py
```

Resultados locales:

```text
B01–B06: PASS
Errores JavaScript: 0
Errores de consola: 0
Accesibilidad: PASS=46, WARN=3, FAIL=0
```

Advertencias de accesibilidad documentadas:

- Contraste de borde insuficiente para el criterio 1.4.11: 1.62:1 en tema claro y 1.66:1 en oscuro.
- El foco vuelve a `BODY` después de aplicar filtros.

Estas comprobaciones son automatizadas. No sustituyen una auditoría WCAG 2.1 AA completa ni pruebas con participantes.

## Arquitectura de CI/CD

```text
Push a main
   │
   ├── ci.yml
   │     ├── P01–P30 V3
   │     ├── pruebas históricas V2
   │     ├── R01 V3
   │     └── R01 V2 con fallo controlado
   │
   └── deploy-firebase.yml
         ├── test
         ├── build: copia V3 a dist/index.html
         └── deploy: Firebase Hosting con OIDC
```

Workflows incluidos:

| Workflow | Disparador | Estado |
|---|---|---|
| `.github/workflows/ci.yml` | `push`, `pull_request`, manual | Implementado |
| `.github/workflows/deploy-firebase.yml` | `push` a `main`, manual | Preparado; no ejecutado |
| `.github/workflows/browser-tests.yml` | manual | Implementado; no ejecutado en GitHub |
| `.github/workflows/deploy-pages.yml` | manual | Desactivado; no usar |

`deploy-pages.yml` se conserva solo como referencia histórica. No se ejecuta automáticamente.

## Firebase Hosting

La configuración está en `firebase.json`:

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

El workflow de despliegue:

1. Ejecuta las pruebas.
2. Construye `dist/` copiando únicamente el HTML V3 como `dist/index.html`.
3. Verifica que no se incluyan documentos internos, PDF, DOCX ni Markdown.
4. Autentica en Google Cloud mediante Workload Identity Federation.
5. Ejecuta `firebase deploy --only hosting`.

La configuración real de Google Cloud sigue pendiente: Project ID, cuenta de servicio, Workload Identity Pool, proveedor OIDC y secretos de GitHub. No se ha creado ningún recurso ni se ha ejecutado un despliegue.

## Estado real del despliegue

- **No existe una URL pública de Firebase Hosting verificada.**
- No se ha ejecutado `firebase deploy`.
- No se han creado recursos en Google Cloud.
- No hay Project ID configurado.
- El CI se ejecutó 4 veces en GitHub Actions sobre pull requests (#11, #12 y #13); ninguna ejecución se hizo sobre `main`.
- La documentación de la Fase 5 está en `docs/entrega/`.
- El despliegue local reproducible está en la rama `feature/despliegue-local`; la documentación final se prepara en `docs/informe-final`, sin push a `main`.
- El repositorio remoto está en `https://github.com/Pibex17/ReCircula-Campus`.
- El enlace al prototipo publicado se omitirá hasta que exista una URL real y verificada.

## Documentación de entrega

- [Informe DevOps](docs/entrega/INFORME_DEVOPS.md)
- [Matriz de evidencias](docs/entrega/MATRIZ_EVIDENCIAS.md)
- [Guion de exposición](docs/entrega/GUION_EXPOSICION.md)
- [PDF del informe](docs/entrega/ReCircula_Campus_Informe_DevOps.pdf)

### Regenerar el PDF del informe

```bash
node scripts/build_informe_pdf.cjs
```

Requiere Chrome o Edge instalado (no hay `package.json` ni dependencias). El script convierte `docs/entrega/INFORME_DEVOPS.md` a HTML e **incrusta las capturas como datos base64**, de modo que las rutas relativas `../../artifacts/...` ya no dependen del directorio de trabajo ni de un `--resource-path` del conversor, que era la causa de que las imágenes aparecieran rotas en el PDF.

## Estructura relevante

```text
prototipo/                  HTML V2 y V3
pruebas/                    Pruebas de dominio, regresión y navegador
evidencias/                 Evidencias históricas de módulos anteriores
artifacts/browser-tests/    Evidencias generadas en la Fase 4
docs/entrega/               Informe, matriz, guion y PDF de la Fase 5
docs/                       Documentación académica y de arquitectura
.github/workflows/          CI, despliegue y pruebas de navegador
firebase.json               Configuración de Firebase Hosting
requirements-dev.txt        Dependencias de pruebas de navegador
DEVOPS_ESTADO.md            Estado detallado de las fases DevOps
```

## Limitaciones

- No hay backend, API ni base de datos implementados.
- La persistencia es en memoria y se pierde al recargar.
- La concurrencia real no está probada.
- La autenticación y autorización son simuladas en el navegador.
- Firebase Hosting está preparado, pero no desplegado.
- La accesibilidad se evaluó solo con comprobaciones automatizadas.
- Los workflows de GitHub Actions no se han ejecutado en el repositorio remoto.

## Equipo

- Nilo Aragundi Martínez
- Jorge Castro Zambrano
- Matthew Lago Santana
- Brithany Macias Toala

## Repositorio

[https://github.com/Pibex17/ReCircula-Campus](https://github.com/Pibex17/ReCircula-Campus)

## Despliegue local reproducible

Entorno de pruebas y verificación que corre en la máquina local, sin necesidad de Google Cloud ni Firebase. Los pasos son:

1. **Construir:** `node scripts/build_local.cjs` — genera `dist/index.html` y `dist/VERSION.txt` con el commit y SHA256.
2. **Servir:** `node scripts/serve_local.cjs` — sirve `dist/` en `http://localhost:8080` (personalizable con `PORT`).
3. **Verificar:** `node scripts/verificar_local.cjs` — ejecuta peticiones HTTP, compara SHA256 y guarda `logs/verificacion_local.txt`.

Ver documentación completa en `docs/entrega/DESPLIEGUE_LOCAL.md`.

## Limitaciones

- No hay backend, API ni base de datos implementados.
- La persistencia es en memoria y se pierde al recargar.
- La concurrencia real no está probada.
- La autenticación y autorización son simuladas en el navegador.
- Firebase Hosting está preparado, pero no desplegado.
- La accesibilidad se evaluó solo con comprobaciones automatizadas.
- Los workflows de GitHub Actions no se han ejecutado en el repositorio remoto.
