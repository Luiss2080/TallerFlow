import type { SQLiteDatabase } from 'expo-sqlite';

import { CATALOGO_SUGERIDO, CLIENTES_DEMO, firmaDemo, ORDENES_DEMO, TIENDAS_DEMO, VEHICULOS_DEMO, aleatorio } from '../lib/demo';
import { sumarDias } from '../lib/fechas';
import { hoyISO, redondear } from '../lib/format';
import { calcularTotales, FLUJO } from '../lib/orden';
import { guardarNegocio } from './negocio';

/** Fecha y hora ISO a N días de hoy, con una hora de trabajo. */
const momento = (hoy: string, dias: number, hora: string) => `${sumarDias(hoy, -dias)}T${hora}:00.000Z`;

/**
 * Siembra el taller de demostración: catálogo, 8 clientes, 9 vehículos (autos, camionetas, motos y un
 * generador) y 13 órdenes en todos los estados, con presupuestos aprobados, enviados y desactualizados,
 * cobros, historial de estados y próximos servicios. Las fechas se calculan desde hoy.
 */
export async function sembrarDemo(db: SQLiteDatabase, hoy: string = hoyISO()): Promise<void> {
  const ya = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM clientes');
  if ((ya?.n ?? 0) > 0) return;
  const r = aleatorio(20261224);
  const hora = () => `${String(8 + Math.floor(r() * 10)).padStart(2, '0')}:${String(Math.floor(r() * 60)).padStart(2, '0')}`;

  await db.withTransactionAsync(async () => {
    await guardarNegocio(db, {
      nombre: TIENDAS_DEMO.demo,
      telefono: '+591 712 34600',
      direccion: 'Av. Roca y Coronado 820, Santa Cruz',
      condiciones: 'Los repuestos cambiados se entregan al cliente.\nGarantía de 3 meses o 5.000 km en la mano de obra.',
      logo: null,
      vigencia: 7,
    });

    const catalogo: number[] = [];
    for (const p of CATALOGO_SUGERIDO) {
      catalogo.push((await db.runAsync('INSERT INTO catalogo (nombre, precio, unidad, tipo, categoria) VALUES (?, ?, ?, ?, ?)', p.nombre, p.precio, p.unidad, p.tipo, p.categoria)).lastInsertRowId);
    }
    const clientes: number[] = [];
    for (const c of CLIENTES_DEMO) {
      clientes.push((await db.runAsync('INSERT INTO clientes (nombre, telefono, nota, favorito, creado_en) VALUES (?, ?, ?, ?, ?)', c.nombre, c.telefono, c.nota ?? null, c.favorito ? 1 : 0, sumarDias(hoy, -300))).lastInsertRowId);
    }
    const vehiculos: number[] = [];
    for (const v of VEHICULOS_DEMO) {
      vehiculos.push(
        (await db.runAsync(
          'INSERT INTO vehiculos (cliente_id, placa, placa_norm, tipo, modelo, anio, color, km, favorito, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          clientes[v.cliente], v.placa, v.placa.replace(/[\s.-]/g, '').toUpperCase(), v.tipo, v.modelo, v.anio, v.color, v.km, v.favorito ? 1 : 0, sumarDias(hoy, -300),
        )).lastInsertRowId,
      );
    }

    let numero = 0;
    let recibo = 0;
    const orden = [...ORDENES_DEMO].sort((a, b) => b.hace - a.hace);
    for (const [i, o] of orden.entries()) {
      numero += 1;
      const v = VEHICULOS_DEMO[o.vehiculo];
      const fecha = sumarDias(hoy, -o.hace);
      const km = v.km != null ? Math.max(0, v.km - o.hace * 40) : null;
      const entregado = o.estado === 'entregado' ? momento(hoy, Math.max(o.hace - 2, 0), '17:30') : null;
      const res = await db.runAsync(
        `INSERT INTO ordenes (vehiculo_id, fecha_ingreso, estado, diagnostico, numero, falla, km_ingreso, combustible, observaciones, descuento, mecanico, prometido_para, entregado_en, creado_por, actualizado_en)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        vehiculos[o.vehiculo], fecha, o.estado, o.diagnostico ?? null, numero, o.falla, km, v.tipo === 'equipo' ? null : ['1/4', '1/2', '3/4'][i % 3], o.observaciones ?? null, o.descuento ?? 0,
        'Mario Céspedes', o.prometido != null ? sumarDias(hoy, -o.prometido) : null, entregado, 'Hugo Arteaga', momento(hoy, Math.max(o.hace - 1, 0), hora()),
      );
      const id = res.lastInsertRowId;
      const partidas = o.partidas.map(([k, cantidad]) => ({ ...CATALOGO_SUGERIDO[k], cantidad, catalogo_id: catalogo[k] }));
      for (const [pos, p] of partidas.entries()) {
        await db.runAsync('INSERT INTO items_orden (orden_id, tipo, descripcion, cantidad, precio, unidad, catalogo_id, orden) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', id, p.tipo, p.nombre, p.cantidad, p.precio, p.unidad, p.catalogo_id, pos);
      }
      const total = calcularTotales(partidas, o.descuento ?? 0).total;
      await db.runAsync('UPDATE ordenes SET total = ? WHERE id = ?', total, id);

      // Historial de estados: cada paso del flujo hasta el actual, un día después del anterior.
      const pasos = o.estado === 'cancelada' ? ['recibido', 'cancelada'] : FLUJO.slice(0, FLUJO.indexOf(o.estado) + 1);
      for (const [j, e] of pasos.entries()) await db.runAsync('INSERT INTO estados (orden_id, estado, fecha, usuario) VALUES (?, ?, ?, ?)', id, e, momento(hoy, Math.max(o.hace - j, 0), j ? hora() : '08:15'), j % 2 ? 'Mario Céspedes' : 'Hugo Arteaga');

      if (o.presupuesto) {
        const monto = o.presupuesto === 'desactualizado' ? redondear(total - 150) : total;
        const aprobado = o.presupuesto !== 'enviado';
        await db.runAsync(
          'INSERT INTO presupuestos (orden_id, token, monto, creado_en, enviado_en, visto_en, aprobado_en, aprobado_por, firma) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
          id, `demo${String(numero).padStart(4, '0')}${Math.floor(r() * 1e9).toString(36)}`, monto, momento(hoy, o.hace, '09:00'), momento(hoy, o.hace, '09:05'),
          aprobado ? momento(hoy, o.hace, '10:10') : null, aprobado ? momento(hoy, o.hace, '10:20') : null, aprobado ? CLIENTES_DEMO[v.cliente].nombre : null, aprobado && i % 2 === 0 ? firmaDemo(i * 31) : null,
        );
        await db.runAsync("INSERT INTO mensajes (orden_id, vehiculo_id, clave, fecha, usuario) VALUES (?, ?, 'presupuesto', ?, 'Hugo Arteaga')", id, vehiculos[o.vehiculo], momento(hoy, o.hace, '09:05'));
      }
      let pagado = 0;
      for (const [j, [dias, fraccion, medio]] of (o.pagos ?? []).entries()) {
        recibo += 1;
        const ultimo = j === (o.pagos?.length ?? 0) - 1 && fraccion === 1;
        const monto = ultimo ? redondear(total - pagado) : redondear(Math.round((total * fraccion) / 10) * 10);
        pagado = redondear(pagado + monto);
        await db.runAsync('INSERT INTO pagos (orden_id, monto, fecha, hora, medio, nota, numero, registrado_por) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', id, monto, sumarDias(hoy, -dias), hora(), medio, j === 0 && fraccion < 1 ? 'Anticipo' : null, recibo, 'Hugo Arteaga');
      }
    }

    // Próximos servicios: uno vencido, uno para esta semana, uno programado y uno por kilometraje.
    const proximos: [number, number | null, number | null, string][] = [
      [0, 12, 123400, 'Cambio de aceite'],
      [3, -4, null, 'Rotación de llantas'],
      [8, 5, 15400, 'Mantenimiento de moto'],
      [7, 40, null, 'Mantenimiento general'],
      [2, null, 105000, 'Cambio de aceite'],
    ];
    for (const [veh, dias, km, nota] of proximos) {
      await db.runAsync('INSERT INTO proximos (vehiculo_id, fecha, km, nota, creado_en) VALUES (?, ?, ?, ?, ?)', vehiculos[veh], dias == null ? null : sumarDias(hoy, dias), km, nota, momento(hoy, 20, '17:40'));
    }
  });
}
