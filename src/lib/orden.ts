/**
 * Reglas de la orden de trabajo (sin base de datos, con pruebas): placa normalizada (RP-01), totales
 * desde las partidas (RB-05), presupuesto que se vuelve a aprobar si cambia el monto (RP-03), estados sin
 * saltos (RP-04), orden entregada de solo lectura (RP-05) y cobros que no pasan del saldo.
 */
import { formatearMonto, leerMonto, redondear } from './format';

export type Estado = 'recibido' | 'proceso' | 'listo' | 'entregado' | 'cancelada';

export const ESTADOS: { valor: Estado; texto: string; corto: string; icono: string }[] = [
  { valor: 'recibido', texto: 'Recibido', corto: 'Recibido', icono: 'car' },
  { valor: 'proceso', texto: 'En proceso', corto: 'Proceso', icono: 'construct' },
  { valor: 'listo', texto: 'Listo para entregar', corto: 'Listo', icono: 'checkmark-done' },
  { valor: 'entregado', texto: 'Entregado', corto: 'Entregado', icono: 'key' },
  { valor: 'cancelada', texto: 'Cancelada', corto: 'Cancelada', icono: 'close-circle' },
];

/** Pasos del flujo normal, en orden (la cancelada queda fuera). */
export const FLUJO: Estado[] = ['recibido', 'proceso', 'listo', 'entregado'];

export const textoEstado = (e: string) => ESTADOS.find((x) => x.valor === e)?.texto ?? 'Recibido';

export const MENSAJES = {
  rp01: 'La placa se compara sin espacios ni mayúsculas.',
  rp02: 'Sin permiso de cámara la orden igual se guarda.',
  rp03: 'Si cambia el monto se pide aprobar de nuevo.',
  rp04: 'No se salta de recibido a entregado.',
  rp05: 'Una orden entregada es de solo lectura.',
  rp06: 'Reprogramar cancela el aviso anterior.',
  /** Copia del catálogo en cada renglón de la orden. */
  catalogo: 'Cambiar un precio del catálogo no altera las órdenes ya guardadas.',
} as const;

/** RP-01: «abc 123», «ABC-123» y «Abc123» son la misma placa. */
export function normalizarPlaca(placa: string): string {
  return placa.replace(/[\s.-]/g, '').toUpperCase();
}

export function validarPlaca(placa: string): string | null {
  const p = normalizarPlaca(placa);
  if (!p) return 'Completa este campo';
  if (p.length < 3) return 'Usa al menos 3 caracteres';
  if (p.length > 10) return 'Usa como máximo 10 caracteres';
  if (!/^[A-Z0-9]+$/.test(p)) return 'Solo letras y números';
  return null;
}

export type Partida = { tipo: string; descripcion: string; cantidad: number; precio: number; unidad?: string | null; catalogo_id?: number | null };
export type Totales = { repuestos: number; manoObra: number; subtotal: number; descuento: number; total: number };

export const importePartida = (p: Pick<Partida, 'cantidad' | 'precio'>) => redondear(p.cantidad * p.precio);

/** RB-05: subtotales de repuestos y mano de obra, descuento en porcentaje y total, siempre desde las partidas. */
export function calcularTotales(partidas: Pick<Partida, 'tipo' | 'cantidad' | 'precio'>[], descuentoPorc = 0): Totales {
  const suma = (tipo: string) => redondear(partidas.filter((p) => p.tipo === tipo).reduce((s, p) => s + importePartida(p), 0));
  const subtotal = redondear(partidas.reduce((s, p) => s + importePartida(p), 0));
  const porc = Math.min(Math.max(descuentoPorc || 0, 0), 100);
  const descuento = redondear((subtotal * porc) / 100);
  return { repuestos: suma('repuesto'), manoObra: suma('mano_obra'), subtotal, descuento, total: redondear(subtotal - descuento) };
}

export type ItemCatalogo = { id: number; nombre: string; precio: number; unidad?: string | null; tipo: string };

/** La partida copia nombre y precio del catálogo: cambiar el catálogo después no toca órdenes guardadas. */
export function partidaDesdeCatalogo(item: ItemCatalogo, cantidad = 1): Partida {
  return { tipo: item.tipo, descripcion: item.nombre, cantidad, precio: item.precio, unidad: item.unidad ?? null, catalogo_id: item.id };
}

