/** Firma dibujada con el dedo o el ratón (aprobación, HU-03). Se guarda como texto JSON con los trazos. */

export type Punto = { x: number; y: number };
export type Trazo = Punto[];
type FirmaGuardada = { v: 1; w: number; h: number; t: number[][] };

export const MENSAJE_SIN_FIRMA = 'La firma es muy corta: firma de nuevo o déjala vacía';
/** Mínimo de puntos y de ancho para no aceptar un toque suelto como firma. */
const MIN_PUNTOS = 8;
const MIN_ANCHO = 24;

const redondear = (n: number) => Math.round(n * 10) / 10;

/** Convierte los trazos a texto para guardar en la base. */
export function trazosATexto(trazos: Trazo[], ancho: number, alto: number): string {
  const datos: FirmaGuardada = {
    v: 1,
    w: Math.round(ancho),
    h: Math.round(alto),
    t: trazos.filter((t) => t.length > 0).map((t) => t.flatMap((p) => [redondear(p.x), redondear(p.y)])),
  };
  return JSON.stringify(datos);
}

/** Lee una firma guardada; null si el texto no es una firma válida. */
export function leerFirma(texto: string | null | undefined): { ancho: number; alto: number; trazos: Trazo[] } | null {
  if (!texto) return null;
  try {
    const d = JSON.parse(texto) as FirmaGuardada;
    if (d?.v !== 1 || !Array.isArray(d.t) || !(d.w > 0) || !(d.h > 0)) return null;
    const trazos = d.t.map((plano) => {
      const puntos: Punto[] = [];
      for (let i = 0; i + 1 < plano.length; i += 2) puntos.push({ x: plano[i], y: plano[i + 1] });
      return puntos;
    });
    return { ancho: d.w, alto: d.h, trazos };
  } catch {
    return null;
  }
}

/** Hay firma si tiene suficientes puntos y un ancho mínimo (un punto o una raya corta no valen). */
export function firmaValida(texto: string | null | undefined): boolean {
  const firma = leerFirma(texto);
  if (!firma) return false;
  const puntos = firma.trazos.flat();
  if (puntos.length < MIN_PUNTOS) return false;
  const xs = puntos.map((p) => p.x);
  return Math.max(...xs) - Math.min(...xs) >= MIN_ANCHO;
}

/** Trazo a «d» de un path SVG. Un punto suelto se dibuja como un trazo mínimo. */
export function trazoAPath(trazo: Trazo): string {
  if (trazo.length === 0) return '';
  const [primero, ...resto] = trazo;
  if (resto.length === 0) return `M ${primero.x} ${primero.y} L ${primero.x + 0.5} ${primero.y + 0.5}`;
  return `M ${primero.x} ${primero.y} ` + resto.map((p) => `L ${p.x} ${p.y}`).join(' ');
}

/** La firma como SVG en data URI, para ponerla en el PDF. Null si no hay firma válida. */
export function firmaADataUri(texto: string | null | undefined): string | null {
  const f = leerFirma(texto);
  if (!f) return null;
  const caminos = f.trazos.map((t) => `<path d="${trazoAPath(t)}" fill="none" stroke="#431407" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f.ancho} ${f.alto}" width="${f.ancho}" height="${f.alto}">${caminos}</svg>`;
  return `data:image/svg+xml;base64,${aBase64(svg)}`;
}

/** Base64 de un texto ASCII (los trazos solo tienen números y letras). */
function aBase64(texto: string): string {
  const tabla = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let r = '';
  for (let i = 0; i < texto.length; i += 3) {
    const [a, b, c] = [texto.charCodeAt(i), texto.charCodeAt(i + 1), texto.charCodeAt(i + 2)];
    const n = (a << 16) | ((b || 0) << 8) | (c || 0);
    r += tabla[(n >> 18) & 63] + tabla[(n >> 12) & 63] + (Number.isNaN(b) ? '=' : tabla[(n >> 6) & 63]) + (Number.isNaN(c) ? '=' : tabla[n & 63]);
  }
  return r;
}
