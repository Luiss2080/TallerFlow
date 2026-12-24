import { csvOrdenes, escapar, htmlComprobante, htmlOrden, type DatosPdfOrden } from '../documentos';

const negocio = { nombre: 'Taller <Arteaga>', telefono: '+591 71234600', direccion: null, condiciones: 'Garantía de 3 meses', logo: null };

const orden: DatosPdfOrden = {
  negocio,
  numero: 12,
  titulo: 'Presupuesto',
  cliente: { nombre: 'Carla Montaño', telefono: null },
  vehiculo: { placa: '4521-KTR', modelo: 'Sedán 1.6', km: 118400 },
  fecha: '2026-12-20',
  estado: 'recibido',
  falla: 'Ruido al frenar',
  diagnostico: 'Pastillas gastadas',
  observaciones: null,
  descuento: 10,
  partidas: [
    { tipo: 'repuesto', descripcion: 'Pastillas', cantidad: 2, precio: 260, unidad: 'juego' },
    { tipo: 'mano_obra', descripcion: 'Cambio', cantidad: 1, precio: 180, unidad: 'global' },
  ],
  aprobado: null,
  fotos: [],
};

describe('documentos PDF', () => {
  it('escapa el texto y arma repuestos, mano de obra y total', () => {
    expect(escapar('<b>"A"</b>')).toBe('&lt;b&gt;&quot;A&quot;&lt;/b&gt;');
    const html = htmlOrden(orden, '2026-12-21');
    expect(html).toContain('Taller &lt;Arteaga&gt;');
    expect(html).toContain('OT-0012');
    expect(html).toContain('Repuestos');
    expect(html).toContain('118.400 km');
    expect(html).toContain('Descuento (10 %)');
    expect(html).toContain('Bs 630,00');
  });

  it('la aprobada lleva quién la aprobó y las fotos van con fecha', () => {
    const html = htmlOrden({ ...orden, aprobado: { por: 'Carla', en: '2026-12-21', firma: null, monto: 630 }, fotos: [{ uri: 'data:image/jpeg;base64,AA', nota: 'Rayón', fecha: '2026-12-20T10:00:00Z' }] }, '2026-12-21');
    expect(html).toContain('Aprobado por <strong>Carla</strong> el 21/12/2026');
    expect(html).toContain('20/12/2026 · Rayón');
  });

  it('el comprobante muestra lo pagado antes y el saldo; el CSV usa punto y coma', () => {
    const html = htmlComprobante({ negocio, recibo: 3, orden: 12, cliente: 'Carla', placa: '4521-KTR', falla: 'Frenos', fecha: '2026-12-20', hora: '10:30', monto: 200, medio: 'qr', nota: null, total: 630, pagadoAntes: 300 }, '2026-12-21');
    expect(html).toContain('REC-0003');
    expect(html).toContain('Bs 130,00');
    const csv = csvOrdenes([{ numero: 1, fecha: '2026-12-01', placa: '4521-KTR', cliente: 'Montaño; Carla', falla: 'Frenos', estado: 'proceso', total: 500, pagado: 200 }]);
    expect(csv.replace('\uFEFF', '').split('\r\n')[1]).toBe('OT-0001;01/12/2026;4521-KTR;"Montaño; Carla";Frenos;En proceso;500,00;200,00;300,00');
  });
});
