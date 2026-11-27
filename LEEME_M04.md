# Módulo 4 — ReCircula Campus

Copia las carpetas `prototipo/`, `pruebas/`, `evidencias/` y `docs/` a la raíz del repositorio común. No borres M01–M03 ni el HTML original. No subas datos reales.

## Abrir y ejecutar
- Abre `prototipo/ReCircula_Campus_Prototipo_v3.html` en Chrome/Edge o sirve el directorio con `python -m http.server 8000` y abre `http://localhost:8000/prototipo/ReCircula_Campus_Prototipo_v3.html`. No necesita backend ni dependencias para funcionar.
- El rol Coordinador muestra un reloj de simulación. Para entregar, la fecha de prueba debe caer en el intervalo aprobado. Para mantenimiento futuro, avanza a su fecha de inicio y, para finalizar, al día posterior a su fin. Reiniciar restablece los datos y fecha; recargar pierde datos.
- Node.js 22 (sin npm install) desde la raíz:

```bash
node --test pruebas/historicas/v2.test.cjs
node --test pruebas/dominio_v3.test.cjs
PROTOTIPO_VERSION=v2 node --test pruebas/regresion_entrega.cjs  # falla esperada
node --test pruebas/regresion_entrega.cjs                     # pasa
```

En PowerShell usa `$env:PROTOTIPO_VERSION='v2'` y luego `Remove-Item Env:PROTOTIPO_VERSION` antes de probar V3. No ejecutes la regresión roja como parte del CI verde.

## Comprobación opcional de navegador
Instala Playwright para Python y Chromium (`python -m pip install playwright`; `python -m playwright install chromium`) y ejecuta `python pruebas/navegador_v3.py`. Si usas Chromium del sistema, define `CHROMIUM_PATH` con su ruta. La prueba carga el HTML completo en el navegador (no necesita servidor). Genera capturas y salida; no es una prueba con participantes.

## Archivos
- `prototipo/`: V2 original y V3 revisada.
- `pruebas/`: original recuperado en `historicas/pruebas_originales.txt`, suite V2 con ruta ajustada, suite V3, regresión R01 y comprobación Chromium.
- `evidencias/modulo04/`: logs TAP, registro de navegador, capturas, hashes SHA-256 y parche.
- `docs/unidad4/modulo04/`: Word para integrar al portafolio; Markdown y matriz CSV con 18 criterios; registro de cambio US-12.

## Pendientes
No se ha implementado ni probado una API o base de datos real. Los resultados son de un prototipo autónomo. El guion y los participantes de M05 deben comprobarse en sesiones reales. La nueva fecha sugerida en la reoferta y el resto de precisiones son propuestas para aprobación del equipo.
