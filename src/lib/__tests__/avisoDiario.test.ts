import { leerHoraAviso, textoAvisoDiario } from '../avisoDiario';

describe('aviso diario', () => {
  it('sin pendientes invita a trabajar', () => {
    expect(textoAvisoDiario([]).titulo).toBe('Todo al día');
  });
  it('resume lo pendiente sin nombres de clientes', () => {
    const t = textoAvisoDiario([{ tipo: 'listo' }, { tipo: 'listo' }, { tipo: 'por_aprobar' }, { tipo: 'saldo' }]);
    expect(t.titulo).toBe('Para hoy');
    expect(t.cuerpo).toBe('Tienes 2 vehículos listos para avisar, 1 por aprobar y 1 por cobrar. Toca para ver los avisos.');
  });
  it('la hora guardada se valida', () => {
    expect(leerHoraAviso('8')).toBe(8);
    expect(leerHoraAviso('3')).toBe(19);
  });
});
