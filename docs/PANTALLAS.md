# Pantallas — TallerFlow

## Mapa de navegación
```
app/index.tsx  (Lista principal)
├── app/nuevo.tsx  (Alta)
├── app/detalle/[id].tsx  (Detalle)
├── app/ficha-vehiculo.tsx  (HU-01, propuesta)
├── app/fotos-ingreso.tsx  (HU-02, propuesta)
├── app/presupuesto-aprobacion.tsx  (HU-03, propuesta)
├── app/estado-orden.tsx  (HU-04, propuesta)
├── app/historial.tsx  (HU-05, propuesta)
└── app/aviso-proximo-servicio.tsx  (HU-06, propuesta)
```
Las rutas marcadas como propuesta son sugeridas; algunas pueden quedar como sección del detalle.

## Elementos comunes
- Encabezado con título y botón volver.
- Botón principal abajo, visible con el teclado cerrado.
- Estado **cargando**, estado **vacío** con la acción para empezar y estado **error** con «Reintentar».
- Confirmación antes de borrar o anular.

## Pantallas ya programadas

### Lista principal — `app/index.tsx`
- **Objetivo:** Ver registros y abrir uno.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Alta — `app/nuevo.tsx`
- **Objetivo:** Cargar un registro nuevo con validación.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Detalle — `app/detalle/[id].tsx`
- **Objetivo:** Ver el registro, sus movimientos y el total.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

## Pantallas de la propuesta

### HU-01 Ficha del vehículo — `app/ficha-vehiculo.tsx`

**Qué muestra:** Búsqueda y ficha.

**Objetivo:** tener el historial por placa.

```
┌──────────────────────────────┐
│ ← Ficha del vehículo         │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** busco una placa → veo cliente, vehículo y órdenes.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «La placa se compara sin espacios ni mayúsculas.» |

### HU-02 Fotos de ingreso — `app/fotos-ingreso.tsx`

**Qué muestra:** Galería de la orden.

**Objetivo:** evitar reclamos por golpes previos.

```
┌──────────────────────────────┐
│ ← Fotos de ingreso           │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** tomo fotos al recibir el auto → quedan en la orden con fecha.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Sin permiso de cámara la orden igual se guarda.» |

### HU-03 Presupuesto con aprobación — `app/presupuesto-aprobacion.tsx`

**Qué muestra:** Página del presupuesto y estado en la orden.

**Objetivo:** empezar solo con el visto bueno.

```
┌──────────────────────────────┐
│ ← Presupuesto con aprobación │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** el cliente abre el enlace y aprueba → queda fecha y monto aprobado.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Si cambia el monto se pide aprobar de nuevo.» |
| Sin conexión | «Sin conexión. Se enviará cuando vuelva internet.» |

### HU-04 Estado de la orden — `app/estado-orden.tsx`

**Qué muestra:** Tablero por estado.

**Objetivo:** saber dónde está cada auto.

```
┌──────────────────────────────┐
│ ← Estado de la orden         │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** avanzo el estado → pasa de recibido a proceso, listo y entregado.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «No se salta de recibido a entregado.» |

### HU-05 Historial — `app/historial.tsx`

**Qué muestra:** Línea de tiempo.

**Objetivo:** diagnosticar con antecedentes.

```
┌──────────────────────────────┐
│ ← Historial                  │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** abro un vehículo → veo trabajos anteriores con fecha y monto.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Una orden entregada es de solo lectura.» |

### HU-06 Aviso de próximo servicio — `app/aviso-proximo-servicio.tsx`

**Qué muestra:** Próximos servicios.

**Objetivo:** que el cliente vuelva.

```
┌──────────────────────────────┐
│ ← Aviso de próximo servicio  │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** programo fecha o kilometraje al entregar → recibo el aviso y escribo al cliente.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Reprogramar cancela el aviso anterior.» |

