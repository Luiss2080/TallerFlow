/** HU-03: presupuesto con enlace y aprobación. Si cambia el monto se genera otro y se pide aprobar de nuevo (RP-03). */
import type { SQLiteDatabase } from 'expo-sqlite';

import { esSoloLectura, puedeAprobar, validarNombreAprobacion } from '../lib/orden';
import { obtenerOrden, totalDe, type Orden } from './ordenes';

export type PresupuestoGuardado = {
  id: number;
  orden_id: number;
  token: string;
  monto: number;
  creado_en: string;
  enviado_en: string | null;
  visto_en: string | null;
  aprobado_en: string | null;
  aprobado_por: string | null;
  firma: string | null;
  rechazado_en: string | null;
  motivo: string | null;
  vigente: number;
};

export function listarPresupuestos(db: SQLiteDatabase, ordenId: number): Promise<PresupuestoGuardado[]> {
  return db.getAllAsync<PresupuestoGuardado>('SELECT * FROM presupuestos WHERE orden_id = ? ORDER BY id DESC', ordenId);
}

export function presupuestoPorToken(db: SQLiteDatabase, token: string): Promise<PresupuestoGuardado | null> {
  return db.getFirstAsync<PresupuestoGuardado>('SELECT * FROM presupuestos WHERE token = ?', token);
}

/**
 * Devuelve el presupuesto vigente si su monto es el total actual; si no hay o cambió el monto, deja el
 * anterior como histórico (vigente = 0) y crea uno nuevo con otro token.
 */
export async function presupuestoActual(db: SQLiteDatabase, ordenId: number, nuevoToken: () => string): Promise<{ orden: Orden; presupuesto: PresupuestoGuardado }> {
  let resultado: { orden: Orden; presupuesto: PresupuestoGuardado } | null = null;
  await db.withTransactionAsync(async () => {
    const o = await obtenerOrden(db, ordenId);
    if (!o) throw new Error('La orden ya no existe');
    const total = totalDe(o);
    if (total <= 0) throw new Error('Agrega repuestos o mano de obra antes de enviar el presupuesto.');
    const vigente = await db.getFirstAsync<PresupuestoGuardado>('SELECT * FROM presupuestos WHERE orden_id = ? AND vigente = 1 ORDER BY id DESC LIMIT 1', ordenId);
    if (vigente && Math.abs(vigente.monto - total) < 0.005 && !vigente.rechazado_en) {
      resultado = { orden: o, presupuesto: vigente };
      return;
    }
    await db.runAsync('UPDATE presupuestos SET vigente = 0 WHERE orden_id = ?', ordenId);
    const r = await db.runAsync('INSERT INTO presupuestos (orden_id, token, monto, creado_en) VALUES (?, ?, ?, ?)', ordenId, nuevoToken(), total, new Date().toISOString());
    const nuevo = await db.getFirstAsync<PresupuestoGuardado>('SELECT * FROM presupuestos WHERE id = ?', r.lastInsertRowId);
    resultado = { orden: (await obtenerOrden(db, ordenId))!, presupuesto: nuevo! };
  });
  return resultado!;
}

export async function marcarEnviado(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('UPDATE presupuestos SET enviado_en = COALESCE(enviado_en, ?) WHERE id = ?', new Date().toISOString(), id);
}

/** Primera vez que el cliente abre la página del presupuesto. */
export async function marcarVisto(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('UPDATE presupuestos SET visto_en = COALESCE(visto_en, ?) WHERE id = ?', new Date().toISOString(), id);
}

async function validarRespuesta(db: SQLiteDatabase, token: string) {
  const p = await presupuestoPorToken(db, token);
  if (!p) throw new Error('El enlace no existe o fue reemplazado.');
  const o = await obtenerOrden(db, p.orden_id);
  if (!o) throw new Error('La orden ya no existe');
  if (esSoloLectura(o.estado)) throw new Error('La orden ya fue cerrada.');
  if (!p.vigente) throw new Error('Si cambia el monto se pide aprobar de nuevo. Pide al taller el enlace nuevo.');
  const r = puedeAprobar(p, totalDe(o));
  if (!r.ok) throw new Error(r.motivo);
  return p;
}

/** Aprueba con nombre (y firma opcional): queda fecha y monto aprobado. Valida de nuevo dentro de la transacción. */
export async function aprobarPresupuesto(db: SQLiteDatabase, token: string, nombre: string, firma: string | null): Promise<void> {
  const error = validarNombreAprobacion(nombre);
  if (error) throw new Error(error);
  await db.withTransactionAsync(async () => {
    const p = await validarRespuesta(db, token);
    await db.runAsync('UPDATE presupuestos SET aprobado_en = ?, aprobado_por = ?, firma = ? WHERE id = ? AND aprobado_en IS NULL', new Date().toISOString(), nombre.trim(), firma, p.id);
  });
}

export async function rechazarPresupuesto(db: SQLiteDatabase, token: string, motivo: string | null): Promise<void> {
  await db.withTransactionAsync(async () => {
    const p = await validarRespuesta(db, token);
    await db.runAsync('UPDATE presupuestos SET rechazado_en = ?, motivo = ? WHERE id = ?', new Date().toISOString(), motivo?.trim() || null, p.id);
  });
}
