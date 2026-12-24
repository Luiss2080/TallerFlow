// Cada elemento es una migración. Para cambiar el esquema, agrega uno nuevo al final;
// nunca edites uno ya publicado. No hay `;` dentro de los textos (se parten por sentencia).
export const MIGRACIONES: string[] = [
  `CREATE TABLE clientes (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, telefono TEXT);
CREATE TABLE vehiculos (id INTEGER PRIMARY KEY AUTOINCREMENT, cliente_id INTEGER NOT NULL REFERENCES clientes(id) ON DELETE CASCADE, placa TEXT NOT NULL, modelo TEXT, anio INTEGER);
CREATE TABLE ordenes (id INTEGER PRIMARY KEY AUTOINCREMENT, vehiculo_id INTEGER NOT NULL REFERENCES vehiculos(id) ON DELETE CASCADE, fecha_ingreso TEXT NOT NULL, estado TEXT NOT NULL DEFAULT 'recibido', diagnostico TEXT, total REAL NOT NULL DEFAULT 0);
CREATE TABLE items_orden (id INTEGER PRIMARY KEY AUTOINCREMENT, orden_id INTEGER NOT NULL REFERENCES ordenes(id) ON DELETE CASCADE, descripcion TEXT NOT NULL, tipo TEXT NOT NULL DEFAULT 'mano_de_obra', cantidad REAL NOT NULL DEFAULT 1, precio REAL NOT NULL DEFAULT 0);`,
  // v2 (propuesta): ficha del vehículo con placa normalizada (HU-01, RP-01), orden con falla, kilometraje,
  // diagnóstico y número; fotos de ingreso (HU-02), presupuestos con token (HU-03), historial de estados
  // (HU-04), próximos servicios (HU-06), cobros, catálogo, mensajes al cliente, negocio, ajustes,
  // plantillas, avisos leídos, reclamos e índices.
  `ALTER TABLE clientes ADD COLUMN nota TEXT;
ALTER TABLE clientes ADD COLUMN favorito INTEGER NOT NULL DEFAULT 0;
ALTER TABLE clientes ADD COLUMN creado_en TEXT;
ALTER TABLE vehiculos ADD COLUMN placa_norm TEXT;
ALTER TABLE vehiculos ADD COLUMN tipo TEXT NOT NULL DEFAULT 'auto';
ALTER TABLE vehiculos ADD COLUMN color TEXT;
ALTER TABLE vehiculos ADD COLUMN km REAL;
ALTER TABLE vehiculos ADD COLUMN favorito INTEGER NOT NULL DEFAULT 0;
ALTER TABLE vehiculos ADD COLUMN nota TEXT;
ALTER TABLE vehiculos ADD COLUMN creado_en TEXT;
ALTER TABLE ordenes ADD COLUMN numero INTEGER;
ALTER TABLE ordenes ADD COLUMN falla TEXT;
ALTER TABLE ordenes ADD COLUMN km_ingreso REAL;
ALTER TABLE ordenes ADD COLUMN combustible TEXT;
ALTER TABLE ordenes ADD COLUMN observaciones TEXT;
ALTER TABLE ordenes ADD COLUMN descuento REAL NOT NULL DEFAULT 0;
ALTER TABLE ordenes ADD COLUMN mecanico TEXT;
ALTER TABLE ordenes ADD COLUMN prometido_para TEXT;
ALTER TABLE ordenes ADD COLUMN entregado_en TEXT;
ALTER TABLE ordenes ADD COLUMN ultimo_contacto TEXT;
ALTER TABLE ordenes ADD COLUMN creado_por TEXT;
ALTER TABLE ordenes ADD COLUMN actualizado_en TEXT;
ALTER TABLE items_orden ADD COLUMN unidad TEXT;
ALTER TABLE items_orden ADD COLUMN catalogo_id INTEGER;
ALTER TABLE items_orden ADD COLUMN orden INTEGER NOT NULL DEFAULT 0;
UPDATE items_orden SET tipo = 'mano_obra' WHERE tipo = 'mano_de_obra';
UPDATE vehiculos SET placa_norm = upper(replace(replace(replace(placa, ' ', ''), '-', ''), '.', '')) WHERE placa_norm IS NULL;
UPDATE ordenes SET numero = id WHERE numero IS NULL;
UPDATE ordenes SET falla = COALESCE(diagnostico, 'Revisión') WHERE falla IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_vehiculos_placa ON vehiculos (placa_norm);
CREATE TABLE IF NOT EXISTS fotos (id INTEGER PRIMARY KEY AUTOINCREMENT, orden_id INTEGER NOT NULL REFERENCES ordenes(id) ON DELETE CASCADE, uri TEXT NOT NULL, nota TEXT, fecha TEXT NOT NULL, momento TEXT NOT NULL DEFAULT 'ingreso');
CREATE TABLE IF NOT EXISTS presupuestos (id INTEGER PRIMARY KEY AUTOINCREMENT, orden_id INTEGER NOT NULL REFERENCES ordenes(id) ON DELETE CASCADE, token TEXT NOT NULL UNIQUE, monto REAL NOT NULL, creado_en TEXT NOT NULL, enviado_en TEXT, visto_en TEXT, aprobado_en TEXT, aprobado_por TEXT, firma TEXT, rechazado_en TEXT, motivo TEXT, vigente INTEGER NOT NULL DEFAULT 1);
CREATE TABLE IF NOT EXISTS estados (id INTEGER PRIMARY KEY AUTOINCREMENT, orden_id INTEGER NOT NULL REFERENCES ordenes(id) ON DELETE CASCADE, estado TEXT NOT NULL, fecha TEXT NOT NULL, usuario TEXT, nota TEXT);
CREATE TABLE IF NOT EXISTS proximos (id INTEGER PRIMARY KEY AUTOINCREMENT, vehiculo_id INTEGER NOT NULL REFERENCES vehiculos(id) ON DELETE CASCADE, orden_id INTEGER REFERENCES ordenes(id) ON DELETE SET NULL, fecha TEXT, km REAL, aviso_id TEXT, nota TEXT, activo INTEGER NOT NULL DEFAULT 1, creado_en TEXT NOT NULL, cancelado_en TEXT, contactado_en TEXT);
CREATE TABLE IF NOT EXISTS pagos (id INTEGER PRIMARY KEY AUTOINCREMENT, orden_id INTEGER NOT NULL REFERENCES ordenes(id) ON DELETE CASCADE, monto REAL NOT NULL, fecha TEXT NOT NULL, hora TEXT, medio TEXT NOT NULL DEFAULT 'efectivo', nota TEXT, numero INTEGER, registrado_por TEXT);
CREATE TABLE IF NOT EXISTS mensajes (id INTEGER PRIMARY KEY AUTOINCREMENT, orden_id INTEGER REFERENCES ordenes(id) ON DELETE CASCADE, vehiculo_id INTEGER REFERENCES vehiculos(id) ON DELETE CASCADE, clave TEXT NOT NULL, fecha TEXT NOT NULL, usuario TEXT);
CREATE TABLE IF NOT EXISTS catalogo (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, precio REAL NOT NULL DEFAULT 0, unidad TEXT, tipo TEXT NOT NULL DEFAULT 'repuesto', categoria TEXT NOT NULL DEFAULT 'otros', activo INTEGER NOT NULL DEFAULT 1);
CREATE TABLE IF NOT EXISTS negocio (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT, logo_uri TEXT, telefono TEXT, condiciones TEXT);
CREATE TABLE IF NOT EXISTS ajustes (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS plantillas (id INTEGER PRIMARY KEY AUTOINCREMENT, clave TEXT NOT NULL UNIQUE, nombre TEXT NOT NULL, texto TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS avisos_leidos (clave TEXT PRIMARY KEY, leido_en TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS reclamos (id INTEGER PRIMARY KEY AUTOINCREMENT, tema TEXT NOT NULL, detalle TEXT NOT NULL, estado TEXT NOT NULL DEFAULT 'abierto', creado_en TEXT NOT NULL, actualizado_en TEXT NOT NULL, nota TEXT);
CREATE INDEX IF NOT EXISTS idx_vehiculos_cliente ON vehiculos (cliente_id);
CREATE INDEX IF NOT EXISTS idx_ordenes_vehiculo ON ordenes (vehiculo_id, fecha_ingreso);
CREATE INDEX IF NOT EXISTS idx_ordenes_estado ON ordenes (estado, fecha_ingreso);
CREATE INDEX IF NOT EXISTS idx_items_orden ON items_orden (orden_id, orden);
CREATE INDEX IF NOT EXISTS idx_fotos_orden ON fotos (orden_id, fecha);
CREATE INDEX IF NOT EXISTS idx_presupuestos_orden ON presupuestos (orden_id, vigente);
CREATE INDEX IF NOT EXISTS idx_estados_orden ON estados (orden_id, fecha);
CREATE INDEX IF NOT EXISTS idx_proximos_vehiculo ON proximos (vehiculo_id, activo);
CREATE INDEX IF NOT EXISTS idx_proximos_fecha ON proximos (activo, fecha);
CREATE INDEX IF NOT EXISTS idx_pagos_orden ON pagos (orden_id, fecha);
CREATE INDEX IF NOT EXISTS idx_pagos_fecha ON pagos (fecha);
CREATE INDEX IF NOT EXISTS idx_mensajes_orden ON mensajes (orden_id, fecha);
CREATE INDEX IF NOT EXISTS idx_catalogo_categoria ON catalogo (categoria, nombre);`,
];

/** Tablas de datos de un taller, en orden de inserción (respaldo y restauración). */
export const TABLAS = ['clientes', 'vehiculos', 'catalogo', 'ordenes', 'items_orden', 'fotos', 'presupuestos', 'estados', 'proximos', 'pagos', 'mensajes', 'negocio', 'ajustes', 'plantillas', 'avisos_leidos', 'reclamos'] as const;

/** Base de cuentas: usuarios con rol y la sesión recordada. */
export const MIGRACIONES_CUENTAS: string[] = [
  `CREATE TABLE usuarios (id INTEGER PRIMARY KEY AUTOINCREMENT, usuario TEXT NOT NULL UNIQUE COLLATE NOCASE, nombre TEXT NOT NULL, rol TEXT NOT NULL, tienda TEXT NOT NULL, sal TEXT NOT NULL, clave_hash TEXT NOT NULL, activo INTEGER NOT NULL DEFAULT 1, creado_en TEXT NOT NULL, avatar TEXT);
CREATE TABLE sesion (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);`,
];
