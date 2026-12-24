/** Órdenes de trabajo: alta, edición, partidas, estados con historial (HU-04) y borrado. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { hoyISO } from '../lib/format';
import { calcularTotales, esSoloLectura, estadoPresupuesto, MENSAJES, puedeCambiarEstado, saldoDe, type Estado, type EstadoPresupuesto, type Partida, type Presupuesto } from '../lib/orden';

export type Orden = {
  id: number;
  numero: number;
  vehiculo_id: number;
  cliente_id: number;
  cliente: string;
  telefono: string | null;
  placa: string;
  modelo: string | null;
  tipo_vehiculo: string;
  fecha_ingreso: string;
  estado: Estado;
  falla: string;
  diagnostico: string | null;
  km_ingreso: number | null;
  combustible: string | null;
  observaciones: string | null;
  descuento: number;
  mecanico: string | null;
  prometido_para: string | null;
  entregado_en: string | null;
  ultimo_contacto: string | null;
  creado_por: string | null;
  actualizado_en: string | null;
  /** Calculados en SQL desde las partidas, los cobros y las fotos (RB-05). */
  subtotal: number;
  pagado: number;
  fotos: number;
  /** Presupuesto vigente (el último generado). */
  p_monto: number | null;
  p_token: string | null;
  p_enviado: string | null;
  p_aprobado: string | null;
  p_aprobado_por: string | null;
  p_firma: string | null;
  p_rechazado: string | null;
};

export type ItemGuardado = Partida & { id: number; orden: number };
export type Pago = { id: number; monto: number; fecha: string; hora: string | null; medio: string; nota: string | null; numero: number; registrado_por: string | null };

const P = '(SELECT %s FROM presupuestos p WHERE p.orden_id = o.id AND p.vigente = 1 ORDER BY p.id DESC LIMIT 1)';
const pres = (col: string) => P.replace('%s', col);

export const SELECT_ORDEN = `SELECT o.id, o.numero, o.vehiculo_id, v.cliente_id, k.nombre AS cliente, k.telefono, v.placa, v.modelo, v.tipo AS tipo_vehiculo,
  o.fecha_ingreso, o.estado, o.falla, o.diagnostico, o.km_ingreso, o.combustible, o.observaciones, o.descuento, o.mecanico,
  o.prometido_para, o.entregado_en, o.ultimo_contacto, o.creado_por, o.actualizado_en,
  COALESCE((SELECT SUM(ROUND(i.cantidad * i.precio, 2)) FROM items_orden i WHERE i.orden_id = o.id), 0) AS subtotal,
  COALESCE((SELECT SUM(g.monto) FROM pagos g WHERE g.orden_id = o.id), 0) AS pagado,
  (SELECT COUNT(*) FROM fotos f WHERE f.orden_id = o.id) AS fotos,
  ${pres('monto')} AS p_monto, ${pres('token')} AS p_token, ${pres('enviado_en')} AS p_enviado, ${pres('aprobado_en')} AS p_aprobado,
  ${pres('aprobado_por')} AS p_aprobado_por, ${pres('firma')} AS p_firma, ${pres('rechazado_en')} AS p_rechazado
  FROM ordenes o JOIN vehiculos v ON v.id = o.vehiculo_id JOIN clientes k ON k.id = v.cliente_id`;

/** Total con el descuento aplicado (se calcula, no se escribe a mano). */
export const totalDe = (o: Pick<Orden, 'subtotal' | 'descuento'>) => calcularTotales([{ tipo: 'repuesto', cantidad: 1, precio: o.subtotal }], o.descuento).total;
export const saldoOrden = (o: Pick<Orden, 'subtotal' | 'descuento' | 'pagado'>) => saldoDe(totalDe(o), [{ monto: o.pagado }]);

export function presupuestoDe(o: Orden): Presupuesto | null {
  return o.p_monto == null ? null : { monto: o.p_monto, enviado_en: o.p_enviado, aprobado_en: o.p_aprobado, rechazado_en: o.p_rechazado };
}

export const estadoPresupuestoDe = (o: Orden): EstadoPresupuesto => estadoPresupuesto(presupuestoDe(o), totalDe(o));

export function obtenerOrden(db: SQLiteDatabase, id: number): Promise<Orden | null> {
  return db.getFirstAsync<Orden>(`${SELECT_ORDEN} WHERE o.id = ?`, id);
}

export function listarItems(db: SQLiteDatabase, id: number): Promise<ItemGuardado[]> {
  return db.getAllAsync<ItemGuardado>('SELECT id, tipo, descripcion, cantidad, precio, unidad, catalogo_id, orden FROM items_orden WHERE orden_id = ? ORDER BY orden, id', id);
}

