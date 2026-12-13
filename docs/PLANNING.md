# Plan de desarrollo — TallerFlow

Guía para construir la propuesta **fase por fase**. Complementa a [ROADMAP.md](ROADMAP.md) (qué y cuándo), [PROPUESTA.md](PROPUESTA.md) (qué debe hacer la app) y [BACKLOG.md](BACKLOG.md) (issues).

> Fotos de ingreso, presupuesto aprobado desde el celular y aviso del próximo servicio.

La base ya está programada: proyecto Expo, SQLite, lista, alta, detalle y formularios (ver [ESTADO.md](ESTADO.md)). Falta probarla en un teléfono.

## Forma de trabajo

1. **Una fase por rama:** `git checkout -b fase-N-nombre`.
2. **Un issue por tarea** (usá los títulos de abajo) y un milestone por fase.
3. **Commits chicos** con prefijo: `feat:`, `fix:`, `test:`, `docs:`, `chore:`.
4. **Pull request al cerrar la fase** con los criterios de salida marcados.
5. **Primero la lógica pura y sus pruebas** (en `src/lib/`), después la pantalla.
6. **Probá en el teléfono** al terminar cada tarea de pantalla.

### Definición de «terminado»
- [ ] `npx tsc --noEmit` y `npm test` sin errores.
- [ ] Funciona en modo avión todo lo que no dependa de un servidor.
- [ ] Estados vacíos, de carga y de error resueltos, con textos en español.
- [ ] Los datos persisten al reiniciar la app.
- [ ] La regla de negocio tiene prueba o verificación manual anotada.
- [ ] CHANGELOG actualizado.

## Calendario sugerido

| Fase | Nombre | Días | Acumulado | Tareas |
|---|---|---|---|---|
| 1 | Completar la base | 4 | 4 | 7 |
| 2 | Núcleo de la propuesta | 11 | 15 | 16 |
| 3 | Diferenciador | 6 | 21 | 15 |
| 4 | Piloto y lanzamiento | 12 | 33 | 8 |

Total: **33 días**. Si una fase se pasa del doble, recortá alcance dentro de la fase en lugar de saltar a la siguiente.

---

## Fase 1 — Completar la base

**Estimación:** 4 días. **Rama sugerida:** `fase-1-completar-la-base`.

**Objetivo:** Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga.

**Historias que se completan:** ninguna (preparación y entrega).

**Tareas**
- [ ] **F1-T1** Instalar dependencias (npm install) y abrir la app en Expo Go (1 h)
- [ ] **F1-T2** Probar alta, lista y detalle en modo avión y anotar fallas (2 h)
- [ ] **F1-T3** Revisar que la base se cree y migre sola en una instalación limpia (3 h)
- [ ] **F1-T4** Editar registros reutilizando el formulario, con validación (7 h)
- [ ] **F1-T5** Borrar registros con confirmación y borrado de sus datos relacionados (5 h)
- [ ] **F1-T6** Pruebas de las funciones de edición y borrado (4 h)
- [ ] **F1-T7** Actualizar ESTADO.md y CHANGELOG (2 h)

**Criterio de salida**
- [ ] Creo, edito, borro y consulto en modo avión sin errores.
- [ ] Los datos siguen ahí al reiniciar la app.
- [ ] Definición de «terminado» cumplida.

---

## Fase 2 — Núcleo de la propuesta

**Estimación:** 11 días. **Rama sugerida:** `fase-2-nucleo-de-la-propuesta`.

**Objetivo:** Construir lo que el cliente usa cada semana.

**Historias que se completan:** HU-01 (Ficha del vehículo), HU-02 (Fotos de ingreso), HU-03 (Presupuesto con aprobación).

### HU-01 — Ficha del vehículo

**Como** dueño del taller **quiero** ficha del vehículo **para** tener el historial por placa.

- **Datos sugeridos:** `clientes(nombre, telefono), vehiculos(placa unica, modelo, anio)`
- **Pantalla:** Búsqueda y ficha
- **Caso borde:** La placa se compara sin espacios ni mayúsculas

