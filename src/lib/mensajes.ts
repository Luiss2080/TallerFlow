/** Aviso al cliente por WhatsApp (sin servidor: se abre wa.me con la plantilla llena). */
export type DatosMensaje = {
  cliente: string;
  taller: string;
  numero?: string;
  placa?: string;
  vehiculo?: string;
  total?: string;
  enlace?: string;
  saldo?: string;
  monto?: string;
  diagnostico?: string;
  servicio?: string;
  fecha?: string;
};

/** Variables que se pueden usar en las plantillas, con su explicación para el editor. */
export const VARIABLES: { clave: keyof DatosMensaje; texto: string }[] = [
  { clave: 'cliente', texto: 'Nombre del cliente' },
  { clave: 'taller', texto: 'Nombre de tu taller' },
  { clave: 'numero', texto: 'Número de la orden' },
  { clave: 'placa', texto: 'Placa' },
  { clave: 'vehiculo', texto: 'Vehículo o equipo' },
  { clave: 'total', texto: 'Total de la orden' },
  { clave: 'enlace', texto: 'Enlace del presupuesto' },
  { clave: 'saldo', texto: 'Lo que falta pagar' },
  { clave: 'monto', texto: 'Monto cobrado' },
  { clave: 'diagnostico', texto: 'Diagnóstico' },
  { clave: 'servicio', texto: 'Próximo servicio' },
  { clave: 'fecha', texto: 'Fecha del próximo servicio' },
];

export type ClavePlantilla = 'recibido' | 'presupuesto' | 'listo' | 'pago' | 'proximo';

export const PLANTILLAS_INICIALES: { clave: ClavePlantilla; nombre: string; texto: string }[] = [
  {
    clave: 'recibido',
    nombre: 'Vehículo recibido',
    texto: 'Hola {cliente}, te saluda {taller}. Recibimos tu {vehiculo} placa {placa} con la orden {numero}. Te avisamos apenas tengamos el diagnóstico.',
  },
  {
    clave: 'presupuesto',
    nombre: 'Presupuesto para aprobar',
    texto: 'Hola {cliente}, en {taller} revisamos tu {vehiculo} ({placa}). Diagnóstico: {diagnostico}. El presupuesto es de {total}. Míralo y apruébalo aquí: {enlace}',
  },
  {
    clave: 'listo',
    nombre: 'Listo para recoger',
    texto: 'Hola {cliente}, tu {vehiculo} placa {placa} ya está listo en {taller}. Total de la orden {numero}: {total}. Saldo a pagar: {saldo}. Te esperamos.',
  },
  {
    clave: 'pago',
    nombre: 'Gracias por el pago',
    texto: 'Hola {cliente}, en {taller} recibimos tu pago de {monto} por la orden {numero}. Saldo pendiente: {saldo}. Gracias por tu confianza.',
  },
  {
    clave: 'proximo',
    nombre: 'Próximo servicio',
    texto: 'Hola {cliente}, te escribe {taller}. A tu {vehiculo} placa {placa} le toca {servicio} {fecha}. Responde este mensaje para reservar tu turno.',
  },
];

/** Reemplaza {variable} por su valor; las variables desconocidas quedan como están. */
export function llenarPlantilla(texto: string, datos: DatosMensaje): string {
  return texto.replace(/\{(\w+)\}/g, (todo, clave: string) => (datos as Record<string, string | undefined>)[clave] ?? todo);
}

/** Variables escritas en la plantilla que la app no conoce (para avisar en el editor). */
export function variablesDesconocidas(texto: string): string[] {
  const conocidas = new Set(VARIABLES.map((v) => v.clave as string));
  return [...new Set([...texto.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).filter((v) => !conocidas.has(v)))];
}

export function validarPlantilla(texto: string): string | null {
  const t = texto.trim();
  if (!t) return 'Completa este campo';
  if (t.length < 15) return 'Escribe un mensaje un poco más largo';
  if (t.length > 600) return 'Usa como máximo 600 caracteres';
  const raras = variablesDesconocidas(t);
  if (raras.length) return `No existe la variable {${raras[0]}}`;
  return null;
}

/**
 * Teléfono para WhatsApp con código de país. Acepta «71234567», «7123-4567», «+591 71234567» o «59171234567».
 * Un número boliviano de 8 cifras (empieza con 6 o 7) recibe el 591. Devuelve null si no sirve.
 */
export function normalizarTelefono(texto: string | null | undefined): string | null {
  if (!texto) return null;
  const cifras = texto.replace(/\D/g, '');
  if (/^[67]\d{7}$/.test(cifras)) return `591${cifras}`;
  if (/^591[67]\d{7}$/.test(cifras)) return cifras;
  if (texto.trim().startsWith('+') && cifras.length >= 10 && cifras.length <= 15) return cifras;
  return null;
}

export function validarTelefono(texto: string): string | null {
  if (!texto.trim()) return null;
  return normalizarTelefono(texto) ? null : 'Escribe un celular de 8 cifras (ej.: 71234567) o con código de país (+591…)';
}

/** «+591 712 34567» para mostrar. */
export function mostrarTelefono(texto: string | null | undefined): string {
  const n = normalizarTelefono(texto);
  if (!n) return texto ?? '';
  if (n.startsWith('591')) return `+591 ${n.slice(3, 6)} ${n.slice(6)}`;
  return `+${n}`;
}

export function enlaceWhatsApp(telefono: string, mensaje: string): string {
  return `https://wa.me/${telefono}?text=${encodeURIComponent(mensaje)}`;
}

/** Por qué no se puede escribir al cliente (o null si se puede). */
export function motivoSinWhatsApp(cliente: { nombre: string; telefono: string | null }): string | null {
  if (!cliente.telefono?.trim()) return `Falta el teléfono de ${cliente.nombre}. Agrégalo en «Editar cliente» para escribirle por WhatsApp.`;
  if (!normalizarTelefono(cliente.telefono)) return `El teléfono de ${cliente.nombre} no es válido. Corrígelo en «Editar cliente».`;
  return null;
}

/** Plantilla que conviene según el estado de la orden. */
export function plantillaSugerida(estado: string, presupuestoPendiente: boolean): ClavePlantilla {
  if (estado === 'listo') return 'listo';
  if (presupuestoPendiente) return 'presupuesto';
  if (estado === 'entregado') return 'pago';
  return 'recibido';
}
