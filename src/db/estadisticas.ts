/** Consultas de Estadísticas: facturado y cobrado por mes, órdenes por estado y rankings. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { inicioMes, sumarMeses } from '../lib/fechas';
import { TOTAL } from './listados';
import { SELECT_ORDEN } from './ordenes';

export type Mes = { mes: string; facturado: number; cobrado: number; ordenes: number };
export type PorEstado = { recibido: number; proceso: number; listo: number; entregado: number; cancelada: number };
export type Ranking = { clave: string; texto: string; valor: number; id?: number };

/** Una fila por mes de los últimos `meses`, con ceros donde no hubo movimiento. */
export async function serieMeses(db: SQLiteDatabase, hoy: string, meses: number): Promise<Mes[]> {
  const desde = sumarMeses(inicioMes(hoy), -(meses - 1));
  const [ords, pag] = await Promise.all([
    db.getAllAsync<{ mes: string; facturado: number; ordenes: number }>(
      `SELECT substr(fecha_ingreso, 1, 7) AS mes, SUM(${TOTAL}) AS facturado, COUNT(*) AS ordenes FROM (${SELECT_ORDEN}) WHERE estado != 'cancelada' AND fecha_ingreso >= ? GROUP BY mes`,
      desde,
    ),
    db.getAllAsync<{ mes: string; cobrado: number }>('SELECT substr(fecha, 1, 7) AS mes, SUM(monto) AS cobrado FROM pagos WHERE fecha >= ? GROUP BY mes', desde),
  ]);
  return Array.from({ length: meses }, (_, i) => {
    const mes = sumarMeses(desde, i);
    const clave = mes.slice(0, 7);
    const o = ords.find((x) => x.mes === clave);
    return { mes, facturado: o?.facturado ?? 0, ordenes: o?.ordenes ?? 0, cobrado: pag.find((x) => x.mes === clave)?.cobrado ?? 0 };
  });
}

export async function porEstado(db: SQLiteDatabase, desde: string): Promise<PorEstado> {
  const f = await db.getFirstAsync<PorEstado>(
    `SELECT SUM(estado = 'recibido') AS recibido, SUM(estado = 'proceso') AS proceso, SUM(estado = 'listo') AS listo,
      SUM(estado = 'entregado') AS entregado, SUM(estado = 'cancelada') AS cancelada FROM ordenes WHERE fecha_ingreso >= ?`,
    desde,
  );
  return { recibido: f?.recibido ?? 0, proceso: f?.proceso ?? 0, listo: f?.listo ?? 0, entregado: f?.entregado ?? 0, cancelada: f?.cancelada ?? 0 };
}

/** Repuestos frente a mano de obra en lo facturado desde `desde`. */
export async function repuestosVsManoObra(db: SQLiteDatabase, desde: string): Promise<{ repuestos: number; manoObra: number }> {
  const f = await db.getFirstAsync<{ repuestos: number | null; manoObra: number | null }>(
    `SELECT SUM(CASE WHEN i.tipo = 'repuesto' THEN i.cantidad * i.precio ELSE 0 END) AS repuestos, SUM(CASE WHEN i.tipo = 'mano_obra' THEN i.cantidad * i.precio ELSE 0 END) AS manoObra
     FROM items_orden i JOIN ordenes o ON o.id = i.orden_id WHERE o.estado != 'cancelada' AND o.fecha_ingreso >= ?`,
    desde,
  );
  return { repuestos: f?.repuestos ?? 0, manoObra: f?.manoObra ?? 0 };
}

/** Los clientes con más facturado desde `desde`. */
export function topClientes(db: SQLiteDatabase, desde: string, limite = 5): Promise<Ranking[]> {
  return db.getAllAsync<Ranking>(
    `SELECT CAST(cliente_id AS TEXT) AS clave, cliente AS texto, cliente_id AS id, SUM(${TOTAL}) AS valor
     FROM (${SELECT_ORDEN}) WHERE estado != 'cancelada' AND fecha_ingreso >= ? GROUP BY cliente_id ORDER BY valor DESC LIMIT ?`,
    desde, limite,
  );
}

/** Lo facturado por rubro (según el catálogo de cada partida). */
export function porRubro(db: SQLiteDatabase, desde: string): Promise<Ranking[]> {
  return db.getAllAsync<Ranking>(
    `SELECT COALESCE(g.categoria, 'otros') AS clave, COALESCE(g.categoria, 'otros') AS texto, SUM(i.cantidad * i.precio) AS valor
     FROM items_orden i JOIN ordenes o ON o.id = i.orden_id LEFT JOIN catalogo g ON g.id = i.catalogo_id
     WHERE o.estado != 'cancelada' AND o.fecha_ingreso >= ? GROUP BY clave ORDER BY valor DESC LIMIT 6`,
    desde,
  );
}

/** Días promedio entre el ingreso y la entrega. */
export async function diasPromedio(db: SQLiteDatabase, desde: string): Promise<number | null> {
  const f = await db.getFirstAsync<{ d: number | null }>("SELECT AVG(julianday(substr(entregado_en, 1, 10)) - julianday(fecha_ingreso)) AS d FROM ordenes WHERE estado = 'entregado' AND fecha_ingreso >= ?", desde);
  return f?.d == null ? null : Math.round(f.d * 10) / 10;
}
