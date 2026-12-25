# Auditoría de TallerFlow (24/12/2026)

Revisión de punta a punta: código, capturas en la vista web (celular 412×915 y tablet 820×1180, tema claro y oscuro
en login e Inicio, las tres cuentas de [CREDENCIALES.md](CREDENCIALES.md)) y cumplimiento de cada documento de
`docs/`. La app funciona sin conexión y sin servidor. Los permisos por rol se aplican en la navegación
(`Stack.Protected` en `app/_layout.tsx`) y en `src/lib/roles.ts`; montos y estados se recalculan en la base dentro de
transacciones (`src/db/ordenes.ts`, `src/db/presupuestos.ts`).

## 1. Hallazgos de esta vuelta

| # | Área | Hallazgo | Arreglo |
|---|---|---|---|
| 1 | Pantallas | En la web, `className` de tamaño en `<Image>` no se aplicaba: el ícono del tipo de vehículo llenaba la ficha. | Tamaño con `style` en `app/vehiculo/[id].tsx`, `FilaVehiculo.tsx` y miniaturas de `app/orden/[id].tsx`. |
| 2 | Marca | Sombras de botones con el índigo de la base copiada. | `tailwind.config.js`: sombras `boton` y `flotante` en naranja profundo. |
| 3 | Lint | `setState` directo dentro de efectos (`ordenes.tsx`, `presupuesto/[token].tsx`). | Filtro de la ruta con estado previo; carga con `useFocusEffect`. |
| 4 | Textos | Restos del rubro anterior (placeholders, «Mi negocio», vigencia de cotización). | Textos de taller; «Datos del taller»; PDF de muestra con `htmlOrden`. |
| 5 | Seguridad | Contraseñas con sal y 1.000 rondas de SHA-256, límite de intentos, consultas con parámetros, token de presupuesto aleatorio, cuentas demo solo con `__DEV__`. | Sin cambios. |

## 2. Cumplimiento de documentos

Estados: **hecho**, **imposible aquí** (necesita un teléfono físico, un servidor externo, clientes reales o una
decisión del usuario).

### ROADMAP.md, PLANNING.md, PLAN.md y BACKLOG.md

| Ítem | Estado | Dónde / prueba |
|---|---|---|
| F1-T1, F1-T2 Expo Go y modo avión | Imposible aquí (teléfono) | Probado en la vista web; la app no usa red |
| F1-T3 Base que se crea y migra sola | Hecho | `src/db/index.ts`, `schema.ts`, `migraciones.test.ts` |
| F1-T4 Editar con el mismo formulario y validación | Hecho | `app/orden.tsx?id=`, `app/cliente.tsx`, `app/vehiculo.tsx`, `app/item.tsx`, `validacion.test.ts` |
| F1-T5 Borrar con confirmación y relacionados | Hecho | `borrarOrden` (partidas, fotos, pagos, estados, presupuestos), cliente, vehículo, ítem; diálogos propios |
| F1-T6, F1-T7 Pruebas y ESTADO | Hecho | `ordenes.test.ts`, `docs/ESTADO.md` |
| F2-T1..T4 Ficha del vehículo (HU-01) | Hecho | `vehiculos`, `normalizarPlaca` (RP-01, `orden.test.ts`), `app/vehiculos.tsx`, `app/vehiculo/[id].tsx` |
| F2-T6..T9 Fotos de ingreso (HU-02) | Hecho | Tabla `fotos`, `app/fotos/[id].tsx`, `useCamara`; RP-02: sin permiso se guarda igual |
| F2-T11..T13, T15 Presupuesto con aprobación (HU-03) | Hecho | Tabla `presupuestos` (token, monto, aprobado_en, vigente), RP-03 con pruebas, `app/presupuesto/[token].tsx` con nombre y firma |
| F2-T14 Servidor del enlace | Imposible aquí (servidor) | Nota 1 |
| F3-T1..T4 Estado de la orden (HU-04) | Hecho | Tabla `estados`, `puedeAvanzar` (RP-04), `app/tablero.tsx`, progreso en el detalle |
| F3-T6..T9 Historial (HU-05) | Hecho | `app/historial.tsx`, línea de tiempo en la ficha, RP-05 de solo lectura con pruebas |
| F3-T11..T14 Próximo servicio (HU-06) | Hecho | Tabla `proximos` con `aviso_id`, RP-06 (`proximos.test.ts`), `app/proximos.tsx`, aviso local a las 9:00 |
| F2-T5, T10, T16, F3-T5, T10, T15 Verificación en teléfono | Imposible aquí (teléfono) | Verificado en la vista web |
| F4-T1 Datos de ejemplo | Hecho | `src/lib/demo.ts`, `src/db/demo.ts` |
| F4-T2 Respaldo y restauración | Hecho | `app/respaldo.tsx`, `respaldo.test.ts` |
| F4-T3 APK | Imposible aquí (decisión del usuario; Gradle ocupado) | `app.json` listo |
| F4-T4..T6 Piloto | Imposible aquí (clientes reales) | — |
| F4-T7 Íconos, nombre y textos | Hecho | `app.json`, `assets/images/marca/` |
| F4-T8 Release v1.0.0 | Imposible aquí (decisión del usuario) | — |
| PLAN Fase 0 (entrevistas, precio) | Imposible aquí (usuario) | — |

### SPEC.md y PROPUESTA.md

