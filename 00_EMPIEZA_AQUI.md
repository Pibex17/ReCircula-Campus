# ReCircula Campus — Unidad 4: guía de inicio y cierre

Paquete unificado de los módulos 1–6. Estado: portafolio integrado de revisión; todavía faltan observaciones humanas, mejora posterior, acuerdos y enlaces. No subir este ZIP a Moodle.

## 1. Abrir el proyecto (sin instalar nada)
1. Extraer el ZIP en una carpeta de tu computador. Entra en `ReCircula_Campus_Unidad4`.
2. Abre `prototipo/ReCircula_Campus_Prototipo_v3.html` con Chrome o Edge (doble clic). Es el prototipo que debes evaluar. V2 es histórica. No necesita Node, PostgreSQL, Azure, GitHub ni Internet para navegar.
3. Lee `docs/unidad4/modulo05/Guion_Validacion_V3.docx` antes de probar con personas. El PDF integrado de revisión está en `docs/unidad4/modulo06/ReCircula_Campus_Portafolio_U4.pdf`; usa el Word del mismo nombre para las correcciones finales.
4. Abre `01_RESPUESTAS_PARA_CERRAR.md` en un editor de texto, o copia sus preguntas al chat. Llena también los CSV del módulo 5 con observaciones reales. En Excel importa UTF-8 y separador punto y coma si las columnas no se separan automáticamente.

## 2. Pruebas automáticas (reproducibles; no sustituyen participantes)
En Windows, abre Git Bash dentro de la carpeta extraída (clic derecho > Open Git Bash here, si está disponible). Comprueba que `ls` muestra `docs`, `pruebas` y `prototipo`. Si no tienes Node.js, instala Node.js 22 desde https://nodejs.org/ y vuelve a abrir Git Bash. No hace falta npm install.

```bash
node -v
node --test pruebas/dominio_v3.test.cjs
node --test pruebas/historicas/v2.test.cjs
PROTOTIPO_VERSION=v2 node --test pruebas/regresion_entrega.cjs
node --test pruebas/regresion_entrega.cjs
```
Esperado: 30/30 V3, 15/15 V2, una prueba fallida en la regresión V2 (intencional), una aprobada en la regresión V3. El fallo es evidencia de comparación entre versiones; no es un error de instalación. Las pruebas se volvieron a ejecutar al reunir el paquete; sus registros nuevos están en `evidencias/verificacion_paquete/`.

Opcional: si prefieres abrir el prototipo mediante servidor local, instala Python 3 si no está disponible y ejecuta `python -m http.server 8000` (o `py -m http.server 8000` en Windows). Abre http://localhost:8000/prototipo/ReCircula_Campus_Prototipo_v3.html . Ctrl+C detiene el servidor.

### Comprobaciones de navegador opcionales
Estas ya se realizaron en los módulos 4 y 5. Si deseas repetirlas, conserva primero las capturas originales: los scripts escriben en las mismas rutas de evidencias. Ejecuta desde la raíz, preferentemente en una copia del proyecto. Si `python` no funciona, usa `py` en Windows.

```bash
python -m pip install playwright
python -m playwright install chromium
python pruebas/navegador_v3.py
python pruebas/accesibilidad_v3.py
```
Los scripts no requieren servidor. Las salidas originales están en `evidencias/modulo04` y `evidencias/modulo05`. No es necesario repetir esta automatización para registrar sesiones humanas.

## 3. Validación real (obligatoria para cerrar M05)
- Confirmar hipótesis, umbrales y fecha ANTES de iniciar. Preferiblemente 3 personas ajenas al equipo (mínimo 2); identificarlas P1–P3. Pedir permiso verbal para registrar comentarios y capturas anónimas. Un facilitador lee la consigna y otro cronometra; no enseñar dónde pulsar. Máximo 180 segundos por tarea, registrar ayuda si se solicita.
- Para cada participante, reiniciar datos. D0 = fecha visible del prototipo; D1 = día siguiente. La reserva semilla #1 ocupa D0+2 a D0+4. Usar D0–D1 para las tareas. No recargar durante la sesión.

