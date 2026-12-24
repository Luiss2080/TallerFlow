/** Datos del taller para los PDF: nombre, logo, teléfono, dirección, condiciones y días de validez del presupuesto. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { guardarAjuste, leerAjuste } from './ajustes';

export type Negocio = { nombre: string; telefono: string | null; direccion: string | null; condiciones: string | null; logo: string | null; vigencia: number };

export const VIGENCIA_DEFECTO = 7;

export async function leerNegocio(db: SQLiteDatabase): Promise<Negocio> {
  const f = await db.getFirstAsync<{ nombre: string | null; logo_uri: string | null; telefono: string | null; condiciones: string | null }>('SELECT nombre, logo_uri, telefono, condiciones FROM negocio ORDER BY id LIMIT 1');
  const [direccion, vigencia] = await Promise.all([leerAjuste(db, 'negocio_direccion'), leerAjuste(db, 'vigencia_dias')]);
  return {
    nombre: f?.nombre?.trim() || 'Mi taller',
    telefono: f?.telefono ?? null,
    direccion,
    condiciones: f?.condiciones ?? null,
    logo: f?.logo_uri ?? null,
    vigencia: Number(vigencia) || VIGENCIA_DEFECTO,
  };
}

/** Hay una sola fila de negocio por base: se actualiza o se crea. */
export async function guardarNegocio(db: SQLiteDatabase, n: Negocio): Promise<void> {
  const fila = await db.getFirstAsync<{ id: number }>('SELECT id FROM negocio ORDER BY id LIMIT 1');
  const v = [n.nombre.trim(), n.logo, n.telefono?.trim() || null, n.condiciones?.trim() || null] as const;
  if (fila) await db.runAsync('UPDATE negocio SET nombre = ?, logo_uri = ?, telefono = ?, condiciones = ? WHERE id = ?', ...v, fila.id);
  else await db.runAsync('INSERT INTO negocio (nombre, logo_uri, telefono, condiciones) VALUES (?, ?, ?, ?)', ...v);
  await guardarAjuste(db, 'negocio_direccion', n.direccion?.trim() ?? '');
  await guardarAjuste(db, 'vigencia_dias', String(n.vigencia));
}

export async function nombreNegocio(db: SQLiteDatabase): Promise<string> {
  return (await leerNegocio(db)).nombre;
}

/** Guarda solo el nombre (al registrar un negocio nuevo). */
export async function guardarNombreNegocio(db: SQLiteDatabase, nombre: string): Promise<void> {
  const n = await leerNegocio(db);
  await guardarNegocio(db, { ...n, nombre });
}