| Ítem | Estado | Dónde / prueba |
|---|---|---|
| RB-01..RB-05 (obligatorios, montos, fechas, confirmar, totales) | Hecho | `validacion.ts`, `format.ts`, `fechas.ts`, `calcularTotales` en `src/lib/orden.ts` |
| RP-01 Placa sin espacios ni mayúsculas | Hecho | `normalizarPlaca`, índice único `placa` |
| RP-02 Sin cámara la orden se guarda | Hecho | La recepción no exige fotos; `useCamara` informa y sigue |
| RP-03 Si cambia el monto se aprueba de nuevo | Hecho | `presupuestos.vigente`, insignia «Aprobar de nuevo», pruebas |
| RP-04 Sin saltos de estado | Hecho | `puedeAvanzar`; proceso exige presupuesto aprobado; pruebas |
| RP-05 Entregada de solo lectura | Hecho | `esSoloLectura`; botones ocultos y comprobado en la base |
| RP-06 Reprogramar cancela el aviso | Hecho | `cancelarAvisos` + nuevo `aviso_id`; pruebas |
| HU-01..HU-06 flujo, borde, persistencia, validación | Hecho | Pantallas de arriba, SQLite, mensajes «Completa este campo.» |
| Cobro y comprobante PDF | Hecho | `app/pago.tsx`, `usePdf.comprobante`, `htmlComprobante` |
| Aviso al cliente por WhatsApp | Hecho | `useWhatsApp`, plantillas por estado (`app/plantillas.tsx`) |
| Criterios 1.0: tsc, lint y pruebas | Hecho | `npx tsc --noEmit`, `npx expo lint`, `npm test` en 0 |
| Criterios 1.0: APK, piloto | Imposible aquí | — |

### PANTALLAS.md, DATOS.md, PRUEBAS.md, ESTADO.md, briefs

| Ítem | Estado | Dónde |
|---|---|---|
| Mapa de pantallas y rutas | Hecho | [PLAN-CRUCEPASS.md](PLAN-CRUCEPASS.md) |
| Tablas `clientes`, `vehiculos`, `ordenes`, `partidas`, `fotos`, `presupuestos`, `estados`, `pagos`, `proximos`, `catalogo` | Hecho | `src/db/schema.ts`, migraciones idempotentes |
| CB y CP de PRUEBAS con lógica clave | Hecho | 18 suites, 68 pruebas |
| 1.000 registros, permisos denegados en teléfono, Android real | Imposible aquí (teléfono) | Listas paginadas en SQL |
| Preferencias de tema y letra, respaldo, límite de intentos, bienvenida de 3 pasos, avisos, estadísticas con gráficos, historial con filtros, favoritos, ayuda en acordeón, reclamos, perfil, acerca de | Hecho | `app/preferencias.tsx`, `respaldo`, `intentos.ts`, `bienvenida`, `avisos`, `estadisticas`, `historial`, clientes favoritos, `ayuda`, `reclamos`, `ajustes`, `acerca` |
| Login con «Acceso rápido de prueba» y «Síguenos en redes» con íconos reales | Hecho | `app/login.tsx`, `Redes.tsx` |
| Celular y tablet, sin emojis, en tú, animaciones que respetan «Reducir movimiento» | Hecho | `useDiseno`, Ionicons/FontAwesome6, `Aparece` |
| Imágenes | Hecho con generador local | 44 imágenes de `scripts/generar-imagenes.py`; las de Codex quedan pendientes ([IMAGENES-CODEX.md](IMAGENES-CODEX.md)) |

**Nota 1 — enlace remoto.** Para que el cliente apruebe desde su propio teléfono hace falta un servidor público que
guarde el presupuesto y reciba la respuesta. Hoy la página `app/presupuesto/[token].tsx` se abre en el teléfono del
taller (aprobación en persona con nombre y firma) o el cliente responde por WhatsApp y se marca como aprobado.

## 3. Pendientes
- Probar en un teléfono Android real (Expo Go, cámara, avisos, compartir PDF, WhatsApp).
- APK, piloto con 1 a 3 talleres y release v1.0.0.
- Servidor del enlace de aprobación (nota 1).
- Imágenes finales con Codex (sin cuota hasta el 26/12/2026; prompts listos).

## Revisión final BRIEF7

Recorrido en la web (puerto 8102) con Hugo (dueño), Mario (mecánico) y Sonia (taller vacío), en celular 412×915 y tablet
820×1180, claro y oscuro, contra las capturas de CrucePass. Sin errores de consola (solo los avisos de recarga del modo
desarrollo) ni desbordes horizontales.

- **Visto bien:** login con cabecera ilustrada, tarjeta, acceso rápido y redes reales; Inicio con saludo, hoja del taller,
  accesos con íconos y listas; las 24 pantallas del menú y de Cuenta abren con su contenido; modo oscuro legible; la marca
  naranja sin colores ajenos; el mecánico no entra a catálogo ni estadísticas.
- **Acciones reales probadas:** alta de cliente (aparece en la lista) y respaldo descargado (`tallerflow-respaldo-AAAA-MM-DD.json`).
- **Corregido (alto):** en tablet el Tablero mostraba las cuatro columnas tan angostas que las órdenes se encimaban; ahora
  van de a dos y se leen completas.
- **Corregido (medio):** con el taller vacío, Órdenes decía «No hay coincidencias» por el filtro inicial «En el taller»;
  ahora muestra «Todavía no hay órdenes» con el botón Recibir vehículo.
- **Corregido (medio):** el estado vacío del Tablero usaba un ícono suelto; ahora lleva la ilustración como las demás listas.
- **Corregido (medio):** la fecha impresa en el PDF de la orden y en el comprobante salía en UTC (`toISOString`): después
  de las 20:00 en Bolivia mostraba el día siguiente. Ahora usa `hoyISO()` (día local). `aISO` de `fechas.ts` queda igual
  porque trabaja sobre fechas armadas con `Date.UTC`.
- **Resultado:** `tsc --noEmit` sin errores y `npm test` 68 de 68 (tres suites que no arrancaron por un error de lectura del
  disco se repitieron solas y pasaron).
