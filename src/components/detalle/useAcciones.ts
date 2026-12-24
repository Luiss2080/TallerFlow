import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { useSesion } from '../../auth';
import { borrarOrden, borrarPago, cambiarEstado, estadoPresupuestoDe, registrarPago, totalDe, type Orden, type Pago } from '../../db/ordenes';
import { aprobarPresupuesto, marcarEnviado, presupuestoActual, rechazarPresupuesto } from '../../db/presupuestos';
import { enlacePresupuesto } from '../../lib/enlace';
import { formatearMonto } from '../../lib/format';
import { bytesAleatorios } from '../../lib/hash';
import { FLUJO, generarToken, numeroOrden, numeroRecibo, puedeAprobar, puedeCambiarEstado, siguientePaso, textoEstado, type Estado } from '../../lib/orden';
import { useDialogos } from '../ui';
import { usePdf } from '../usePdf';
import { useWhatsApp } from '../useWhatsApp';

const token = () => generarToken(bytesAleatorios);

/** Acciones del detalle de una orden; cada una recarga la pantalla al terminar. */
export function useAccionesOrden(o: Orden | null, recargar: () => Promise<void>) {
  const db = useSQLiteContext();
  const { usuario, puede } = useSesion();
  const { avisar, confirmar, opciones, toast } = useDialogos();
  const pdf = usePdf();
  const whatsapp = useWhatsApp();
  const quien = usuario?.nombre ?? null;

  const fallo = (titulo: string) => (e: unknown) => void avisar({ titulo, mensaje: e instanceof Error ? e.message : 'Intenta de nuevo.', tipo: 'error' });

  /** HU-03: genera (o reutiliza) el presupuesto con el monto actual y lo manda por WhatsApp con el enlace. */
  async function enviarPresupuesto() {
    if (!o) return;
    try {
      const { presupuesto } = await presupuestoActual(db, o.id, token);
      if (await whatsapp.enviar(o, 'presupuesto', { token: presupuesto.token })) await marcarEnviado(db, presupuesto.id);
      await recargar();
    } catch (e) {
      fallo('No se pudo enviar')(e);
    }
  }

  async function copiarEnlace() {
    if (!o) return;
    const { presupuesto } = await presupuestoActual(db, o.id, token);
    await Clipboard.setStringAsync(enlacePresupuesto(presupuesto.token));
    await marcarEnviado(db, presupuesto.id);
    toast({ texto: 'Enlace copiado', icono: 'link' });
    await recargar();
  }

  async function mostrarPagina() {
    if (!o) return;
    const { presupuesto } = await presupuestoActual(db, o.id, token);
    router.push(`/presupuesto/${presupuesto.token}?origen=presencial`);
  }

  function compartirPresupuesto() {
    if (!o) return;
    opciones('Enviar el presupuesto', [
      { icono: 'logo-whatsapp', texto: 'Por WhatsApp, con el enlace', detalle: o.telefono ? undefined : 'El cliente no tiene celular', onPress: () => void enviarPresupuesto() },
      { icono: 'document-text-outline', texto: 'Compartir el PDF', onPress: () => void pdf.orden(o) },
      { icono: 'link-outline', texto: 'Copiar el enlace para el cliente', onPress: () => void copiarEnlace() },
      { icono: 'phone-portrait-outline', texto: 'Mostrarle la página en este teléfono', onPress: () => void mostrarPagina() },
    ]);
  }

  /** RP-03 en persona: no se aprueba si ya está aprobado con el mismo monto ni sin repuestos ni mano de obra. */
  async function poderResponder(): Promise<boolean> {
    if (!o) return false;
    const r = puedeAprobar(o.p_monto != null ? { monto: o.p_monto, enviado_en: o.p_enviado, aprobado_en: o.p_aprobado, rechazado_en: o.p_rechazado } : null, totalDe(o));
    if (!r.ok) await avisar({ titulo: 'No se puede aprobar', mensaje: r.motivo, tipo: 'info' });
    return r.ok;
  }

  async function aprobar(nombre: string, firma: string | null) {
    if (!o) return;
    try {
      const { presupuesto } = await presupuestoActual(db, o.id, token);
      await aprobarPresupuesto(db, presupuesto.token, nombre, firma);
      toast({ texto: `Presupuesto aprobado por ${nombre.split(' ')[0]}`, icono: 'checkmark-done' });
      await recargar();
    } catch (e) {
      fallo('No se pudo aprobar')(e);
    }
  }

  async function rechazar(motivo: string | null) {
    if (!o) return;
    try {
      const { presupuesto } = await presupuestoActual(db, o.id, token);
      await rechazarPresupuesto(db, presupuesto.token, motivo);
      toast({ texto: 'Marcado como no aprobado', icono: 'close-circle' });
      await recargar();
    } catch (e) {
      fallo('No se pudo guardar')(e);
    }
  }

  /** HU-04: cambia el estado sin saltos (RP-04) y ofrece el paso siguiente natural: avisar o programar. */
  async function mover(hacia: Estado) {
    if (!o) return;
    const r = puedeCambiarEstado(o.estado, hacia, estadoPresupuestoDe(o));
    if (!r.ok) {
      void avisar({ titulo: 'No se puede cambiar el estado', mensaje: r.motivo, tipo: 'info' });
      return;
    }
    try {
      await cambiarEstado(db, o.id, hacia, quien);
      toast({ texto: `${numeroOrden(o.numero)}: ${textoEstado(hacia)}`, icono: 'swap-horizontal' });
      await recargar();
      if (hacia === 'listo' && puede('avisar') && o.telefono) {
        if (await confirmar({ titulo: '¿Avisar al cliente?', mensaje: `Se abre WhatsApp con el mensaje de que el vehículo ${o.placa} está listo.`, icono: 'logo-whatsapp', textoAceptar: 'Avisar' })) {
          await whatsapp.enviar(o, 'listo');
          await recargar();
        }
      }
      if (hacia === 'entregado') {
        if (await confirmar({ titulo: '¿Programar el próximo servicio?', mensaje: 'Te avisamos el día que toque el próximo mantenimiento.', icono: 'calendar-outline', textoAceptar: 'Programar', textoCancelar: 'Ahora no' }))
          router.push(`/proximo?vehiculoId=${o.vehiculo_id}&ordenId=${o.id}`);
      }
    } catch (e) {
      fallo('No se pudo cambiar el estado')(e);
    }
  }

  const avanzar = () => {
    const paso = o && siguientePaso(o.estado);
    if (paso) void mover(paso.estado);
  };

  async function retroceder() {
    if (!o) return;
    const i = FLUJO.indexOf(o.estado as (typeof FLUJO)[number]);
    if (i <= 0 || o.estado === 'entregado') return;
    const atras = FLUJO[i - 1];
    if (await confirmar({ titulo: `¿Volver a «${textoEstado(atras)}»?`, mensaje: 'Queda anotado en el historial de la orden.', icono: 'arrow-undo-outline', textoAceptar: 'Volver' })) await mover(atras);
  }

  async function cancelar() {
    if (!o) return;
    if (await confirmar({ titulo: `¿Cancelar ${numeroOrden(o.numero)}?`, mensaje: 'La orden queda de solo lectura y sale del tablero.', icono: 'close-circle-outline', textoAceptar: 'Cancelar orden', textoCancelar: 'No', peligro: true }))
      await mover('cancelada');
  }

  async function borrar() {
    if (!o) return;
    const ok = await confirmar({
      titulo: `¿Borrar ${numeroOrden(o.numero)}?`,
      mensaje: `¿Seguro que quieres borrarla? Se borran sus fotos y su historial. Esta acción no se puede deshacer.${o.pagado > 0 ? ` También sus cobros (${formatearMonto(o.pagado)}).` : ''}`,
      icono: 'trash-outline',
      textoAceptar: 'Borrar',
      peligro: true,
    });
    if (!ok) return;
    await borrarOrden(db, o.id);
    toast({ texto: 'Orden borrada', icono: 'trash' });
    if (router.canGoBack()) router.back();
    else router.replace('/ordenes');
  }

  function menuPago(p: Pago) {
    if (!o) return;
    opciones(`${numeroRecibo(p.numero)} · ${formatearMonto(p.monto)}`, [
      { icono: 'receipt-outline', texto: 'Compartir el comprobante en PDF', onPress: () => void pdf.comprobante(o, p) },
      { icono: 'logo-whatsapp', texto: 'Avisar el cobro por WhatsApp', onPress: () => void whatsapp.enviar(o, 'pago', { monto: p.monto }) },
      ...(puede('borrar_pago')
        ? [
            {
              icono: 'trash-outline' as const,
              texto: 'Borrar este cobro',
              peligro: true,
              onPress: () =>
                void (async () => {
                  if (!(await confirmar({ titulo: '¿Borrar este cobro?', mensaje: 'El saldo vuelve a subir. Puedes deshacerlo enseguida.', icono: 'trash-outline', textoAceptar: 'Borrar', peligro: true }))) return;
                  await borrarPago(db, o.id, p.id);
                  await recargar();
                  toast({
                    texto: 'Cobro borrado',
                    icono: 'trash',
                    accion: { texto: 'Deshacer', onPress: () => void registrarPago(db, o.id, { monto: p.monto, medio: p.medio, nota: p.nota, fecha: p.fecha, hora: p.hora ?? '00:00', usuario: p.registrado_por }).then(recargar) },
                  });
                })(),
            },
          ]
        : []),
    ]);
  }

  return { compartirPresupuesto, enviarPresupuesto, poderResponder, aprobar, rechazar, avanzar, retroceder, cancelar, borrar, menuPago, pdf, whatsapp };
}
