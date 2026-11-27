# ReCircula Campus — Unidad 4
**Módulo 1 | Alcance, historias y reglas de negocio**

Modelado Ágil de Software · IS-505 · 2026-2 · Proyecto 2
Equipo: Aragundi Martínez Nilo; Castro Zambrano Jorge; Lago Santana Matthew; Macias Toala Brithany.

## 1. Alcance y recorrido de valor
ReCircula Campus facilita el préstamo y la reparación de tecnología estudiantil. Busca aprovechar recursos universitarios que permanecen sin uso, evitar conflictos de fechas y conservar la trazabilidad de solicitudes, devoluciones y averías. El solicitante encuentra y solicita recursos; el propietario administra la aprobación, entrega y devolución; y el coordinador gestiona excepciones, mantenimiento y reparaciones.

El portafolio se concentra en cinco historias del backlog vigente: US-03, US-04, US-05, US-06 y US-12. Las demás historias conservan su lugar en el plan general; la selección no reemplaza las seis historias del MVP (US-01 a US-06). US-12 pertenece al incremento 2 y representa el cambio de requisito. Se excluyen los pagos reales, la entrega a domicilio y la integración con sistemas académicos, según la planificación.

**Recorrido principal:** consultar catálogo y fechas → solicitar recurso → validar disponibilidad → aprobar solicitud → registrar entrega → registrar devolución. Resultado: solicitud Devuelta y recurso Disponible cuando no presenta averías ni mantenimiento aplicable.

**Excepciones:** si dos solicitudes coinciden, solo una puede confirmarse; la otra se rechaza por conflicto. Si se programa mantenimiento, las solicitudes pendientes o aprobadas afectadas se conservan como Requiere reasignación. El préstamo activo no se interrumpe automáticamente.

## 2. Glosario del dominio
- Recurso: artículo tecnológico que puede prestarse, con categoría y estado.
- Solicitud: registro de un préstamo solicitado, asociado a un recurso, usuario y fechas.
- Disponibilidad: posibilidad de reservar un recurso según su estado y las fechas solicitadas.
- Solapamiento: coincidencia entre dos intervalos de fechas que comparten al menos un día.
- Préstamo: uso del recurso tras la aprobación y registro de entrega.
- Mantenimiento: retiro temporal de un recurso durante un intervalo definido.
- Reasignación: conservación de solicitudes afectadas para ofrecerles nuevamente una opción de préstamo.
- Avería y orden de reparación: reporte de un daño y registro de su tratamiento, respectivamente.
- Bitácora: historial de transiciones con entidad, estado anterior, estado nuevo, responsable y fecha.

Fuente de las secciones 1–2: planificación del equipo, secciones 1–3 y 7; UML de clases y estados V2.

## 3. Historias seleccionadas y criterios de aceptación
Los criterios se presentan con identificadores de trazabilidad añadidos (CA). Se conserva el contenido del backlog; cuando se requiere una precisión, se identifica expresamente como propuesta. Los criterios constituyen resultados esperados, no pruebas aprobadas.

### US-03 — Consultar catálogo y disponibilidad
Como solicitante, quiero consultar el catálogo filtrando por categoría y fechas, para encontrar rápido un recurso que pueda usar. | Must · 3 puntos · Incremento 1.
- CA03.1. Dado un catálogo con distintas categorías, cuando se filtra por Calculadoras, entonces solo aparecen recursos de esa categoría.
- CA03.2. Dado un recurso Averiado, En reparación o En mantenimiento, cuando se consulta el catálogo, entonces no aparece como disponible. Tras el cambio, el mantenimiento debe impedir disponibilidad en el rango afectado.
- CA03.3. Dado un préstamo aprobado en un intervalo, cuando se filtra por fechas superpuestas, entonces el recurso no figura como disponible.

