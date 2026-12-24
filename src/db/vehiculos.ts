/** HU-01: ficha del vehículo o equipo, búsqueda por placa (RP-01: sin espacios ni mayúsculas). */
import type { SQLiteDatabase } from 'expo-sqlite';

import { normalizarPlaca } from '../lib/orden';
import { PAGADO_O, TOTAL_O } from './clientes';

export type Vehiculo = {
  id: number;
  cliente_id: number;
  cliente: string;
  telefono: string | null;
  placa: string;
  placa_norm: string;
  tipo: string;
  modelo: string | null;
  anio: number | null;
  color: string | null;
  km: number | null;
  favorito: number;
  nota: string | null;
  /** Calculados desde las órdenes. */
  ordenes: number;
  abiertas: number;
  gastado: number;
  porCobrar: number;
  ultima: string | null;
  proximo: string | null;
};

export const SELECT_VEHICULO = `SELECT v.id, v.cliente_id, k.nombre AS cliente, k.telefono, v.placa, v.placa_norm, v.tipo, v.modelo, v.anio, v.color, v.km, v.favorito, v.nota,
  (SELECT COUNT(*) FROM ordenes o WHERE o.vehiculo_id = v.id) AS ordenes,
  (SELECT COUNT(*) FROM ordenes o WHERE o.vehiculo_id = v.id AND o.estado IN ('recibido','proceso','listo')) AS abiertas,
  COALESCE((SELECT SUM(${TOTAL_O}) FROM ordenes o WHERE o.vehiculo_id = v.id AND o.estado != 'cancelada'), 0) AS gastado,
  COALESCE((SELECT SUM(${TOTAL_O} - ${PAGADO_O}) FROM ordenes o WHERE o.vehiculo_id = v.id AND o.estado != 'cancelada'), 0) AS porCobrar,
  (SELECT MAX(o.fecha_ingreso) FROM ordenes o WHERE o.vehiculo_id = v.id) AS ultima,
  (SELECT MIN(p.fecha) FROM proximos p WHERE p.vehiculo_id = v.id AND p.activo = 1) AS proximo
  FROM vehiculos v JOIN clientes k ON k.id = v.cliente_id`;

/** Busca por placa (normalizada), modelo o cliente. Una placa exacta sale primero. */
export function buscarVehiculos(db: SQLiteDatabase, f: { texto?: string; tipo?: string | null; favoritos?: boolean; clienteId?: number; limite?: number; desde?: number } = {}): Promise<Vehiculo[]> {
  const t = (f.texto ?? '').trim().toLowerCase();
  const placa = normalizarPlaca(t);
  return db.getAllAsync<Vehiculo>(
    `SELECT * FROM (${SELECT_VEHICULO}) WHERE (? = '' OR placa_norm LIKE ? OR lower(COALESCE(modelo, '')) LIKE ? OR lower(cliente) LIKE ?)
      AND (? IS NULL OR tipo = ?) AND (? = 0 OR favorito = 1) AND (? IS NULL OR cliente_id = ?)
     ORDER BY (placa_norm = ?) DESC, abiertas DESC, ultima DESC, placa_norm LIMIT ? OFFSET ?`,
    t, `%${placa}%`, `%${t}%`, `%${t}%`, f.tipo ?? null, f.tipo ?? null, f.favoritos ? 1 : 0, f.clienteId ?? null, f.clienteId ?? null, placa, f.limite ?? 200, f.desde ?? 0,
  );
}

export function obtenerVehiculo(db: SQLiteDatabase, id: number): Promise<Vehiculo | null> {
  return db.getFirstAsync<Vehiculo>(`SELECT * FROM (${SELECT_VEHICULO}) WHERE id = ?`, id);
}

/** RP-01: «abc 123» encuentra «ABC-123». */
export function vehiculoPorPlaca(db: SQLiteDatabase, placa: string, excluir?: number): Promise<Vehiculo | null> {
  return db.getFirstAsync<Vehiculo>(`SELECT * FROM (${SELECT_VEHICULO}) WHERE placa_norm = ? AND id != ?`, normalizarPlaca(placa), excluir ?? -1);
}

export async function contarVehiculos(db: SQLiteDatabase): Promise<number> {
  return (await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM vehiculos'))?.n ?? 0;
}

export type DatosVehiculo = { clienteId: number; placa: string; tipo: string; modelo: string | null; anio: number | null; color: string | null; km: number | null; nota: string | null };

/** Guarda la ficha; si la placa ya existe (normalizada) avisa en lugar de duplicarla. */
export async function guardarVehiculo(db: SQLiteDatabase, d: DatosVehiculo, id?: number): Promise<number> {
  const otro = await vehiculoPorPlaca(db, d.placa, id);
  if (otro) throw new Error(`La placa ya está registrada (${otro.placa}, de ${otro.cliente}). La placa se compara sin espacios ni mayúsculas.`);
  const visible = d.placa.trim().toUpperCase().replace(/\s+/g, ' ');
  const v = [d.clienteId, visible, normalizarPlaca(d.placa), d.tipo, d.modelo?.trim() || null, d.anio, d.color?.trim() || null, d.km, d.nota?.trim() || null] as const;
  if (id != null) {
    await db.runAsync('UPDATE vehiculos SET cliente_id = ?, placa = ?, placa_norm = ?, tipo = ?, modelo = ?, anio = ?, color = ?, km = ?, nota = ? WHERE id = ?', ...v, id);
    return id;
  }
  const r = await db.runAsync('INSERT INTO vehiculos (cliente_id, placa, placa_norm, tipo, modelo, anio, color, km, nota, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', ...v, new Date().toISOString());
  return r.lastInsertRowId;
}

export async function cambiarFavoritoVehiculo(db: SQLiteDatabase, id: number, favorito: boolean): Promise<void> {
  await db.runAsync('UPDATE vehiculos SET favorito = ? WHERE id = ?', favorito ? 1 : 0, id);
}

/** Borra el vehículo con sus órdenes, fotos, cobros y próximos servicios (en cascada). */
export async function borrarVehiculo(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM vehiculos WHERE id = ?', id);
}
