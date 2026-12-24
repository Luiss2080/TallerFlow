/** HU-06: próximos servicios por vehículo. Reprogramar cancela el aviso anterior (RP-06). */
import type { SQLiteDatabase } from 'expo-sqlite';

import { aCancelar } from '../lib/proximos';

export type ProximoServicio = {
  id: number;
  vehiculo_id: number;
  orden_id: number | null;
  fecha: string | null;
  km: number | null;
  aviso_id: string | null;
  nota: string | null;
  activo: number;
  creado_en: string;
  contactado_en: string | null;
  placa: string;
  modelo: string | null;
  tipo: string;
  km_actual: number | null;
  cliente: string;
  cliente_id: number;
  telefono: string | null;
};

const SELECT = `SELECT p.id, p.vehiculo_id, p.orden_id, p.fecha, p.km, p.aviso_id, p.nota, p.activo, p.creado_en, p.contactado_en,
  v.placa, v.modelo, v.tipo, v.km AS km_actual, k.nombre AS cliente, k.id AS cliente_id, k.telefono
  FROM proximos p JOIN vehiculos v ON v.id = p.vehiculo_id JOIN clientes k ON k.id = v.cliente_id`;

export function listarProximos(db: SQLiteDatabase, f: { vehiculoId?: number; activos?: boolean } = {}): Promise<ProximoServicio[]> {
  return db.getAllAsync<ProximoServicio>(
    `${SELECT} WHERE (? IS NULL OR p.vehiculo_id = ?) AND (? = 0 OR p.activo = 1) ORDER BY p.activo DESC, COALESCE(p.fecha, '9999'), p.id DESC`,
    f.vehiculoId ?? null, f.vehiculoId ?? null, f.activos ? 1 : 0,
  );
}

export function obtenerProximo(db: SQLiteDatabase, id: number): Promise<ProximoServicio | null> {
  return db.getFirstAsync<ProximoServicio>(`${SELECT} WHERE p.id = ?`, id);
}

/**
 * Programa el próximo servicio del vehículo. RP-06: deja inactivos los anteriores y devuelve sus avisos
 * locales para cancelarlos. El aviso nuevo se agenda afuera y se guarda con `guardarAvisoId`.
 */
export async function programarProximo(db: SQLiteDatabase, d: { vehiculoId: number; ordenId: number | null; fecha: string | null; km: number | null; nota: string }): Promise<{ id: number; cancelar: string[] }> {
  let id = 0;
  let cancelar: string[] = [];
  await db.withTransactionAsync(async () => {
    const activos = await db.getAllAsync<{ id: number; activo: number; aviso_id: string | null }>('SELECT id, activo, aviso_id FROM proximos WHERE vehiculo_id = ? AND activo = 1', d.vehiculoId);
    const c = aCancelar(activos);
    cancelar = c.avisos;
    const ahora = new Date().toISOString();
    for (const pid of c.proximos) await db.runAsync('UPDATE proximos SET activo = 0, cancelado_en = ? WHERE id = ?', ahora, pid);
    const r = await db.runAsync('INSERT INTO proximos (vehiculo_id, orden_id, fecha, km, nota, creado_en) VALUES (?, ?, ?, ?, ?, ?)', d.vehiculoId, d.ordenId, d.fecha, d.km, d.nota.trim(), ahora);
    id = r.lastInsertRowId;
  });
  return { id, cancelar };
}

export async function guardarAvisoId(db: SQLiteDatabase, id: number, avisoId: string | null): Promise<void> {
  await db.runAsync('UPDATE proximos SET aviso_id = ? WHERE id = ?', avisoId, id);
}

/** Se le escribió al cliente para recordarle el servicio. */
export async function marcarContactado(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('UPDATE proximos SET contactado_en = ? WHERE id = ?', new Date().toISOString(), id);
}

/** Cancela sin reprogramar; devuelve el aviso local a cancelar. */
export async function cancelarProximo(db: SQLiteDatabase, id: number): Promise<string | null> {
  const p = await db.getFirstAsync<{ aviso_id: string | null }>('SELECT aviso_id FROM proximos WHERE id = ?', id);
  await db.runAsync('UPDATE proximos SET activo = 0, cancelado_en = ? WHERE id = ?', new Date().toISOString(), id);
  return p?.aviso_id ?? null;
}