### US-04 — Solicitar préstamo
Como solicitante, quiero solicitar un recurso indicando fecha de inicio y fin, para reservarlo sin conflictos con otras personas. | Must · 8 puntos · Incremento 1.
- CA04.1. Dado un recurso libre inicialmente, cuando se intentan confirmar dos solicitudes superpuestas (días 11–13 y 10–11), entonces solo una queda confirmada y la otra se rechaza.
- CA04.2. Dado un recurso Averiado, cuando se intenta crear o confirmar una solicitud, entonces el sistema rechaza la operación.
- CA04.3. Dado un formulario de solicitud, cuando la fecha final es anterior a la inicial o se introduce una fecha pasada, entonces se rechaza la solicitud.
- CA04.4. Dada una solicitud aprobada que termina el día 10, cuando otra empieza el día 11, entonces ambas pueden confirmarse sin conflicto.
- CA04.5 (cambio US-12; redacción operacional propuesta a partir de la tabla 9). Dado un mantenimiento programado, cuando se solicita un intervalo que lo solapa, entonces no se permite reservar el recurso en esas fechas.

### US-05 — Aprobar o rechazar solicitudes
Como propietario, quiero aprobar o rechazar solicitudes pendientes, para controlar quién usa mi recurso. | Must · 5 puntos · Incremento 1.
- CA05.1. Dada una solicitud Pendiente, cuando el propietario la aprueba, entonces pasa a Aprobada y se bloquean sus fechas.
- CA05.2. Dada una solicitud Pendiente, cuando el propietario la rechaza con un motivo obligatorio, entonces pasa a Rechazada y se liberan las fechas que no estén ocupadas por otras reservas.
- CA05.3. Dada una solicitud Rechazada, cuando se intenta aprobarla directamente, entonces se bloquea esa transición.

Fuente: planificación, tabla 3 (p. 6) y tabla 9 (pp. 13–14).

## 3. Historias seleccionadas (continuación)
### US-06 — Registrar devolución
Como propietario o coordinador, quiero registrar la devolución con fecha real, para que el recurso vuelva a estar disponible. | Must · 3 puntos · Incremento 1.
- CA06.1. Dado un préstamo activo En préstamo, cuando se registra la devolución, entonces la solicitud pasa a Devuelta y el recurso recupera el estado Disponible. El criterio original debe precisarse con las excepciones del UML V2: una avería conserva el bloqueo y un mantenimiento aplicable impide la disponibilidad.
- CA06.2. Dada una devolución cuya fecha real supera la fecha límite pactada, cuando se registra la devolución, entonces se calculan y almacenan los días de retraso. Se interpreta «entrega» del texto original como devolución, por coherencia con la historia; confirmar con el equipo.
- CA06.3. Dada una solicitud que no está En préstamo, cuando se intenta registrar su devolución, entonces se rechaza la operación.

### US-12 — Retiro temporal por mantenimiento (cambio)
Como coordinador, quiero retirar temporalmente un recurso por mantenimiento indicando un rango de fechas, para repararlo sin perder las solicitudes existentes. | Must · 5 puntos · Incremento 2.
- CA12.1. Dadas solicitudes Pendientes o Aprobadas dentro del rango de mantenimiento, cuando el coordinador retira el recurso, entonces conservan su identificador y pasan a Requiere reasignación sin eliminarse.
- CA12.2. Dado un recurso retirado por mantenimiento durante un intervalo, cuando un solicitante consulta el catálogo o intenta reservarlo en esas fechas, entonces no aparece disponible ni admite solicitudes.
- CA12.3. Dado un recurso cuyo mantenimiento ha finalizado, cuando se marca nuevamente como Disponible, entonces las solicitudes afectadas se reofrecen respetando su orden cronológico original.
- CA12.4. Dado un recurso actualmente En préstamo, cuando el coordinador registra un mantenimiento, entonces se programa para iniciar después de la fecha de devolución.

## 4. Cambio de alcance y requisitos de calidad
El cambio oficial añade US-12 al incremento 2 (11 → 12 historias; 51 → 56 puntos), eleva US-09 de Should a Must y modifica US-03 y US-04 para considerar el mantenimiento. El MVP inicialmente planificado mantiene las seis historias y 25 puntos. La evidencia del cambio se completará con las versiones de modelos, código y pruebas en los módulos siguientes.

