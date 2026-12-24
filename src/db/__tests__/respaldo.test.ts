import { crearRespaldo, leerRespaldo, MENSAJE_ARCHIVO_INVALIDO, restaurarRespaldo, resumenRespaldo } from '../../lib/respaldo';
import { guardarCliente, listarClientes } from '../clientes';
import { crearOrden, listarItems } from '../ordenes';
import { baseEnMemoria } from '../pruebas/memoria';
import { guardarVehiculo } from '../vehiculos';

describe('respaldo y restauración', () => {
  it('lo respaldado vuelve igual en una base limpia', async () => {
    const db = baseEnMemoria();
    const cliente = await guardarCliente(db, { nombre: 'Rosa', telefono: '71234567', nota: null });
    const vehiculo = await guardarVehiculo(db, { clienteId: cliente, placa: 'ABC123', tipo: 'moto', modelo: null, anio: null, color: null, km: null, nota: null });
    const id = await crearOrden(db, { vehiculoId: vehiculo, falla: 'Frenos', diagnostico: null, km: null, combustible: null, observaciones: null, descuento: 0, mecanico: null, prometidoPara: null, partidas: [{ tipo: 'repuesto', descripcion: 'Pastillas', cantidad: 1, precio: 120 }] }, 'hugo');
    const r = leerRespaldo(JSON.stringify(await crearRespaldo(db, 'demo')));
    expect(resumenRespaldo(r)).toMatchObject({ clientes: 1, vehiculos: 1, ordenes: 1 });
    const limpia = baseEnMemoria();
    await restaurarRespaldo(limpia, r);
    expect((await listarClientes(limpia)).map((c) => c.nombre)).toEqual(['Rosa']);
    expect(await listarItems(limpia, id)).toHaveLength(1);
  });

  it('rechaza archivos que no son respaldos', () => {
    expect(() => leerRespaldo('no es json')).toThrow(MENSAJE_ARCHIVO_INVALIDO);
    expect(() => leerRespaldo(JSON.stringify({ formato: 'otra-app', tablas: {} }))).toThrow(MENSAJE_ARCHIVO_INVALIDO);
  });
});
