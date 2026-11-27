# ReCircula Campus — Unidad 4
**Módulo 2 | Modelado UML y BPMN**
Modelado Ágil de Software · IS-505 · 2026-2 · Proyecto 2
Equipo: Aragundi Martínez Nilo; Castro Zambrano Jorge; Lago Santana Matthew; Macias Toala Brithany.

## 1. Alcance y modelo estructural

El módulo 2 modela el recorrido de consulta, solicitud, aprobación, entrega y devolución, con el cambio de mantenimiento (US-12). Los UML V3 parten de los editables V2 del equipo. El BPMN V1 es nuevo y ya incorpora el cambio. Los diagramas describen el diseño objetivo; no certifican la implementación del backend ni la ejecución de pruebas.

### UML de clases — Figura 1

Usuario representa a los tres roles. Recurso conserva estado, categoría y disponibilidad. Solicitud administra su ciclo de vida y fechas; creadaEn permite conservar el orden original de reoferta, y fechaDevolucionReal permite calcular el retraso. ReporteAveria identifica el incidente y OrdenReparacion controla su tratamiento. Mantenimiento representa intervalos planificados, no un préstamo. RegistroBitacora identifica entidad, estados, fecha y responsable.

Las asociaciones 1 a 0..* representan que cada recurso pertenece a un propietario y puede recibir múltiples solicitudes, reportes y mantenimientos; cada solicitud tiene un solicitante y un recurso. Un reporte puede originar cero o una orden; cada orden se asocia a un reporte. Cada registro de bitácora tiene un responsable. El autor del reporte también queda relacionado con Usuario.

SolicitudService coordina creación, aprobación, rechazo, entrega y devolución; ValidadorDisponibilidad consulta reservas confirmadas y mantenimiento. Se conserva haySolape y se propone clasificarSolape para distinguir RESERVA, MANTENIMIENTO y NINGUNO (priorizar mantenimiento si ambos coinciden). La enumeración EstadoOrden añade DIAGNOSTICADA, conforme a US-08. UUID y los tipos de fechas son propuestas de diseño, no tipos comprobados del HTML.

### Correspondencia con los criterios

US-03 y US-04: Recurso, Solicitud y ValidadorDisponibilidad; US-05 y US-06: Solicitud y SolicitudService; US-12: Mantenimiento, creadaEn y REQUIERE_REASIGNACION; NFR-02: RegistroBitacora. Se conserva el resto del dominio como contexto de apoyo.

Archivos: modelos/uml/clases_v3.mmd, clases_v3.svg, clases_v3.png; clases_v3.dot es fuente adicional de la exportación gráfica.

## 2. Modelos de comportamiento

### UML de secuencia — Figura 2

Primera fase: el solicitante indica fechas; el servicio comprueba rol, fechas, estado y disponibilidad. Si la petición no cumple, responde con error sin crear registro. Si cumple, crea una solicitud Pendiente y registra la operación. La segunda fase solo se inicia para una solicitud existente.

Para aprobar, el propietario solicita la operación; el servicio inicia una transacción, bloquea la fila del recurso y relee estado y propietario. El validador consulta reservas y mantenimientos dentro de la misma transacción. Si el rol no está autorizado, la solicitud dejó de estar pendiente o el recurso está averiado, en reparación o retirado, se revierte sin aprobar. Si existe mantenimiento incompatible y la solicitud aún está pendiente, se conserva como Requiere reasignación; ante reserva superpuesta, se rechaza con motivo. Sin conflicto se confirma. Cada cambio persistente se registra con bitácora y COMMIT. El código 403 corresponde a falta de autorización; 409 a conflicto o estado incompatible; 422 a fechas inválidas.

El bloqueo y revalidación corresponden a RN-04, CA04.1–5, CA05.1–3 y NFR-01. Para garantizar la concurrencia, las escrituras de aprobación y mantenimiento deben respetar el mismo bloqueo por recurso. Este es un requisito del diseño objetivo, que debe verificarse en módulos 3 y 4.

