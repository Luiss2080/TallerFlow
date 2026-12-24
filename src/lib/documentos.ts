/** HTML de los PDF (orden de trabajo y presupuesto, comprobante de cobro) y CSV de órdenes. Se prueba en Jest. */
import { fechaCorta } from './fechas';
import { formatearMonto } from './format';
import { calcularTotales, importePartida, numeroOrden, numeroRecibo, textoEstado, textoKm, textoMedio, type Partida } from './orden';

export const escapar = (t: string) => t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const ESTILO = `
  body { font-family: -apple-system, 'Segoe UI', Roboto, sans-serif; color: #0f172a; margin: 0; padding: 28px; }
  .banda { display: flex; align-items: center; gap: 16px; background: linear-gradient(90deg, #c2410c, #f97316); color: #fff; border-radius: 18px; padding: 18px 22px; }
  .banda img { width: 64px; height: 64px; object-fit: contain; border-radius: 14px; background: #fff; }
  .banda h1 { margin: 0; font-size: 22px; } .banda p { margin: 4px 0 0; opacity: .92; font-size: 13px; }
  .marca { width: 100%; height: 60px; object-fit: cover; object-position: right; margin-top: 8px; }
  h2 { font-size: 15px; border-left: 4px solid #f97316; padding-left: 8px; margin: 22px 0 8px; }
  .dos { display: flex; gap: 24px; } .dos > div { flex: 1; font-size: 13px; line-height: 1.5; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th { text-align: left; color: #64748b; font-weight: 600; border-bottom: 1px solid #e2e8f0; padding: 6px 4px; }
  td { border-bottom: 1px solid #f1f5f9; padding: 7px 4px; } td.n, th.n { text-align: right; }
  .grupo td { background: #ffedd5; font-weight: 700; color: #9a3412; }
  .linea { display: flex; justify-content: space-between; font-size: 13px; padding: 4px 18px; }
  .total { display: flex; justify-content: space-between; background: #ffedd5; border-radius: 999px; padding: 10px 18px; margin-top: 8px; font-weight: 800; font-size: 16px; }
  .nota { font-size: 12px; color: #334155; white-space: pre-line; }
  .firma { margin-top: 18px; font-size: 12px; color: #334155; } .firma img { height: 70px; display: block; }
  .pie { margin-top: 26px; color: #64748b; font-size: 11px; text-align: center; }
  .chip { display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; background: #ffedd5; color: #9a3412; }
  .fotos { display: flex; flex-wrap: wrap; gap: 8px; } .fotos figure { margin: 0; width: 31%; font-size: 11px; color: #475569; } .fotos img { width: 100%; height: 110px; object-fit: cover; border-radius: 10px; }
`;

