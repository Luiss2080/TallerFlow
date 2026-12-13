# Modelo de datos — TallerFlow

Base SQLite local (expo-sqlite). La parte 1 describe **las tablas que ya existen en el código**; la parte 2, los **cambios propuestos** para la propuesta.

## Convenciones
- Claves `id INTEGER PRIMARY KEY AUTOINCREMENT`; referencias `<entidad>_id`.
- Fechas como texto ISO 8601. Importes como `REAL`, redondeados a 2 decimales al calcular.
- Las migraciones van en `src/db/schema.ts`: se agrega una al final y **nunca se edita una publicada**.
- Activar `PRAGMA foreign_keys = ON` y usar transacciones cuando se escriben varias tablas.
- Consultas siempre con parámetros, sin concatenar texto del usuario.

## 1. Tablas actuales

### `clientes`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| nombre | TEXT | Texto |
| telefono | TEXT | Teléfono con código de país para WhatsApp |

### `vehiculos`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| cliente_id | INTEGER | Referencia a la tabla relacionada |
| placa | TEXT | Texto |
| modelo | TEXT | Texto |
| anio | INTEGER | Número |

### `ordenes`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| vehiculo_id | INTEGER | Referencia a la tabla relacionada |
| fecha_ingreso | TEXT | Fecha en formato ISO 8601 |
| estado | TEXT | Texto |
| diagnostico | TEXT | Texto |
| total | REAL | Importe en Bs, mayor o igual a 0 |

### `items_orden`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| orden_id | INTEGER | Referencia a la tabla relacionada |
| descripcion | TEXT | Texto |
| tipo | TEXT | Texto |
| cantidad | INTEGER | Número |
| precio | REAL | Importe en Bs, mayor o igual a 0 |

## 2. Cambios propuestos

El SQL es una guía. Antes de aplicarlo, comparalo con las tablas actuales: si un concepto ya existe con otro nombre, reutilizalo en lugar de duplicarlo, y definí las referencias y valores por defecto.

### HU-01 Ficha del vehículo

La tabla `clientes` ya tiene los campos necesarios (nombre, telefono).

La tabla `vehiculos` ya tiene los campos necesarios (placa, modelo, anio).

Regla a respetar: La placa se compara sin espacios ni mayúsculas.

### HU-02 Fotos de ingreso

Tabla nueva `fotos`:

```sql
CREATE TABLE fotos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  orden_id INTEGER,
  uri TEXT,
  nota TEXT
);
```

- `orden_id`: referencia a la tabla relacionada.
- `uri`: ruta local del archivo.
- `nota`: texto.

Regla a respetar: Sin permiso de cámara la orden igual se guarda.

### HU-03 Presupuesto con aprobación

Tabla nueva `presupuestos`:

```sql
CREATE TABLE presupuestos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  orden_id INTEGER,
  token TEXT,
  monto REAL,
  aprobado_en TEXT
);
```

- `orden_id`: referencia a la tabla relacionada.
- `token`: identificador aleatorio largo para enlaces.
- `monto`: importe en bs, mayor o igual a 0.
- `aprobado_en`: fecha en formato iso 8601.

Regla a respetar: Si cambia el monto se pide aprobar de nuevo.

### HU-04 Estado de la orden

Tabla nueva `estados`:

```sql
CREATE TABLE estados (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  orden_id INTEGER,
  estado TEXT,
  fecha TEXT
);
```

- `orden_id`: referencia a la tabla relacionada.
- `estado`: texto.
- `fecha`: fecha en formato iso 8601.

Regla a respetar: No se salta de recibido a entregado.

### HU-05 Historial

No agrega tablas: se resuelve con una consulta sobre ordenes.

### HU-06 Aviso de próximo servicio

Tabla nueva `proximos`:

```sql
CREATE TABLE proximos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehiculo_id INTEGER,
  fecha TEXT,
  km REAL,
  aviso_id INTEGER
);
```

- `vehiculo_id`: referencia a la tabla relacionada.
- `fecha`: fecha en formato iso 8601.
- `km`: número.
- `aviso_id`: referencia a la tabla relacionada.

Regla a respetar: Reprogramar cancela el aviso anterior.

## 3. Integridad y validaciones
- RP-01: La placa se compara sin espacios ni mayúsculas. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-02: Sin permiso de cámara la orden igual se guarda. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-03: Si cambia el monto se pide aprobar de nuevo. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-04: No se salta de recibido a entregado. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-05: Una orden entregada es de solo lectura. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-06: Reprogramar cancela el aviso anterior. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.

## 4. Índices recomendados
- Un índice por cada columna `_id` usada en listados.
- Un índice por las fechas que se filtran.

## 5. Respaldo y privacidad
- Exportar todas las tablas a un archivo con fecha y permitir restaurarlo en una instalación limpia.
- No guardar datos que ninguna pantalla use.
- Borrar un registro borra también sus fotos y archivos.
