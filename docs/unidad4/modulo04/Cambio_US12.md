# Cambio US-12 — control de versiones

| Vista | Antes | Después |
|---|---|---|
| Alcance | 11 historias, 51 puntos; mantenimiento no formalizado como US-12 | 12 historias, 56 puntos; US-12 (Must, 5 puntos), US-09 Must |
| Catálogo / solicitud | Plan inicial ambiguo: CA03.2 ya menciona mantenimiento | US-03/04 consideran el intervalo; fechas fuera de rango permitidas |
| Prototipo V2 → V3 | V2 activa mantenimiento futuro inmediatamente; reoferta sin orden explícito | V3 separa programado/activo, conserva IDs, reoferta cronológica y reajusta por retraso |
| Modelos | UML V1/V2 de origen; C4 V1 | UML V3 y C4 V2 (M02/M03); BPMN V1 ya incorpora excepción; ADR-001 propuesto |
| Pruebas | Suite V2: 15/15; R01 falla | Suite V3: 30/30; R01 pasa; B04 comprueba US-12 en navegador |

La V3 revalida estado, fechas y préstamo activo al entregar; comprueba mantenimiento al aprobar; conserva averías al devolver, registra fecha real y retraso, y añade diagnóstico previo a reparación. La bitácora registra entidad, estados, responsable y fecha. Se restringen acciones según roles simulados. El coordinador puede avanzar la fecha de prueba sin alterar el reloj del equipo. El intervalo de mantenimiento es inclusivo; si existe préstamo activo, se ajusta al día siguiente de la devolución prevista y se reajusta ante retraso. Las solicitudes afectadas conservan ID y orden de creación; al terminar se reofrecen como Pendiente, sin aprobación automática. Si sus fechas vencieron, la V3 propone nuevas fechas conservando la duración y el intervalo original; esta decisión requiere aprobación humana y confirmación futura del solicitante.

Fuentes internas: Planificación ágil del equipo, tablas 3, 4, 8, 9 y anexo D; M01 CA03–CA12 y RN-01–09; M02 UML V3 y BPMN V1; M03 C4 V2 y ADR-001; HTML V2; suite original recuperada.

La tabla 9 dice que el mantenimiento fue incorporado a US-03 después del cambio, pero el criterio inicial ya lo menciona. Se conserva esta discrepancia y se propone aclarar el alcance por intervalo. No se inventa BPMN anterior al cambio ni C4 de una versión no recibida. No requiere cambiar C1: actores y sistema no cambian. C2 conserva contenedores; C3 y C4 V2 detallan mantenimiento y consulta de intervalos. La lista de espera US-09 general no se considera implementada.
