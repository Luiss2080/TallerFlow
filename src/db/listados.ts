/** Listas de órdenes: filtros por estado, búsqueda por placa o cliente, tablero (HU-04) y resumen del Inicio. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { hoyISO } from '../lib/format';
import { normalizarPlaca } from '../lib/orden';
import { SELECT_ORDEN, type Orden } from './ordenes';

export type FiltroEstado = 'todas' | 'abiertas' | 'recibido' | 'proceso' | 'listo' | 'entregado' | 'por_cobrar' | 'cancelada';
export type OrdenLista = 'recientes' | 'antiguas' | 'monto';

export const FILTROS: { valor: FiltroEstado; texto: string }[] = [
  { valor: 'abiertas', texto: 'En el taller' },
  { valor: 'recibido', texto: 'Recibidos' },
  { valor: 'proceso', texto: 'En proceso' },
  { valor: 'listo', texto: 'Listos' },
  { valor: 'por_cobrar', texto: 'Por cobrar' },
  { valor: 'entregado', texto: 'Entregados' },
  { valor: 'cancelada', texto: 'Canceladas' },
  { valor: 'todas', texto: 'Todas' },
];

/** Total con descuento, en SQL, para filtrar y ordenar sin traer todo. */
export const TOTAL = 'ROUND(subtotal - subtotal * descuento / 100.0, 2)';

function condicion(filtro: FiltroEstado): string {
  switch (filtro) {
    case 'abiertas':
      return "estado IN ('recibido', 'proceso', 'listo')";
    case 'recibido':
    case 'proceso':
    case 'listo':
    case 'entregado':
    case 'cancelada':
      return `estado = '${filtro}'`;
    case 'por_cobrar':
      return `estado != 'cancelada' AND ${TOTAL} - pagado > 0.004`;
    default:
      return '1 = 1';
  }
}

export type Busqueda = { filtro: FiltroEstado; texto: string; orden: OrdenLista; vehiculoId?: number; clienteId?: number; limite: number; desde?: number };

function donde(b: Omit<Busqueda, 'limite' | 'orden'>): { sql: string; args: (string | number | null)[] } {
  const texto = b.texto.trim().toLowerCase();
  const placa = normalizarPlaca(texto);
  const numero = Number(texto.replace(/[^0-9]/g, '')) || -1;
  return {
    sql: `${condicion(b.filtro)} AND (? = '' OR lower(cliente) LIKE ? OR lower(falla) LIKE ? OR upper(replace(replace(placa, ' ', ''), '-', '')) LIKE ? OR numero = ?) AND (? IS NULL OR vehiculo_id = ?) AND (? IS NULL OR cliente_id = ?)`,
    args: [texto, `%${texto}%`, `%${texto}%`, `%${placa}%`, numero, b.vehiculoId ?? null, b.vehiculoId ?? null, b.clienteId ?? null, b.clienteId ?? null],
  };
}

/** Lista de órdenes con filtro, búsqueda (placa, cliente, falla o número) y orden. Pagina en SQL. */
export function buscarOrdenes(db: SQLiteDatabase, b: Busqueda): Promise<Orden[]> {
  const orden = b.orden === 'monto' ? `${TOTAL} DESC, id DESC` : b.orden === 'antiguas' ? 'fecha_ingreso ASC, id ASC' : 'fecha_ingreso DESC, id DESC';
  const w = donde(b);
  return db.getAllAsync<Orden>(`SELECT * FROM (${SELECT_ORDEN}) WHERE ${w.sql} ORDER BY ${orden} LIMIT ? OFFSET ?`, ...w.args, b.limite, b.desde ?? 0);
}

export async function contarOrdenes(db: SQLiteDatabase, b: Omit<Busqueda, 'limite' | 'orden'>): Promise<{ cantidad: number; total: number; saldo: number }> {
  const w = donde(b);
  const f = await db.getFirstAsync<{ cantidad: number; total: number | null; saldo: number | null }>(
    `SELECT COUNT(*) AS cantidad, SUM(${TOTAL}) AS total, SUM(CASE WHEN estado != 'cancelada' THEN ${TOTAL} - pagado ELSE 0 END) AS saldo FROM (${SELECT_ORDEN}) WHERE ${w.sql}`,
    ...w.args,
  );
  return { cantidad: f?.cantidad ?? 0, total: f?.total ?? 0, saldo: f?.saldo ?? 0 };
}

export const PAGINA = 40;

export async function contarPorFiltro(db: SQLiteDatabase): Promise<Record<FiltroEstado, number>> {
  const partes = FILTROS.map((f) => `SUM(CASE WHEN ${condicion(f.valor)} THEN 1 ELSE 0 END) AS ${f.valor}`).join(', ');
  const fila = await db.getFirstAsync<Record<FiltroEstado, number | null>>(`SELECT ${partes} FROM (${SELECT_ORDEN})`);
  return Object.fromEntries(FILTROS.map((f) => [f.valor, fila?.[f.valor] ?? 0])) as Record<FiltroEstado, number>;
}

