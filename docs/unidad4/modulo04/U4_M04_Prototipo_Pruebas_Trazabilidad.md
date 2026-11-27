# ReCircula Campus — Unidad 4
**Módulo 4 | Prototipo, pruebas y trazabilidad**

El módulo implementa y comprueba el recorrido seleccionado en M01. Se conserva el HTML V2 sin sobrescribirlo; la V3 ejecuta reglas en JavaScript con datos ficticios en memoria. Se mantienen los modelos de diseño objetivo de M02 y M03: no se afirma implementación de Node.js, PostgreSQL ni transacciones SQL.

## 1. Cambios implementados
La V3 revalida estado, fechas y préstamo activo al entregar; comprueba mantenimiento al aprobar; conserva averías al devolver, registra fecha real y retraso, y añade diagnóstico previo a reparación. La bitácora registra entidad, estados, responsable y fecha. Se restringen acciones según roles simulados. El coordinador puede avanzar la fecha de prueba sin alterar el reloj del equipo. El intervalo de mantenimiento es inclusivo; si existe préstamo activo, se ajusta al día siguiente de la devolución prevista y se reajusta ante retraso. Las solicitudes afectadas conservan ID y orden de creación; al terminar se reofrecen como Pendiente, sin aprobación automática. Si sus fechas vencieron, la V3 propone nuevas fechas conservando la duración y el intervalo original; esta decisión requiere aprobación humana y confirmación futura del solicitante.

## 2. Cinco trazas para el portafolio
| Historia / criterio | Modelo / elemento | Implementación V3 | Prueba | Resultado |
|---|---|---|---|---|
| US-03 / CA03.1–3 | Recurso; estados V3; C3 | vCat, busy, maint | P15,16,20,30 | Aprobada local |
| US-04 / CA04.1–5 | Solicitud; validador; secuencia V3; ADR | solicitar, aprobar, overlap | P01–04,14,17,20,27; B03 | Aprobada local; concurrencia pendiente |
| US-05 / CA05.1–3 | SolicitudService; secuencia; BPMN | aprobar, rechazar | P01,02,05,06; B02 | Aprobada local |
| US-06 / CA06.1–3 | Solicitud; estados V3 | devolver, diff, sync | P07–09,11,22,23; B02 | Aprobada local |
| US-12 / CA12.1–4 | Mantenimiento; estados; C3; ADR | mant, affected, fin-mant | P13,14,19–22,30; B04 | Aprobada local |

## 3. Matriz detallada (18 criterios)
| Historia | Criterio | Descripción verificable | Modelo / elemento | Implementación V3 | Prueba | Resultado | Límite |
|---|---|---|---|---|---|---|---|
| US-03 | CA03.1 | Filtrar solo Calculadoras | Recurso; C3 RecursoService | vCat(), filtrar() | P15 | Aprobada en prototipo | Datos ficticios; no prueba backend |
| US-03 | CA03.2 | Recurso dañado, en reparación, retirado o mantenimiento incompatible no disponible | EstadoRecurso; Mantenimiento; UML estados V3 | bad(), unavailable(), maint(), vCat() | P16, P20, P30 | Aprobada en prototipo | Datos ficticios; no prueba backend |
| US-03 | CA03.3 | Reserva aprobada superpuesta no disponible | ValidadorDisponibilidad; UML secuencia V3 | busy(), vCat() | P16 | Aprobada en prototipo | Datos ficticios; no prueba backend |
| US-04 | CA04.1 | Solo una confirmación de solicitudes superpuestas | Solicitud; UML secuencia V3; ADR-001 | busy(), aprobar() | P01, B03 | Aprobada en prototipo | Secuencial; NFR-01 no verificado |
| US-04 | CA04.2 | Crear o confirmar con recurso averiado se bloquea | EstadoRecurso; UML estados V3 | bad(), solicitar(), aprobar() | P03, P17 | Aprobada en prototipo | Datos ficticios; no prueba backend |
| US-04 | CA04.3 | Rechazar fechas pasadas o invertidas | Solicitud; UML secuencia V3 | solicitar() | P04 | Aprobada en prototipo | Datos ficticios; no prueba backend |
| US-04 | CA04.4 | Reservas contiguas sin coincidencia se confirman | ValidadorDisponibilidad; ADR-001 | overlap(), busy(), aprobar() | P02 | Aprobada en prototipo | Datos ficticios; no prueba backend |
| US-04 | CA04.5 | Bloquear intervalo incompatible con mantenimiento | Mantenimiento; UML secuencia V3 | maint(), solicitar(), aprobar() | P14, P20, P27 | Aprobada en prototipo | Datos ficticios; no prueba backend |
| US-05 | CA05.1 | Aprobar pendiente y bloquear fechas | SolicitudService; BPMN; UML secuencia V3 | aprobar(), busy() | P01, P02, B02 | Aprobada en prototipo | Datos ficticios; no prueba backend |
| US-05 | CA05.2 | Rechazo requiere motivo; libera intervalo propio | Solicitud; BPMN | rechazar(), busy() | P05 | Aprobada en prototipo | Datos ficticios; no prueba backend |
| US-05 | CA05.3 | Rechazada no pasa directamente a Aprobada | EstadoSolicitud; UML secuencia V3 | aprobar() | P06 | Aprobada en prototipo | Datos ficticios; no prueba backend |
| US-06 | CA06.1 | Devolución normal libera; avería conserva bloqueo | UML estados V3; SolicitudService | devolver(), change(), sync() | P07, P11, P22, B02 | Aprobada en prototipo | Datos ficticios; no prueba backend |
| US-06 | CA06.2 | Guardar fecha real y calcular retraso | Solicitud.fechaDevolucionReal, diasRetraso | devolver(), diff() | P09, P23 | Aprobada en prototipo | Datos ficticios; no prueba backend |
| US-06 | CA06.3 | Solo devolver préstamo activo | Solicitud; UML estados V3 | devolver() | P08 | Aprobada en prototipo | Datos ficticios; no prueba backend |
| US-12 | CA12.1 | Conservar IDs de pendientes/aprobadas afectadas | Mantenimiento; EstadoSolicitud; C3 MantenimientoService | mant(), affected() | P13, P19, B04 | Aprobada en prototipo | Datos ficticios; no prueba backend |
| US-12 | CA12.2 | No ofrecer ni admitir solicitudes en rango afectado | Mantenimiento; ValidadorDisponibilidad | maint(), unavailable(), vCat(), solicitar() | P14, P20, P30 | Aprobada en prototipo | Datos ficticios; no prueba backend |
| US-12 | CA12.3 | Reofertar en orden original al finalizar | Solicitud.creadaEn; UML estados V3 | fin-mant, sort(), reoferta | P13, P21, B04 | Aprobada en prototipo | Datos ficticios; no prueba backend |
| US-12 | CA12.4 | Programar después de devolución; retraso reajusta | UML estados V3; ADR-001 | mant(), shiftMaintenance(), sync() | P22 | Aprobada en prototipo | Datos ficticios; no prueba backend |

