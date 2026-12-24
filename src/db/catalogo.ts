/** Catálogo de repuestos y mano de obra por rubro: se copian a la orden sin enlazar el precio. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { CATALOGO_SUGERIDO } from '../lib/demo';

export type ItemCatalogo = { id: number; nombre: string; precio: number; unidad: string | null; tipo: string; categoria: string; activo: number; usos: number };

const SELECT = `SELECT g.id, g.nombre, g.precio, g.unidad, g.tipo, g.categoria, g.activo,
  (SELECT COUNT(*) FROM items_orden i WHERE i.catalogo_id = g.id) AS usos FROM catalogo g`;

export function listarCatalogo(db: SQLiteDatabase, f: { texto?: string; categoria?: string | null; tipo?: string | null; inactivos?: boolean } = {}): Promise<ItemCatalogo[]> {
  const t = (f.texto ?? '').trim().toLowerCase();
  return db.getAllAsync<ItemCatalogo>(
    `${SELECT} WHERE (? = '' OR lower(g.nombre) LIKE ?) AND (? IS NULL OR g.categoria = ?) AND (? IS NULL OR g.tipo = ?) AND (? = 1 OR g.activo = 1)
     ORDER BY g.activo DESC, g.categoria, g.nombre COLLATE NOCASE`,
    t, `%${t}%`, f.categoria ?? null, f.categoria ?? null, f.tipo ?? null, f.tipo ?? null, f.inactivos ? 1 : 0,
  );
}

export function obtenerItem(db: SQLiteDatabase, id: number): Promise<ItemCatalogo | null> {
  return db.getFirstAsync<ItemCatalogo>(`${SELECT} WHERE g.id = ?`, id);
}

export type DatosItem = { nombre: string; precio: number; unidad: string | null; tipo: string; categoria: string };

export function itemConNombre(db: SQLiteDatabase, nombre: string, excluir?: number): Promise<{ id: number } | null> {
  return db.getFirstAsync<{ id: number }>('SELECT id FROM catalogo WHERE nombre = ? COLLATE NOCASE AND id != ?', nombre.trim(), excluir ?? -1);
}

/** Guarda el ítem. Las partidas ya guardadas tienen su propia copia: cambiar el precio aquí no altera órdenes. */
export async function guardarItem(db: SQLiteDatabase, d: DatosItem, id?: number): Promise<number> {
  const v = [d.nombre.trim(), d.precio, d.unidad?.trim() || null, d.tipo, d.categoria] as const;
  if (id != null) {
    await db.runAsync('UPDATE catalogo SET nombre = ?, precio = ?, unidad = ?, tipo = ?, categoria = ? WHERE id = ?', ...v, id);
    return id;
  }
  return (await db.runAsync('INSERT INTO catalogo (nombre, precio, unidad, tipo, categoria) VALUES (?, ?, ?, ?, ?)', ...v)).lastInsertRowId;
}

export async function cambiarActivoItem(db: SQLiteDatabase, id: number, activo: boolean): Promise<void> {
  await db.runAsync('UPDATE catalogo SET activo = ? WHERE id = ?', activo ? 1 : 0, id);
}

/** Borra el ítem; las partidas que lo usaban conservan su copia. */
export async function borrarItem(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('UPDATE items_orden SET catalogo_id = NULL WHERE catalogo_id = ?', id);
  await db.runAsync('DELETE FROM catalogo WHERE id = ?', id);
}

export async function contarCatalogo(db: SQLiteDatabase): Promise<number> {
  return (await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM catalogo WHERE activo = 1'))?.n ?? 0;
}

/** Carga el catálogo sugerido de taller (para un taller nuevo); salta los nombres que ya existen. */
export async function cargarCatalogoSugerido(db: SQLiteDatabase): Promise<number> {
  let n = 0;
  await db.withTransactionAsync(async () => {
    for (const p of CATALOGO_SUGERIDO) {
      if (await itemConNombre(db, p.nombre)) continue;
      await db.runAsync('INSERT INTO catalogo (nombre, precio, unidad, tipo, categoria) VALUES (?, ?, ?, ?, ?)', p.nombre, p.precio, p.unidad, p.tipo, p.categoria);
      n++;
    }
  });
  return n;
}
