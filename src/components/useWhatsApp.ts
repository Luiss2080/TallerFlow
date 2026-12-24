import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';
import { Linking } from 'react-native';

import { useSesion } from '../auth';
import { nombreNegocio } from '../db/negocio';
import { textoPlantilla } from '../db/negocioDatos';
import { anotarMensaje, estadoPresupuestoDe, saldoOrden, totalDe, type Orden } from '../db/ordenes';
import { enlacePresupuesto } from '../lib/enlace';
import { formatearMonto } from '../lib/format';
import { enlaceWhatsApp, llenarPlantilla, motivoSinWhatsApp, normalizarTelefono, PLANTILLAS_INICIALES, type ClavePlantilla, type DatosMensaje } from '../lib/mensajes';
import { numeroOrden } from '../lib/orden';
import { useDialogos } from './ui';

/**
 * Aviso al cliente por WhatsApp. Si falta el teléfono explica qué falta; si no, abre WhatsApp con la
 * plantilla llena y guarda el contacto en la orden (queda en la línea de tiempo).
 */
export function useWhatsApp(alTerminar?: () => void) {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { avisar, opciones } = useDialogos();

  /** Envía un texto ya armado al teléfono del cliente. Devuelve true si se abrió WhatsApp. */
  const abrir = useCallback(
    async (cliente: { nombre: string; telefono: string | null }, clave: ClavePlantilla, datos: Omit<DatosMensaje, 'taller' | 'cliente'>, anotar: { ordenId?: number; vehiculoId?: number }) => {
      const motivo = motivoSinWhatsApp(cliente);
      if (motivo) {
        void avisar({ titulo: cliente.telefono ? 'Teléfono no válido' : 'Falta el teléfono', mensaje: motivo, icono: 'call-outline', textoAceptar: 'Entendido' });
        return false;
      }
      const texto = llenarPlantilla(await textoPlantilla(db, clave), { ...datos, cliente: cliente.nombre.split(' ')[0], taller: await nombreNegocio(db) });
      try {
        await Linking.openURL(enlaceWhatsApp(normalizarTelefono(cliente.telefono)!, texto));
        await anotarMensaje(db, { ordenId: anotar.ordenId, vehiculoId: anotar.vehiculoId, clave, usuario: usuario?.nombre ?? null });
        alTerminar?.();
        return true;
      } catch {
        void avisar({ titulo: 'No se pudo abrir WhatsApp', mensaje: 'Revisa que esté instalado en el teléfono.', tipo: 'error' });
        return false;
      }
    },
    [db, avisar, usuario, alTerminar],
  );

  const enviar = useCallback(
    (o: Orden, clave: ClavePlantilla, extra: { monto?: number; token?: string | null } = {}) =>
      abrir({ nombre: o.cliente, telefono: o.telefono }, clave, {
        numero: numeroOrden(o.numero),
        placa: o.placa,
        vehiculo: o.modelo ?? 'vehículo',
        total: formatearMonto(totalDe(o)),
        saldo: formatearMonto(saldoOrden(o)),
        monto: extra.monto != null ? formatearMonto(extra.monto) : '',
        diagnostico: o.diagnostico ?? 'en revisión',
        enlace: extra.token ? enlacePresupuesto(extra.token) : o.p_token ? enlacePresupuesto(o.p_token) : '',
      }, { ordenId: o.id, vehiculoId: o.vehiculo_id }),
    [abrir],
  );

  /** Deja elegir el mensaje: recibido, presupuesto, listo o pago. */
  const elegir = useCallback(
    (o: Orden, alPresupuesto: () => void) => {
      const pendiente = ['sin_enviar', 'enviado', 'desactualizado'].includes(estadoPresupuestoDe(o));
      const nombre = (c: ClavePlantilla) => PLANTILLAS_INICIALES.find((p) => p.clave === c)!.nombre;
      opciones(
        `Avisar a ${o.cliente.split(' ')[0]}`,
        [
          { icono: 'car-outline', texto: nombre('recibido'), onPress: () => void enviar(o, 'recibido') },
          ...(pendiente ? [{ icono: 'document-text-outline' as const, texto: nombre('presupuesto'), detalle: 'Con el enlace para aprobar', onPress: alPresupuesto }] : []),
          ...(o.estado === 'listo' ? [{ icono: 'checkmark-done-outline' as const, texto: nombre('listo'), onPress: () => void enviar(o, 'listo') }] : []),
          ...(o.pagado > 0 ? [{ icono: 'cash-outline' as const, texto: nombre('pago'), onPress: () => void enviar(o, 'pago', { monto: o.pagado }) }] : []),
        ],
        'Se abre WhatsApp con el mensaje listo para enviar',
      );
    },
    [opciones, enviar],
  );

  return { abrir, enviar, elegir };
}
