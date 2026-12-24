/** HU-02: fotos de ingreso de la orden, con fecha y nota. Sin cámara la orden igual se guarda (RP-02). */
import type { SQLiteDatabase } from 'expo-sqlite';

import { esSoloLectura } from '../lib/orden';

export type Foto = { id: number; orden_id: number; uri: string; nota: string | null; fecha: string; momento: string };

export function listarFotos(db: SQLiteDatabase, ordenId: number): Promise<Foto[]> {
  return db.getAllAsync<Foto>('SELECT id, orden_id, uri, nota, fecha, momento FROM fotos WHERE orden_id = ? ORDER BY fecha, id', ordenId);
}

async function exigirAbierta(db: SQLiteDatabase, ordenId: number) {
  const o = await db.getFirstAsync<{ estado: string }>('SELECT estado FROM ordenes WHERE id = ?', ordenId);
  if (!o) throw new Error('La orden ya no existe');
  if (esSoloLectura(o.estado)) throw new Error('Una orden entregada es de solo lectura.');
}

export async function agregarFoto(db: SQLiteDatabase, d: { ordenId: number; uri: string; nota: string | null; momento?: string }): Promise<number> {
  await exigirAbierta(db, d.ordenId);
  const r = await db.runAsync('INSERT INTO fotos (orden_id, uri, nota, fecha, momento) VALUES (?, ?, ?, ?, ?)', d.ordenId, d.uri, d.nota?.trim() || null, new Date().toISOString(), d.momento ?? 'ingreso');
  return r.lastInsertRowId;
}

export async function editarNotaFoto(db: SQLiteDatabase, id: number, ordenId: number, nota: string): Promise<void> {
  await exigirAbierta(db, ordenId);
  await db.runAsync('UPDATE fotos SET nota = ? WHERE id = ?', nota.trim() || null, id);
}

export async function borrarFoto(db: SQLiteDatabase, id: number, ordenId: number): Promise<void> {
  await exigirAbierta(db, ordenId);
  await db.runAsync('DELETE FROM fotos WHERE id = ?', id);
}
