import { NOMBRE_ROL, puede, validarClave, validarUsuario } from '../roles';
import { validarMonto, validarNombre } from '../validacion';

describe('formularios', () => {
  it('nombre obligatorio', () => {
    expect(validarNombre('')).toBe('Completa este campo');
    expect(validarNombre('A')).toBe('Usa al menos 2 caracteres');
    expect(validarNombre('Ana Rojas')).toBeNull();
  });

  it('monto mayor a cero (RB-02)', () => {
    expect(validarMonto('')).toEqual({ error: 'Completa este campo' });
    expect(validarMonto('0')).toEqual({ error: 'El monto tiene que ser mayor a cero' });
    expect(validarMonto('x')).toEqual({ error: 'Escribe un número, por ejemplo 25,50' });
    expect(validarMonto('25,5')).toEqual({ valor: 25.5 });
  });
});

describe('roles', () => {
  it('el dueño hace todo; el ayudante cotiza, cobra y da seguimiento', () => {
    expect(puede('dueno', 'borrar_pago')).toBe(true);
    expect(puede('dueno', 'catalogo')).toBe(true);
    expect(puede('ayudante', 'cotizar')).toBe(true);
    expect(puede('ayudante', 'cobrar')).toBe(true);
    expect(puede('ayudante', 'seguimiento')).toBe(true);
    expect(puede('ayudante', 'borrar_pago')).toBe(false);
    expect(puede('ayudante', 'borrar_cotizacion')).toBe(false);
    expect(puede('ayudante', 'catalogo')).toBe(false);
    expect(puede('ayudante', 'ver_reportes')).toBe(false);
    expect(puede(null, 'cotizar')).toBe(false);
    expect(NOMBRE_ROL.dueno).toBe('Dueño del negocio');
  });

  it('usuario y contraseña', () => {
    expect(validarUsuario('ro')).toBe('Usa al menos 3 caracteres');
    expect(validarUsuario('doña rosa')).toMatch(/Solo letras/);
    expect(validarUsuario('rosa')).toBeNull();
    expect(validarClave('123')).toBe('Usa al menos 6 caracteres');
    expect(validarClave('cotiza123')).toBeNull();
  });
});
