# Guion de validación V3 — Unidad 4, módulo 5

## 1. Propósito y protocolo previo

ReCircula Campus · Modelado Ágil de Software · IS-505 · Unidad 4.4. Instrumento actualizado para el prototipo V3. Equipo: Aragundi Martínez Nilo, Castro Zambrano Jorge, Lago Santana Matthew y Macias Toala Brithany.

Estado al preparar el instrumento: 0 participantes observados; los resultados humanos y el antes/después de usabilidad están pendientes. Las comprobaciones de navegador se registran aparte y no cuentan como participantes.

### Hipótesis operativa para Lean Startup

H-U4: si la disponibilidad, las acciones de cada rol y las transiciones se comunican claramente, los usuarios podrán completar el recorrido de préstamo y el mantenimiento sin ayuda. Es una hipótesis de usabilidad preliminar, no una demostración de sustitución de compras (H1 de Unidad 2) ni de confianza o devoluciones reales (H2).

| Indicador | Umbral previo propuesto |
| --- | --- |
| Éxito por tarea | Al menos 2/3 sin ayuda en ≤180 s; si solo hay 2 participantes, 2/2. |
| Errores y mensajes | Ningún error crítico sin resolver ni mensaje de error incomprendido. |
| Facilidad (1–5) | Registrar por tarea; indicador descriptivo, sin umbral obligatorio. |

Decisión previa: perseverar en el recorrido si cumple ambos umbrales; modificar si no los cumple o se detecta un problema crítico; descartar/replantear la hipótesis de usabilidad solo si la evidencia lo justifica. El equipo debe confirmar y fechar estos umbrales antes de la primera sesión.

### Preparación y ética

Seleccionar 2 o 3 personas ajenas al equipo; asignar códigos P1–P3. Cada una representa los tres roles, no se requieren credenciales ni datos personales. Pedir permiso verbal para registrar comentarios y capturas sin rostros. Un facilitador lee las consignas y un observador cronometra. Usar el mismo navegador, dispositivo y versión; anotar las condiciones.

Antes de cada participante, abrir V3 y pulsar Reiniciar datos de prueba. Seleccionar Solicitante (Ana) y Catálogo. Anotar D0, la fecha de simulación visible, y D1 = D0 + 1 día calendario. La reserva de ejemplo #1 ocupa D0+2 a D0+4: no usar ese rango. No recargar durante una tarea.

## 2. Tres tareas observables

Leer únicamente las consignas al participante. La preparación y los criterios de éxito son para el facilitador. Limitar cada tarea a 180 segundos. Ayudar solo si lo pide; registrar la ayuda y no clasificar como éxito independiente.

### T1 · Solicitante — US-03 y US-04

Consigna: «Necesitas una calculadora científica desde [D0] hasta [D1]. Encuentra una disponible y envía la solicitud». Preparación: datos reiniciados, Ana, catálogo. Éxito: nueva solicitud de la calculadora en Pendiente, con fechas correctas e ID distinto de #1. Registrar ID.

### T2 · Propietario — US-05 y US-06

Consigna: «Aprueba la solicitud pendiente de la calculadora, registra la entrega y después su devolución». Preparación: seleccionar Propietario y Solicitudes; usar la solicitud de T1 si está pendiente. Si T1 falló, crearla fuera del cronómetro y anotarlo. La fecha simulada sigue siendo D0, dentro del intervalo aprobado. Éxito: solicitud Devuelta, fecha real D0, retraso 0 y recurso Disponible (verificar en Recursos y averías).

### T3 · Coordinador — US-12

Consigna: «El kit Arduino necesita mantenimiento desde [D0] hasta [D1]. Retíralo temporalmente y comprueba que su solicitud existente no se pierde». Preparación fuera del cronómetro: con Ana, solicitar el kit D0–D1; con Propietario, aprobarlo; anotar su ID. Cambiar a Coordinador, Recursos y averías. Éxito: kit En mantenimiento y el mismo ID en Requiere reasignación. No reiniciar entre preparación y tarea.

Extensión técnica (no puntuar como cuarta tarea): avanzar la fecha de prueba a D0+2, finalizar mantenimiento y verificar que el mismo ID vuelve a Pendiente con Reoferta #1. Para mantenimiento futuro, el estado activo solo aparece al alcanzar su fecha inicial. Reiniciar antes de la siguiente sesión.

### Preguntas de cierre