## 4. Cambio US-12: antes y después
| Vista | Antes | Después |
|---|---|---|
| Alcance | 11 historias, 51 puntos; mantenimiento no formalizado como US-12 | 12 historias, 56 puntos; US-12 (Must, 5 puntos), US-09 Must |
| Catálogo / solicitud | Plan inicial ambiguo: CA03.2 ya menciona mantenimiento | US-03/04 consideran el intervalo; fechas fuera de rango permitidas |
| Prototipo V2 → V3 | V2 activa mantenimiento futuro inmediatamente; reoferta sin orden explícito | V3 separa programado/activo, conserva IDs, reoferta cronológica y reajusta por retraso |
| Modelos | UML V1/V2 de origen; C4 V1 | UML V3 y C4 V2 (M02/M03); BPMN V1 ya incorpora excepción; ADR-001 propuesto |
| Pruebas | Suite V2: 15/15; R01 falla | Suite V3: 30/30; R01 pasa; B04 comprueba US-12 en navegador |

## 5. Resultados y límites
V2 15/15; V3 30/30; R01 V2 0/1 y V3 1/1; navegador B01–B04 4/4, 0 errores JavaScript. Registros TAP y capturas en evidencias/modulo04.

Las 30 pruebas P01–P30 ejecutan el script real de V3 en Node.js con DOM simulado. P01 demuestra conflicto secuencial, no simultaneidad de conexiones. Las 4 comprobaciones B01–B04 operan formularios reales en Chromium con Playwright mediante carga del HTML en memoria (file:// bloqueado en este entorno). No son sesiones con personas. R01 es una reproducción retrospectiva: la misma aserción falla en V2 y pasa en V3, no constituye por sí sola un ciclo TDD histórico ni CI. Las pruebas P01–P15 derivan de la suite original; se ajustaron las fechas de entrega, el diagnóstico y el momento de mantenimiento para representar las nuevas reglas. P16–P30 son nuevas. NFR-01 (100 pares concurrentes SQL), NFR-02 integral y persistente y NFR-03 (500 registros) quedan pendientes. No se acredita US-01 autenticación/propiedad real, US-02 publicación, US-09 cola de espera general, US-10 panel ni US-11 avisos. La reoferta es una simulación de US-12, no una cola completa US-09; solo se mantiene un mantenimiento por recurso. Los IDs son numéricos en el HTML, no UUID. La bitácora no es persistente.

## 6. Próximo módulo y revisión humana
M05: adaptar el guion T2 para usar fechas que incluyan hoy (o avanzar con el coordinador antes de la entrega); T3 debe verificar primero mantenimiento programado y Requiere reasignación, luego avanzar a F1 para confirmar En mantenimiento. No confundir la comprobación B04 automatizada con observación de participantes. Registrar los resultados reales y una mejora posterior. Conservar esta V3 como base antes de esa mejora.

La IA ayudó a modificar código y preparar pruebas; se contrastó con M01–M03 y se ejecutaron las pruebas. El equipo debe revisar y aprobar las precisiones de fechas, reoferta y ADR; no se registra una aprobación humana no realizada.

Fuentes internas: Planificación ágil del equipo, tablas 3, 4, 8, 9 y anexo D; M01 CA03–CA12 y RN-01–09; M02 UML V3 y BPMN V1; M03 C4 V2 y ADR-001; HTML V2; suite original recuperada.