export function listarPagos(db: SQLiteDatabase, id: number): Promise<Pago[]> {
  return db.getAllAsync<Pago>('SELECT id, monto, fecha, hora, medio, nota, numero, registrado_por FROM pagos WHERE orden_id = ? ORDER BY fecha DESC, id DESC', id);
}

export type CambioEstado = { id: number; estado: string; fecha: string; usuario: string | null; nota: string | null };

export function listarEstados(db: SQLiteDatabase, id: number): Promise<CambioEstado[]> {
  return db.getAllAsync<CambioEstado>('SELECT id, estado, fecha, usuario, nota FROM estados WHERE orden_id = ? ORDER BY fecha, id', id);
}

export async function siguienteNumero(db: SQLiteDatabase, tabla: 'ordenes' | 'pagos'): Promise<number> {
  return ((await db.getFirstAsync<{ n: number | null }>(`SELECT MAX(numero) AS n FROM ${tabla}`))?.n ?? 0) + 1;
}

export type DatosOrden = {
  vehiculoId: number;
  falla: string;
  diagnostico: string | null;
  km: number | null;
  combustible: string | null;
  observaciones: string | null;
  descuento: number;
  mecanico: string | null;
  prometidoPara: string | null;
  partidas: Partida[];
  fecha?: string;
};

async function escribirPartidas(db: SQLiteDatabase, id: number, partidas: Partida[]) {
  await db.runAsync('DELETE FROM items_orden WHERE orden_id = ?', id);
  let orden = 0;
  for (const p of partidas) {
    await db.runAsync(
      'INSERT INTO items_orden (orden_id, tipo, descripcion, cantidad, precio, unidad, catalogo_id, orden) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      id, p.tipo, p.descripcion.trim(), p.cantidad, p.precio, p.unidad ?? null, p.catalogo_id ?? null, orden++,
    );
  }
}

/** Guarda el total calculado (RB-05) en la columna heredada `total`, para reportes y respaldo. */
async function guardarTotal(db: SQLiteDatabase, id: number) {
  const o = await obtenerOrden(db, id);
  if (o) await db.runAsync('UPDATE ordenes SET total = ? WHERE id = ?', totalDe(o), id);
}

