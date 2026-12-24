import { aCancelar, estadoProximo, ordenarProximos, textoProximo, validarProximo } from '../proximos';

describe('próximo servicio (HU-06)', () => {
  const hoy = '2026-12-24';
  it('pide fecha futura o kilometraje mayor al actual', () => {
    expect(validarProximo({ fecha: null, km: '', nota: 'Aceite' }, hoy, 1000)).toMatchObject({ campo: 'fecha' });
    expect(validarProximo({ fecha: '2026-12-24', km: '', nota: 'Aceite' }, hoy, 1000)).toMatchObject({ campo: 'fecha' });
    expect(validarProximo({ fecha: null, km: '900', nota: 'Aceite' }, hoy, 1000)).toMatchObject({ campo: 'km' });
    expect(validarProximo({ fecha: null, km: '6.000', nota: '' }, hoy, 1000)).toMatchObject({ campo: 'nota' });
    expect(validarProximo({ fecha: '2027-03-24', km: '6.000', nota: 'Aceite' }, hoy, 1000)).toBeNull();
  });

  it('RP-06: reprogramar cancela los avisos anteriores activos', () => {
    expect(aCancelar([{ id: 1, activo: 1, aviso_id: 'a1' }, { id: 2, activo: 0, aviso_id: 'a2' }, { id: 3, activo: 1, aviso_id: null }])).toEqual({ proximos: [1, 3], avisos: ['a1'] });
  });

  it('estado y orden: vencidos primero', () => {
    expect(estadoProximo({ fecha: '2026-12-20', contactado_en: null }, hoy)).toBe('vencido');
    expect(estadoProximo({ fecha: '2026-12-28', contactado_en: null }, hoy)).toBe('pronto');
    expect(estadoProximo({ fecha: '2027-02-01', contactado_en: null }, hoy)).toBe('programado');
    const l = ordenarProximos([{ fecha: '2027-02-01', contactado_en: null }, { fecha: '2026-12-20', contactado_en: null }], hoy);
    expect(l[0].fecha).toBe('2026-12-20');
    expect(textoProximo({ fecha: '2027-03-15', km: 45000 })).toBe('El 15/03/2027 o a los 45.000 km');
  });
});
