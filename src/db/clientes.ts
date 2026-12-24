/** Clientes del taller: lista con vehículos, órdenes y lo que falta cobrar; alta, edición, favoritos y borrado. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { hoyISO } from '../lib/format';

export type Cliente = { id: number; nombre: string; telefono: string | null; nota: string | null; favorito: number; creado_en: string | null };

export type ClienteResumen = Cliente & { vehiculos: number; ordenes: number; facturado: number; porCobrar: number; ultima: string | null };

const COLUMNAS = 'k.id, k.nombre, k.telefono, k.nota, k.favorito, k.creado_en';
export const TOTAL_O = 'ROUND(COALESCE((SELECT SUM(ROUND(i.cantidad * i.precio, 2)) FROM items_orden i WHERE i.orden_id = o.id), 0) * (1 - o.descuento / 100.0), 2)';
export const PAGADO_O = 'COALESCE((SELECT SUM(g.monto) FROM pagos g WHERE g.orden_id = o.id), 0)';

const SELECT_RESUMEN = `SELECT ${COLUMNAS},
  (SELECT COUNT(*) FROM vehiculos v2 WHERE v2.cliente_id = k.id) AS vehiculos,
  COUNT(o.id) AS ordenes,
  COALESCE(SUM(CASE WHEN o.estado != 'cancelada' THEN ${TOTAL_O} ELSE 0 END), 0) AS facturado,
  COALESCE(SUM(CASE WHEN o.estado != 'cancelada' THEN ${TOTAL_O} - ${PAGADO_O} ELSE 0 END), 0) AS porCobrar,
  MAX(o.fecha_ingreso) AS ultima
  FROM clientes k LEFT JOIN vehiculos v ON v.cliente_id = k.id LEFT JOIN ordenes o ON o.vehiculo_id = v.id`;

/** Clientes con su resumen; filtra por nombre, teléfono o placa y solo favoritos si se pide. */
export function listarClientes(db: SQLiteDatabase, f: { texto?: string; favoritos?: boolean; limite?: number; desde?: number } = {}): Promise<ClienteResumen[]> {
  const t = (f.texto ?? '').trim().toLowerCase();
  const placa = t.replace(/[\s.-]/g, '').toUpperCase();
  return db.getAllAsync<ClienteResumen>(
    `${SELECT_RESUMEN} WHERE (? = '' OR lower(k.nombre) LIKE ? OR k.telefono LIKE ? OR EXISTS (SELECT 1 FROM vehiculos v3 WHERE v3.cliente_id = k.id AND v3.placa_norm LIKE ?)) AND (? = 0 OR k.favorito = 1)
     GROUP BY k.id ORDER BY k.favorito DESC, k.nombre COLLATE NOCASE LIMIT ? OFFSET ?`,
    t, `%${t}%`, `%${t}%`, `%${placa}%`, f.favoritos ? 1 : 0, f.limite ?? 1000, f.desde ?? 0,
  );
}

export function resumenCliente(db: SQLiteDatabase, id: number): Promise<ClienteResumen | null> {
  return db.getFirstAsync<ClienteResumen>(`${SELECT_RESUMEN} WHERE k.id = ? GROUP BY k.id`, id);
}

export function obtenerCliente(db: SQLiteDatabase, id: number): Promise<Cliente | null> {
  return db.getFirstAsync<Cliente>(`SELECT ${COLUMNAS} FROM clientes k WHERE k.id = ?`, id);
}

export async function contarClientes(db: SQLiteDatabase): Promise<number> {
  return (await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM clientes'))?.n ?? 0;
}

export type DatosCliente = { nombre: string; telefono: string | null; nota: string | null };

/** Otro cliente con el mismo nombre (para avisar de repetidos). */
export function clienteConNombre(db: SQLiteDatabase, nombre: string, excluir?: number): Promise<Cliente | null> {
  return db.getFirstAsync<Cliente>(`SELECT ${COLUMNAS} FROM clientes k WHERE k.nombre = ? COLLATE NOCASE AND k.id != ?`, nombre.trim(), excluir ?? -1);
}

export async function guardarCliente(db: SQLiteDatabase, d: DatosCliente, id?: number): Promise<number> {
  const valores = [d.nombre.trim(), d.telefono?.trim() || null, d.nota?.trim() || null] as const;
  if (id != null) {
    await db.runAsync('UPDATE clientes SET nombre = ?, telefono = ?, nota = ? WHERE id = ?', ...valores, id);
    return id;
  }
  const r = await db.runAsync('INSERT INTO clientes (nombre, telefono, nota, creado_en) VALUES (?, ?, ?, ?)', ...valores, hoyISO());
  return r.lastInsertRowId;
}

export async function cambiarFavorito(db: SQLiteDatabase, id: number, favorito: boolean): Promise<void> {
  await db.runAsync('UPDATE clientes SET favorito = ? WHERE id = ?', favorito ? 1 : 0, id);
}

/** Borra el cliente con sus vehículos, órdenes, fotos y cobros (en cascada). */
export async function borrarCliente(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM clientes WHERE id = ?', id);
}

/**
 * Borra los datos de las personas: clientes, vehículos, órdenes, cobros, avisos leídos y reclamos.
 * Se quedan el catálogo, las plantillas y los datos del taller (privacidad: datos borrables).
 */
export async function vaciarDatos(db: SQLiteDatabase): Promise<void> {
  await db.withTransactionAsync(async () => {
    for (const tabla of ['mensajes', 'pagos', 'proximos', 'estados', 'presupuestos', 'fotos', 'items_orden', 'ordenes', 'vehiculos', 'clientes', 'avisos_leidos', 'reclamos']) await db.runAsync(`DELETE FROM ${tabla}`);
  });
}
