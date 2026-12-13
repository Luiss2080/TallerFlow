# Especificación — TallerFlow

> Documento vivo. Si una decisión cambia, se actualiza acá primero y después en el código.

## 1. Resumen

**Propuesta de valor:** Fotos de ingreso, presupuesto aprobado desde el celular y aviso del próximo servicio.

**Cliente objetivo:** Talleres de autos y motos. **Usuario principal:** dueño del taller.

**Problema (por validar con entrevistas):** hoy se resuelve con cuaderno, planillas o mensajes sueltos, y cuesta:
- Tener el historial por placa.
- Evitar reclamos por golpes previos.
- Empezar solo con el visto bueno.
- Saber dónde está cada auto.
- Diagnosticar con antecedentes.
- Que el cliente vuelva.

**Métricas de éxito**
- Cargar un registro nuevo en menos de 1 minuto.
- Encontrar un registro existente en menos de 10 segundos.
- Al menos un cliente del piloto acepta pagar después de dos semanas de uso.

## 2. Alcance

### Ya programado
- Lista principal: ver registros y abrir uno.
- Alta: cargar un registro nuevo con validación.
- Detalle: ver el registro, sus movimientos y el total.

### Incluido en la 1.0
- Editar y borrar registros.
- Ficha del vehículo.
- Fotos de ingreso.
- Presupuesto con aprobación (requiere servidor).
- Estado de la orden.
- Historial.
- Aviso de próximo servicio.
- Respaldo y restauración de la base.

### Fuera de la 1.0
- Facturación fiscal.
- Cobros o pagos en línea dentro de la app.
- Publicación en App Store.
- Varios negocios en una misma instalación.

## 3. Reglas de negocio

### Generales
- **RB-01** Ningún registro se guarda sin sus campos obligatorios.
- **RB-02** Los montos son números mayores o iguales a cero, en bolivianos.
- **RB-03** Las fechas se guardan en formato ISO y se muestran en formato local.
- **RB-04** Toda acción que borra o anula pide confirmación.
- **RB-05** Los totales y saldos se calculan desde los movimientos; no se escriben a mano.

### De la propuesta
- **RP-01** La placa se compara sin espacios ni mayúsculas.
- **RP-02** Sin permiso de cámara la orden igual se guarda.
- **RP-03** Si cambia el monto se pide aprobar de nuevo.
- **RP-04** No se salta de recibido a entregado.
- **RP-05** Una orden entregada es de solo lectura.
- **RP-06** Reprogramar cancela el aviso anterior.

## 4. Historias de usuario y criterios de aceptación

Formato: **Dado** un contexto, **Cuando** el usuario hace algo, **Entonces** pasa algo verificable.

### HU-01 — Ficha del vehículo

**Como** dueño del taller **quiero** ficha del vehículo **para** tener el historial por placa.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando busco una placa, entonces veo cliente, vehículo y órdenes.
- [ ] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-01, entonces la app lo impide o lo avisa: «La placa se compara sin espacios ni mayúsculas».
- [ ] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [ ] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-02 — Fotos de ingreso

**Como** dueño del taller **quiero** fotos de ingreso **para** evitar reclamos por golpes previos.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando tomo fotos al recibir el auto, entonces quedan en la orden con fecha.
- [ ] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-02, entonces la app lo impide o lo avisa: «Sin permiso de cámara la orden igual se guarda».
- [ ] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [ ] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-03 — Presupuesto con aprobación

**Como** dueño del taller **quiero** presupuesto con aprobación **para** empezar solo con el visto bueno.

**Fase:** ver [PLANNING.md](PLANNING.md). **Requiere servidor.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando el cliente abre el enlace y aprueba, entonces queda fecha y monto aprobado.
- [ ] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-03, entonces la app lo impide o lo avisa: «Si cambia el monto se pide aprobar de nuevo».
- [ ] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [ ] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-04 — Estado de la orden

**Como** dueño del taller **quiero** estado de la orden **para** saber dónde está cada auto.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando avanzo el estado, entonces pasa de recibido a proceso, listo y entregado.
- [ ] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-04, entonces la app lo impide o lo avisa: «No se salta de recibido a entregado».
- [ ] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [ ] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-05 — Historial

**Como** dueño del taller **quiero** historial **para** diagnosticar con antecedentes.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando abro un vehículo, entonces veo trabajos anteriores con fecha y monto.
- [ ] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-05, entonces la app lo impide o lo avisa: «Una orden entregada es de solo lectura».
- [ ] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [ ] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-06 — Aviso de próximo servicio

**Como** dueño del taller **quiero** aviso de próximo servicio **para** que el cliente vuelva.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando programo fecha o kilometraje al entregar, entonces recibo el aviso y escribo al cliente.
- [ ] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-06, entonces la app lo impide o lo avisa: «Reprogramar cancela el aviso anterior».
- [ ] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [ ] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

