# ReCircula Campus — Guion de demostración (6 min 20 s)
Unidad 4 · Modelado Ágil de Software · IS-505 · 2026-2

**Propósito:** demostrar el recorrido principal, una excepción y el cambio US-12, relacionándolos con los modelos y las pruebas. Esta es una guía de grabación, no un video grabado ni una prueba con participantes. Los responsables A–D son turnos sugeridos; el equipo asignará nombres de acuerdo con sus aportes reales.

## Preparación antes de grabar
1. Abrir `prototipo/ReCircula_Campus_Prototipo_v3.html` en Chrome o Edge. Reiniciar datos. Anotar D0 = fecha de simulación, D1 = D0 + 1 día. La calculadora tiene una reserva semilla D0+2 a D0+4; usar D0–D1 para el recorrido normal. No recargar una vez iniciada la demostración.
2. Dejar abiertas pestañas con las figuras UML, BPMN, C4, ADR y la matriz de trazabilidad. Abrir terminal en la raíz y ejecutar `node --test pruebas/dominio_v3.test.cjs` o preparar el registro TAP real. Si se presenta la regresión, usar el mismo archivo de prueba y las versiones V2/V3. No mostrar tokens, secretos ni datos personales.
3. Para practicar, verificar cada paso con el guion. Después reiniciar. Usar fechas relativas a D0; no copiar una fecha antigua de las capturas. En la grabación, indicar si se muestra un log de ejecución anterior.

| Tiempo | Turno sugerido | Pantalla y acción | Texto orientativo |
|---|---|---|---|
| 0:00–0:45 | A | Portafolio pp. 2–3 y C1 | «ReCircula Campus facilita préstamos de tecnología estudiantil. Seleccionamos cinco historias del backlog: US-03, US-04, US-05, US-06 y US-12. Los tres roles son solicitante, propietario y coordinador. Mostraremos el recorrido y el mantenimiento sin pérdida de solicitudes». |
| 0:45–1:35 | A | UML clases, secuencia, estados y BPMN | «Solicitud y Recurso se relacionan con disponibilidad, bitácora y mantenimiento. La secuencia representa revalidación y excepción; el diagrama de estados condiciona entrega y devolución. BPMN distingue secuencia y mensajes entre participantes». |
| 1:35–2:15 | B | C2–C4 y ADR | «La arquitectura objetivo plantea SPA, API Node.js y PostgreSQL. El ADR propone bloqueo transaccional por recurso para evitar dos confirmaciones. El prototipo actual es HTML con datos en memoria; no afirmamos que el backend ni la concurrencia SQL estén implementados». |
| 2:15–3:35 | C | Prototipo: Solicitante (Ana) > Catálogo > calculadora > Solicitar préstamo D0–D1; anotar ID. Cambiar a Propietario > Solicitudes > Aprobar, Registrar entrega y Registrar devolución; verificar Disponible en Recursos y averías. | «La solicitud queda Pendiente, se aprueba y se registra la entrega dentro de su intervalo. Al devolverla, la solicitud queda Devuelta, con fecha real y retraso cero; el recurso sano vuelve a Disponible». |
| 3:35–4:25 | C | Prototipo: Ana solicita Kit Arduino D0+3 a D0+4; Luis (Solicitante 2) solicita el mismo kit D0+3 a D0+5 antes de aprobar ninguna. Propietario aprueba primero la de Ana e intenta aprobar la de Luis. | «Ambas peticiones pueden estar pendientes, pero al aprobar se vuelve a validar. Solo una se confirma y la otra queda Rechazada. Esta es una comprobación secuencial, no concurrencia simultánea de PostgreSQL». |
| 4:25–5:35 | D | Coordinador > Recursos y averías > Kit Arduino > Retirar por mantenimiento, D0+3 a D0+5. Ir a Solicitudes, verificar mismo ID en Requiere reasignación. Avanzar fecha a D0+3 y comprobar estado En mantenimiento. Si hay tiempo, avanzar a D0+6 y pulsar Volver a disponible; comprobar Pendiente y Reoferta #1. | «US-12 conserva la solicitud afectada; programar no activa el mantenimiento anticipadamente. Al finalizar se reofrece en orden, sin aprobación automática. La nueva fecha sugerida requiere validación del equipo y futura confirmación del solicitante». |
| 5:35–6:20 | D | Terminal o log TAP, matriz y p. 14 del portafolio | «La suite V3 registró 30/30 pruebas locales aprobadas y cuatro escenarios de Chromium. La matriz enlaza historias, criterios, modelos, código y pruebas. Las pruebas con participantes y su mejora posterior deben reportarse con datos reales; las comprobaciones técnicas no cuentan como participantes». |

**Duración total prevista: 6 minutos y 20 segundos.** Si ya se ejecutó la validación humana al grabar, sustituir el cierre pendiente por los resultados reales, explicar el problema identificado y la repetición tras la mejora. No afirmar resultados, aportes ni aprobación del ADR antes de tener evidencia.

### Comandos opcionales para la grabación (Git Bash)
```bash
node --test pruebas/dominio_v3.test.cjs
PROTOTIPO_VERSION=v2 node --test pruebas/regresion_entrega.cjs
node --test pruebas/regresion_entrega.cjs
```
La segunda ejecución debe fallar en V2; la tercera debe pasar en V3. No confundir este contraste retrospectivo con tres ciclos TDD o una ejecución de CI.

Al finalizar, guardar el video en una ubicación compartida con el docente. Verificar duración 5–7 minutos, reproducción, audio, legibilidad y permiso del enlace. Añadir el enlace real al PDF y al texto en línea de Moodle.