/** Crea la orden «recibido» con sus partidas y la primera línea del historial, en una transacción. */
export async function crearOrden(db: SQLiteDatabase, d: DatosOrden, usuario: string | null): Promise<number> {
  let id = 0;
  await db.withTransactionAsync(async () => {
    const numero = await siguienteNumero(db, 'ordenes');
    const ahora = new Date().toISOString();
    const r = await db.runAsync(
      `INSERT INTO ordenes (vehiculo_id, fecha_ingreso, estado, diagnostico, numero, falla, km_ingreso, combustible, observaciones, descuento, mecanico, prometido_para, creado_por, actualizado_en)
       VALUES (?, ?, 'recibido', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      d.vehiculoId, d.fecha ?? hoyISO(), d.diagnostico, numero, d.falla.trim(), d.km, d.combustible, d.observaciones, d.descuento, d.mecanico, d.prometidoPara, usuario, ahora,
    );
    id = r.lastInsertRowId;
    await escribirPartidas(db, id, d.partidas);
    await db.runAsync('INSERT INTO estados (orden_id, estado, fecha, usuario) VALUES (?, ?, ?, ?)', id, 'recibido', ahora, usuario);
    if (d.km != null) await db.runAsync('UPDATE vehiculos SET km = MAX(COALESCE(km, 0), ?) WHERE id = ?', d.km, d.vehiculoId);
    await guardarTotal(db, id);
  });
  return id;
}

async function exigirEditable(db: SQLiteDatabase, id: number) {
  const actual = await db.getFirstAsync<{ estado: string }>('SELECT estado FROM ordenes WHERE id = ?', id);
  if (!actual) throw new Error('La orden ya no existe');
  if (esSoloLectura(actual.estado)) throw new Error(actual.estado === 'entregado' ? MENSAJES.rp05 : 'La orden está cancelada.');
}

/** Edita la orden (RP-05: entregada o cancelada no se toca). El presupuesto queda desactualizado si cambia el total. */
export async function editarOrden(db: SQLiteDatabase, id: number, d: DatosOrden): Promise<void> {
  await db.withTransactionAsync(async () => {
    await exigirEditable(db, id);
    await db.runAsync(
      'UPDATE ordenes SET vehiculo_id = ?, falla = ?, diagnostico = ?, km_ingreso = ?, combustible = ?, observaciones = ?, descuento = ?, mecanico = ?, prometido_para = ?, actualizado_en = ? WHERE id = ?',
      d.vehiculoId, d.falla.trim(), d.diagnostico, d.km, d.combustible, d.observaciones, d.descuento, d.mecanico, d.prometidoPara, new Date().toISOString(), id,
    );
    await escribirPartidas(db, id, d.partidas);
    if (d.km != null) await db.runAsync('UPDATE vehiculos SET km = MAX(COALESCE(km, 0), ?) WHERE id = ?', d.km, d.vehiculoId);
    await guardarTotal(db, id);
  });
}

/** Solo el diagnóstico (lo carga el mecánico desde el detalle). */
export async function guardarDiagnostico(db: SQLiteDatabase, id: number, diagnostico: string): Promise<void> {
  await exigirEditable(db, id);
  await db.runAsync('UPDATE ordenes SET diagnostico = ?, actualizado_en = ? WHERE id = ?', diagnostico.trim() || null, new Date().toISOString(), id);
}

/** Borra la orden y, en cascada, sus partidas, fotos, presupuestos, estados, cobros y mensajes. */
export async function borrarOrden(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM ordenes WHERE id = ?', id);
}

/** HU-04 / RP-04: cambia el estado validando dentro de la transacción y anota la línea del historial. */
export async function cambiarEstado(db: SQLiteDatabase, id: number, hacia: Estado, usuario: string | null, nota: string | null = null): Promise<void> {
  await db.withTransactionAsync(async () => {
    const o = await obtenerOrden(db, id);
    if (!o) throw new Error('La orden ya no existe');
    const r = puedeCambiarEstado(o.estado, hacia, estadoPresupuestoDe(o));
    if (!r.ok) throw new Error(r.motivo);
    const ahora = new Date().toISOString();
    await db.runAsync('UPDATE ordenes SET estado = ?, entregado_en = ?, actualizado_en = ? WHERE id = ?', hacia, hacia === 'entregado' ? ahora : null, ahora, id);
    await db.runAsync('INSERT INTO estados (orden_id, estado, fecha, usuario, nota) VALUES (?, ?, ?, ?, ?)', id, hacia, ahora, usuario, nota?.trim() || null);
  });
}

/** Guarda que se le escribió al cliente (aviso de listo, presupuesto, cobro) con la plantilla usada. */
export async function anotarMensaje(db: SQLiteDatabase, d: { ordenId?: number | null; vehiculoId?: number | null; clave: string; usuario: string | null }): Promise<void> {
  const ahora = new Date().toISOString();
  await db.runAsync('INSERT INTO mensajes (orden_id, vehiculo_id, clave, fecha, usuario) VALUES (?, ?, ?, ?, ?)', d.ordenId ?? null, d.vehiculoId ?? null, d.clave, ahora, d.usuario);
  if (d.ordenId) await db.runAsync('UPDATE ordenes SET ultimo_contacto = ? WHERE id = ?', ahora, d.ordenId);
}

export function listarMensajes(db: SQLiteDatabase, ordenId: number): Promise<{ id: number; clave: string; fecha: string; usuario: string | null }[]> {
  return db.getAllAsync('SELECT id, clave, fecha, usuario FROM mensajes WHERE orden_id = ? ORDER BY fecha DESC', ordenId);
}

/** Registra el cobro validando el saldo dentro de la transacción. */
export async function registrarPago(db: SQLiteDatabase, id: number, d: { monto: number; medio: string; nota: string | null; fecha: string; hora: string; usuario: string | null }): Promise<number> {
  let pagoId = 0;
  await db.withTransactionAsync(async () => {
    const o = await obtenerOrden(db, id);
    if (!o) throw new Error('La orden ya no existe');
    if (o.estado === 'cancelada') throw new Error('No se cobra una orden cancelada');
    if (d.monto <= 0 || d.monto > saldoOrden(o) + 0.001) throw new Error('No se acepta un cobro mayor al saldo.');
    const numero = await siguienteNumero(db, 'pagos');
    const r = await db.runAsync('INSERT INTO pagos (orden_id, monto, fecha, hora, medio, nota, numero, registrado_por) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', id, d.monto, d.fecha, d.hora, d.medio, d.nota, numero, d.usuario);
    pagoId = r.lastInsertRowId;
  });
  return pagoId;
}

export async function borrarPago(db: SQLiteDatabase, ordenId: number, pagoId: number): Promise<void> {
  await db.runAsync('DELETE FROM pagos WHERE id = ? AND orden_id = ?', pagoId, ordenId);
}
