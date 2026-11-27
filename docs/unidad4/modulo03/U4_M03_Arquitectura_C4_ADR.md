# ReCircula Campus — Unidad 4
**Módulo 3 | Arquitectura C4 y decisión ADR-001**  
Modelado Ágil de Software · IS-505 · 2026-2 · Proyecto 2  
Equipo: Aragundi Martínez Nilo; Castro Zambrano Jorge; Lago Santana Matthew; Macias Toala Brithany.

## 1. Contexto y contenedores (C1 y C2)
Los cuatro niveles C4 V2 refinan los archivos C4 originales del equipo. La arquitectura objetivo mantiene los tres roles y el sistema ReCircula Campus. C1 representa las interacciones: el solicitante consulta y solicita; el propietario publica, aprueba, entrega y recibe devoluciones; el coordinador gestiona excepciones, mantenimiento y reparación. No se agregan servicios externos no previstos. La devolución física no equivale al registro digital, que corresponde al propietario o coordinador según US-06.

C2 amplía el sistema en aplicación web SPA (HTML/JavaScript), API REST (Node.js) y base de datos (PostgreSQL). Los usuarios usan la SPA; esta llama a la API mediante JSON/HTTPS; la API aplica autorización y reglas de negocio, y consulta/persiste mediante SQL y transacciones. Los contenedores son unidades de arquitectura, no necesariamente contenedores Docker. Se conserva la elección tecnológica de los diagramas originales.

**Distinción esencial:** el prototipo V2 recibido es un HTML autónomo con datos ficticios en arreglos JavaScript, selector de rol y operaciones en memoria. No se comprobó una API Node.js, autenticación de servidor, PostgreSQL ni despliegue HTTPS. C1–C4 describen la arquitectura objetivo; C4 no documenta código de backend existente.

Figuras: `modelos/c4/c4_contexto_v2.png` y `c4_contenedores_v2.png` (editables `.mmd` y `.dot`, vectores `.svg`).

## 2. Componentes y vista de código (C3 y C4)
C3 amplía exclusivamente la API REST. Control de roles verifica identidad y permisos; SolicitudController canaliza creación, aprobación, rechazo, entrega y devolución hacia SolicitudService. MantenimientoController delega programación, inicio efectivo y finalización a MantenimientoService. RecursoController dirige catálogo/publicación a RecursoService y averías/órdenes a ReparacionService. Estas rutas de componentes son propuestas de diseño, no endpoints implementados verificados.

ValidadorDisponibilidad clasifica conflictos de reserva y mantenimiento. MantenimientoService coordina con SolicitudService la conservación de IDs y reoferta cronológica (US-12), usando la misma transacción cuando corresponde. BitacoraService registra cambios; Repositorios agrupa acceso SQL y unidad de trabajo. El catálogo consulta disponibilidad y el registro de cada transición se persiste con su responsable. El almacenamiento es un contenedor externo a la API, no un componente interno.

C4 amplía SolicitudService y sus colaboradores inmediatos: ValidadorDisponibilidad, UnidadDeTrabajo, RecursoRepository, SolicitudRepository, MantenimientoRepository, BitacoraService y BitacoraRepository. La unidad de trabajo mantiene una única conexión y transacción. El repositorio de recursos bloquea la fila; los demás repositorios leen o escriben dentro de esa unidad. Se conservan los métodos del UML V3 y se añade la infraestructura necesaria para materializar el ADR. La vista no pretende representar todas las clases del dominio.

Figuras: `modelos/c4/c4_componentes_v2.png` y `c4_codigo_v2.png` (editables `.mmd` y `.dot`, vectores `.svg`).

## 3. Consistencia y trazabilidad preliminar
| Historia / regla | C3 y C4 | Correspondencia UML V3 / BPMN |
|---|---|---|
| US-03 / RN-03 | RecursoService, ValidadorDisponibilidad | Recurso; búsqueda y validación |
| US-04 / RN-02, RN-04 | SolicitudService, ValidadorDisponibilidad, UnidadDeTrabajo | Solicitud; crear y revalidar fechas |
| US-05 / RN-04, RN-05 | SolicitudController, SolicitudService, repositorios | Aprobar/rechazar y registrar entrega; secuencia V3 |
| US-06 / RN-06 | SolicitudService, BitacoraService | Devolución; fecha real; guardas del estado |
| US-12 / RN-08 | MantenimientoController y Service, SolicitudService, repositorio de mantenimiento | Mantenimiento; REQUIERE_REASIGNACION; conservar IDs |
| NFR-01 / NFR-02 | UnidadDeTrabajo, Repositorios, BitacoraService | Bloqueo, COMMIT/ROLLBACK y RegistroBitacora |

## 4. Registro de cambios y decisión
V1 → V2: C1 conserva actores y corrige distribución y descripciones; C2 conserva tecnologías y muestra los tres roles; C3 añade rutas de catálogo, mantenimiento y reparación, auditoría y persistencia; C4 añade entrega, lectura del estado, clasificación de solape, unidad de trabajo y repositorio de bitácora. Las fuentes originales no se sobrescriben. Los modelos V2 ya incorporan US-12; no son evidencia de un backend desplegado.

ADR-001 propone una transacción con bloqueo por recurso para serializar confirmaciones y cambios de disponibilidad. El equipo debe aprobarla; la decisión y pruebas pendientes se detallan en `docs/adr/ADR-001.md`. El prototipo debe alinearse en M04 (incluidas guardas de entrega, mantenimiento futuro, fecha real y orden de reoferta); las pruebas de concurrencia requieren un backend con almacenamiento compartido. El guion T3 deberá ajustarse para no confundir programación con activación.

**Revisión crítica de IA:** propuesta asistida por IA; comprobación contra los C4 V1, M01, UML V3, BPMN de M02 y código HTML V2. Se retuvieron tecnologías y roles originales; se propusieron componentes auxiliares y el protocolo de bloqueo. Pendiente de decisión humana, ejecución y verificación de permisos. No se reportan resultados inventados.

**Fuentes:** planificación del equipo, M01, M02 y C4 V1; C4 Model, *Diagrams* (https://c4model.com/diagrams); PostgreSQL, *Explicit locking* y *Transaction isolation* (enlaces en ADR-001).
