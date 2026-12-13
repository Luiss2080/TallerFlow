# Roadmap de TallerFlow

> Fotos de ingreso, presupuesto aprobado desde el celular y aviso del próximo servicio.

La base ya está programada: proyecto Expo, SQLite, lista, alta, detalle y formularios (ver [ESTADO.md](ESTADO.md)). Falta probarla en un teléfono.

## Resumen
- **Objetivo:** Fotos de ingreso, presupuesto aprobado desde el celular y aviso del próximo servicio.
- **Usuario:** Talleres de autos y motos.
- **Duración estimada:** 33 días (46 tareas, ~197.5 horas).
- **Servidor:** necesario para Presupuesto con aprobación.

## Línea de tiempo

| Fase | Nombre | Objetivo | Días | Semana acumulada |
|---|---|---|---|---|
| 1 | Completar la base | Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga. | 4 | 1 |
| 2 | Núcleo de la propuesta | Construir lo que el cliente usa cada semana. | 11 | 3 |
| 3 | Diferenciador | Construir lo que justifica pagar por la app. | 6 | 5 |
| 4 | Piloto y lanzamiento | Validar con clientes reales y publicar la versión 1.0.0. | 12 | 7 |

## Hitos

### Hito 1 — Completar la base
**Demo:** Corrijo un registro mal cargado y lo veo actualizado al reabrir la app.

### Hito 2 — Núcleo de la propuesta
**Demo:** Cuando busco una placa, veo cliente, vehículo y órdenes; cuando tomo fotos al recibir el auto, quedan en la orden con fecha; cuando el cliente abre el enlace y aprueba, queda fecha y monto aprobado.

### Hito 3 — Diferenciador
**Demo:** Cuando avanzo el estado, pasa de recibido a proceso, listo y entregado; cuando abro un vehículo, veo trabajos anteriores con fecha y monto; cuando programo fecha o kilometraje al entregar, recibo el aviso y escribo al cliente.

### Hito 4 — Piloto y lanzamiento
**Demo:** Un cliente real la usa en su trabajo sin ayuda.

## Detalle por fase

### Fase 1 — Completar la base
- **Objetivo:** Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga.
- **Historias:** ninguna.
- **Depende de:** la base programada.
- **Duración:** 4 días, 24 horas.
- **Entregables:**
  - Instalar dependencias (npm install) y abrir la app en Expo Go
  - Probar alta, lista y detalle en modo avión y anotar fallas
  - Revisar que la base se cree y migre sola en una instalación limpia
  - Editar registros reutilizando el formulario, con validación
  - Borrar registros con confirmación y borrado de sus datos relacionados
  - Pruebas de las funciones de edición y borrado
  - Actualizar ESTADO.md y CHANGELOG
- **Criterio de salida:**
  - Creo, edito, borro y consulto en modo avión sin errores.
  - Los datos siguen ahí al reiniciar la app.

### Fase 2 — Núcleo de la propuesta
- **Objetivo:** Construir lo que el cliente usa cada semana.
- **Historias:** HU-01 Ficha del vehículo; HU-02 Fotos de ingreso; HU-03 Presupuesto con aprobación.
- **Depende de:** fase 1.
- **Duración:** 11 días, 67 horas.
- **Entregables:**
  - Ficha del vehículo: Búsqueda y ficha
  - Fotos de ingreso: Galería de la orden
  - Presupuesto con aprobación: Página del presupuesto y estado en la orden
- **Criterio de salida:**
  - HU-01: veo cliente, vehículo y órdenes.
  - HU-02: quedan en la orden con fecha.
  - HU-03: queda fecha y monto aprobado.

### Fase 3 — Diferenciador
- **Objetivo:** Construir lo que justifica pagar por la app.
- **Historias:** HU-04 Estado de la orden; HU-05 Historial; HU-06 Aviso de próximo servicio.
- **Depende de:** fase 2.
- **Duración:** 6 días, 34.5 horas.
- **Entregables:**
  - Estado de la orden: Tablero por estado
  - Historial: Línea de tiempo
  - Aviso de próximo servicio: Próximos servicios
- **Criterio de salida:**
  - HU-04: pasa de recibido a proceso, listo y entregado.
  - HU-05: veo trabajos anteriores con fecha y monto.
  - HU-06: recibo el aviso y escribo al cliente.

### Fase 4 — Piloto y lanzamiento
- **Objetivo:** Validar con clientes reales y publicar la versión 1.0.0.
- **Historias:** ninguna.
- **Depende de:** fase 3.
- **Duración:** 12 días, 72 horas.
- **Entregables:**
  - Preparar datos de ejemplo y guía de uso de una página
  - Respaldo y restauración de la base antes de entregar la app a un cliente
  - Generar el APK (configurar EAS o compilación local)
  - Instalar en 1 a 3 clientes piloto y explicar el uso
  - Seguimiento semanal durante dos semanas y registro de problemas
  - Corregir los errores del piloto
  - Íconos, nombre, textos y capturas para el README
  - Publicar el release v1.0.0 y anotar precio acordado
- **Criterio de salida:**
  - El APK instala y funciona en un teléfono limpio.
  - Al menos un cliente usó la app dos semanas y dijo cuánto pagaría.

## Riesgos y mitigaciones
| Riesgo | Mitigación |
|---|---|
| La función no resuelve un problema real | Entrevistar a 5 clientes antes de la fase 2 |
| El cliente no quiere cargar datos a mano | Medir el tiempo de carga en el piloto y simplificar formularios |
| Se pierden los datos si se daña el teléfono | Respaldo y restauración antes del piloto |
| El servidor agrega costo y mantenimiento | Validar la app sin conexión primero y elegir un plan gratuito para el piloto |
| Un enlace compartido expone datos | Tokens largos, con vencimiento y sin datos de terceros |

## Después de la 1.0
- Versión iOS y publicación en tiendas.
- Sincronización y respaldo en la nube.
- Varios usuarios con permisos.
- Lo que pidan los clientes del piloto y no haya entrado.