Se mantienen los requisitos de calidad del plan: NFR-01, integridad bajo concurrencia (100 ejecuciones paralelas de pares de confirmaciones, con exactamente una confirmación por iteración); NFR-02, trazabilidad de transiciones; NFR-03, catálogo en menos de 2 segundos con 500 recursos. Son objetivos de comprobación, no resultados acreditados por el HTML.

Fuente: planificación, tabla 3 (p. 7), tabla 4 (p. 8), tablas 8–9 (pp. 13–14); estados_v2.mmd.

## 5. Reglas de negocio
- RN-01 | Roles. El solicitante solicita; el propietario aprueba, rechaza y entrega sus recursos; el propietario o coordinador registra devoluciones; el coordinador gestiona mantenimiento y reparación. (US-01, US-05, US-06, US-08, US-12).
- RN-02 | Fechas. Inicio y fin obligatorios; fin no anterior a inicio; inicio no pasado. Los intervalos son inclusivos: 10–11 y 11–13 coinciden, pero fin 10 e inicio 11 no. (US-04).
- RN-03 | Disponibilidad. Impedir reservas de recursos averiados, en reparación o retirados; considerar reservas confirmadas y mantenimiento en el rango consultado. (US-03, US-04, US-08, US-12; UML V2).
- RN-04 | Confirmación. Una solicitud nueva queda Pendiente. Solo una solicitud pendiente puede aprobarse o rechazarse; el rechazo exige motivo. Revalidar antes de confirmar. No pueden coexistir confirmaciones superpuestas. (US-04, US-05; secuencia V2).
- RN-05 | Entrega. Solo una solicitud Aprobada puede pasar a En préstamo, y el recurso debe estar Disponible para la entrega. (UML de estados V2).
- RN-06 | Devolución. Solo se devuelve un préstamo activo. Registrar fecha real, calcular retraso no negativo y marcar Devuelta. Conservar el bloqueo por avería o mantenimiento cuando corresponda. (US-06; UML de estados V2).
- RN-07 | Averías. Un recurso Disponible o En préstamo puede reportarse como Averiado; la descripción tiene mínimo diez caracteres. No se reporta desde En mantenimiento. Una reparación exitosa devuelve disponibilidad; una no reparable conduce a Retirado. (US-07, US-08; UML V2).
- RN-08 | Mantenimiento. Conservar ID de solicitudes pendientes/aprobadas afectadas; pasar a Requiere reasignación; impedir reservas incompatibles; reofrecer por orden cronológico al finalizar. Si existe préstamo activo, iniciar después de la devolución. (US-12).
- RN-09 | Auditoría. Registrar cada transición con entidad, estados anterior/nuevo, responsable y fecha. (NFR-02; RegistroBitacora, UML V2).

## 6. Puntos de control para los módulos siguientes
- Confirmar las precisiones CA03.2, CA04.5 y CA06.1–2. El backlog inicial ya menciona mantenimiento en CA03.2, aunque la tabla 9 lo presenta como incorporación posterior; conservar esa discrepancia en el registro de cambio hasta acordar la versión base.
- Alinear el estado Diagnosticada exigido por US-08 con la enumeración EstadoOrden del UML V2, que no lo contiene.
- Verificar entrega tras avería, comprobación de mantenimiento al aprobar, reoferta cronológica, fecha real de devolución y auditoría. El HTML V2 no demuestra por sí solo todos estos criterios ni la concurrencia de una API real.
- Mantener los identificadores de historias y criterios en BPMN, C4, matriz, pruebas y tablero. No declarar ningún criterio aprobado sin evidencia de ejecución.

**Fuentes internas:** ReCircula_Campus_Planificacion_Agil_APA.docx, secciones 1–7 y anexo D; clases_v2.mmd; estados_v2.mmd; secuencia_v2.mmd; ReCircula_Campus_Prototipo_v2.html. Documento de trabajo para revisión humana del equipo; la consolidación del portafolio se realizará al completar los módulos restantes.