**Tareas**
- [ ] **F2-T1** Datos (clientes(nombre, telefono), vehiculos(placa unica, modelo, anio)) con migración y consultas (3.5 h)
- [ ] **F2-T2** Reglas en src/lib/ con pruebas, incluido el caso «La placa se compara sin espacios ni mayúsculas» (4.5 h)
- [ ] **F2-T3** Pantalla (Búsqueda y ficha) (6.5 h)
- [ ] **F2-T4** Estados vacíos, carga y errores con mensajes en español (2 h)
- [ ] **F2-T5** Verificación manual de HU-01 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando busco una placa, entonces veo cliente, vehículo y órdenes.
- [ ] Caso borde: La placa se compara sin espacios ni mayúsculas.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-02 — Fotos de ingreso

**Como** dueño del taller **quiero** fotos de ingreso **para** evitar reclamos por golpes previos.

- **Datos sugeridos:** `fotos(orden_id, uri, nota)`
- **Pantalla:** Galería de la orden
- **Caso borde:** Sin permiso de cámara la orden igual se guarda

**Tareas**
- [ ] **F2-T6** Datos (fotos(orden_id, uri, nota)) con migración y consultas (3.5 h)
- [ ] **F2-T7** Reglas en src/lib/ con pruebas, incluido el caso «Sin permiso de cámara la orden igual se guarda» (4.5 h)
- [ ] **F2-T8** Pantalla (Galería de la orden) (6.5 h)
- [ ] **F2-T9** Estados vacíos, carga y errores con mensajes en español (2 h)
- [ ] **F2-T10** Verificación manual de HU-02 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando tomo fotos al recibir el auto, entonces quedan en la orden con fecha.
- [ ] Caso borde: Sin permiso de cámara la orden igual se guarda.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-03 — Presupuesto con aprobación

**Como** dueño del taller **quiero** presupuesto con aprobación **para** empezar solo con el visto bueno.

- **Datos sugeridos:** `presupuestos(orden_id, token, monto, aprobado_en)`
- **Pantalla:** Página del presupuesto y estado en la orden
- **Caso borde:** Si cambia el monto se pide aprobar de nuevo
- **Servidor:** necesario; definir antes de empezar.