export function validarPartida(d: { tipo: string; descripcion: string; cantidad: string; precio: string; unidad?: string | null }): { partida: Partida } | { error: string; campo: 'descripcion' | 'cantidad' | 'precio' } {
  const descripcion = d.descripcion.trim();
  if (!descripcion) return { error: 'Completa este campo', campo: 'descripcion' };
  if (descripcion.length > 120) return { error: 'Usa como máximo 120 caracteres', campo: 'descripcion' };
  const cantidad = leerMonto(d.cantidad);
  if (!Number.isFinite(cantidad) || cantidad <= 0) return { error: 'Escribe una cantidad mayor a cero', campo: 'cantidad' };
  const precio = leerMonto(d.precio);
  if (!Number.isFinite(precio) || precio < 0) return { error: 'Escribe un precio válido (0 o más)', campo: 'precio' };
  return { partida: { tipo: d.tipo === 'mano_obra' ? 'mano_obra' : 'repuesto', descripcion, cantidad: redondear(cantidad), precio: redondear(precio), unidad: d.unidad?.trim() || null } };
}

export type CampoOrden = 'vehiculo' | 'falla' | 'km' | 'descuento';

/** RB-01: la orden necesita vehículo y la falla que cuenta el cliente; el kilometraje y el descuento se validan si se escriben. */
export function validarOrden(d: { vehiculoId: number | null; falla: string; km: string; descuento: string }): { error: string; campo: CampoOrden } | null {
  if (!d.vehiculoId) return { error: 'Elige o registra el vehículo o equipo', campo: 'vehiculo' };
  const falla = d.falla.trim();
  if (!falla) return { error: 'Completa este campo', campo: 'falla' };
  if (falla.length > 160) return { error: 'Usa como máximo 160 caracteres', campo: 'falla' };
  if (d.km.trim()) {
    const km = Number(d.km.replace(/\D/g, ''));
    if (!/^[\d.\s]+$/.test(d.km.trim()) || !Number.isFinite(km) || km > 3_000_000) return { error: 'Escribe el kilometraje en números', campo: 'km' };
  }
  const desc = d.descuento.trim() ? leerMonto(d.descuento) : 0;
  if (!Number.isFinite(desc) || desc < 0 || desc > 100) return { error: 'Escribe un porcentaje de 0 a 100', campo: 'descuento' };
  return null;
}

/** «12.500» o «12500» → 12500; vacío → null. */
export const leerKm = (texto: string): number | null => (texto.trim() ? Number(texto.replace(/\D/g, '')) : null);

/** RP-05: entregada o cancelada ya no se edita (diagnóstico, partidas ni fotos). */
export const esSoloLectura = (estado: string) => estado === 'entregado' || estado === 'cancelada';

export type EstadoPresupuesto = 'sin_partidas' | 'sin_enviar' | 'enviado' | 'aprobado' | 'rechazado' | 'desactualizado';

export type Presupuesto = { monto: number; enviado_en: string | null; aprobado_en: string | null; rechazado_en: string | null };

/** RP-03: el presupuesto aprobado vale mientras el total siga igual; si cambia, queda «desactualizado». */
export function estadoPresupuesto(p: Presupuesto | null, total: number): EstadoPresupuesto {
  if (!p) return total > 0 ? 'sin_enviar' : 'sin_partidas';
  if (p.aprobado_en) return redondear(p.monto) === redondear(total) ? 'aprobado' : 'desactualizado';
  if (p.rechazado_en) return 'rechazado';
  if (redondear(p.monto) !== redondear(total)) return total > 0 ? 'sin_enviar' : 'sin_partidas';
  return p.enviado_en ? 'enviado' : 'sin_enviar';
}

export const TEXTO_PRESUPUESTO: Record<EstadoPresupuesto, string> = {
  sin_partidas: 'Agrega repuestos o mano de obra',
  sin_enviar: 'Falta enviarlo al cliente',
  enviado: 'Esperando la aprobación',
  aprobado: 'Aprobado por el cliente',
  rechazado: 'El cliente no lo aprobó',
  desactualizado: 'Cambió el monto: pide aprobar de nuevo',
};

/** Solo se aprueba un presupuesto vigente (el monto guardado es el total actual) que no fue respondido. */
export function puedeAprobar(p: Presupuesto | null, total: number): { ok: true } | { ok: false; motivo: string } {
  if (!p) return { ok: false, motivo: 'Primero genera el presupuesto.' };
  if (redondear(p.monto) !== redondear(total)) return { ok: false, motivo: `${MENSAJES.rp03} Este enlace es de ${formatearMonto(p.monto)} y el total ahora es ${formatearMonto(total)}.` };
  if (p.aprobado_en) return { ok: false, motivo: 'Este presupuesto ya fue aprobado.' };
  if (p.rechazado_en) return { ok: false, motivo: 'Este presupuesto ya fue respondido.' };
  if (total <= 0) return { ok: false, motivo: 'El presupuesto no tiene montos.' };
  return { ok: true };
}

