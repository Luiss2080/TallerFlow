/** HU-05: línea de tiempo de trabajos con fecha y monto (consulta sobre órdenes, sin tabla nueva). */
import type { SQLiteDatabase } from 'expo-sqlite';

import { normalizarPlaca } from '../lib/orden';
import { TOTAL } from './listados';
import { SELECT_ORDEN, type Orden } from './ordenes';

export type Trabajo = Orden & { trabajos: string | null; total_calc: number };

/** Trabajos anteriores (todas las órdenes no canceladas), del más nuevo al más viejo. */
export function lineaDeTiempo(db: SQLiteDatabase, f: { vehiculoId?: number; texto?: string; tipo?: string | null; soloEntregadas?: boolean; limite?: number; desde?: number } = {}): Promise<Trabajo[]> {
  const t = (f.texto ?? '').trim().toLowerCase();
  const placa = normalizarPlaca(t);
  return db.getAllAsync<Trabajo>(
    `SELECT *, ${TOTAL} AS total_calc, (SELECT group_concat(i.descripcion, ' · ') FROM items_orden i WHERE i.orden_id = x.id) AS trabajos
     FROM (${SELECT_ORDEN}) x
     WHERE estado != 'cancelada' AND (? IS NULL OR vehiculo_id = ?) AND (? = 0 OR estado = 'entregado') AND (? IS NULL OR tipo_vehiculo = ?)
       AND (? = '' OR upper(replace(replace(placa, ' ', ''), '-', '')) LIKE ? OR lower(cliente) LIKE ? OR lower(falla) LIKE ? OR lower(COALESCE(diagnostico, '')) LIKE ?)
     ORDER BY fecha_ingreso DESC, id DESC LIMIT ? OFFSET ?`,
    f.vehiculoId ?? null, f.vehiculoId ?? null, f.soloEntregadas ? 1 : 0, f.tipo ?? null, f.tipo ?? null,
    t, `%${placa}%`, `%${t}%`, `%${t}%`, `%${t}%`, f.limite ?? 60, f.desde ?? 0,
  );
}

/** Agrupa los trabajos por mes («2026-12») manteniendo el orden. */
export function agruparPorMes<T extends { fecha_ingreso: string }>(lista: T[]): { mes: string; items: T[] }[] {
  const grupos: { mes: string; items: T[] }[] = [];
  for (const item of lista) {
    const mes = item.fecha_ingreso.slice(0, 7);
    const ultimo = grupos[grupos.length - 1];
    if (ultimo?.mes === mes) ultimo.items.push(item);
    else grupos.push({ mes, items: [item] });
  }
  return grupos;
}
