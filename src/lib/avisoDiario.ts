import type { Aviso } from './avisos';

/** Horas posibles para el aviso diario local. */
export const HORAS_AVISO = [8, 13, 19] as const;
export type HoraAviso = (typeof HORAS_AVISO)[number];

/** Texto del aviso diario según lo pendiente (sin nombres: se ve en la pantalla bloqueada). */
export function textoAvisoDiario(avisos: Pick<Aviso, 'tipo'>[]): { titulo: string; cuerpo: string } {
  const contar = (t: Aviso['tipo']) => avisos.filter((a) => a.tipo === t).length;
  const listos = contar('listo');
  const aprobados = contar('aprobado');
  const espera = contar('por_aprobar') + contar('desactualizado');
  const atrasadas = contar('atrasada');
  const saldo = contar('saldo');
  const proximos = contar('proximo');
  const partes: string[] = [];
  if (listos) partes.push(`${listos} ${listos === 1 ? 'vehículo listo para avisar' : 'vehículos listos para avisar'}`);
  if (aprobados) partes.push(`${aprobados} ${aprobados === 1 ? 'presupuesto aprobado' : 'presupuestos aprobados'}`);
  if (espera) partes.push(`${espera} por aprobar`);
  if (atrasadas) partes.push(`${atrasadas} ${atrasadas === 1 ? 'orden atrasada' : 'órdenes atrasadas'}`);
  if (saldo) partes.push(`${saldo} por cobrar`);
  if (proximos) partes.push(`${proximos} ${proximos === 1 ? 'próximo servicio' : 'próximos servicios'}`);
  if (!partes.length) return { titulo: 'Todo al día', cuerpo: 'Abre TallerFlow para recibir los vehículos de hoy.' };
  const lista = partes.length > 1 ? `${partes.slice(0, -1).join(', ')} y ${partes[partes.length - 1]}` : partes[0];
  return { titulo: 'Para hoy', cuerpo: `Tienes ${lista}. Toca para ver los avisos.` };
}

/** Lee la hora guardada; cualquier otro valor vuelve a las 19. */
export function leerHoraAviso(texto: string | undefined): HoraAviso {
  const n = Number(texto);
  return (HORAS_AVISO as readonly number[]).includes(n) ? (n as HoraAviso) : 19;
}