export function validarNombreAprobacion(nombre: string): string | null {
  const n = nombre.trim();
  if (!n) return 'Escribe tu nombre para aprobar';
  if (n.length < 3) return 'Usa al menos 3 caracteres';
  if (n.length > 60) return 'Usa como máximo 60 caracteres';
  return null;
}

/**
 * RP-04: solo se avanza un paso (o se retrocede uno para corregir); nunca de recibido a entregado.
 * Para empezar el trabajo hace falta el visto bueno del cliente (presupuesto aprobado y vigente).
 */
export function puedeCambiarEstado(desde: string, hacia: string, presupuesto: EstadoPresupuesto): { ok: true } | { ok: false; motivo: string } {
  if (esSoloLectura(desde)) return { ok: false, motivo: desde === 'entregado' ? MENSAJES.rp05 : 'La orden está cancelada.' };
  if (hacia === 'cancelada') return desde === 'listo' ? { ok: false, motivo: 'Una orden lista ya tiene el trabajo hecho: entrégala.' } : { ok: true };
  const i = FLUJO.indexOf(desde as Estado);
  const j = FLUJO.indexOf(hacia as Estado);
  if (i < 0 || j < 0 || i === j) return { ok: false, motivo: 'Ese estado no existe.' };
  if (j > i + 1) return { ok: false, motivo: `${MENSAJES.rp04} Pasa primero por «${textoEstado(FLUJO[i + 1])}».` };
  if (j < i - 1) return { ok: false, motivo: 'Solo se puede volver un paso atrás.' };
  if (hacia === 'proceso' && desde === 'recibido' && presupuesto !== 'aprobado') {
    return { ok: false, motivo: presupuesto === 'desactualizado' ? MENSAJES.rp03 : 'Empieza el trabajo solo con el visto bueno: el cliente tiene que aprobar el presupuesto.' };
  }
  if (hacia === 'listo' && presupuesto === 'desactualizado') return { ok: false, motivo: `${MENSAJES.rp03} Envíalo antes de marcarla como lista.` };
  return { ok: true };
}

/** El paso siguiente del flujo, con el texto del botón. */
export function siguientePaso(estado: string): { estado: Estado; texto: string; icono: string } | null {
  if (estado === 'recibido') return { estado: 'proceso', texto: 'Empezar el trabajo', icono: 'construct' };
  if (estado === 'proceso') return { estado: 'listo', texto: 'Marcar como listo', icono: 'checkmark-done' };
  if (estado === 'listo') return { estado: 'entregado', texto: 'Entregar al cliente', icono: 'key' };
  return null;
}

/** Saldo = total − pagos (RB-05). */
export const saldoDe = (total: number, pagos: { monto: number }[]) => redondear(total - pagos.reduce((s, p) => s + p.monto, 0));

/** El cobro tiene que ser mayor a cero, no pasar del saldo y no se cobra una orden cancelada. */
export function validarPago(texto: string, saldo: number, estado: string): { monto: number } | { error: string } {
  if (estado === 'cancelada') return { error: 'No se cobra una orden cancelada' };
  const monto = leerMonto(texto);
  if (!Number.isFinite(monto) || monto <= 0) return { error: 'Escribe un monto mayor a cero' };
  if (redondear(monto) > redondear(saldo)) return { error: `No se acepta un cobro mayor al saldo. El saldo es ${formatearMonto(saldo)}.` };
  return { monto: redondear(monto) };
}

/** OT-0012 */
export const numeroOrden = (n: number | null | undefined) => `OT-${String(n ?? 0).padStart(4, '0')}`;
/** REC-0003 */
export const numeroRecibo = (n: number | null | undefined) => `REC-${String(n ?? 0).padStart(4, '0')}`;

const ALFABETO = 'abcdefghijkmnpqrstuvwxyz23456789';

/** Token largo para el enlace del presupuesto (32 caracteres, ~160 bits). */
export function generarToken(aleatorio: (n: number) => Uint8Array): string {
  return Array.from(aleatorio(32), (b) => ALFABETO[b % ALFABETO.length]).join('');
}

export const MEDIOS = [
  { valor: 'efectivo', texto: 'Efectivo', icono: 'cash' },
  { valor: 'qr', texto: 'QR', icono: 'qr-code' },
  { valor: 'transferencia', texto: 'Transferencia', icono: 'swap-horizontal' },
  { valor: 'tarjeta', texto: 'Tarjeta', icono: 'card' },
] as const;

export const textoMedio = (m: string) => MEDIOS.find((x) => x.valor === m)?.texto ?? 'Otro';

/** «12.500 km» */
export const textoKm = (km: number | null | undefined) => (km == null ? 'Sin dato' : `${String(Math.round(km)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')} km`);
