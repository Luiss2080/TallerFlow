/**
 * Roles y permisos. El dueño administra todo (cobros, catálogo, reportes, usuarios y respaldo);
 * el mecánico recibe vehículos, diagnostica, carga repuestos y mano de obra, saca fotos, avanza el
 * estado y avisa al cliente, pero no cobra ni borra.
 */
export type Rol = 'dueno' | 'mecanico';

export type Accion =
  | 'ordenes'
  | 'estado'
  | 'avisar'
  | 'alta_cliente'
  | 'editar_cliente'
  | 'cobrar'
  | 'borrar_cliente'
  | 'borrar_orden'
  | 'borrar_pago'
  | 'catalogo'
  | 'ver_reportes'
  | 'plantillas'
  | 'configurar'
  | 'usuarios'
  | 'respaldo';

const PERMISOS: Record<Rol, readonly Accion[]> = {
  dueno: ['ordenes', 'estado', 'avisar', 'alta_cliente', 'editar_cliente', 'cobrar', 'borrar_cliente', 'borrar_orden', 'borrar_pago', 'catalogo', 'ver_reportes', 'plantillas', 'configurar', 'usuarios', 'respaldo'],
  mecanico: ['ordenes', 'estado', 'avisar', 'alta_cliente', 'editar_cliente'],
};

export function puede(rol: Rol | null | undefined, accion: Accion): boolean {
  return !!rol && PERMISOS[rol].includes(accion);
}

export const NOMBRE_ROL: Record<Rol, string> = { dueno: 'Dueño del taller', mecanico: 'Mecánico' };

export const esRol = (valor: string): valor is Rol => valor === 'dueno' || valor === 'mecanico';

/** Usuario: letras, números, punto, guion o guion bajo; de 3 a 30 caracteres. */
export function validarUsuario(usuario: string): string | null {
  const limpio = usuario.trim();
  if (!limpio) return 'Completa este campo';
  if (limpio.length < 3) return 'Usa al menos 3 caracteres';
  if (limpio.length > 30) return 'Usa como máximo 30 caracteres';
  if (!/^[a-z0-9._-]+$/i.test(limpio)) return 'Solo letras, números, punto, guion o guion bajo (sin espacios ni tildes)';
  return null;
}

export const CLAVE_MIN = 6;

export function validarClave(clave: string): string | null {
  if (!clave) return 'Completa este campo';
  if (clave.length < CLAVE_MIN) return `Usa al menos ${CLAVE_MIN} caracteres`;
  return null;
}
