import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';

import { listarFotos } from '../db/fotos';
import { leerNegocio } from '../db/negocio';
import { estadoPresupuestoDe, listarItems, listarPagos, totalDe, type Orden, type Pago } from '../db/ordenes';
import { compartirPdf, imagenParaPdf } from '../lib/archivos';
import { htmlComprobante, htmlOrden } from '../lib/documentos';
import { firmaADataUri } from '../lib/firma';
import { hoyISO } from '../lib/format';
import { mostrarTelefono } from '../lib/mensajes';
import { numeroOrden, numeroRecibo } from '../lib/orden';
import { imagenes } from '../ui/imagenes';
import { useDialogos } from './ui';

/** PDF de la orden (presupuesto antes de aprobar) y comprobante de cada cobro, con o sin logo del taller. */
export function usePdf() {
  const db = useSQLiteContext();
  const { avisar } = useDialogos();

  const negocio = useCallback(async () => {
    const n = await leerNegocio(db);
    return { datos: { nombre: n.nombre, telefono: n.telefono ? mostrarTelefono(n.telefono) : null, direccion: n.direccion, condiciones: n.condiciones, logo: n.logo }, marca: n.logo ? null : await imagenParaPdf(imagenes.marcaPdf) };
  }, [db]);

  const fallo = useCallback((e: unknown) => void avisar({ titulo: 'No se pudo generar el PDF', mensaje: e instanceof Error ? e.message : 'Intenta de nuevo.', tipo: 'error' }), [avisar]);

  const orden = useCallback(
    async (o: Orden) => {
      try {
        const [n, partidas, fotos] = await Promise.all([negocio(), listarItems(db, o.id), listarFotos(db, o.id)]);
        const aprobado = estadoPresupuestoDe(o) === 'aprobado';
        const html = htmlOrden(
          {
            negocio: n.datos,
            numero: o.numero,
            titulo: aprobado || o.estado === 'entregado' ? 'Orden de trabajo' : 'Presupuesto',
            cliente: { nombre: o.cliente, telefono: o.telefono ? mostrarTelefono(o.telefono) : null },
            vehiculo: { placa: o.placa, modelo: o.modelo, km: o.km_ingreso },
            fecha: o.fecha_ingreso,
            estado: o.estado,
            falla: o.falla,
            diagnostico: o.diagnostico,
            observaciones: o.observaciones,
            descuento: o.descuento,
            partidas,
            aprobado: o.p_aprobado && o.p_aprobado_por ? { por: o.p_aprobado_por, en: o.p_aprobado.slice(0, 10), firma: firmaADataUri(o.p_firma), monto: o.p_monto ?? totalDe(o) } : null,
            fotos: fotos.slice(0, 9),
          },
          hoyISO(),
          n.marca,
        );
        await compartirPdf(html, `Orden ${numeroOrden(o.numero)}`);
      } catch (e) {
        fallo(e);
      }
    },
    [db, negocio, fallo],
  );

  const comprobante = useCallback(
    async (o: Orden, pago: Pago) => {
      try {
        const [n, pagos] = await Promise.all([negocio(), listarPagos(db, o.id)]);
        const antes = pagos.filter((p) => p.numero < pago.numero).reduce((s, p) => s + p.monto, 0);
        const html = htmlComprobante(
          { negocio: n.datos, recibo: pago.numero, orden: o.numero, cliente: o.cliente, placa: o.placa, falla: o.falla, fecha: pago.fecha, hora: pago.hora, monto: pago.monto, medio: pago.medio, nota: pago.nota, total: totalDe(o), pagadoAntes: antes },
          new Date().toISOString().slice(0, 10),
          n.marca,
        );
        await compartirPdf(html, `Comprobante ${numeroRecibo(pago.numero)}`);
      } catch (e) {
        fallo(e);
      }
    },
    [db, negocio, fallo],
  );

  return { orden, comprobante };
}
