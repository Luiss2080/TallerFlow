import { router } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import type { HoraAviso } from '../lib/avisoDiario';

/** Identificador fijo: al volver a programar se reemplaza el aviso anterior. */
const ID_AVISO = 'aviso-diario';
const CANAL = 'avisos';

export type ResultadoAviso = 'ok' | 'sin_permiso' | 'no_disponible';

/** En la vista web no hay avisos locales: la función existe solo en el teléfono. */
export const avisosDisponibles = Platform.OS !== 'web';

async function modulo() {
  return import('expo-notifications');
}

/** Programa (o reprograma) el aviso diario con lo pendiente del taller. */
export async function programarAvisoDiario(hora: HoraAviso, texto: { titulo: string; cuerpo: string }, pedirPermiso = true): Promise<ResultadoAviso> {
  if (!avisosDisponibles) return 'no_disponible';
  try {
    const N = await modulo();
    let permiso = await N.getPermissionsAsync();
    if (!permiso.granted && pedirPermiso && permiso.canAskAgain) permiso = await N.requestPermissionsAsync();
    if (!permiso.granted) return 'sin_permiso';
    if (Platform.OS === 'android') await N.setNotificationChannelAsync(CANAL, { name: 'Avisos de TallerFlow', importance: N.AndroidImportance.DEFAULT });
    await N.cancelScheduledNotificationAsync(ID_AVISO).catch(() => undefined);
    await N.scheduleNotificationAsync({
      identifier: ID_AVISO,
      content: { title: texto.titulo, body: texto.cuerpo, data: { ruta: '/avisos' } },
      trigger: { type: N.SchedulableTriggerInputTypes.DAILY, hour: hora, minute: 0, channelId: CANAL },
    });
    return 'ok';
  } catch {
    return 'no_disponible';
  }
}

export async function cancelarAvisoDiario(): Promise<void> {
  if (!avisosDisponibles) return;
  try {
    const N = await modulo();
    await N.cancelScheduledNotificationAsync(ID_AVISO);
  } catch {
    // Sin avisos programados no hay nada que cancelar.
  }
}

/** Al tocar el aviso se abre la pantalla de avisos. Se monta una vez en el layout. */
export function useAbrirDesdeAviso(activo: boolean) {
  useEffect(() => {
    if (!avisosDisponibles || !activo) return;
    let quitar: (() => void) | undefined;
    let vivo = true;
    void modulo().then((N) => {
      if (!vivo) return;
      N.setNotificationHandler({
        handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
      });
      const sub = N.addNotificationResponseReceivedListener((r) => {
        const ruta = r.notification.request.content.data?.ruta;
        if (ruta === '/avisos') router.push('/avisos');
        if (ruta === '/proximos') router.push('/proximos');
      });
      quitar = () => sub.remove();
    });
    return () => {
      vivo = false;
      quitar?.();
    };
  }, [activo]);
}

/**
 * HU-06: aviso local del próximo servicio a las 9:00 del día elegido. Devuelve el identificador
 * para poder cancelarlo al reprogramar (RP-06), o null si no se pudo programar.
 */
export async function programarAvisoProximo(fecha: string, titulo: string, cuerpo: string): Promise<{ resultado: ResultadoAviso; id: string | null }> {
  if (!avisosDisponibles) return { resultado: 'no_disponible', id: null };
  try {
    const N = await modulo();
    let permiso = await N.getPermissionsAsync();
    if (!permiso.granted && permiso.canAskAgain) permiso = await N.requestPermissionsAsync();
    if (!permiso.granted) return { resultado: 'sin_permiso', id: null };
    if (Platform.OS === 'android') await N.setNotificationChannelAsync(CANAL, { name: 'Avisos de TallerFlow', importance: N.AndroidImportance.DEFAULT });
    const [a, m, d] = fecha.split('-').map(Number);
    const cuando = new Date(a, m - 1, d, 9, 0, 0);
    if (cuando.getTime() <= Date.now()) return { resultado: 'ok', id: null };
    const id = await N.scheduleNotificationAsync({
      content: { title: titulo, body: cuerpo, data: { ruta: '/proximos' } },
      trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: cuando, channelId: CANAL },
    });
    return { resultado: 'ok', id };
  } catch {
    return { resultado: 'no_disponible', id: null };
  }
}

/** RP-06: cancela los avisos de los próximos servicios reemplazados. */
export async function cancelarAvisos(ids: string[]): Promise<void> {
  if (!avisosDisponibles || !ids.length) return;
  try {
    const N = await modulo();
    await Promise.all(ids.map((id) => N.cancelScheduledNotificationAsync(id).catch(() => undefined)));
  } catch {
    // Sin módulo de avisos no hay nada que cancelar.
  }
}
