# Despliegue Local Reproducible

> **Advertencia:** este entorno funciona totalmente en local. **No** requiere Google Cloud, Firebase ni despliegue en red alguna. Todos los resultados son reproducibles en la máquina que los ejecuta.

## Requisitos

- Node.js 22 (disponible en la ruta del sistema).
- Git (para obtener el SHA del commit y la rama).
- Los scripts están en `scripts/` y asumen estar en la raíz del repositorio.

## Pasos exactos desde clonar hasta ver la aplicación

```bash
# 1. Clonar el repositorio (o estar en él)
git clone https://github.com/Pibex17/ReCircula-Campus.git
cd ReCircula-Campus

# 2. Cambiar a la rama de trabajo
git checkout feature/despliegue-local

# 3. Construir la versión estática
node scripts/build_local.cjs
#   - Crea dist/ con SOLO index.html (igual que el job build de deploy-firebase.yml).
#   - Escribe VERSION.txt en evidencias/despliegue_local/, fuera de dist/.
#   - Sale con código 0 si todo está bien; con 1 si falla una verificación.

# 4. Servir en 127.0.0.1 (solo loopback)
node scripts/serve_local.cjs
#   - Escucha únicamente en http://127.0.0.1:8080
#   - Puerto alternativo: PORT=9876 node scripts/serve_local.cjs
#   - Cada petición se registra en logs/serve_local.log

# 5. Verificar el entorno local
node scripts/verificar_local.cjs
#   - Levanta el servidor, hace GET / y GET /ruta-inexistente, y apaga el servidor.
#   - Compara el SHA256 del CUERPO HTTP con dist/index.html.
#   - Compara el SHA256 del cuerpo normalizado a LF con la referencia 2320630b…c83b0.
#   - Sale con código 0 si todo coincide; con 1 si falla cualquier comparación.

# 6. Probar el recorrido manual en el navegador
#   Abrir http://127.0.0.1:8080 y, sin cerrar el servidor:
#   (a) B02: crear solicitud → aprobar → entregar → devolver.
#   (b) B03: intentar solicitar con fechas en conflicto.

# 7. Detener el servidor (Ctrl+C o esperar el cierre automático a los 5 min)
```

## Comandos de build / serve / verificar

| Comando | Qué hace | Salida esperada |
|---|---|---|
| `node scripts/build_local.cjs` | Crea `dist/` copiando el HTML V3 como `dist/index.html` y valida el contenido. | Código 0; `dist/` con **solo** `index.html`; `VERSION.txt` en `evidencias/despliegue_local/`. Código 1 si falla. |
| `node scripts/serve_local.cjs` | Sirve `dist/` en `http://127.0.0.1:8080` (configurable con `PORT`). | Servidor activo solo en loopback; log en `logs/serve_local.log`. |
| `node scripts/verificar_local.cjs` | Levanta el servidor, prueba `GET /` y `GET /ruta-inexistente`, compara el cuerpo HTTP y el hash LF. | Código 0 y bloque "Verificación: OK" en `logs/verificacion_local.txt`; código 1 si falla. |

## Qué verifica realmente `verificar_local.cjs`

1. `GET /` → 200 y el cuerpo contiene `ReCircula`.
2. `GET /ruta-inexistente` → 404.
3. **SHA256 del cuerpo HTTP recibido** (bytes) = **SHA256 de `dist/index.html`**.
4. **SHA256 del cuerpo normalizado a LF** (`\r\n` → `\n`) = `2320630bbc84fcc668492450125d4aab2973c77a94d593be3a995abc5acb83b0`.
5. Coherencia de `VERSION.txt` con el archivo en disco y con la referencia LF.

> **Alcance:** los logs HTTP solo prueban códigos de estado y coincidencia de hash. **B02 y B03 no están verificados por los logs HTTP**: el recorrido funcional depende de la prueba manual en el navegador o de las pruebas Playwright B01–B06, cuyas capturas están en `artifacts/browser-tests/`. No se añadieron capturas nuevas para esta verificación.