«¿Qué esperabas que ocurriera?», «¿Qué te confundió?», «¿Qué mensaje no entendiste?». Pedir facilidad de 1 (muy difícil) a 5 (muy fácil) por tarea. Registrar citas textuales sin datos identificatorios. Si se hace una simulación interna, marcarla Simulación y excluirla de las métricas de participantes.

## 3. Registro, análisis y nueva comprobación

Completar Registro_Sesiones.csv: una fila por participante, tarea y fase. Finalización: Sin ayuda, Con ayuda, No finaliza. Tiempo desde el fin de la consigna hasta éxito o corte de 180 s. Registrar errores observables (acciones fallidas o desviaciones), comentarios, facilidad y evidencia. No usar cero para datos desconocidos.

| Tarea | Resultado observado | Problema | Mejora | Nueva comprobación |
| --- | --- | --- | --- | --- |
| T1 | Pendiente | Pendiente | Pendiente | Pendiente |
| T2 | Pendiente | Pendiente | Pendiente | Pendiente |
| T3 | Pendiente | Pendiente | Pendiente | Pendiente |

### Cálculo y comparación

Éxito independiente = finalizaciones sin ayuda dentro del límite / intentos observados × 100. Tiempo medio = suma de tiempos de los que finalizan / número de finalizaciones (informar n; separar no finalizados). Errores por intento = suma de errores / intentos observados. Facilidad media = suma de puntuaciones válidas / número de respuestas válidas.

Priorizar problemas por número de personas afectadas y gravedad: crítico impide completar o causa estado incorrecto; alto exige ayuda o repite errores; menor ocasiona demora. Registrar la decisión, modificación concreta, archivo, versión/commit y criterio afectado. No cambiar V3 antes de registrar la línea base.

Repetir solo la tarea afectada con condiciones equivalentes, preferentemente con los mismos participantes e indicar posible aprendizaje. Si se usa otra persona, señalarlo y no atribuir causalidad. Comparar tasas con denominadores y tiempos de finalización comparables. Si no mejora, consignarlo.

| Indicador | Antes V3 | Después V3.x |
| --- | --- | --- |
| Éxitos independientes / intentos | Pendiente | Pendiente |
| Tiempo medio, n de finalizados | Pendiente | Pendiente |
| Errores por intento | Pendiente | Pendiente |
| Facilidad media, n | Pendiente | Pendiente |

Para Lean Startup: reutilizar el registro observado, la tabla de hipótesis–métrica–umbral–resultado–decisión y la comparación. Con 2–3 personas se obtienen indicios descriptivos, no inferencia estadística ni evidencia de ahorro monetario.

## 4. Comprobación técnica y límites

Ejecución independiente en Chromium 144.0.7559.96, 25/11/2026, HTML V3 cargado en memoria. Script y salida reproducible incluidos. T1, T2 y T3 alcanzaron sus estados esperados mediante automatización, no mediante personas.

| Comprobación | Resultado técnico |
| --- | --- |
| Etiquetas | Sin campos visibles sin etiqueta en las vistas muestreadas. |
| Teclado y foco | Tab/Enter alcanzan filtros y activan controles; foco vuelve a BODY tras filtrar y enviar. Fechas introducidas por automatización: recorrido solo teclado pendiente. |
| Contraste textual | Mínimo medido 6,44:1 en claro y 7,17:1 en oscuro (pares muestreados). |
| Bordes de campos | 1,62:1 claro y 1,66:1 oscuro frente a superficie: mejorar señal visual. |
| Estados y errores | Estados con texto; error por fechas vacías indica acción y tiene role=alert. |
| Vista móvil | 360 px de viewport y 360 px de documento en catálogo inicial. |

Referencia técnica WCAG 2.2: 4,5:1 para texto normal y 3:1 para indicadores visuales necesarios de controles (SC 1.4.3 y 1.4.11). No es una auditoría completa ni una certificación de conformidad. Falta comprobar teclado exclusivamente, lector de pantalla y otras vistas/anchos.

Candidatos técnicos: A01 restaurar foco lógico al reconstruir vistas; A02 aumentar contraste de bordes de campos. No se ha modificado V3 ni se ha seleccionado un mayor problema observado por participantes. Tras las sesiones, priorizar la mejora real y repetir la tarea. Mantener evidencia técnica separada.

Fuentes: Guion de validación del prototipo · ReCircula Campus, pp. 1–4; Planificación Ágil, pp. 2–3 y 13; prototipo V3 y M04. W3C, WCAG 2.2: https://www.w3.org/TR/WCAG22/ . Uso de IA: se propuso adaptar fechas y métricas; se contrastaron con el código y ejecución. Decisión humana y aplicación del guion pendientes.
