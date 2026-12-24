import { calcularTotales, estadoPresupuesto, generarToken, normalizarPlaca, numeroOrden, puedeAprobar, puedeCambiarEstado, siguientePaso, validarOrden, validarPago, validarPartida, validarPlaca, esSoloLectura } from '../orden';

describe('orden de trabajo (reglas)', () => {
  it('RP-01: la placa se compara sin espacios ni mayúsculas', () => {
    expect(normalizarPlaca(' 4521 ktr')).toBe('4521KTR');
    expect(normalizarPlaca('4521-KTR')).toBe(normalizarPlaca('4521ktr'));
    expect(validarPlaca('')).not.toBeNull();
    expect(validarPlaca('ab')).not.toBeNull();
    expect(validarPlaca('4521-ktr')).toBeNull();
  });

  it('RB-05: separa repuestos y mano de obra y aplica el descuento', () => {
    const t = calcularTotales([{ tipo: 'repuesto', cantidad: 2, precio: 260 }, { tipo: 'mano_obra', cantidad: 1, precio: 180 }], 10);
    expect(t).toEqual({ repuestos: 520, manoObra: 180, subtotal: 700, descuento: 70, total: 630 });
  });

  it('RB-01: valida partidas y la orden', () => {
    expect(validarPartida({ tipo: 'repuesto', descripcion: '', cantidad: '1', precio: '5' })).toMatchObject({ campo: 'descripcion' });
    expect(validarPartida({ tipo: 'repuesto', descripcion: 'Filtro', cantidad: '0', precio: '5' })).toMatchObject({ campo: 'cantidad' });
    expect(validarPartida({ tipo: 'mano_obra', descripcion: 'Afinado', cantidad: '1,5', precio: '250' })).toMatchObject({ partida: { cantidad: 1.5, tipo: 'mano_obra' } });
    const base = { vehiculoId: 3, falla: 'Ruido al frenar', km: '118.400', descuento: '' };
    expect(validarOrden(base)).toBeNull();
    expect(validarOrden({ ...base, vehiculoId: null })).toMatchObject({ campo: 'vehiculo' });
    expect(validarOrden({ ...base, falla: ' ' })).toMatchObject({ campo: 'falla' });
    expect(validarOrden({ ...base, km: 'mucho' })).toMatchObject({ campo: 'km' });
    expect(validarOrden({ ...base, descuento: '120' })).toMatchObject({ campo: 'descuento' });
  });

  it('RP-03: si cambia el monto se pide aprobar de nuevo', () => {
    const aprobado = { monto: 630, enviado_en: '2026-12-20T10:00', aprobado_en: '2026-12-20T11:00', rechazado_en: null };
    expect(estadoPresupuesto(aprobado, 630)).toBe('aprobado');
    expect(estadoPresupuesto(aprobado, 780)).toBe('desactualizado');
    expect(estadoPresupuesto({ ...aprobado, aprobado_en: null }, 630)).toBe('enviado');
    expect(estadoPresupuesto(null, 0)).toBe('sin_partidas');
    expect(puedeAprobar({ ...aprobado, aprobado_en: null }, 630).ok).toBe(true);
    expect(puedeAprobar({ ...aprobado, aprobado_en: null }, 780)).toMatchObject({ ok: false });
    expect(puedeAprobar(aprobado, 630)).toMatchObject({ ok: false });
  });

  it('RP-04: no se salta de recibido a entregado y se empieza solo con el visto bueno', () => {
    expect(puedeCambiarEstado('recibido', 'entregado', 'aprobado')).toMatchObject({ ok: false, motivo: expect.stringContaining('No se salta') });
    expect(puedeCambiarEstado('recibido', 'listo', 'aprobado').ok).toBe(false);
    expect(puedeCambiarEstado('recibido', 'proceso', 'enviado').ok).toBe(false);
    expect(puedeCambiarEstado('recibido', 'proceso', 'aprobado').ok).toBe(true);
    expect(puedeCambiarEstado('proceso', 'listo', 'desactualizado').ok).toBe(false);
    expect(puedeCambiarEstado('proceso', 'listo', 'aprobado').ok).toBe(true);
    expect(puedeCambiarEstado('listo', 'entregado', 'aprobado').ok).toBe(true);
    expect(puedeCambiarEstado('proceso', 'recibido', 'aprobado').ok).toBe(true);
    expect(siguientePaso('recibido')?.estado).toBe('proceso');
    expect(siguientePaso('entregado')).toBeNull();
  });

  it('RP-05: una orden entregada es de solo lectura', () => {
    expect(esSoloLectura('entregado')).toBe(true);
    expect(esSoloLectura('proceso')).toBe(false);
    expect(puedeCambiarEstado('entregado', 'listo', 'aprobado')).toMatchObject({ ok: false, motivo: 'Una orden entregada es de solo lectura.' });
  });

  it('el cobro no pasa del saldo', () => {
    expect(validarPago('100', 630, 'proceso')).toEqual({ monto: 100 });
    expect(validarPago('700', 630, 'listo')).toHaveProperty('error');
    expect(validarPago('0', 630, 'listo')).toHaveProperty('error');
    expect(validarPago('10', 630, 'cancelada')).toHaveProperty('error');
  });

  it('número y token del enlace', () => {
    expect(numeroOrden(12)).toBe('OT-0012');
    const token = generarToken((n) => new Uint8Array(n).map((_, i) => i * 7));
    expect(token).toHaveLength(32);
  });
});
