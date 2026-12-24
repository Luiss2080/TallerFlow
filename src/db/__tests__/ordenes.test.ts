import { guardarCliente } from '../clientes';
import { lineaDeTiempo } from '../historial';
import { cambiarEstado, crearOrden, editarOrden, estadoPresupuestoDe, obtenerOrden, registrarPago, saldoOrden } from '../ordenes';
import { aprobarPresupuesto, presupuestoActual } from '../presupuestos';
import { listarProximos, programarProximo } from '../proximos';
import { baseEnMemoria } from '../pruebas/memoria';
import { guardarVehiculo, vehiculoPorPlaca } from '../vehiculos';

const partidas = [
  { tipo: 'repuesto', descripcion: 'Pastillas', cantidad: 1, precio: 260 },
  { tipo: 'mano_obra', descripcion: 'Cambio', cantidad: 1, precio: 180 },
];
const datos = (vehiculoId: number) => ({ vehiculoId, falla: 'Ruido al frenar', diagnostico: null, km: 1000, combustible: null, observaciones: null, descuento: 0, mecanico: null, prometidoPara: null, partidas });

async function preparar() {
  const db = baseEnMemoria();
  const cliente = await guardarCliente(db, { nombre: 'Carla', telefono: '71234567', nota: null });
  const vehiculo = await guardarVehiculo(db, { clienteId: cliente, placa: '4521-ktr', tipo: 'auto', modelo: 'Sedán', anio: 2016, color: null, km: null, nota: null });
  const id = await crearOrden(db, datos(vehiculo), 'hugo');
  return { db, vehiculo, id };
}

let n = 0;
const token = () => `tok${++n}`;

describe('flujo de la orden en la base', () => {
  it('HU-01 / RP-01: la placa no se duplica y se encuentra sin espacios ni mayúsculas', async () => {
    const { db, vehiculo } = await preparar();
    expect((await vehiculoPorPlaca(db, ' 4521 KTR'))?.id).toBe(vehiculo);
    await expect(guardarVehiculo(db, { clienteId: 1, placa: '4521KTR', tipo: 'auto', modelo: null, anio: null, color: null, km: null, nota: null })).rejects.toThrow(/sin espacios ni mayúsculas/);
  });

  it('HU-03 / HU-04: aprueba, avanza sin saltos y pide aprobar de nuevo si cambia el monto', async () => {
    const { db, id, vehiculo } = await preparar();
    await expect(cambiarEstado(db, id, 'proceso', 'mario')).rejects.toThrow(/visto bueno/);
    const { presupuesto } = await presupuestoActual(db, id, token);
    await aprobarPresupuesto(db, presupuesto.token, 'Carla Montaño', null);
    expect(estadoPresupuestoDe((await obtenerOrden(db, id))!)).toBe('aprobado');
    await expect(cambiarEstado(db, id, 'entregado', 'mario')).rejects.toThrow(/No se salta/);
    await cambiarEstado(db, id, 'proceso', 'mario');
    await editarOrden(db, id, { ...datos(vehiculo), partidas: [...partidas, { tipo: 'repuesto', descripcion: 'Disco', cantidad: 1, precio: 320 }] });
    expect(estadoPresupuestoDe((await obtenerOrden(db, id))!)).toBe('desactualizado');
    await expect(cambiarEstado(db, id, 'listo', 'mario')).rejects.toThrow(/aprobar de nuevo/);
    await expect(aprobarPresupuesto(db, presupuesto.token, 'Carla', null)).rejects.toThrow();
    const nuevo = await presupuestoActual(db, id, token);
    expect(nuevo.presupuesto.monto).toBe(760);
    await aprobarPresupuesto(db, nuevo.presupuesto.token, 'Carla', null);
    await cambiarEstado(db, id, 'listo', 'mario');
    await registrarPago(db, id, { monto: 760, medio: 'qr', nota: null, fecha: '2026-12-24', hora: '10:00', usuario: 'hugo' });
    await cambiarEstado(db, id, 'entregado', 'hugo');
    const o = (await obtenerOrden(db, id))!;
    expect(saldoOrden(o)).toBe(0);
    // RP-05: entregada no se edita.
    await expect(editarOrden(db, id, datos(vehiculo))).rejects.toThrow(/solo lectura/);
    // HU-05: queda en la línea de tiempo con fecha y monto.
    const linea = await lineaDeTiempo(db, { vehiculoId: vehiculo });
    expect(linea[0]).toMatchObject({ id, total_calc: 760 });
  });

  it('no se cobra más que el saldo', async () => {
    const { db, id } = await preparar();
    await expect(registrarPago(db, id, { monto: 9999, medio: 'qr', nota: null, fecha: '2026-12-24', hora: '10:00', usuario: null })).rejects.toThrow();
  });

  it('HU-06 / RP-06: reprogramar deja un solo próximo activo y devuelve el aviso a cancelar', async () => {
    const { db, vehiculo } = await preparar();
    const a = await programarProximo(db, { vehiculoId: vehiculo, ordenId: null, fecha: '2027-03-01', km: null, nota: 'Aceite' });
    await db.runAsync('UPDATE proximos SET aviso_id = ? WHERE id = ?', 'aviso-1', a.id);
    const b = await programarProximo(db, { vehiculoId: vehiculo, ordenId: null, fecha: '2027-04-01', km: 6000, nota: 'Aceite' });
    expect(b.cancelar).toEqual(['aviso-1']);
    expect(await listarProximos(db, { vehiculoId: vehiculo, activos: true })).toHaveLength(1);
  });
});