**Tareas**
- [ ] **F2-T11** Datos (presupuestos(orden_id, token, monto, aprobado_en)) con migración y consultas (6 h)
- [ ] **F2-T12** Reglas en src/lib/ con pruebas, incluido el caso «Si cambia el monto se pide aprobar de nuevo» (7.5 h)
- [ ] **F2-T13** Pantalla (Página del presupuesto y estado en la orden) (7.5 h)
- [ ] **F2-T14** Servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) (4.5 h)
- [ ] **F2-T15** Estados vacíos, carga y errores con mensajes en español (3 h)
- [ ] **F2-T16** Verificación manual de HU-03 en un teléfono y CHANGELOG (1.5 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando el cliente abre el enlace y aprueba, entonces queda fecha y monto aprobado.
- [ ] Caso borde: Si cambia el monto se pide aprobar de nuevo.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

**Criterio de salida**
- [ ] HU-01: veo cliente, vehículo y órdenes.
- [ ] HU-02: quedan en la orden con fecha.
- [ ] HU-03: queda fecha y monto aprobado.
- [ ] Definición de «terminado» cumplida.

---

## Fase 3 — Diferenciador

**Estimación:** 6 días. **Rama sugerida:** `fase-3-diferenciador`.

**Objetivo:** Construir lo que justifica pagar por la app.

**Historias que se completan:** HU-04 (Estado de la orden), HU-05 (Historial), HU-06 (Aviso de próximo servicio).

### HU-04 — Estado de la orden

**Como** dueño del taller **quiero** estado de la orden **para** saber dónde está cada auto.

- **Datos sugeridos:** `estados(orden_id, estado, fecha)`
- **Pantalla:** Tablero por estado
- **Caso borde:** No se salta de recibido a entregado

**Tareas**
- [ ] **F3-T1** Datos (estados(orden_id, estado, fecha)) con migración y consultas (2.5 h)
- [ ] **F3-T2** Reglas en src/lib/ con pruebas, incluido el caso «No se salta de recibido a entregado» (3 h)
- [ ] **F3-T3** Pantalla (Tablero por estado) (4 h)
- [ ] **F3-T4** Estados vacíos, carga y errores con mensajes en español (1 h)
- [ ] **F3-T5** Verificación manual de HU-04 en un teléfono y CHANGELOG (1 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando avanzo el estado, entonces pasa de recibido a proceso, listo y entregado.
- [ ] Caso borde: No se salta de recibido a entregado.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-05 — Historial

**Como** dueño del taller **quiero** historial **para** diagnosticar con antecedentes.

- **Datos sugeridos:** `consulta sobre ordenes`
- **Pantalla:** Línea de tiempo
- **Caso borde:** Una orden entregada es de solo lectura

**Tareas**
- [ ] **F3-T6** Datos (consulta sobre ordenes) con migración y consultas (2.5 h)
- [ ] **F3-T7** Reglas en src/lib/ con pruebas, incluido el caso «Una orden entregada es de solo lectura» (3 h)
- [ ] **F3-T8** Pantalla (Línea de tiempo) (4 h)
- [ ] **F3-T9** Estados vacíos, carga y errores con mensajes en español (1 h)
- [ ] **F3-T10** Verificación manual de HU-05 en un teléfono y CHANGELOG (1 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando abro un vehículo, entonces veo trabajos anteriores con fecha y monto.
- [ ] Caso borde: Una orden entregada es de solo lectura.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-06 — Aviso de próximo servicio

**Como** dueño del taller **quiero** aviso de próximo servicio **para** que el cliente vuelva.

- **Datos sugeridos:** `proximos(vehiculo_id, fecha, km, aviso_id)`
- **Pantalla:** Próximos servicios
- **Caso borde:** Reprogramar cancela el aviso anterior

**Tareas**
- [ ] **F3-T11** Datos (proximos(vehiculo_id, fecha, km, aviso_id)) con migración y consultas (2.5 h)
- [ ] **F3-T12** Reglas en src/lib/ con pruebas, incluido el caso «Reprogramar cancela el aviso anterior» (3 h)
- [ ] **F3-T13** Pantalla (Próximos servicios) (4 h)
- [ ] **F3-T14** Estados vacíos, carga y errores con mensajes en español (1 h)
- [ ] **F3-T15** Verificación manual de HU-06 en un teléfono y CHANGELOG (1 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando programo fecha o kilometraje al entregar, entonces recibo el aviso y escribo al cliente.
- [ ] Caso borde: Reprogramar cancela el aviso anterior.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

**Criterio de salida**
- [ ] HU-04: pasa de recibido a proceso, listo y entregado.
- [ ] HU-05: veo trabajos anteriores con fecha y monto.
- [ ] HU-06: recibo el aviso y escribo al cliente.
- [ ] Definición de «terminado» cumplida.

---

## Fase 4 — Piloto y lanzamiento

**Estimación:** 12 días. **Rama sugerida:** `fase-4-piloto-y-lanzamiento`.

**Objetivo:** Validar con clientes reales y publicar la versión 1.0.0.

**Historias que se completan:** ninguna (preparación y entrega).

**Tareas**
- [ ] **F4-T1** Preparar datos de ejemplo y guía de uso de una página (4 h)
- [ ] **F4-T2** Respaldo y restauración de la base antes de entregar la app a un cliente (8 h)
- [ ] **F4-T3** Generar el APK (configurar EAS o compilación local) (6 h)
- [ ] **F4-T4** Instalar en 1 a 3 clientes piloto y explicar el uso (8 h)
- [ ] **F4-T5** Seguimiento semanal durante dos semanas y registro de problemas (20 h)
- [ ] **F4-T6** Corregir los errores del piloto (18 h)
- [ ] **F4-T7** Íconos, nombre, textos y capturas para el README (5 h)
- [ ] **F4-T8** Publicar el release v1.0.0 y anotar precio acordado (3 h)

**Criterio de salida**
- [ ] El APK instala y funciona en un teléfono limpio.
- [ ] Al menos un cliente usó la app dos semanas y dijo cuánto pagaría.
- [ ] Definición de «terminado» cumplida.

---

## Lanzamiento (v1.0.0)
- [ ] Revisar todas las historias de [PROPUESTA.md](PROPUESTA.md) y marcar sus criterios.
- [ ] Capturas de pantalla para el README.
- [ ] Revisar textos, íconos y nombre en `app.json`.
- [ ] Probar el APK en un teléfono limpio, sin Expo Go.
- [ ] Publicar el release con el APK.
- [ ] Pasar las ideas pendientes a issues para la versión 1.1.

## Plantilla de issue
```
Título: [F2-T1] <tarea>
Fase: N — <nombre>
Historia: HU-XX
Criterios:
- [ ] ...
Notas técnicas: ...
```

## Cronograma día por día (fases 1 a 3)

Jornadas de 6 horas efectivas. Si un día se atrasa, mové la tarea al siguiente, no la saltees.

### Fase 1 — Completar la base
- **Día 1:** `F1-T1` Instalar dependencias (npm install) y abrir la app en Expo Go (1 h); `F1-T2` Probar alta, lista y detalle en modo avión y anotar fallas (2 h); `F1-T3` Revisar que la base se cree y migre sola en una instalación limpia (3 h).
- **Día 2:** `F1-T4` Editar registros reutilizando el formulario, con validación (6 h).
- **Día 3:** `F1-T4` Editar registros reutilizando el formulario, con validación (1 h); `F1-T5` Borrar registros con confirmación y borrado de sus datos relacionados (5 h).
- **Día 4:** `F1-T6` Pruebas de las funciones de edición y borrado (4 h); `F1-T7` Actualizar ESTADO.md y CHANGELOG (2 h).

### Fase 2 — Núcleo de la propuesta
- **Día 5:** `F2-T1` Ficha del vehículo: datos (clientes(nombre, telefono), vehiculos(placa unica, modelo, anio)) con migración y consultas (3.5 h); `F2-T2` Ficha del vehículo: reglas en src/lib/ con pruebas, incluido el caso «La placa se compara sin espacios ni mayúsculas» (2.5 h).
- **Día 6:** `F2-T2` Ficha del vehículo: reglas en src/lib/ con pruebas, incluido el caso «La placa se compara sin espacios ni mayúsculas» (2 h); `F2-T3` Ficha del vehículo: pantalla (Búsqueda y ficha) (4 h).
- **Día 7:** `F2-T3` Ficha del vehículo: pantalla (Búsqueda y ficha) (2.5 h); `F2-T4` Ficha del vehículo: estados vacíos, carga y errores con mensajes en español (2 h); `F2-T5` Ficha del vehículo: verificación manual de HU-01 en un teléfono y CHANGELOG (1.5 h).
- **Día 8:** `F2-T5` Ficha del vehículo: verificación manual de HU-01 en un teléfono y CHANGELOG (0.5 h); `F2-T6` Fotos de ingreso: datos (fotos(orden_id, uri, nota)) con migración y consultas (3.5 h); `F2-T7` Fotos de ingreso: reglas en src/lib/ con pruebas, incluido el caso «Sin permiso de cámara la orden igual se guarda» (2 h).
- **Día 9:** `F2-T7` Fotos de ingreso: reglas en src/lib/ con pruebas, incluido el caso «Sin permiso de cámara la orden igual se guarda» (2.5 h); `F2-T8` Fotos de ingreso: pantalla (Galería de la orden) (3.5 h).
- **Día 10:** `F2-T8` Fotos de ingreso: pantalla (Galería de la orden) (3 h); `F2-T9` Fotos de ingreso: estados vacíos, carga y errores con mensajes en español (2 h); `F2-T10` Fotos de ingreso: verificación manual de HU-02 en un teléfono y CHANGELOG (1 h).
- **Día 11:** `F2-T10` Fotos de ingreso: verificación manual de HU-02 en un teléfono y CHANGELOG (1 h); `F2-T11` Presupuesto con aprobación: datos (presupuestos(orden_id, token, monto, aprobado_en)) con migración y consultas (5 h).
- **Día 12:** `F2-T11` Presupuesto con aprobación: datos (presupuestos(orden_id, token, monto, aprobado_en)) con migración y consultas (1 h); `F2-T12` Presupuesto con aprobación: reglas en src/lib/ con pruebas, incluido el caso «Si cambia el monto se pide aprobar de nuevo» (5 h).
- **Día 13:** `F2-T12` Presupuesto con aprobación: reglas en src/lib/ con pruebas, incluido el caso «Si cambia el monto se pide aprobar de nuevo» (2.5 h); `F2-T13` Presupuesto con aprobación: pantalla (Página del presupuesto y estado en la orden) (3.5 h).
- **Día 14:** `F2-T13` Presupuesto con aprobación: pantalla (Página del presupuesto y estado en la orden) (4 h); `F2-T14` Presupuesto con aprobación: servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) (2 h).
- **Día 15:** `F2-T14` Presupuesto con aprobación: servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) (2.5 h); `F2-T15` Presupuesto con aprobación: estados vacíos, carga y errores con mensajes en español (3 h); `F2-T16` Presupuesto con aprobación: verificación manual de HU-03 en un teléfono y CHANGELOG (0.5 h).
- **Día 16:** `F2-T16` Presupuesto con aprobación: verificación manual de HU-03 en un teléfono y CHANGELOG (1 h); `F3-T1` Estado de la orden: datos (estados(orden_id, estado, fecha)) con migración y consultas (2.5 h); `F3-T2` Estado de la orden: reglas en src/lib/ con pruebas, incluido el caso «No se salta de recibido a entregado» (2.5 h).

### Fase 3 — Diferenciador
- **Día 17:** `F3-T2` Estado de la orden: reglas en src/lib/ con pruebas, incluido el caso «No se salta de recibido a entregado» (0.5 h); `F3-T3` Estado de la orden: pantalla (Tablero por estado) (4 h); `F3-T4` Estado de la orden: estados vacíos, carga y errores con mensajes en español (1 h); `F3-T5` Estado de la orden: verificación manual de HU-04 en un teléfono y CHANGELOG (0.5 h).
- **Día 18:** `F3-T5` Estado de la orden: verificación manual de HU-04 en un teléfono y CHANGELOG (0.5 h); `F3-T6` Historial: datos (consulta sobre ordenes) con migración y consultas (2.5 h); `F3-T7` Historial: reglas en src/lib/ con pruebas, incluido el caso «Una orden entregada es de solo lectura» (3 h).
- **Día 19:** `F3-T8` Historial: pantalla (Línea de tiempo) (4 h); `F3-T9` Historial: estados vacíos, carga y errores con mensajes en español (1 h); `F3-T10` Historial: verificación manual de HU-05 en un teléfono y CHANGELOG (1 h).
- **Día 20:** `F3-T11` Aviso de próximo servicio: datos (proximos(vehiculo_id, fecha, km, aviso_id)) con migración y consultas (2.5 h); `F3-T12` Aviso de próximo servicio: reglas en src/lib/ con pruebas, incluido el caso «Reprogramar cancela el aviso anterior» (3 h); `F3-T13` Aviso de próximo servicio: pantalla (Próximos servicios) (0.5 h).
- **Día 21:** `F3-T13` Aviso de próximo servicio: pantalla (Próximos servicios) (3.5 h); `F3-T14` Aviso de próximo servicio: estados vacíos, carga y errores con mensajes en español (1 h); `F3-T15` Aviso de próximo servicio: verificación manual de HU-06 en un teléfono y CHANGELOG (1 h).

### Fase 4 — Piloto y lanzamiento
- **Primeros 3 días:** datos de ejemplo, respaldo y APK.
- **Dos semanas de piloto:** instalar, acompañar una vez por semana y anotar problemas.
- **Últimos días:** corregir, preparar capturas y publicar.

## Rutina diaria
1. Releé la tarea del día en [BACKLOG.md](BACKLOG.md) y su historia en [PROPUESTA.md](PROPUESTA.md).
2. Escribí primero la prueba de la lógica, después el código.
3. Probá en el teléfono antes del commit.
4. Cerrá con un commit, el issue marcado y una línea en el CHANGELOG.

## Qué hacer si te trabás
- Más de 2 horas sin avanzar: reducí al caso mínimo y anotá lo que quedó fuera como issue `mejora`.
- Duda de alcance: [PROPUESTA.md](PROPUESTA.md); si no está, no entra en la 1.0.
- Duda de reglas de la versión base: [SPEC.md](SPEC.md).
