/** Cuentas y datos de demostración (ficticios, sin marcas reales). */
import type { Ionicons } from '@expo/vector-icons';

import { trazosATexto, type Trazo } from './firma';
import type { Estado } from './orden';
import type { Rol } from './roles';

export type CuentaDemoDatos = {
  usuario: string;
  clave: string;
  nombre: string;
  rol: Rol;
  tienda: string;
  /** Texto corto del chip de acceso rápido. */
  etiqueta: string;
  detalle: string;
  icono: keyof typeof Ionicons.glyphMap;
};

export const CLAVE_DEMO = 'taller123';

export const CUENTAS_DEMO: CuentaDemoDatos[] = [
  { usuario: 'hugo', clave: CLAVE_DEMO, nombre: 'Hugo Arteaga', rol: 'dueno', tienda: 'demo', etiqueta: 'Hugo', detalle: 'Dueño', icono: 'construct' },
  { usuario: 'mario', clave: CLAVE_DEMO, nombre: 'Mario Céspedes', rol: 'mecanico', tienda: 'demo', etiqueta: 'Mario', detalle: 'Mecánico', icono: 'build' },
  { usuario: 'sonia', clave: CLAVE_DEMO, nombre: 'Sonia Ribera', rol: 'dueno', tienda: 'vacia', etiqueta: 'Sonia', detalle: 'Taller vacío', icono: 'sparkles' },
];

/** Nombre de cada taller de demostración. */
export const TIENDAS_DEMO: Record<string, string> = { demo: 'Taller Arteaga', vacia: 'Motos Ribera' };

export type ItemDemo = { nombre: string; categoria: string; tipo: 'repuesto' | 'mano_obra'; unidad: string; precio: number };

/** Catálogo sugerido: también se ofrece a un taller nuevo para empezar rápido. */
export const CATALOGO_SUGERIDO: ItemDemo[] = [
  { nombre: 'Aceite de motor 10W-40 (litro)', categoria: 'lubricantes', tipo: 'repuesto', unidad: 'litro', precio: 55 },
  { nombre: 'Filtro de aceite', categoria: 'lubricantes', tipo: 'repuesto', unidad: 'unidad', precio: 45 },
  { nombre: 'Filtro de aire', categoria: 'lubricantes', tipo: 'repuesto', unidad: 'unidad', precio: 70 },
  { nombre: 'Cambio de aceite y filtro', categoria: 'lubricantes', tipo: 'mano_obra', unidad: 'global', precio: 60 },
  { nombre: 'Pastillas de freno delanteras', categoria: 'frenos', tipo: 'repuesto', unidad: 'juego', precio: 260 },
  { nombre: 'Disco de freno', categoria: 'frenos', tipo: 'repuesto', unidad: 'unidad', precio: 320 },
  { nombre: 'Líquido de frenos', categoria: 'frenos', tipo: 'repuesto', unidad: 'unidad', precio: 48 },
  { nombre: 'Cambio de pastillas y rectificado', categoria: 'frenos', tipo: 'mano_obra', unidad: 'global', precio: 180 },
  { nombre: 'Amortiguador delantero', categoria: 'suspension', tipo: 'repuesto', unidad: 'unidad', precio: 450 },
  { nombre: 'Rótula de suspensión', categoria: 'suspension', tipo: 'repuesto', unidad: 'unidad', precio: 150 },
  { nombre: 'Cambio de amortiguadores', categoria: 'suspension', tipo: 'mano_obra', unidad: 'par', precio: 220 },
  { nombre: 'Batería 12 V 65 Ah', categoria: 'electrico', tipo: 'repuesto', unidad: 'unidad', precio: 780 },
  { nombre: 'Foco de faro H4', categoria: 'electrico', tipo: 'repuesto', unidad: 'unidad', precio: 35 },
  { nombre: 'Diagnóstico con escáner', categoria: 'electrico', tipo: 'mano_obra', unidad: 'global', precio: 120 },
  { nombre: 'Revisión del sistema eléctrico', categoria: 'electrico', tipo: 'mano_obra', unidad: 'hora', precio: 90 },
  { nombre: 'Bujía', categoria: 'motor', tipo: 'repuesto', unidad: 'unidad', precio: 38 },
  { nombre: 'Correa de distribución', categoria: 'motor', tipo: 'repuesto', unidad: 'unidad', precio: 420 },
  { nombre: 'Bomba de agua', categoria: 'motor', tipo: 'repuesto', unidad: 'unidad', precio: 380 },
  { nombre: 'Afinado de motor', categoria: 'motor', tipo: 'mano_obra', unidad: 'global', precio: 250 },
  { nombre: 'Cambio de correa de distribución', categoria: 'motor', tipo: 'mano_obra', unidad: 'global', precio: 450 },
  { nombre: 'Llanta 185/65 R15', categoria: 'llantas', tipo: 'repuesto', unidad: 'unidad', precio: 520 },
  { nombre: 'Alineado y balanceo', categoria: 'llantas', tipo: 'mano_obra', unidad: 'global', precio: 150 },
  { nombre: 'Parchado de llanta', categoria: 'llantas', tipo: 'mano_obra', unidad: 'unidad', precio: 30 },
  { nombre: 'Pintura de parachoques', categoria: 'carroceria', tipo: 'mano_obra', unidad: 'pieza', precio: 380 },
  { nombre: 'Masilla y lija', categoria: 'carroceria', tipo: 'repuesto', unidad: 'global', precio: 90 },
  { nombre: 'Kit de arrastre de moto', categoria: 'otros', tipo: 'repuesto', unidad: 'juego', precio: 350 },
  { nombre: 'Mantenimiento de moto', categoria: 'otros', tipo: 'mano_obra', unidad: 'global', precio: 150 },
  { nombre: 'Hora de mano de obra', categoria: 'otros', tipo: 'mano_obra', unidad: 'hora', precio: 70 },
];

