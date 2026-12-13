# Plan de pruebas — TallerFlow

## Estrategia
| Nivel | Qué cubre | Cómo |
|---|---|---|
| Unitarias | Reglas y cálculos de `src/lib/` | `npm test` |
| Tipos | Todo el proyecto | `npx tsc --noEmit` |
| Datos | Migraciones y consultas | Instalación limpia y actualización sobre datos existentes |
| Manuales | Flujos en teléfono | Casos de abajo |
| Piloto | Uso real | Dos semanas con clientes |

Las pruebas unitarias actuales cubren la validación de formularios. Cada regla nueva suma la suya.

## Casos de la base
| ID | Pasos | Resultado esperado |
|---|---|---|
| CB-01 | Instalar y abrir por primera vez | Se crea la base y se ve la lista vacía |
| CB-02 | Guardar con un campo obligatorio vacío | Avisa qué falta y no guarda |
| CB-03 | Crear un registro y reiniciar la app | El registro sigue |
| CB-04 | Repetir CB-03 en modo avión | Funciona igual |
| CB-05 | Abrir el detalle y agregar un movimiento | El total se actualiza |

## Casos de la propuesta

### HU-01 Ficha del vehículo

**Pruebas unitarias sugeridas**
- Caso correcto: veo cliente, vehículo y órdenes.
- Caso borde: La placa se compara sin espacios ni mayúsculas.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-01a | Con datos cargados, busco una placa | Veo cliente, vehículo y órdenes |
| CP-01b | Forzar el caso borde | La placa se compara sin espacios ni mayúsculas |
| CP-01c | Cerrar y abrir la app después de CP-01a | El resultado se conserva |
| CP-01d | Repetir en modo avión | Funciona igual |

### HU-02 Fotos de ingreso

**Pruebas unitarias sugeridas**
- Caso correcto: quedan en la orden con fecha.
- Caso borde: Sin permiso de cámara la orden igual se guarda.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-02a | Con datos cargados, tomo fotos al recibir el auto | Quedan en la orden con fecha |
| CP-02b | Forzar el caso borde | Sin permiso de cámara la orden igual se guarda |
| CP-02c | Cerrar y abrir la app después de CP-02a | El resultado se conserva |
| CP-02d | Repetir en modo avión | Funciona igual |

### HU-03 Presupuesto con aprobación

**Pruebas unitarias sugeridas**
- Caso correcto: queda fecha y monto aprobado.
- Caso borde: Si cambia el monto se pide aprobar de nuevo.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-03a | Con datos cargados, el cliente abre el enlace y aprueba | Queda fecha y monto aprobado |
| CP-03b | Forzar el caso borde | Si cambia el monto se pide aprobar de nuevo |
| CP-03c | Cerrar y abrir la app después de CP-03a | El resultado se conserva |
| CP-03d | Repetir sin conexión y reconectar | No se pierde ni se duplica nada |

### HU-04 Estado de la orden

**Pruebas unitarias sugeridas**
- Caso correcto: pasa de recibido a proceso, listo y entregado.
- Caso borde: No se salta de recibido a entregado.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-04a | Con datos cargados, avanzo el estado | Pasa de recibido a proceso, listo y entregado |
| CP-04b | Forzar el caso borde | No se salta de recibido a entregado |
| CP-04c | Cerrar y abrir la app después de CP-04a | El resultado se conserva |
| CP-04d | Repetir en modo avión | Funciona igual |

### HU-05 Historial

**Pruebas unitarias sugeridas**
- Caso correcto: veo trabajos anteriores con fecha y monto.
- Caso borde: Una orden entregada es de solo lectura.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-05a | Con datos cargados, abro un vehículo | Veo trabajos anteriores con fecha y monto |
| CP-05b | Forzar el caso borde | Una orden entregada es de solo lectura |
| CP-05c | Cerrar y abrir la app después de CP-05a | El resultado se conserva |
| CP-05d | Repetir en modo avión | Funciona igual |

### HU-06 Aviso de próximo servicio

**Pruebas unitarias sugeridas**
- Caso correcto: recibo el aviso y escribo al cliente.
- Caso borde: Reprogramar cancela el aviso anterior.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-06a | Con datos cargados, programo fecha o kilometraje al entregar | Recibo el aviso y escribo al cliente |
| CP-06b | Forzar el caso borde | Reprogramar cancela el aviso anterior |
| CP-06c | Cerrar y abrir la app después de CP-06a | El resultado se conserva |
| CP-06d | Repetir en modo avión | Funciona igual |

## Permisos y errores
- [ ] Denegar cada permiso y comprobar que hay alternativa o explicación.
- [ ] Llenar 1.000 registros y revisar que las listas sigan fluidas.
- [ ] Actualizar desde la versión anterior sin perder datos.

## Lista antes de publicar
- [ ] Todos los casos en verde en un teléfono Android real.
- [ ] Respaldo y restauración probados.
- [ ] Textos revisados.

## Registro de ejecución
| Fecha | Versión | Teléfono | Casos fallidos | Notas |
|---|---|---|---|---|
| | | | | |
