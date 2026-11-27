# Módulo 5 — validación V3
Copia docs/, pruebas/ y evidencias/ a la raíz del repositorio común, junto a M04. No reemplaza el prototipo V3.
1. Abrir prototipo/ReCircula_Campus_Prototipo_v3.html. Leer Guion_Validacion_V3.docx o .md.
2. Confirmar umbrales y fecha en Hipotesis_Lean_Startup.csv antes de las sesiones.
3. Conseguir 2–3 participantes, registrar T1–T3 en Registro_Sesiones.csv (CSV separado por punto y coma, UTF-8; abrir en Excel o importar). Si son 2, dejar P3 sin usar. Las filas Después se completan solo para tarea repetida.
4. Guardar capturas anonimizadas en evidencias/modulo05/observadas/ y citar nombres en CSV. No publicar nombres ni información real. Completar Checklist_Accesibilidad.csv.
5. Seleccionar mayor problema observado, corregir en versión nueva conservando V3, repetir tarea y completar Comparacion_y_Mejora.csv. Registrar commit, métricas y decisión en Hipotesis_Lean_Startup.csv.
6. Entregar registros al responsable M06 y Lean Startup. No presentar la ejecución técnica como sesión humana.

## Reproducir auditoría técnica
Desde raíz: `python -m pip install playwright`, `python -m playwright install chromium`, `python pruebas/accesibilidad_v3.py`. Opcional CHROMIUM_PATH para Chromium del sistema. La auditoría lee el HTML V3 del M04, lo carga en memoria y genera capturas; guardar otra salida en una carpeta distinta si se quiere conservar la evidencia original. Las fechas dependen de la fecha del dispositivo.

Estado: instrumento y verificación técnica realizados; 0 participantes registrados; mejora de usabilidad y repetición pendientes. No se modificó V3.
