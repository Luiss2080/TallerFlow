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
  it('el dueño hace todo; el mecánico recibe, diagnostica y avisa pero no cobra ni borra', () => {
    expect(puede('dueno', 'borrar_pago')).toBe(true);
    expect(puede('dueno', 'cobrar')).toBe(true);
    expect(puede('mecanico', 'ordenes')).toBe(true);
    expect(puede('mecanico', 'estado')).toBe(true);
    expect(puede('mecanico', 'avisar')).toBe(true);
    expect(puede('mecanico', 'cobrar')).toBe(false);
    expect(puede('mecanico', 'borrar_orden')).toBe(false);
    expect(puede('mecanico', 'ver_reportes')).toBe(false);
    expect(puede(null, 'ordenes')).toBe(false);
    expect(NOMBRE_ROL.mecanico).toBe('Mecánico');
  });

  it('usuario y contraseña', () => {
    expect(validarUsuario('ro')).toBe('Usa al menos 3 caracteres');
    expect(validarUsuario('doña rosa')).toMatch(/Solo letras/);
    expect(validarUsuario('rosa')).toBeNull();
    expect(validarClave('123')).toBe('Usa al menos 6 caracteres');
    expect(validarClave('cotiza123')).toBeNull();
  });
});
