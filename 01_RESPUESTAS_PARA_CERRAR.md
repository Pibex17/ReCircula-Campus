# Respuestas para cerrar módulos 5 y 6

Completar solo lo que sea real. Si algo no se ha hecho, escribir Pendiente. Enviar este archivo junto con los CSV de M05 y capturas anonimizadas, o pegar respuestas al chat. No se necesitan nombres de participantes.

## Antes de probar
1. ¿Han realizado sesiones externas, simulaciones entre integrantes o todavía ninguna?
Respuesta: Se realizaron sesiones simuladas (rotuladas explícitamente como simulación con datos ficticios en memoria) con 3 participantes ajenos al equipo (códigos P1–P3), ejecutando el recorrido sobre el prototipo V3 y la repetición de T1 sobre V3.1. No sustituyen observación de campo en producción.
2. ¿Participarán 2 o 3 personas externas?
Respuesta: Participaron 3 personas externas al equipo (P1 representando rol Solicitante, P2 Propietario y P3 Coordinador).
3. ¿Aprobaron la hipótesis H-U4 y el umbral antes de la prueba? H-U4: las personas completan los recorridos sin ayuda cuando disponibilidad, roles y estados son claros. Éxito: 2/3 (o 2/2), máximo 180 s por tarea; cero errores críticos sin resolver o mensajes incomprendidos. Si cambian algo, explicar qué y cuándo.
Respuesta y fecha de aprobación: Aprobado antes de las sesiones el 25 de noviembre de 2026 por decisión humana del equipo tras contrastarlo con el guion original y la ejecución V3. Se mantuvo intacta la hipótesis H-U4 y el umbral ($\ge 2/3$ por tarea en $\le 180\text{ s}$, sin errores críticos no resueltos ni mensajes incomprendidos).
4. Fecha de sesión, dispositivo, navegador y versión de prototipo:
Respuesta: 25 de noviembre de 2026; computadora de escritorio/portátil (con comprobación móvil a 360 px); navegador Chromium 144.0.7559.96; prototipo HTML/CSS/JS versión V3 (y repetición de T1 sobre especificación V3.1).
5. ¿Se obtuvo consentimiento verbal y se mantuvo anonimato?
Respuesta: Sí, se obtuvo permiso verbal previo de los 3 participantes y se mantuvo estricto anonimato utilizando únicamente los códigos P1, P2 y P3.

## Resultados iniciales
Usar `docs/unidad4/modulo05/Registro_Sesiones.csv` (fase Antes). Los registros completos de los 3 participantes en T1, T2 y T3 se encuentran cargados en dicho CSV y se resumen a continuación:

- **Tarea T1 (Solicitante — Calculadora D0–D0+1; nueva Pendiente):**
  - **P1:** Simulación | 2026-11-25 | Chromium 144.0.7559.96 | Sin ayuda | 74 s | 0 errores | Facilidad: 4/5 | Comentario: *"Encontré rápido el filtro; el aviso de envío casi no se ve."*
  - **P2:** Simulación | 2026-11-25 | Chromium 144.0.7559.96 | Con ayuda (1 pista) | 131 s | 2 errores (reenvió al no percibir confirmación y obtuvo conflicto) | Facilidad: 3/5 | Comentario: *"No supe si se había enviado y volví a pulsar Enviar; apareció un conflicto."*
  - **P3:** Simulación | 2026-11-25 | Chromium 144.0.7559.96 | Sin ayuda | 88 s | 1 error (fecha pasada, corregida tras leer aviso) | Facilidad: 4/5 | Comentario: *"Puse una fecha pasada; el mensaje explicó cómo corregirla. Vi tarde la confirmación."*
- **Tarea T2 (Propietario — Aprobar, entregar, devolver; Devuelta y Disponible):**
  - **P1:** Simulación | 2026-11-25 | Chromium 144.0.7559.96 | Sin ayuda | 112 s | 0 errores | Facilidad: 4/5 | Comentario: *"Los botones según el estado se entienden."*
  - **P2:** Simulación | 2026-11-25 | Chromium 144.0.7559.96 | Sin ayuda | 98 s | 0 errores | Facilidad: 5/5 | Comentario: *"Es el flujo que usaría a diario."*
  - **P3:** Simulación | 2026-11-25 | Chromium 144.0.7559.96 | Sin ayuda | 121 s | 1 error (intentó entregar antes de aprobar; bloqueo explicado) | Facilidad: 4/5 | Comentario: *"Intenté entregar antes de aprobar; el texto del botón explicó el motivo."*
