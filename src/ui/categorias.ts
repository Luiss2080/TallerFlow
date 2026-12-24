import type { Ionicons } from '@expo/vector-icons';

/** Rubros del catálogo de repuestos y servicios (la imagen de cada uno se toma de src/ui/imagenes.ts). */
export const CATEGORIAS = [
  { valor: 'motor', texto: 'Motor', icono: 'cog' },
  { valor: 'frenos', texto: 'Frenos', icono: 'disc' },
  { valor: 'suspension', texto: 'Suspensión', icono: 'git-commit' },
  { valor: 'electrico', texto: 'Eléctrico', icono: 'flash' },
  { valor: 'lubricantes', texto: 'Aceite y filtros', icono: 'water' },
  { valor: 'llantas', texto: 'Llantas', icono: 'ellipse-outline' },
  { valor: 'carroceria', texto: 'Carrocería', icono: 'color-fill' },
  { valor: 'otros', texto: 'Otros', icono: 'briefcase' },
] as const satisfies readonly { valor: string; texto: string; icono: keyof typeof Ionicons.glyphMap }[];

export type Categoria = (typeof CATEGORIAS)[number]['valor'];

export const nombreCategoria = (valor: string) => CATEGORIAS.find((c) => c.valor === valor)?.texto ?? 'Otros';
export const esCategoria = (valor: string): valor is Categoria => CATEGORIAS.some((c) => c.valor === valor);

/** Tipo de partida: el repuesto que se compra o la mano de obra que se cobra. */
export const TIPOS_PARTIDA = [
  { valor: 'repuesto', texto: 'Repuesto', plural: 'Repuestos', icono: 'cube-outline' },
  { valor: 'mano_obra', texto: 'Mano de obra', plural: 'Mano de obra', icono: 'construct-outline' },
] as const satisfies readonly { valor: string; texto: string; plural: string; icono: keyof typeof Ionicons.glyphMap }[];

export type TipoPartida = (typeof TIPOS_PARTIDA)[number]['valor'];
export const nombreTipo = (valor: string) => TIPOS_PARTIDA.find((t) => t.valor === valor)?.texto ?? 'Repuesto';

/** Unidades frecuentes para el catálogo y las partidas. */
export const UNIDADES = ['unidad', 'juego', 'par', 'litro', 'galón', 'hora', 'global', 'pieza', 'metro', 'kit'] as const;

/** Lo que entra al taller: vehículos o equipos. */
export const TIPOS_VEHICULO = [
  { valor: 'auto', texto: 'Auto', icono: 'car-sport' },
  { valor: 'camioneta', texto: 'Camioneta', icono: 'bus' },
  { valor: 'moto', texto: 'Moto', icono: 'bicycle' },
  { valor: 'equipo', texto: 'Equipo', icono: 'hardware-chip' },
] as const satisfies readonly { valor: string; texto: string; icono: keyof typeof Ionicons.glyphMap }[];

export type TipoVehiculo = (typeof TIPOS_VEHICULO)[number]['valor'];
export const nombreTipoVehiculo = (valor: string) => TIPOS_VEHICULO.find((t) => t.valor === valor)?.texto ?? 'Auto';
export const iconoTipoVehiculo = (valor: string) => TIPOS_VEHICULO.find((t) => t.valor === valor)?.icono ?? 'car-sport';

/** Nivel de combustible al recibir. */
export const COMBUSTIBLE = ['Reserva', '1/4', '1/2', '3/4', 'Lleno'] as const;