## Versión servida (datos reales)

- **Commit:** `ced66cc8f5668246f330103c27dde8bb80879916` (HEAD al ejecutar la verificación).
- **SHA256 de `dist/index.html` (bytes en disco, CRLF):** `34ab8e44e76bdd4e3ea2c24b64eaf03f691ce6f1ae702651038dd700e3c975aa`
- **SHA256 del contenido lógico (LF, referencia CI/Informe):** `2320630bbc84fcc668492450125d4aab2973c77a94d593be3a995abc5acb83b0`
- **Fecha:** **2026-11-27** a las 21:34:21, hora de Bogotá (UTC-5).
- **Registro:** `evidencias/despliegue_local/VERSION.txt` (fuera de `dist/`).

**Sobre las fechas:** todas las ejecuciones locales de esta práctica ocurrieron el **2026-11-27** en hora de Bogotá (UTC-5). Los logs del servidor usan UTC, por lo que muestran **2026-11-28** para esas mismas ejecuciones (por ejemplo, `2026-11-28T02:34:21Z` = `2026-11-27 21:34:21` en Bogotá). No son ejecuciones distintas.

## Cómo archivar logs y `dist/` en `evidencias/despliegue_local/`

Comandos exactos desde la raíz del repositorio:

```bash
mkdir -p evidencias/despliegue_local

# Log del servidor (append de cada petición)
cp logs/serve_local.log evidencias/despliegue_local/serve_local.log

# Log crudo de la verificación (bloques con hora de Bogotá y UTC)
cp logs/verificacion_local.txt evidencias/despliegue_local/verificacion_local.log

# Copia del HTML efectivamente servido (opcional, para auditoría)
cp dist/index.html evidencias/despliegue_local/index_servido.html
```

`evidencias/despliegue_local/verificacion_local.txt` es el registro curado: conserva el intento **FAIL histórico con causa no registrada** y añade los intentos posteriores con su resultado. El log crudo completo queda en `verificacion_local.log`.

## Qué es real y qué no

| Elemento | Real / Local | Comentario |
|---|---|---|
| `dist/` generado | Sí | Contiene solo `index.html`, igual que el job `build`. |
| Servidor en `127.0.0.1:8080` | Sí | `http` nativo de Node, solo loopback, sin dependencias externas. |
| `VERSION.txt` | Sí | Se guarda en `evidencias/despliegue_local/`, no se publica. |
| URL pública de Firebase | **No** | No se desplegó ni se crearon recursos de Google Cloud. |
| Acceso desde otra máquina | **No** | El servidor escucha solo en `127.0.0.1`; para acceso externo haría falta un túnel, fuera del alcance. |
| B02/B03 en el entorno servido | Manual | No los valida el log HTTP; requieren navegador o las pruebas Playwright. |
| Pruebas Node (V3/V2/R01) | Sí | 30/30, 15/15 y 1/1; R01 V2 falla como se espera. |

## Cómo volver a una versión estable

1. Revisar el historial: `git log --oneline`.
2. Revertir el commit problemático: `git revert <commit>` (sin `reset` ni force push).
3. Reconstruir y verificar:
   ```bash
   node scripts/build_local.cjs
   node scripts/verificar_local.cjs
   ```
4. Reiniciar el servidor: `node scripts/serve_local.cjs`.
5. Abrir un PR con CI verde y fusionar solo con autorización.

El ciclo **`6511cbc` (rojo) → `04c0225` (verde)** del PR #12 demuestra el procedimiento en GitHub Actions.

> **Nota sobre secretos:** la vía local no usa secretos ni credenciales de Google Cloud. Solo se maneja `PORT`, opcional. Para Firebase se necesitarían `FIREBASE_PROJECT_ID` (variable) y `GCP_WORKLOAD_IDENTITY_PROVIDER` / `GCP_SERVICE_ACCOUNT` (secretos), que **no** se incluyen aquí.
