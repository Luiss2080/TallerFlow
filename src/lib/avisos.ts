/** Avisos del taller (notificaciones dentro de la app): se calculan con los datos, sin servidor. */
import { diasEntre, fechaCorta } from './fechas';
import { formatearMonto } from './format';
import { numeroOrden, type EstadoPresupuesto } from './orden';

export type TipoAviso = 'aprobado' | 'por_aprobar' | 'desactualizado' | 'listo' | 'atrasada' | 'saldo' | 'proximo';

export type Aviso = {
  /** Cambia si cambia la situación: así un aviso leído vuelve si el caso cambia. */
  clave: string;
  tipo: TipoAviso;
  titulo: string;
  detalle: string;
  /** A dónde lleva el aviso. */
  ruta: string;
  /** Más alto = más urgente (para ordenar). */
  peso: number;
};

export type OrdenAviso = {
  id: number;
  numero: number;
  cliente: string;
  placa: string;
  estado: string;
  presupuesto: EstadoPresupuesto;
  p_enviado: string | null;
  p_aprobado: string | null;
  prometido_para: string | null;
  avisado_listo: number;
  total: number;
  saldo: number;
};

export type ProximoAviso = { id: number; placa: string; cliente: string; fecha: string | null; nota: string | null; contactado_en: string | null };

export type OpcionesAvisos = { diasSinRespuesta: number; avisarSaldo: boolean; avisarProximos: boolean };

export function generarAvisos(ordenes: OrdenAviso[], proximos: ProximoAviso[], hoy: string, o: OpcionesAvisos): Aviso[] {
  const avisos: Aviso[] = [];
  for (const x of ordenes) {
    const num = numeroOrden(x.numero);
    const ruta = `/orden/${x.id}`;
    const abierta = ['recibido', 'proceso', 'listo'].includes(x.estado);
    if (abierta && x.presupuesto === 'aprobado' && x.estado === 'recibido' && x.p_aprobado) {
      avisos.push({ clave: `aprobado:${x.id}:${x.p_aprobado}`, tipo: 'aprobado', titulo: `${x.cliente} aprobó el presupuesto`, detalle: `${num} · ${x.placa} · ${formatearMonto(x.total)}. Ya puedes empezar el trabajo.`, ruta, peso: 500 });
    }
    if (abierta && x.presupuesto === 'enviado' && x.p_enviado) {
      const dias = diasEntre(x.p_enviado.slice(0, 10), hoy);
      if (dias >= o.diasSinRespuesta) avisos.push({ clave: `espera:${x.id}:${x.p_enviado}`, tipo: 'por_aprobar', titulo: `${x.cliente} no aprueba hace ${dias} ${dias === 1 ? 'día' : 'días'}`, detalle: `Presupuesto de ${formatearMonto(x.total)} de la orden ${num} (${x.placa}).`, ruta, peso: 300 + dias });
    }
    if (abierta && x.presupuesto === 'desactualizado') {
      avisos.push({ clave: `cambio:${x.id}:${x.total}`, tipo: 'desactualizado', titulo: `Cambió el monto de ${num}`, detalle: `Si cambia el monto se pide aprobar de nuevo. Envía el presupuesto nuevo a ${x.cliente}.`, ruta, peso: 450 });
    }
    if (x.estado === 'listo' && !x.avisado_listo) {
      avisos.push({ clave: `listo:${x.id}`, tipo: 'listo', titulo: `${x.placa} está listo: avisa a ${x.cliente}`, detalle: `Orden ${num}. Toca para escribirle por WhatsApp.`, ruta, peso: 400 });
    }
    if (abierta && x.estado !== 'listo' && x.prometido_para && diasEntre(x.prometido_para, hoy) > 0) {
      const dias = diasEntre(x.prometido_para, hoy);
      avisos.push({ clave: `atraso:${x.id}:${x.prometido_para}`, tipo: 'atrasada', titulo: `${num} está atrasada ${dias} ${dias === 1 ? 'día' : 'días'}`, detalle: `Se prometió para el ${fechaCorta(x.prometido_para)} a ${x.cliente} (${x.placa}).`, ruta, peso: 350 + dias });
    }
    if (o.avisarSaldo && x.estado === 'entregado' && x.saldo > 0) {
      avisos.push({ clave: `saldo:${x.id}:${x.saldo}`, tipo: 'saldo', titulo: `Falta cobrar ${formatearMonto(x.saldo)} a ${x.cliente}`, detalle: `Orden ${num} entregada (${x.placa}).`, ruta, peso: 250 });
    }
  }
  if (o.avisarProximos) {
    for (const p of proximos) {
      if (p.contactado_en || !p.fecha) continue;
      const dias = diasEntre(hoy, p.fecha);
      if (dias > 7) continue;
      avisos.push({
        clave: `proximo:${p.id}:${p.fecha}`,
        tipo: 'proximo',
        titulo: dias < 0 ? `A ${p.placa} se le pasó ${p.nota ?? 'el servicio'}` : dias === 0 ? `Hoy le toca ${p.nota ?? 'el servicio'} a ${p.placa}` : `${p.placa}: ${p.nota ?? 'servicio'} en ${dias} ${dias === 1 ? 'día' : 'días'}`,
        detalle: `Escribe a ${p.cliente} para que vuelva al taller.`,
        ruta: '/proximos',
        peso: 200 - dias,
      });
    }
  }
  return avisos.sort((a, b) => b.peso - a.peso);
}
