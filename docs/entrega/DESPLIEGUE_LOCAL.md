# Despliegue Local Reproducible

> **Advertencia:** Este entorno funciona totalmente en local. **No** requiere Google Cloud, Firebase, ni despliegue en red alguna. Todos los resultados que se muestran son reproducibles sobre la máquina que los ejecuta.

## Requisitos

- Node.js 22 (disponible en la ruta del sistema).
- Git (para obtener el SHA del commit y la rama).
- Los scripts están en `scripts/` y asumen estar en la raíz del repositorio.

## Pasos exactos desde clonar hasta ver la aplicación

```bash
# 1. Clonar el repositorio (o estar en él)
git clone https://github.com/Pibex17/ReCircula-Campus.git
cd ReCircula-Campus

# 2. Crear y cambiar a la rama de trabajo
git checkout -b feature/despliegue-local origin/feature/devops-ci

# 3. Instalar los scripts (ya incluidos en el repositorio)
#    No se requiere npm install ni package.json; los scripts son .cjs puros.

# 4. Construir la versión estática
node scripts/build_local.cjs
#   - Si todo ok, sale con código 0 y crea dist/ con index.html + VERSION.txt
#   - Si falla una verificación, sale con código 1 y no deja la app en un estado inconsistente.

# 5. Servir en localhost
node scripts/serve_local.cjs
#   - El servidor quedará escuchando en http://localhost:8080
#   - El puerto se puede cambiar con la variable de entorno: PORT=9876 node scripts/serve_local.cjs
#   - Los logs de cada petición se guardan en logs/serve_local.log

# 6. Verificar el entorno local
node scripts/verificar_local.cjs
#   - Este script levanta el servidor, hace peticiones de prueba y apaga el servidor.
#   - Sale con código 0 si todo es correcto, y con código 1 si hay algún fallo.
#   - El resultado se guarda en logs/verificacion_local.txt

# 7. Probar el recorrido manual en el navegador
#   Abrir http://localhost:8080 y, sin cerrar el servidor:
#   (a) Recorrido B02: crear solicitud → aprobar → entregar → devolver.
#   (b) Caso de error B03: intentar solicitar con fechas en conflicto.

# 8. Detener el servidor (se detiene automáticamente después de 5 min, o presiona Ctrl+C).
```

## Comandos de build / serve / verificar (recopilados)

| Comando | Qué hace | Salida esperada |
|---|---|---|
| `node scripts/build_local.cjs` | Construye `dist/` copiando `prototipo/ReCircula_Campus_Prototipo_v3.html` como `dist/index.html` y ejecuta verificaciones. | Código 0 y `dist/index.html` + `dist/VERSION.txt`. Código 1 si falla alguna verificación. |
| `node scripts/serve_local.cjs` | Sirve `dist/` en `http://localhost:8080` (configurable con `PORT`). | Servidor activo, logs en consola y `logs/serve_local.log`. |
| `node scripts/verificar_local.cjs` | Levanta el servidor, prueba GET `/` y GET `/ruta-inexistente`, compara SHA256, guarda resultado. | Código 0 y `logs/verificacion_local.txt` con "OK". Código 1 si falla alguna comprobación. |

## Versión servida (datos reales de la ejecución)

El último build exitoso dejó los siguientes datos Grabados:

- **Commit:** `50d4fd2e86d10f090c41eefb653dc559c0df2357`
- **SHA256 de `dist/index.html`:** `34ab8e44e76bdd4e3ea2c24b64eaf03f691ce6f1ae702651038dd700e3c975aa`
- **Fecha:** `2026-11-28`

Estos datos quedan registrados en `dist/VERSION.txt` y fueron verificados por `scripts/verificar_local.cjs`.

## Qué es real y qué no (tabla de estado)