/** HU-04: órdenes abiertas por columna (recibido, proceso, listo) y las entregadas en los últimos 7 días. */
export async function tablero(db: SQLiteDatabase, hoy = hoyISO()): Promise<Record<'recibido' | 'proceso' | 'listo' | 'entregado', Orden[]>> {
  const lista = await db.getAllAsync<Orden>(
    `SELECT * FROM (${SELECT_ORDEN}) WHERE estado IN ('recibido','proceso','listo') OR (estado = 'entregado' AND julianday(?) - julianday(substr(entregado_en, 1, 10)) <= 7)
     ORDER BY CASE WHEN prometido_para IS NULL THEN 1 ELSE 0 END, prometido_para, fecha_ingreso, id`,
    hoy,
  );
  return {
    recibido: lista.filter((o) => o.estado === 'recibido'),
    proceso: lista.filter((o) => o.estado === 'proceso'),
    listo: lista.filter((o) => o.estado === 'listo'),
    entregado: lista.filter((o) => o.estado === 'entregado'),
  };
}

export type ResumenInicio = { enTaller: number; recibidos: number; enProceso: number; listos: number; porAprobar: number; porCobrar: number; cobradoMes: number; entregadosMes: number; proximosSemana: number };

/** Números del Inicio, calculados desde las partidas, los presupuestos y los cobros. */
export async function resumenInicio(db: SQLiteDatabase, hoy = hoyISO()): Promise<ResumenInicio> {
  const mes = hoy.slice(0, 7);
  const f = await db.getFirstAsync<Omit<ResumenInicio, 'cobradoMes' | 'proximosSemana'>>(
    `SELECT
      COALESCE(SUM(CASE WHEN estado IN ('recibido','proceso','listo') THEN 1 ELSE 0 END), 0) AS enTaller,
      COALESCE(SUM(CASE WHEN estado = 'recibido' THEN 1 ELSE 0 END), 0) AS recibidos,
      COALESCE(SUM(CASE WHEN estado = 'proceso' THEN 1 ELSE 0 END), 0) AS enProceso,
      COALESCE(SUM(CASE WHEN estado = 'listo' THEN 1 ELSE 0 END), 0) AS listos,
      COALESCE(SUM(CASE WHEN estado IN ('recibido','proceso') AND (p_aprobado IS NULL OR ABS(p_monto - ${TOTAL}) > 0.004) AND subtotal > 0 THEN 1 ELSE 0 END), 0) AS porAprobar,
      COALESCE(SUM(CASE WHEN estado != 'cancelada' THEN ${TOTAL} - pagado ELSE 0 END), 0) AS porCobrar,
      COALESCE(SUM(CASE WHEN estado = 'entregado' AND entregado_en LIKE ? THEN 1 ELSE 0 END), 0) AS entregadosMes
     FROM (${SELECT_ORDEN})`,
    `${mes}%`,
  );
  const cobrado = await db.getFirstAsync<{ s: number | null }>('SELECT SUM(monto) AS s FROM pagos WHERE fecha LIKE ?', `${mes}%`);
  const proximos = await db.getFirstAsync<{ n: number }>("SELECT COUNT(*) AS n FROM proximos WHERE activo = 1 AND contactado_en IS NULL AND fecha IS NOT NULL AND julianday(fecha) - julianday(?) <= 7", hoy);
  return { ...(f as Omit<ResumenInicio, 'cobradoMes' | 'proximosSemana'>), cobradoMes: cobrado?.s ?? 0, proximosSemana: proximos?.n ?? 0 };
}

export type Actividad = { tipo: 'estado' | 'pago' | 'aprobado'; id: number; orden_id: number; titulo: string; detalle: string; fecha: string; monto: number | null; estado: string | null };

/** Últimos movimientos del taller para el Inicio y el historial global. */
export function actividadReciente(db: SQLiteDatabase, limite = 8, vehiculoId: number | null = null): Promise<Actividad[]> {
  const filtro = '(? IS NULL OR o.vehiculo_id = ?)';
  return db.getAllAsync<Actividad>(
    `SELECT * FROM (
      SELECT 'estado' AS tipo, e.id, o.id AS orden_id, v.placa || ' · ' || k.nombre AS titulo, o.falla AS detalle, e.fecha, NULL AS monto, e.estado
        FROM estados e JOIN ordenes o ON o.id = e.orden_id JOIN vehiculos v ON v.id = o.vehiculo_id JOIN clientes k ON k.id = v.cliente_id WHERE ${filtro}
      UNION ALL
      SELECT 'pago', g.id, o.id, v.placa || ' · ' || k.nombre, o.falla, g.fecha || 'T' || COALESCE(g.hora, '00:00'), g.monto, NULL
        FROM pagos g JOIN ordenes o ON o.id = g.orden_id JOIN vehiculos v ON v.id = o.vehiculo_id JOIN clientes k ON k.id = v.cliente_id WHERE ${filtro}
      UNION ALL
      SELECT 'aprobado', p.id, o.id, v.placa || ' · ' || k.nombre, o.falla, p.aprobado_en, p.monto, NULL
        FROM presupuestos p JOIN ordenes o ON o.id = p.orden_id JOIN vehiculos v ON v.id = o.vehiculo_id JOIN clientes k ON k.id = v.cliente_id WHERE p.aprobado_en IS NOT NULL AND ${filtro}
     ) ORDER BY fecha DESC LIMIT ?`,
    vehiculoId, vehiculoId, vehiculoId, vehiculoId, vehiculoId, vehiculoId, limite,
  );
}