## 5. Pantallas y navegación
- `app/index.tsx` — Lista principal.
- `app/nuevo.tsx` — Alta.
- `app/detalle/[id].tsx` — Detalle.
- HU-01: Búsqueda y ficha.
- HU-02: Galería de la orden.
- HU-03: Página del presupuesto y estado en la orden.
- HU-04: Tablero por estado.
- HU-05: Línea de tiempo.
- HU-06: Próximos servicios.

Detalle en [PANTALLAS.md](PANTALLAS.md).

## 6. Modelo de datos
Tablas actuales: `clientes`, `vehiculos`, `ordenes`, `items_orden`. Cambios previstos y SQL en [DATOS.md](DATOS.md).

## 7. Casos borde a contemplar
- Base vacía en el primer uso.
- Nombres repetidos, textos muy largos y caracteres especiales.
- Permiso de cámara, ubicación o avisos denegado.
- La app se cierra en medio de un guardado.
- Cambio de fecha o zona horaria del teléfono.
- La placa se compara sin espacios ni mayúsculas.
- Sin permiso de cámara la orden igual se guarda.
- Si cambia el monto se pide aprobar de nuevo.
- No se salta de recibido a entregado.
- Una orden entregada es de solo lectura.
- Reprogramar cancela el aviso anterior.

## 8. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español.
- Listas fluidas con 1.000 registros.
- Botones táctiles de al menos 44 puntos y buen contraste.
- Datos personales mínimos y borrables.

### Capacidades que usa
| Módulo | Para qué |
|---|---|
| expo-sqlite | Datos locales |
| expo-camera | Fotos y lectura de códigos |
| expo-notifications | Avisos locales |

## 9. Riesgos y mitigaciones
| Riesgo | Mitigación |
|---|---|
| El problema no es lo bastante importante | Entrevistar antes de construir |
| Cargar datos a mano cansa | Medir el tiempo de carga en el piloto |
| Se pierde o daña el teléfono | Respaldo y restauración |
| Permiso denegado | Alternativa manual en cada función |
| Costo y caídas del servidor | La app sigue registrando sin conexión y reintenta |

## 10. Criterios para lanzar la 1.0.0
- [ ] Todas las historias aceptadas.
- [ ] `npx tsc --noEmit` y `npm test` sin errores.
- [ ] APK probado en un teléfono limpio y en modo avión.
- [ ] Respaldo y restauración probados.
- [ ] Piloto de dos semanas sin errores que impidan trabajar.

## 11. Glosario
- **clientes**: tabla con nombre, telefono.
- **vehiculos**: tabla con cliente id, placa, modelo, anio.
- **ordenes**: tabla con vehiculo id, fecha ingreso, estado, diagnostico, total.
- **items_orden**: tabla con orden id, descripcion, tipo, cantidad, precio.

## 12. Mensajes estándar
| Situación | Mensaje |
|---|---|
| Guardado | Guardado correctamente. |
| Error al guardar | No se pudo guardar. Intentá de nuevo. |
| Campo vacío | Completá este campo. |
| Lista vacía | Todavía no hay registros. |
| Confirmar borrado | ¿Seguro que querés borrarlo? Esta acción no se puede deshacer. |
| RP-01 | La placa se compara sin espacios ni mayúsculas. |
| RP-02 | Sin permiso de cámara la orden igual se guarda. |
| RP-03 | Si cambia el monto se pide aprobar de nuevo. |
| RP-04 | No se salta de recibido a entregado. |
| RP-05 | Una orden entregada es de solo lectura. |
| RP-06 | Reprogramar cancela el aviso anterior. |

## 13. Trazabilidad
| Historia | Regla | Pantalla | Datos |
|---|---|---|---|
| HU-01 | RP-01 | Búsqueda y ficha | clientes(nombre, telefono), vehiculos(placa unica, modelo, anio) |
| HU-02 | RP-02 | Galería de la orden | fotos(orden_id, uri, nota) |
| HU-03 | RP-03 | Página del presupuesto y estado en la orden | presupuestos(orden_id, token, monto, aprobado_en) |
| HU-04 | RP-04 | Tablero por estado | estados(orden_id, estado, fecha) |
| HU-05 | RP-05 | Línea de tiempo | consulta sobre ordenes |
| HU-06 | RP-06 | Próximos servicios | proximos(vehiculo_id, fecha, km, aviso_id) |

## 14. Documentos relacionados
[PROPUESTA.md](PROPUESTA.md) · [PLANNING.md](PLANNING.md) · [ROADMAP.md](ROADMAP.md) · [BACKLOG.md](BACKLOG.md) · [DATOS.md](DATOS.md) · [PANTALLAS.md](PANTALLAS.md) · [PRUEBAS.md](PRUEBAS.md) · [ARQUITECTURA.md](ARQUITECTURA.md)