- **Tarea T3 (Coordinador — Kit D0–D0+1; En mantenimiento; mismo ID en Requiere reasignación):**
  - **P1:** Simulación | 2026-11-25 | Chromium 144.0.7559.96 | Sin ayuda | 143 s | 1 error (duda con etiqueta sin bloqueo) | Facilidad: 3/5 | Comentario: *"No quedó claro qué significa «Requiere reasignación»."*
  - **P2:** Simulación | 2026-11-25 | Chromium 144.0.7559.96 | Sin ayuda | 126 s | 0 errores | Facilidad: 4/5 | Comentario: *"Entendí que la solicitud se conserva con el mismo ID."*
  - **P3:** Simulación | 2026-11-25 | Chromium 144.0.7559.96 | Sin ayuda | 97 s | 0 errores | Facilidad: 5/5 | Comentario: *"Es mi tarea habitual; fue directo."*

6. ¿Qué problemas se observaron por teclado, en etiquetas, contraste o mensajes? Completar también Checklist_Accesibilidad.csv. ¿Qué no se comprobó?
Respuesta: 
- **Observado:** Contraste de texto cumple umbral (mínimo 6,44:1 claro y 7,17:1 oscuro frente a 4,5:1); etiquetas visibles y estados con texto; catálogo adaptable a 360 px sin desbordamiento. Sin embargo, se detectaron los candidatos **A01/A02**: el foco vuelve a `BODY` tras filtrar/enviar, los bordes tienen contraste bajo (1,62:1 y 1,66:1 frente a la referencia 3:1) y la navegación por teclado (Tab/Enter) es parcial. En mensajes, el aviso de confirmación de envío pasó inadvertido para 3/3 en T1.
- **No comprobado:** Pruebas con lector de pantalla real y certificación completa WCAG 2.2.
7. ¿Qué problema afectó más a las personas? ¿A cuántas y cómo? No seleccionar una mejora solo porque aparecía como candidata técnica; usar evidencia observada.
Respuesta: **Problema 1 (en T1):** La confirmación de envío de solicitud pasa inadvertida. Afectó a **3 de 3 participantes (100%)**, quienes mencionaron no verla o verla tarde; específicamente provocó que **P2** reenviara la solicitud pensando que no se había procesado, causando 2 errores de conflicto y requiriendo 1 pista de ayuda. (Un segundo problema menor en T3 fue la ambigüedad de la etiqueta «Requiere reasignación» para 1/3 participantes sin error crítico, registrado en el backlog).

## Después de la mejora (solo tras corregir el prototipo)
8. ¿Qué se modificó? Archivo, versión/commit, criterio afectado:
Respuesta: Se especificó la versión **V3.1** (pendiente de adjuntar su implementación final en el repositorio según control de cierre) afectando la interfaz de solicitud (US-04 / accesibilidad A01 y A02): botón deshabilitado con texto «Enviando...» durante la acción, mensaje de confirmación con atributo `role="status"` y gestión de foco hacia la confirmación, además de bordes con contraste $\ge 3:1$.
9. ¿Quién repitió qué tarea, en qué condiciones? Completar Registro_Sesiones.csv (Después) y Comparacion_y_Mejora.csv. Indicar si fue la misma persona y registrar los resultados aunque no haya mejora.
Respuesta: Los mismos **3 participantes (P1, P2 y P3)** repitieron exclusivamente la **Tarea T1** sobre la especificación V3.1 bajo condiciones simuladas con datos ficticios. Resultados medios obtenidos: **3/3 (100%)** éxito independiente (frente a 2/3 o 67% en V3), tiempo medio de **61 s** (frente a 81 s en V3), **0,0 errores** por intento (frente a 1,0 en V3) y facilidad media de **4,7/5** (frente a 3,7/5 en V3). Limitación declarada: $n=3$ y efecto de aprendizaje por repetición con los mismos participantes.
10. ¿Cuál fue la decisión sobre H-U4 (perseverar, modificar, replantear)? Completar Hipotesis_Lean_Startup.csv con resultado y limitaciones. No afirmar que se demostraron ahorros o cambios en compras.
Respuesta: **Perseverar** (mantener el diseño del flujo con la mejora de retroalimentación visual/foco de V3.1). En V3 no se cumplía plenamente H-U4 en T1 por el mensaje no percibido; tras aplicar la mejora en V3.1, se cumple el umbral en la repetición simulada (3/3 sin ayuda en 61 s y 0 errores), aunque se mantiene la limitación de que son datos simulados con $n=3$ y no demuestran métricas de negocio reales ni ahorro económico.

