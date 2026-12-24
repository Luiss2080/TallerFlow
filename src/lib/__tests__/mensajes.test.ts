import { enlaceWhatsApp, llenarPlantilla, motivoSinWhatsApp, mostrarTelefono, normalizarTelefono, PLANTILLAS_INICIALES, validarPlantilla, variablesDesconocidas } from '../mensajes';

describe('aviso al cliente por WhatsApp', () => {
  it('llena la plantilla de listo para recoger', () => {
    const listo = PLANTILLAS_INICIALES.find((p) => p.clave === 'listo')!.texto;
    const t = llenarPlantilla(listo, { cliente: 'Carla', taller: 'Taller Arteaga', vehiculo: 'Sedán 1.6', placa: '4521-KTR', numero: 'OT-0012', total: 'Bs 900,00', saldo: 'Bs 400,00' });
    expect(t).toContain('Hola Carla');
    expect(t).toContain('4521-KTR');
    expect(t).not.toContain('{');
  });

  it('las plantillas iniciales solo usan variables conocidas', () => {
    for (const p of PLANTILLAS_INICIALES) expect(variablesDesconocidas(p.texto)).toEqual([]);
    expect(validarPlantilla('Hola {cliente}, el total es {totl}')).toMatch(/totl/);
  });

  it('normaliza el celular boliviano y arma wa.me', () => {
    expect(normalizarTelefono('712 345 67')).toBe('59171234567');
    expect(mostrarTelefono('59171234567')).toBe('+591 712 34567');
    expect(enlaceWhatsApp('59171234567', 'Hola y chau')).toBe('https://wa.me/59171234567?text=Hola%20y%20chau');
    expect(motivoSinWhatsApp({ nombre: 'Ana', telefono: null })).toMatch(/Ana/);
    expect(motivoSinWhatsApp({ nombre: 'Ana', telefono: '71234567' })).toBeNull();
  });
});