function pagina(titulo: string, cuerpo: string, generado: string): string {
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>${escapar(titulo)}</title><style>${ESTILO}</style></head><body>${cuerpo}<p class="pie">Generado con TallerFlow el ${fechaCorta(generado)}. Documento sin valor fiscal.</p></body></html>`;
}

export type DatosNegocio = { nombre: string; telefono: string | null; direccion: string | null; condiciones: string | null; logo: string | null };

/** Con logo va la imagen del taller; sin logo, la franja de la marca (o nada), y el PDF sale igual. */
function banda(n: DatosNegocio, subtitulo: string, marca: string | null): string {
  const logo = n.logo ? `<img src="${escapar(n.logo)}" alt="Logo">` : '';
  const contacto = [n.telefono, n.direccion].filter(Boolean).map((t) => escapar(t!)).join(' · ');
  return `<div class="banda">${logo}<div><h1>${escapar(n.nombre)}</h1><p>${escapar(subtitulo)}${contacto ? `<br>${contacto}` : ''}</p></div></div>${!n.logo && marca ? `<img class="marca" src="${escapar(marca)}" alt="">` : ''}`;
}

export type DatosPdfOrden = {
  negocio: DatosNegocio;
  numero: number;
  /** «presupuesto» antes de aprobar, «orden» después. */
  titulo: 'Presupuesto' | 'Orden de trabajo';
  cliente: { nombre: string; telefono: string | null };
  vehiculo: { placa: string; modelo: string | null; km: number | null };
  fecha: string;
  estado: string;
  falla: string;
  diagnostico: string | null;
  observaciones: string | null;
  descuento: number;
  partidas: Partida[];
  aprobado: { por: string; en: string; firma: string | null; monto: number } | null;
  fotos: { uri: string; nota: string | null; fecha: string }[];
};

function filas(partidas: Partida[], tipo: string, titulo: string): string {
  const lista = partidas.filter((p) => p.tipo === tipo);
  if (!lista.length) return '';
  const cuerpo = lista
    .map((p) => `<tr><td>${escapar(p.descripcion)}</td><td class="n">${String(p.cantidad).replace('.', ',')}${p.unidad ? ` ${escapar(p.unidad)}` : ''}</td><td class="n">${formatearMonto(p.precio)}</td><td class="n">${formatearMonto(importePartida(p))}</td></tr>`)
    .join('');
  return `<tr class="grupo"><td colspan="4">${titulo}</td></tr>${cuerpo}`;
}

export function htmlOrden(d: DatosPdfOrden, generado: string, marca: string | null = null): string {
  const t = calcularTotales(d.partidas, d.descuento);
  const num = numeroOrden(d.numero);
  const fotos = d.fotos.length
    ? `<h2>Fotos de ingreso</h2><div class="fotos">${d.fotos.map((f) => `<figure><img src="${escapar(f.uri)}" alt="Foto"><figcaption>${fechaCorta(f.fecha)}${f.nota ? ` · ${escapar(f.nota)}` : ''}</figcaption></figure>`).join('')}</div>`
    : '';
  const cuerpo = `
    ${banda(d.negocio, `${d.titulo} ${num} · ${fechaCorta(d.fecha)}`, marca)}
    <div class="dos"><div><h2>Cliente</h2><strong>${escapar(d.cliente.nombre)}</strong>${d.cliente.telefono ? `<br>${escapar(d.cliente.telefono)}` : ''}</div>
    <div><h2>Vehículo o equipo</h2><strong>${escapar(d.vehiculo.placa)}</strong>${d.vehiculo.modelo ? ` · ${escapar(d.vehiculo.modelo)}` : ''}<br>Kilometraje: ${textoKm(d.vehiculo.km)}<br><span class="chip">${escapar(textoEstado(d.estado))}</span></div></div>
    <h2>Motivo de ingreso</h2><p class="nota">${escapar(d.falla)}</p>
    ${d.diagnostico ? `<h2>Diagnóstico</h2><p class="nota">${escapar(d.diagnostico)}</p>` : ''}
    ${d.observaciones ? `<h2>Estado al recibir</h2><p class="nota">${escapar(d.observaciones)}</p>` : ''}
    <h2>Detalle</h2>
    <table><tr><th>Descripción</th><th class="n">Cantidad</th><th class="n">Precio</th><th class="n">Importe</th></tr>${filas(d.partidas, 'repuesto', 'Repuestos')}${filas(d.partidas, 'mano_obra', 'Mano de obra')}</table>
    <div class="linea"><span>Repuestos</span><span>${formatearMonto(t.repuestos)}</span></div>
    <div class="linea"><span>Mano de obra</span><span>${formatearMonto(t.manoObra)}</span></div>
    ${t.descuento > 0 ? `<div class="linea"><span>Descuento (${String(d.descuento).replace('.', ',')} %)</span><span>-${formatearMonto(t.descuento)}</span></div>` : ''}
    <div class="total"><span>Total</span><span>${formatearMonto(t.total)}</span></div>
    ${d.negocio.condiciones ? `<h2>Condiciones</h2><p class="nota">${escapar(d.negocio.condiciones)}</p>` : ''}
    ${d.aprobado ? `<div class="firma">${d.aprobado.firma ? `<img src="${escapar(d.aprobado.firma)}" alt="Firma">` : ''}Aprobado por <strong>${escapar(d.aprobado.por)}</strong> el ${fechaCorta(d.aprobado.en)} por ${formatearMonto(d.aprobado.monto)}</div>` : ''}
    ${fotos}`;
  return pagina(`${d.titulo} ${num} ${d.vehiculo.placa}`, cuerpo, generado);
}

export type DatosComprobante = {
  negocio: DatosNegocio;
  recibo: number;
  orden: number;
  cliente: string;
  placa: string;
  falla: string;
  fecha: string;
  hora: string | null;
  monto: number;
  medio: string;
  nota: string | null;
  total: number;
  pagadoAntes: number;
};

/** Comprobante de cobro: monto, medio, total de la orden, lo pagado antes y el saldo. */
export function htmlComprobante(d: DatosComprobante, generado: string, marca: string | null = null): string {
  const saldo = Math.max(0, d.total - d.pagadoAntes - d.monto);
  const cuerpo = `
    ${banda(d.negocio, `Comprobante ${numeroRecibo(d.recibo)} · ${fechaCorta(d.fecha)}${d.hora ? ` ${d.hora}` : ''}`, marca)}
    <h2>Recibí de</h2><p><strong>${escapar(d.cliente)}</strong></p>
    <h2>Por</h2><p>${escapar(d.falla)} · vehículo ${escapar(d.placa)} (orden ${numeroOrden(d.orden)})</p>
    <div class="total"><span>Monto recibido</span><span>${formatearMonto(d.monto)}</span></div>
    <div class="linea"><span>Medio de pago</span><span>${escapar(textoMedio(d.medio))}</span></div>
    <div class="linea"><span>Total de la orden</span><span>${formatearMonto(d.total)}</span></div>
    <div class="linea"><span>Pagado antes</span><span>${formatearMonto(d.pagadoAntes)}</span></div>
    <div class="linea"><strong>Saldo pendiente</strong><strong>${formatearMonto(saldo)}</strong></div>
    ${d.nota ? `<p class="nota">Nota: ${escapar(d.nota)}</p>` : ''}`;
  return pagina(`Comprobante ${numeroRecibo(d.recibo)} ${d.cliente}`, cuerpo, generado);
}

const celda = (v: string | number) => {
  const t = String(v);
  return /[";\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
};

export type FilaCsv = { numero: number; fecha: string; placa: string; cliente: string; falla: string; estado: string; total: number; pagado: number };

/** CSV con punto y coma (Excel en español) y decimales con coma. */
export function csvOrdenes(filasCsv: FilaCsv[]): string {
  const num = (n: number) => n.toFixed(2).replace('.', ',');
  const lineas = [['Número', 'Fecha', 'Placa', 'Cliente', 'Motivo', 'Estado', 'Total', 'Cobrado', 'Saldo'].join(';')];
  for (const f of filasCsv) lineas.push([numeroOrden(f.numero), fechaCorta(f.fecha), f.placa, f.cliente, f.falla, textoEstado(f.estado), num(f.total), num(f.pagado), num(f.total - f.pagado)].map(celda).join(';'));
  return '\uFEFF' + lineas.join('\r\n');
}
