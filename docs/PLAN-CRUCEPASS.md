# Plan CrucePass — TallerFlow

App de órdenes de trabajo para talleres mecánicos y de motos, sin conexión (Expo SDK 58 + expo-router + expo-sqlite +
NativeWind), con la fórmula visual de CrucePass y el naranja de su marca (`#F97316` / `#C2410C`).

## Roles
- **Dueño** (`dueno`): todo, incluido cobrar, borrar, catálogo, datos del taller, equipo, respaldo y estadísticas.
- **Mecánico** (`mecanico`): recibe vehículos, diagnostica, carga repuestos y mano de obra, avanza estados y avisa al
  cliente; no cobra, no borra ni cambia la configuración.

## Pantallas
| Ruta | Pantalla | Historia / origen |
|---|---|---|
| `login`, `registro`, `bienvenida` | Acceso con «Acceso rápido de prueba» y «Síguenos en redes», alta de taller, bienvenida de 3 pasos | Fórmula CrucePass |
| `index` | Inicio: por cobrar, en proceso, listos, por aprobar, cobrado del mes, vehículos en el taller y actividad | Lista principal |
| `orden` | Recepción y edición: placa (con alta de vehículo y dueño), km, combustible, falla, diagnóstico, repuestos y mano de obra | HU-01, F1-T4 |
| `orden/[id]` | Detalle: progreso, presupuesto, partidas, fotos, cobros, historial de estados, PDF, WhatsApp | HU-03, HU-04 |
| `fotos/[id]` | Galería del ingreso con cámara o galería y nota | HU-02 |
| `presupuesto/[token]` | Página del presupuesto: aprobar con nombre y firma o rechazar | HU-03 |
| `ordenes`, `tablero` | Lista con filtros y búsqueda por placa; tablero por estado | HU-04 |
| `vehiculos`, `vehiculo`, `vehiculo/[id]` | Búsqueda por placa, alta y ficha con línea de tiempo de trabajos | HU-01, HU-05 |
| `historial` | Trabajos por mes con fecha y monto | HU-05 |
| `proximos`, `proximo` | Próximos servicios: programar, reprogramar, recordar por WhatsApp | HU-06 |
| `pago` | Cobro con medio y comprobante PDF | Cobro |
| `clientes`, `cliente`, `cliente/[id]` | Clientes con favoritos, sus vehículos y órdenes | HU-01 |
| `catalogo`, `item` | Repuestos y servicios con precio | Partidas |
| `negocio`, `plantillas`, `usuarios`, `respaldo` | Datos del taller, mensajes, equipo, respaldo | F2, F4-T2 |
| `estadisticas`, `avisos` | Gráficos y notificaciones | BRIEF4 |
| `ajustes`, `preferencias`, `ayuda`, `reclamos`, `acerca` | Cuenta, tema y letra, preguntas frecuentes, reclamos, versión | BRIEF4/5 |

## Reglas
RP-01 placa normalizada; RP-02 la orden se guarda sin cámara; RP-03 si cambia el monto se pide aprobar de nuevo;
RP-04 sin saltos de estado (y no se empieza sin presupuesto aprobado); RP-05 orden entregada o cancelada de solo
lectura; RP-06 reprogramar cancela el aviso anterior. Todas en `src/lib/` con pruebas.
