/** Enlace de la página del presupuesto (HU-03): abre `presupuesto/<token>` en la app o en la vista web. */
import * as Linking from 'expo-linking';

export const RUTA_PRESUPUESTO = 'presupuesto';

export function enlacePresupuesto(token: string): string {
  return Linking.createURL(`/${RUTA_PRESUPUESTO}/${token}`);
}
