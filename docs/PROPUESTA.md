# Especificación de la propuesta — TallerFlow

> Documento vivo. [SPEC.md](SPEC.md) conserva las reglas de la versión base; si algo se contradice, vale lo que dice aquí.

## 1. Resumen
**Propuesta de valor:** Fotos de ingreso, presupuesto aprobado desde el celular y aviso del próximo servicio.

**Cliente objetivo:** Talleres de autos y motos. **Usuario principal:** dueño del taller.

**Problema (por validar):** hoy no pueden tener el historial por placa; ni evitar reclamos por golpes previos; ni empezar solo con el visto bueno, o lo hacen a mano.

## 2. Alcance
### Incluido
- Ficha del vehículo
- Fotos de ingreso
- Presupuesto con aprobación (requiere servidor)
- Estado de la orden
- Historial
- Aviso de próximo servicio

### Fuera de la 1.0
- Facturación fiscal.
- Cobros dentro de la app.
- Publicación en App Store.

## 3. Reglas de negocio
- **RP-01** La placa se compara sin espacios ni mayúsculas.
- **RP-02** Sin permiso de cámara la orden igual se guarda.
- **RP-03** Si cambia el monto se pide aprobar de nuevo.
- **RP-04** No se salta de recibido a entregado.
- **RP-05** Una orden entregada es de solo lectura.
- **RP-06** Reprogramar cancela el aviso anterior.

## 4. Historias de usuario y criterios de aceptación

### HU-01 — Ficha del vehículo
**Como** dueño del taller **quiero** ficha del vehículo **para** tener el historial por placa.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 3 días.

- [x] Dado que uso la app, cuando busco una placa, entonces veo cliente, vehículo y órdenes.
- [x] Caso borde: La placa se compara sin espacios ni mayúsculas.

### HU-02 — Fotos de ingreso
**Como** dueño del taller **quiero** fotos de ingreso **para** evitar reclamos por golpes previos.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 3 días.

- [x] Dado que uso la app, cuando tomo fotos al recibir el auto, entonces quedan en la orden con fecha.
- [x] Caso borde: Sin permiso de cámara la orden igual se guarda.

### HU-03 — Presupuesto con aprobación
**Como** dueño del taller **quiero** presupuesto con aprobación **para** empezar solo con el visto bueno.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 5 días.

- [x] Dado que uso la app, cuando el cliente abre el enlace y aprueba, entonces queda fecha y monto aprobado.
- [x] Caso borde: Si cambia el monto se pide aprobar de nuevo.

### HU-04 — Estado de la orden
**Como** dueño del taller **quiero** estado de la orden **para** saber dónde está cada auto.

**Fase:** 3 — Diferenciador. **Estimación:** 2 días.

- [x] Dado que uso la app, cuando avanzo el estado, entonces pasa de recibido a proceso, listo y entregado.
- [x] Caso borde: No se salta de recibido a entregado.

### HU-05 — Historial
**Como** dueño del taller **quiero** historial **para** diagnosticar con antecedentes.

**Fase:** 3 — Diferenciador. **Estimación:** 2 días.

- [x] Dado que uso la app, cuando abro un vehículo, entonces veo trabajos anteriores con fecha y monto.
- [x] Caso borde: Una orden entregada es de solo lectura.

### HU-06 — Aviso de próximo servicio
**Como** dueño del taller **quiero** aviso de próximo servicio **para** que el cliente vuelva.

**Fase:** 3 — Diferenciador. **Estimación:** 2 días.

- [x] Dado que uso la app, cuando programo fecha o kilometraje al entregar, entonces recibo el aviso y escribo al cliente.
- [x] Caso borde: Reprogramar cancela el aviso anterior.

## 5. Pantallas
| Historia | Pantalla |
|---|---|
| HU-01 | Búsqueda y ficha |
| HU-02 | Galería de la orden |
| HU-03 | Página del presupuesto y estado en la orden |
| HU-04 | Tablero por estado |
| HU-05 | Línea de tiempo |
| HU-06 | Próximos servicios |

## 6. Datos sugeridos
Se agregan como migraciones nuevas sobre `src/db/schema.ts`; revisá las tablas existentes antes de crear otra con el mismo nombre.

| Historia | Tablas y campos |
|---|---|
| HU-01 | `clientes(nombre, telefono), vehiculos(placa unica, modelo, anio)` |
| HU-02 | `fotos(orden_id, uri, nota)` |
| HU-03 | `presupuestos(orden_id, token, monto, aprobado_en)` |
| HU-04 | `estados(orden_id, estado, fecha)` |
| HU-05 | `consulta sobre ordenes` |
| HU-06 | `proximos(vehiculo_id, fecha, km, aviso_id)` |

## 7. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español y montos en bolivianos.
- Acciones destructivas con confirmación.
- Listas fluidas con al menos 1.000 registros.

## 8. Servidor
- Presupuesto con aprobación: queda fecha y monto aprobado.

Todavía no está elegido; anotá aquí la decisión antes de la fase que lo use.

## 9. Privacidad
Guardar solo los datos necesarios, pedir consentimiento antes de usar datos de terceros y permitir borrarlos.

## 10. Riesgos
| Riesgo | Mitigación |
|---|---|
| La función no resuelve un problema real | Entrevistar a 5 clientes antes de la fase 2 |
| El cliente no quiere cargar datos a mano | Medir el tiempo de carga en el piloto y simplificar formularios |
| Se pierden los datos si se daña el teléfono | Respaldo y restauración antes del piloto |
| El servidor agrega costo y mantenimiento | Validar la app sin conexión primero y elegir un plan gratuito para el piloto |
| Un enlace compartido expone datos | Tokens largos, con vencimiento y sin datos de terceros |

## 11. Criterios para lanzar
- [x] Todas las historias aceptadas.
- [x] Respaldo y restauración probados.
- [ ] Piloto de dos semanas sin errores que impidan trabajar.
