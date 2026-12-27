import type { SQLiteDatabase } from 'expo-sqlite';

import { CUENTAS_DEMO, TIENDAS_DEMO } from '../lib/demo';
import { PLANTILLAS_INICIALES } from '../lib/mensajes';
import { buscarUsuario, crearUsuario } from './cuentas';
import { sembrarDemo } from './demo';
import { migrarBaseDeDatos, migrarCuentas } from './index';
import { guardarNombreNegocio } from './negocio';
import { MODO_DEMO } from '../modoDemo';

/** Prepara la base de cuentas al abrir la app: migra y, en modo demostración, crea las cuentas de demostración. */
export async function prepararCuentas(db: SQLiteDatabase): Promise<void> {
  await migrarCuentas(db);
  if (MODO_DEMO) {
    for (const c of CUENTAS_DEMO) {
      if (!(await buscarUsuario(db, c.usuario))) await crearUsuario(db, c);
    }
  }
}

/**
 * Prepara la base de un taller: migra, carga las plantillas de mensajes que falten,
 * guarda el nombre de un taller recién registrado y siembra el de demostración.
 */
export async function prepararTienda(db: SQLiteDatabase, tienda: string, nombreNuevo?: string | null): Promise<void> {
  await migrarBaseDeDatos(db);
  for (const p of PLANTILLAS_INICIALES) {
    await db.runAsync('INSERT OR IGNORE INTO plantillas (clave, nombre, texto) VALUES (?, ?, ?)', p.clave, p.nombre, p.texto);
  }
  if (tienda === 'demo' && MODO_DEMO) await sembrarDemo(db);
  const tiene = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM negocio');
  if (!tiene?.n) {
    const nombre = nombreNuevo?.trim() || TIENDAS_DEMO[tienda];
    if (nombre) await guardarNombreNegocio(db, nombre);
  }
}