| Elemento | Real / Local | Comentario |
|---|---|---|
| `dist/` generado | Sí | Copia exacta del workflow `build` de `deploy-firebase.yml`, pero sin Firebase. |
| Servidor en `localhost:8080` | Sí | Node http nativo, sin dependencias externas. |
| URL pública de Firebase | **No** | No se ha desplegado ni se crearon recursos en Google Cloud. |
| Acceso remoto a la app | **No** | La app solo está en localhost; para verla fuera de la máquina se necesitaría túnel (ngrok, etc.), fuera del alcance de esta práctica. |
| Pruebas Node (V3/V2/R01) | Sí | Ejecutadas localmente; 30/30, 15/15, 1/1 respectivamente. |
| Evidencias en `evidencias/despliegue_local/` | Sí | `VERSION.txt`, `serve_local.log`, `verificacion_local.txt` quedan ahí para el historial. |

## Cómo volver a una versión estable

Si en algún momento el build o el servidor presentan problemas, el procedimiento de recuperación es:

1. **Ver el historial de commits:**
   ```bash
   git log --oneline
   ```
   Se muestra el orden de los commits; el último build verde tendrá el SHA más reciente.

2. **Revertir a un commit conocido estable:**
   ```bash
   git revert <commit-del-problema>
   ```
   Esto crea un nuevo commit que deshace los cambios del problema y mantiene el historial limpio.

3. **Reconstruir y verificar después del revert:**
   ```bash
   node scripts/build_local.cjs     # vuelve a crear dist/ con el código revertido
   node scripts/verificar_local.cjs   # comprueba que todo sigue correcto
   ```

4. **Reiniciar el servidor:**
   ```bash
   node scripts/serve_local.cjs
   ```

5. **Abrir PR con CI verde y fusionar solo con autorización:**
   Una vez verificado localmente, se puede abrir un Pull Request hacia `feature/devops-ci` o `main`. El ciclo Rojo → Verde ya fue demostrado en los PRs #11 y #12 (commit `6511cbc` revertido por `04c0225`), lo que valida que el procedimiento de revert + build + verify es el camino correcto para integrar cambios seguros.

> **Nota sobre secretos:** La vía local **no usa** ningún secreto, clave JSON ni credenciales de Google Cloud. Los únicos valores que se manejan son variables de entorno portales (`PORT`), completamente opcionales. Para el despliegue real en Firebase serían necesarios `FIREBASE_PROJECT_ID` (variable de GitHub) y `GCP_WORKLOAD_IDENTITY_PROVIDER` / `GCP_SERVICE_ACCOUNT` (secretos de GitHub), los cuales **no** se incluyen en este entorno local reproducible.

## Referencia al ciclo Rojo → Verde del PR #12

- **PR #12** introdujo un cambio intencional que provocaba fallos en `R01` y `P18` (estado Rojo en GitHub Actions, run `46088647642`).
- Se realizó un **revert** (`04c0225`) que restauró la guarda original de `entregar()`.
- Después del revert, la suite de pruebas en GitHub Actions quedó **VERDE** (run `46089813291`).
- Este procedimiento (cambio → test → revert → test) es idéntico al flujo que aquí se documenta: `build_local` + `verificar_local` + ejecución de pruebas locales antes de proponer un PR.

---
*Fin de la documentación de despliegue local reproducible.*
## Hashes del archivo

**sha256_blob_lf** (hash de referencia): Es el hash del contenido del prototipo con saltos de línea Unix (`\n`). Este es el valor que coincide con el del **Informe DevOps**, la **matriz de evidencias** y las ejecuciones de **GitHub Actions** CI. Se obtiene reemplazando `\r\n` (CRLF) por `\n` (LF) en el contenido original. Es el valor que aparece en `dist/VERSION.txt` como `sha256_blob_lf`.

**sha256_archivo_disco** (hash local): Es el SHA256 de `dist/index.html` tal cual se escribe en disco, con los saltos de línea que usa Windows (`\r\n`, por la configuración `core.autocrlf=true`). Este valor se refleja en el campo `sha256_archivo_disco` de `VERSION.txt`.

**¿Por qué difieren?** La configuración `core.autocrlf=true` en Windows hace que Git transforme los saltos de línea al hacer checkout (deja `\r\n` en el archivo de trabajo) pero los guarde internamente en el blob con LF. Por eso el mismo fichero tiene dos hashes distintos dependiendo de si se considera el contenido lógico (LF) o el archivo físico en disco.

Ambos hashes son válidos; el de referencia para comparar con el informe y CI es el **LF**, y el de disco es el que se obtiene leyendo el archivo bytes a bytes.
