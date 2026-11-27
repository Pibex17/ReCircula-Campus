# Unidad 4 — Módulo 2

Copiar las carpetas `docs/` y `modelos/` a la raíz del repositorio ReCircula-Campus. No reemplazar ni borrar los UML V1/V2.

- `docs/unidad4/modulo02/`: Word y Markdown con justificaciones y registro de cambios.
- `modelos/uml/`: tres UML V3 en `.mmd` (Mermaid), `.svg` (vector) y `.png` (imagen). `clases_v3.dot` es fuente Graphviz adicional para reproducir esa exportación.
- `modelos/bpmn/`: `prestamo_v1.bpmn` (BPMN 2.0 editable, abrir en Camunda Modeler o compatible), `.svg` y `.png`. Es la primera versión BPMN, alineada con UML V3.

Para insertar en Word o PDF, usar los PNG o SVG; conservar los editables en el repositorio. La exportación gráfica de UML se generó desde modelos equivalentes mediante Graphviz/SVG, no se ejecutó Mermaid CLI. El BPMN fue comprobado estructuralmente (24 nodos, 24 flujos de secuencia, 3 flujos de mensaje; referencias internas y pertenencia a pools); no se abrió en una herramienta BPMN ni se ejecutó un validador de esquema externo.

Revisar con el equipo las decisiones marcadas en la documentación. Los modelos representan arquitectura objetivo, no una API o una base de datos ya probadas. No se modificaron archivos originales.

```bash
git add docs/unidad4/modulo02 modelos/uml/clases_v3.* modelos/uml/estados_v3.* modelos/uml/secuencia_v3.* modelos/bpmn/prestamo_v1.*
git commit -m "docs: completar modelado UML y BPMN de unidad 4"
```