export type ClienteDemo = { nombre: string; telefono: string | null; nota?: string; favorito?: boolean };

export const CLIENTES_DEMO: ClienteDemo[] = [
  { nombre: 'Carla Montaño', telefono: '71234601', favorito: true },
  { nombre: 'Jorge Saavedra', telefono: '71234602', nota: 'Prefiere que lo llamen antes de cambiar repuestos' },
  { nombre: 'Transportes El Cruce', telefono: '71234603', nota: 'Flota de 3 camionetas. Factura a fin de mes', favorito: true },
  { nombre: 'Lucía Pereira', telefono: '71234604' },
  { nombre: 'Ramón Justiniano', telefono: null, nota: 'Pedirle su celular' },
  { nombre: 'Daniela Vaca', telefono: '71234606' },
  { nombre: 'Granja San Isidro', telefono: '71234607', nota: 'Motobombas y generador' },
  { nombre: 'Óscar Roca', telefono: '71234608' },
];

export type VehiculoDemo = { cliente: number; placa: string; tipo: 'auto' | 'camioneta' | 'moto' | 'equipo'; modelo: string; anio: number | null; color: string; km: number | null; favorito?: boolean };

export const VEHICULOS_DEMO: VehiculoDemo[] = [
  { cliente: 0, placa: '4521-KTR', tipo: 'auto', modelo: 'Sedán 1.6', anio: 2016, color: 'Gris plata', km: 118400, favorito: true },
  { cliente: 1, placa: '3890-PLM', tipo: 'camioneta', modelo: 'Doble cabina 2.5 diésel', anio: 2014, color: 'Blanco', km: 203000 },
  { cliente: 2, placa: '5012-HDX', tipo: 'camioneta', modelo: 'Furgón de carga', anio: 2019, color: 'Blanco', km: 96500, favorito: true },
  { cliente: 2, placa: '5013-HDX', tipo: 'camioneta', modelo: 'Furgón de carga', anio: 2019, color: 'Blanco', km: 101200 },
  { cliente: 3, placa: '2277-BZN', tipo: 'moto', modelo: 'Moto 150 cc', anio: 2021, color: 'Rojo', km: 23800 },
  { cliente: 4, placa: '1988-ACE', tipo: 'auto', modelo: 'Hatchback 1.3', anio: 2011, color: 'Azul', km: 164000 },
  { cliente: 5, placa: '4790-GSU', tipo: 'auto', modelo: 'Vagoneta 4x4', anio: 2018, color: 'Negro', km: 87000 },
  { cliente: 6, placa: 'GEN-05', tipo: 'equipo', modelo: 'Generador 5 kVA', anio: 2020, color: 'Naranja', km: null },
  { cliente: 7, placa: '3305-MRT', tipo: 'moto', modelo: 'Moto 250 cc', anio: 2022, color: 'Negro', km: 12400 },
];

/** Orden de demostración: partidas [índice del catálogo, cantidad]; días atrás desde hoy. */
export type OrdenDemo = {
  vehiculo: number;
  falla: string;
  diagnostico?: string;
  hace: number;
  estado: Estado;
  partidas: [number, number][];
  /** El presupuesto: aprobado hace N días, enviado sin respuesta o con monto cambiado después de aprobar. */
  presupuesto?: 'aprobado' | 'enviado' | 'desactualizado';
  /** Cobros: [días atrás, fracción del total, medio]. */
  pagos?: [number, number, string][];
  observaciones?: string;
  prometido?: number;
  descuento?: number;
};