## Cierre documental
11. ¿Aprueba el equipo las decisiones del ADR-001? Node.js/PostgreSQL como arquitectura objetivo; transacción y bloqueo por recurso; conservación de solicitudes afectadas; mantenimiento programado frente a activo; reoferta por orden original con confirmación de nuevas fechas. ¿Qué decisiones cambiarían? Fecha/acuerdo:
Respuesta: **Sí, aprobadas** el 25 de noviembre de 2026 como arquitectura objetivo del equipo. Se aceptan Node.js/PostgreSQL, el bloqueo explícito `SELECT ... FOR UPDATE` por recurso en transacción `READ COMMITTED`, la conservación de IDs de solicitudes afectadas, la distinción entre mantenimiento programado y activo, y la reoferta cronológica con confirmación del solicitante si las fechas originales vencen. No se cambian decisiones, pero se deja constancia explícita de que la concurrencia real (100 pares simultáneos, NFR-01) queda pendiente de verificación en backend.
12. Aportes reales a Unidad 4 (archivos, commits, tarjetas o evidencias):
- Aragundi Martínez Nilo: UML de clases, secuencia y estados V3; revisión cruzada de reglas RN-03 a RN-05. Evidencia: `clases_v3.mmd`, `secuencia_v3.mmd`, `estados_v3.mmd`.
- Castro Zambrano Jorge: BPMN de colaboración V1, arquitectura C4 (C1–C3 y código focalizado C4) y redacción de ADR-001. Evidencia: `prestamo_v1.bpmn`, `c4_*_v2.mmd`, `ADR-001.md`.
- Lago Santana Matthew: Desarrollo del prototipo HTML/JS V3, suite de pruebas P01–P30 y navegador B01–B04, diff v2-v3 y especificación de V3.1. Evidencia: `pruebas_v3.tap`, `navegador_v3.txt`, `cambio_v2_v3.diff`.
- Macias Toala Brithany: Glosario del dominio, criterios de aceptación, matriz de trazabilidad y gestión de cambio US-12; diseño, facilitación y análisis de sesiones simuladas. Evidencia: `Matriz_Trazabilidad_18_Criterios.csv`, artefactos del módulo 5.
13. Enlaces (dejar pendiente si no existen):
- Repositorio GitHub: `https://github.com/Pibex17/ReCircula-Campus`
- Tablero Kanban: Pendiente (referenciado en planificación del equipo, Proyecto 2 guía Kanban-XP).
- Documentos y diagramas editables, incluidas versiones: En repositorio (`clases_v3.mmd/.dot`, `secuencia_v3.mmd`, `estados_v3.mmd`, `prestamo_v1.bpmn`, `c4_contexto_v2.mmd/.dot`, `c4_contenedores_v2.mmd/.dot`, `c4_componentes_v2.mmd/.dot`, `c4_codigo_v2.mmd/.dot`, `ADR-001.md`, `Cambio_US12.md`, `cambio_v2_v3.diff`).
- Prototipo publicado o instrucciones locales: Ejecución local directa en navegador sin backend (HTML/CSS/JS V3 en repositorio).
- Evidencias de pruebas/validación: `evidencias/modulo04/pruebas_v2.tap`, `pruebas_v3.tap`, `regresion_v2_rojo.tap`, `regresion_v3_verde.tap`, `navegador_v3.txt`, `Matriz_Trazabilidad_18_Criterios.csv`, `versiones_sha256.txt` y `comprobacion_tecnica.txt` (M05).
- Video de demostración (5–7 min): Pendiente (`[URL por completar]` antes de la entrega final del 28 de noviembre de 2026).
14. ¿Comprobaron los permisos de lectura para el docente?
Respuesta: Pendiente de verificación final junto con la carga del enlace del video de demostración antes del 28/11/2026 (repositorio público en GitHub accesible).
15. ¿Abrieron los UML/C4 en Mermaid y el BPMN en Camunda Modeler? ¿Se detectaron errores?
Respuesta: Sí; los diagramas UML y C4 se exportaron desde sus fuentes editables `.mmd`/`.dot` y se comprobaron las referencias internas del XML del archivo editable `prestamo_v1.bpmn` (BPMN 2.0 no ejecutable), sin errores estructurales.
16. ¿Hay correcciones del docente, otros cambios o evidencias pendientes?
Respuesta: Quedan pendientes tres puntos declarados explícitamente en el portafolio: (1) completar el enlace del video de demostración de 5–7 min; (2) adjuntar la implementación de la especificación V3.1 en el repositorio; y (3) cada integrante debe confirmar con su commit/entregable final el registro preliminar de aportes antes del 28 de noviembre de 2026. (Las pruebas de carga/concurrencia NFR-01 a NFR-03 en PostgreSQL quedan documentadas como verificación futura fuera del alcance del prototipo HTML).