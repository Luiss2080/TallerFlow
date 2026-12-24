/** Aviso de próximo servicio (HU-06): fecha o kilometraje, con reglas puras y pruebas. */
import { diasEntre, fechaCorta } from './fechas';
import { textoKm } from './orden';

export type Proximo = { id: number; fecha: string | null; km: number | null; nota: string | null; activo: number; contactado_en: string | null };

export type EstadoProximo = 'vencido' | 'pronto' | 'programado' | 'contactado';

/** Atajos al entregar: cambio de aceite a los 3 meses o 5.000 km, etc. */
export const SUGERENCIAS = [
  { texto: 'Cambio de aceite', meses: 3, km: 5000 },
  { texto: 'Mantenimiento general', meses: 6, km: 10000 },
  { texto: 'Revisión de frenos', meses: 6, km: 15000 },
  { texto: 'Alineado y balanceo', meses: 4, km: 8000 },
] as const;

/**
 * Valida el aviso: hace falta una fecha futura o un kilometraje mayor al actual (o los dos).
 * La nota dice qué servicio toca.
 */
export function validarProximo(d: { fecha: string | null; km: string; nota: string }, hoy: string, kmActual: number | null): { error: string; campo: 'fecha' | 'km' | 'nota' } | null {
  const km = d.km.trim() ? Number(d.km.replace(/\D/g, '')) : null;
  if (!d.fecha && km == null) return { error: 'Elige una fecha, un kilometraje o los dos', campo: 'fecha' };
  if (d.fecha && diasEntre(hoy, d.fecha) < 1) return { error: 'Elige una fecha a partir de mañana', campo: 'fecha' };
  if (km != null && (!Number.isFinite(km) || km <= 0)) return { error: 'Escribe el kilometraje en números', campo: 'km' };
  if (km != null && kmActual != null && km <= kmActual) return { error: `Tiene que ser mayor al kilometraje actual (${textoKm(kmActual)})`, campo: 'km' };
  const nota = d.nota.trim();
  if (!nota) return { error: 'Escribe qué servicio toca', campo: 'nota' };
  if (nota.length > 80) return { error: 'Usa como máximo 80 caracteres', campo: 'nota' };
  return null;
}

/** Vencido (pasó la fecha), pronto (7 días o menos), programado o ya contactado. */
export function estadoProximo(p: Pick<Proximo, 'fecha' | 'contactado_en'>, hoy: string): EstadoProximo {
  if (p.contactado_en) return 'contactado';
  if (!p.fecha) return 'programado';
  const dias = diasEntre(hoy, p.fecha);
  if (dias < 0) return 'vencido';
  if (dias <= 7) return 'pronto';
  return 'programado';
}

/** «El 15/03/2027 o a los 45.000 km» */
export function textoProximo(p: Pick<Proximo, 'fecha' | 'km'>): string {
  const partes = [p.fecha ? `el ${fechaCorta(p.fecha)}` : null, p.km != null ? `a los ${textoKm(p.km)}` : null].filter(Boolean);
  return partes.length ? partes.join(' o ').replace(/^el/, 'El').replace(/^a los/, 'A los') : 'Sin fecha';
}

/**
 * RP-06: al reprogramar se cancela el aviso anterior. Devuelve los ids de aviso local que hay que
 * cancelar (los de los próximos activos del mismo vehículo) y los ids de próximos que quedan inactivos.
 */
export function aCancelar(activos: (Pick<Proximo, 'id' | 'activo'> & { aviso_id: string | null })[]): { proximos: number[]; avisos: string[] } {
  const vigentes = activos.filter((p) => p.activo);
  return { proximos: vigentes.map((p) => p.id), avisos: vigentes.map((p) => p.aviso_id).filter((a): a is string => !!a) };
}

/** Orden de la lista: vencidos primero, después por fecha; los que solo tienen km al final. */
export function ordenarProximos<T extends Pick<Proximo, 'fecha' | 'contactado_en'>>(lista: T[], hoy: string): T[] {
  const peso = (p: T) => ({ vencido: 0, pronto: 1, programado: 2, contactado: 3 })[estadoProximo(p, hoy)];
  return [...lista].sort((a, b) => peso(a) - peso(b) || (a.fecha ?? '9999').localeCompare(b.fecha ?? '9999'));
}