### UML de estados — Figura 3

El ciclo de Recurso contiene Disponible, En préstamo, Averiado, En reparación, En mantenimiento y Retirado. La entrega exige una solicitud Aprobada y un recurso libre. Una devolución sana termina el préstamo; una devolución averiada conserva Averiado. La orden de reparación puede diagnosticarse antes de iniciar reparación; se propone impedir iniciar la reparación mientras exista préstamo activo. Una reparación no viable conduce a Retirado, estado terminal.

US-12 distingue programar de iniciar mantenimiento: programar un intervalo futuro no cambia el estado físico actual; al llegar la fecha efectiva, sin préstamo activo, comienza En mantenimiento. Si el recurso está prestado, se programa después de la devolución prevista y se reajusta si la devolución real se retrasa. Las solicitudes afectadas conservan su ID y se reofrecen en orden original al finalizar. Esta precisión evita bloquear fechas no afectadas y requiere ajustar el prototipo y el guion T3.

Archivos: modelos/uml/secuencia_v3.mmd y estados_v3.mmd, con sus exportaciones SVG y PNG.

## 3. Modelo BPMN y control de cambios

### BPMN de colaboración — Figura 4

El BPMN utiliza dos participantes (pools): Solicitante y ReCircula Campus, que incluye al sistema y propietario. El primero busca, envía una solicitud y recibe el resultado. El segundo recibe el mensaje, valida, crea la solicitud, permite revisión del propietario, revalida en transacción y notifica el resultado. Si la entrega es válida, registra entrega y devolución; si no, informa el bloqueo. El pool solicitante finaliza al recibir la decisión; el intercambio físico no se modela como mensaje digital.

Los eventos iniciales y finales delimitan los procesos; las compuertas exclusivas separan las decisiones de validación, aprobación, confirmación y entrega. Una compuerta convergente reúne las rutas de excepción. Los flujos continuos conectan actividades del mismo participante; los discontinuos conectan mensajes entre pools. El rechazo no crea una solicitud si la validación inicial falla; para solicitudes existentes registra motivo o reasignación cuando corresponde. El archivo BPMN contiene documentación de las tareas y coordenadas del diagrama; es no ejecutable.

Archivos: modelos/bpmn/prestamo_v1.bpmn, prestamo_v1.svg y prestamo_v1.png. La excepción principal es el conflicto de fechas o mantenimiento. El ciclo de mantenimiento se detalla en UML de estados y clases, no como un proceso BPMN independiente.

### Registro de modificaciones y validación pendiente

V2 → V3: clases: tipos, fecha de creación/devolución, autor, auditoría, servicio, clasificador y Diagnosticada; secuencia: validación inicial, relectura, clasificación y cierre transaccional; estados: guardas de entrega y devolución, distinción entre programar e iniciar mantenimiento. BPMN V1: primera versión recibida/generada, posterior a US-12; no se inventa una versión histórica.

Pendientes para revisión humana: confirmar reglas de mantenimiento futuro, reprogramación por retraso y guardas de reparación; contrastar con C4 y ADR (módulo 3); comprobar comportamiento, cobertura y bitácora (módulo 4); ajustar T3 y validar con participantes (módulo 5). Las exportaciones PNG se generaron a partir de los SVG; se verificó estructura y referencias BPMN, no conformidad completa con un validador BPMN externo ni apertura en Mermaid/Camunda.

Fuentes internas: ReCircula_Campus_Planificacion_Agil_APA.docx, tablas 3–4 y 8–9; U4_M01_Alcance_y_Requisitos.md, CA y RN; clases_v2.mmd, secuencia_v2.mmd, estados_v2.mmd; ReCircula_Campus_Prototipo_v2.html. Propuesta de modelado asistida por IA, pendiente de aceptación humana; no equivale a evidencia de ejecución.