export const ORDENES_DEMO: OrdenDemo[] = [
  { vehiculo: 0, falla: 'Ruido al frenar', diagnostico: 'Pastillas delanteras gastadas y disco rayado', hace: 1, estado: 'recibido', partidas: [[4, 1], [5, 2], [7, 1]], presupuesto: 'enviado', observaciones: 'Rayón en la puerta trasera izquierda', prometido: -2 },
  { vehiculo: 5, falla: 'No arranca por las mañanas', hace: 0, estado: 'recibido', partidas: [], observaciones: 'Tanque con un cuarto de combustible' },
  { vehiculo: 1, falla: 'Mantenimiento de los 200.000 km', diagnostico: 'Correa de distribución al límite. Bomba de agua con fuga', hace: 4, estado: 'proceso', partidas: [[16, 1], [17, 1], [19, 1], [0, 6], [1, 1], [3, 1]], presupuesto: 'aprobado', pagos: [[3, 0.5, 'qr']], prometido: -1 },
  { vehiculo: 2, falla: 'Vibra en la dirección', diagnostico: 'Rótulas y amortiguadores delanteros vencidos', hace: 6, estado: 'proceso', partidas: [[8, 2], [9, 2], [10, 1], [21, 1]], presupuesto: 'desactualizado', descuento: 5 },
  { vehiculo: 4, falla: 'Mantenimiento general', diagnostico: 'Kit de arrastre gastado', hace: 3, estado: 'listo', partidas: [[25, 1], [26, 1], [0, 1]], presupuesto: 'aprobado' },
  { vehiculo: 6, falla: 'Luz de motor encendida', diagnostico: 'Sensor de oxígeno sucio. Se limpió y se borró el código', hace: 9, estado: 'listo', partidas: [[13, 1], [14, 1]], presupuesto: 'aprobado', pagos: [[8, 0.3, 'efectivo']] },
  { vehiculo: 0, falla: 'Cambio de aceite', diagnostico: 'Servicio de rutina', hace: 95, estado: 'entregado', partidas: [[0, 4], [1, 1], [3, 1]], presupuesto: 'aprobado', pagos: [[95, 1, 'efectivo']] },
  { vehiculo: 0, falla: 'Afinado y revisión de frenos', diagnostico: 'Bujías gastadas', hace: 210, estado: 'entregado', partidas: [[15, 4], [18, 1], [6, 1]], presupuesto: 'aprobado', pagos: [[208, 1, 'qr']] },
  { vehiculo: 3, falla: 'Cambio de llantas', hace: 30, estado: 'entregado', partidas: [[20, 4], [21, 1]], presupuesto: 'aprobado', pagos: [[29, 0.5, 'transferencia']], descuento: 3 },
  { vehiculo: 2, falla: 'Batería descargada', diagnostico: 'Batería al final de su vida útil', hace: 45, estado: 'entregado', partidas: [[11, 1], [13, 1]], presupuesto: 'aprobado', pagos: [[45, 1, 'transferencia']] },
  { vehiculo: 7, falla: 'El generador se apaga solo', diagnostico: 'Filtro de aire tapado y bujía sucia', hace: 20, estado: 'entregado', partidas: [[2, 1], [15, 1], [27, 2]], presupuesto: 'aprobado', pagos: [[19, 1, 'efectivo']] },
  { vehiculo: 8, falla: 'Mantenimiento de moto', hace: 60, estado: 'entregado', partidas: [[26, 1], [0, 1]], presupuesto: 'aprobado', pagos: [[60, 1, 'qr']] },
  { vehiculo: 1, falla: 'Revisión de frenos', diagnostico: 'El cliente decidió no reparar', hace: 15, estado: 'cancelada', partidas: [[4, 1], [7, 1]] },
];

/** Generador pseudoaleatorio con semilla: los datos de demostración salen siempre iguales. */
export function aleatorio(semilla: number): () => number {
  let s = semilla >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

/** Firma garabateada distinta para cada semilla (presupuestos aprobados en persona). */
export function firmaDemo(semilla: number): string {
  const r = aleatorio(semilla);
  const trazos: Trazo[] = [];
  let x = 30;
  for (let t = 0; t < 2; t++) {
    const trazo: Trazo = [];
    const largo = 18 + Math.floor(r() * 10);
    for (let i = 0; i < largo; i++) {
      x += 4 + r() * 6;
      trazo.push({ x, y: 75 + Math.sin(i * (0.7 + r() * 0.5)) * (18 + r() * 14) });
    }
    trazos.push(trazo);
    x += 10;
  }
  return trazosATexto(trazos, 320, 150);
}
