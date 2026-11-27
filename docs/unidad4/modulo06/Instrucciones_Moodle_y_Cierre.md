# Unidad 4 — Cierre y entrega en Moodle
**Estado: versión integrada pendiente de cierre humano.** Fecha de cierre según la consigna: 28/11/2026, 23:59 (Ecuador continental).

## 1. Guardar los archivos
Desde la raíz del repositorio común, crear `docs/unidad4/modulo06/` y guardar en ella `ReCircula_Campus_Portafolio_U4.docx`, `ReCircula_Campus_Portafolio_U4.pdf`, `Guion_Demostracion_6min.md` e `Instrucciones_Moodle_y_Cierre.md`. El ZIP del módulo 6 contiene esos cuatro archivos con su ruta. Mantener M01–M05, `modelos/uml/`, `modelos/bpmn/`, `modelos/c4/`, `docs/adr/`, `prototipo/`, `pruebas/` y `evidencias/`. Conservar los modelos originales V1/V2 y el prototipo V2, sin sobrescribirlos. No subir registros con nombres o datos reales de participantes.

## 2. Cerrar las evidencias pendientes ANTES de subir
- [ ] Aprobar y fechar la hipótesis H-U4, umbrales y decisiones propuestas (ADR-001, guardas y reoferta de fechas). Si hay cambios, actualizar los artefactos afectados y probarlos.
- [ ] Ejecutar las tres tareas del guion V3 con dos o tres participantes, registrar resultados reales en `docs/unidad4/modulo05/Registro_Sesiones.csv` y evidencias anónimas en `evidencias/modulo05/observadas/`.
- [ ] Identificar el mayor problema observado, corregirlo en nueva versión V3.x, documentar cambio y repetir la tarea afectada. Conservar V3 como línea base; no inventar comparaciones. Llenar `Comparacion_y_Mejora.csv` e `Hipotesis_Lean_Startup.csv`. Actualizar matriz si la mejora afecta criterios y reejecutar pruebas.
- [ ] Actualizar página 14 del Word (observaciones, problema, mejora, nueva comprobación y cuatro indicadores antes/después). Si alguna sesión no se pudo hacer, declarar explícitamente la ausencia; no contar simulaciones como participantes.
- [ ] Verificar editables en Mermaid Live Editor y Camunda Modeler; revisar C4, legibilidad y BPMN en la herramienta. No afirmar certificación especializada si no se hizo.
- [ ] Confirmar aportes individuales en página 15: cada integrante escribe qué hizo realmente y enlaza commit, tarjeta o archivo que lo demuestre. Los aportes de Unidad 2 no acreditan por sí solos Unidad 4.
- [ ] Completar URL del repositorio, editables (incluidas versiones), prototipo/instrucciones y demo 5–7 minutos. Probar permisos con una cuenta autorizada del docente o un acceso de lectura equivalente.
- [ ] Exportar nuevamente desde Word a PDF, revisar todas las páginas (incluyendo tamaños apaisados A3/A4 de los diagramas), comprobar extensión orientativa y máximo 10 MB. Sustituir estado de borrador solo cuando se hayan completado los pendientes; no borrar limitaciones técnicas vigentes.
- [ ] Verificar que el informe coincide con el repositorio y que no se suben contraseñas, datos personales ni archivos ajenos. Confirmar entrega de cada integrante.

## 3. Enlaces requeridos
| Recurso | Ruta interna sugerida | URL accesible al docente |
|---|---|---|
| Repositorio común | raíz | [Pegar URL real] |
| UML editables y versiones | modelos/uml/ | [Pegar URL real] |
| BPMN editable | modelos/bpmn/ | [Pegar URL real] |
| C4 editables y versiones | modelos/c4/ | [Pegar URL real] |
| ADR | docs/adr/ADR-001.md | [Pegar URL real] |
| Matriz | docs/unidad4/modulo04/Matriz_Trazabilidad_18_Criterios.csv | [Pegar URL real] |
| Prototipo o instrucciones | prototipo/ y LEEME_M04.md | [Pegar URL real] |
| Pruebas y evidencia | pruebas/ y evidencias/ | [Pegar URL real] |
| Validación | docs/unidad4/modulo05/ | [Pegar URL real] |
| Video 5–7 min | almacenamiento con permiso de lectura | [Pegar URL real] |

## 4. Texto en línea de Moodle (copiar, completar y personalizar)
Proyecto: ReCircula Campus — Unidad 4, portafolio de modelado y validación del prototipo.
Equipo: Aragundi Martínez Nilo, Castro Zambrano Jorge, Lago Santana Matthew y Macias Toala Brithany.
Repositorio común: [URL]
Diagramas editables y versiones UML, BPMN y C4: [URL]
ADR y matriz de trazabilidad: [URL]
Prototipo o instrucciones de ejecución: [URL]
Evidencias de pruebas y validación: [URL]
Demostración grabada (5–7 min): [URL]
Mi aporte individual: [Describir únicamente el trabajo propio realmente realizado, con su evidencia: archivo, commit, tarjeta o enlace.]

## 5. Entregar
1. Ingresar a https://aulavirtualmoodle.uleam.edu.ec/mod/assign/view.php?id=576439 (Unidad 4).
2. Pulsar «Agregar entrega» y adjuntar únicamente el PDF definitivo (hasta 10 MB). En «Texto en línea», pegar el texto completado con enlaces y aporte propio. No subir el ZIP o Word en lugar del PDF solicitado.
3. Guardar cambios. Si aparece «Enviar tarea», completar el paso. Revisar que el estado de entrega, el archivo y los enlaces sean visibles. Cada integrante entrega el documento común en su cuenta.
4. Reutilizar el portafolio corregido en https://aulavirtualmoodle.uleam.edu.ec/mod/assign/view.php?id=663418 (práctica integradora). La exposición conserva su entrega propia: https://aulavirtualmoodle.uleam.edu.ec/mod/assign/view.php?id=663410. No crear otro producto.

## 6. Git Bash (solo después de copiar los archivos)
```bash
mkdir -p docs/unidad4/modulo06
# copiar los cuatro archivos del paquete a esa ruta
# comprobar que los módulos previos están en el mismo repositorio
git status
git add docs/unidad4/modulo06
git commit -m "docs: integrar portafolio unidad 4 y guion de demostracion"
git push
```
Después de incorporar resultados humanos y correcciones, crear otro commit con los archivos afectados; conservar historial. Si Git requiere publicar una rama, seguir la estrategia del equipo y realizar revisión entre pares.

## 7. Límites que deben declararse
No se ha verificado un repositorio remoto ni enlaces públicos, no hay resultados humanos ni video grabado. La ejecución técnica local de V3 no acredita autenticación real, persistencia ni concurrencia SQL, tampoco una conformidad WCAG completa. Los documentos reflejan el alcance de cinco historias del portafolio y no certifican todo el backlog. No cambiar el estado del ADR a aceptado sin acuerdo del equipo.