| Tarea | Preparación del facilitador (fuera del cronómetro) | Consigna | Éxito esperado |
|---|---|---|---|
| T1 | Solicitante (Ana), catálogo, datos reiniciados | Necesitas una calculadora científica desde D0 hasta D1. Encuentra una disponible y envía la solicitud. | Nueva solicitud Pendiente, fechas correctas, ID distinto de #1. |
| T2 | Cambiar a Propietario, Solicitudes. Si T1 falló, preparar una pendiente y anotarlo. | Aprueba la solicitud pendiente de la calculadora, registra la entrega y después su devolución. | Devuelta, fecha real D0, retraso 0 y calculadora Disponible. |
| T3 | Con Ana solicitar el Kit Arduino D0–D1; con Propietario aprobarlo. Anotar ID; cambiar a Coordinador, Recursos y averías. | El kit Arduino necesita mantenimiento desde D0 hasta D1. Retíralo temporalmente y comprueba que su solicitud existente no se pierde. | Kit En mantenimiento; mismo ID en Requiere reasignación. |

- Registrar en `Registro_Sesiones.csv`: resultado (sin ayuda/con ayuda/no finaliza), segundos, errores, ayuda, comentario textual, facilidad 1–5, ID, fecha y evidencia. No rellenar números desconocidos con cero. Guardar capturas sin rostros, nombres ni datos personales en `evidencias/modulo05/observadas/`. Si solo hay pruebas internas, marcarlas Simulación, no contarlas como participantes externos.
- Completar `Checklist_Accesibilidad.csv`: etiquetas, estados con texto, contraste, recorrido por teclado y foco. Los problemas técnicos ya detectados son pérdida de foco y bordes con bajo contraste; no afirmar que los participantes los observaron si no ocurrió.
- Enviar los registros iniciales y respuestas de `01_RESPUESTAS_PARA_CERRAR.md` para decidir la mejora. Conservar V3 como línea base. Tras elegir y aplicar la corrección en V3.x, repetir la tarea afectada y llenar las filas Después y `Comparacion_y_Mejora.csv`; identificar versión y si se usó la misma persona. Actualizar `Hipotesis_Lean_Startup.csv` con resultados y decisión. No inventar comparación si no se repitió.

## 4. Módulo 6: cierre y entrega
1. Confirmar decisiones del ADR, aportes reales de los cuatro integrantes y enlaces. Revisar los editables en https://mermaid.live/ y Camunda Modeler. Los PNG/SVG y DOT también están incluidos. No hay backend ni concurrencia real SQL comprobada.
2. Incorporar resultados y mejora en página 14, y aportes y enlaces en página 15 del Word integrado. Reexportar el PDF, revisar que conserve aproximadamente 10–15 páginas legibles y pese hasta 10 MB. No cambiar estado a cerrado antes de hacerlo.
3. Grabar la demostración usando `docs/unidad4/modulo06/Guion_Demostracion_6min.md` (6 min 20 s planificados). Compartir URL con permiso de lectura.
4. Si ya tienen repositorio GitHub común, copiar las carpetas a ese repositorio respetando su estrategia de ramas. No crear otro repositorio ni ejecutar git init si ya existe. Revisar `git status`; agregar únicamente archivos del proyecto, sin datos privados ni secretos. Hacer commit y push en la rama acordada y revisión entre pares. Los archivos en `originales/pruebas` son históricos; no ejecutar el .crdownload ni usar pp.json como configuración portable.
5. Cada integrante sube el PDF actualizado y su aporte individual con los enlaces en Texto en línea de https://aulavirtualmoodle.uleam.edu.ec/mod/assign/view.php?id=576439 . Fecha límite según consigna: 28/11/2026 a las 23:59 Ecuador continental. El ZIP es para trabajo, no el archivo a entregar.

## 5. Dónde está cada cosa
- `docs/unidad4/modulo01` — alcance y 18 criterios.
- `docs/unidad4/modulo02`, `modelos/uml`, `modelos/bpmn` — UML V3, BPMN y justificaciones.
- `docs/unidad4/modulo03`, `modelos/c4`, `docs/adr` — C4 V2 y ADR-001 propuesto.
- `docs/unidad4/modulo04`, `prototipo`, `pruebas`, `evidencias/modulo04` — V2/V3, pruebas, matriz y cambio US-12.
- `docs/unidad4/modulo05`, `evidencias/modulo05` — guion, instrumentos y comprobación técnica.
- `docs/unidad4/modulo06` — portafolio Word/PDF, demostración e instrucciones Moodle.
- `originales` — documentos de partida, UML y C4 anteriores, V1 y material histórico. No reemplazar los archivos actuales con estos.
- `LEEME_M02.md` a `LEEME_M05.md` — instrucciones de cada módulo.

La planificación original se incluye como referencia de Unidad 2; el paquete no completa las entregas separadas de Kanban, DevOps ni Lean Startup.
