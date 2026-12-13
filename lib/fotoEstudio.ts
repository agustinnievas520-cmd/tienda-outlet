// Foto "de estudio" para la tienda: el producto recortado, sin el logo del
// proveedor (se BORRA, no se tapa), centrado sobre fondo blanco con una
// sombra suave.
//
// Sin IA generativa: los píxeles del producto no se redibujan; solo se saca
// el fondo y el logo. Si la foto no se puede limpiar con seguridad (fondo con
// escena, logo pegado al producto, producto cortado, logo no ubicado), se
// devuelve null y la tienda usa el sello de siempre (aplicarSello).
//
// REGLA: el logo de Viena nunca se tiene que ver. Por eso, además, la foto
// terminada se vuelve a revisar y, si queda cualquier rastro del logo, también
// se descarta y va con sello.
import sharp from "sharp";
import { aplicarSello, medirLogo, esRojoViena, esAzulViena } from "./selloViena";

const LADO = 1000; // tamaño de la foto final (cuadrada)

// Fotos viejas guardadas en /public/imagenes (800x800): logo redondo dorado
// abajo al centro, dentro de una franja blanca (x 335-465, y 655-785).
export async function tieneLogoViejo(buf: Buffer): Promise<boolean> {
  try {
    const m = await sharp(buf).metadata();
    if (m.width !== 800 || m.height !== 800) return false;
    const { data } = await sharp(buf)
      .extract({ left: 335, top: 655, width: 130, height: 130 })
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    let oro = 0;
    for (let i = 0; i < data.length; i += 3) if (esOro(data[i], data[i + 1], data[i + 2])) oro++;
    return oro > 200;
  } catch {
    return false;
  }
}

function esOro(r: number, g: number, b: number) {
  return r > 150 && g > 100 && g < 200 && b < 120 && r - b > 60;
}
// Versiones amplias de los colores del logo (para el control: ante la duda, sello)
function rojoAmplio(r: number, g: number, b: number) {
  return r > 140 && g < 90 && b < 110 && r - g > 70;
}
function azulAmplio(r: number, g: number, b: number) {
  return b > r + 35 && b > 90 && r < 110 && g < 130;
}

interface Recorte { png: Buffer; ancho: number; alto: number }

// Devuelve el producto recortado (PNG con transparencia) o null si no es seguro.
async function recortar(buf: Buffer, origen: "proveedor" | "local"): Promise<Recorte | null> {
  const { data, info } = await sharp(buf).flatten({ background: "#ffffff" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const Wd = info.width, Hd = info.height, N = Wd * Hd;
  if (Wd < 300 || Hd < 300) return null;

  // Color del fondo: mediana de los bordes. Si los bordes varían mucho, es una
  // escena (por ejemplo, un dormitorio): no se toca.
  const borde: number[][] = [];
  const px = (i: number) => [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]];
  for (let x = 0; x < Wd; x += 3) borde.push(px(x), px((Hd - 1) * Wd + x));
  for (let y = 0; y < Hd; y += 3) borde.push(px(y * Wd), px(y * Wd + Wd - 1));
  const med = (k: number) => borde.map((p) => p[k]).sort((a, b) => a - b)[Math.floor(borde.length / 2)];
  const fondo = [med(0), med(1), med(2)];
  const dispersion = borde.reduce((s, p) => s + Math.max(...p.map((v, k) => Math.abs(v - fondo[k]))), 0) / borde.length;
  if (dispersion > 18) return null;
  const tol = fondo.every((v) => v > 238) ? 12 : 26;
  const dist = (i: number) => Math.max(Math.abs(data[i * 3] - fondo[0]), Math.abs(data[i * 3 + 1] - fondo[1]), Math.abs(data[i * 3 + 2] - fondo[2]));

  // Fondo = lo parecido al color de fondo conectado con los bordes
  const esFondo = new Uint8Array(N);
  const pila: number[] = [];
  const empujar = (i: number) => { if (!esFondo[i] && dist(i) <= tol) { esFondo[i] = 1; pila.push(i); } };
  for (let x = 0; x < Wd; x++) { empujar(x); empujar((Hd - 1) * Wd + x); }
  for (let y = 0; y < Hd; y++) { empujar(y * Wd); empujar(y * Wd + Wd - 1); }
  while (pila.length) {
    const i = pila.pop()!; const x = i % Wd, y = (i / Wd) | 0;
    if (x > 0) empujar(i - 1);
    if (x < Wd - 1) empujar(i + 1);
    if (y > 0) empujar(i - Wd);
    if (y < Hd - 1) empujar(i + Wd);
  }

  // Zonas del logo. El logo nuevo de Viena (rincón de abajo) se busca en
  // TODAS las fotos, también en las viejas guardadas; en las del proveedor
  // tiene que aparecer, si no se ubica con seguridad la foto va con sello.
  type Zona = { x0: number; y0: number; x1: number; y1: number; color: (r: number, g: number, b: number) => boolean };
  const zonas: Zona[] = [];
  const m = await medirLogo(buf);
  if (m.seguro) {
    zonas.push({
      x0: m.lado === "izquierda" ? 0 : Wd * (1 - m.ancho),
      x1: m.lado === "izquierda" ? Wd * m.ancho : Wd,
      y0: Hd * (1 - m.alto),
      y1: Hd,
      color: (r, g, b) => rojoAmplio(r, g, b) || azulAmplio(r, g, b) || esRojoViena(r, g, b) || esAzulViena(r, g, b),
    });
  } else if (origen === "proveedor") {
    return null;
  }
  if (origen === "local" && (await tieneLogoViejo(buf))) zonas.push({ x0: Wd * 0.38, y0: Hd * 0.78, x1: Wd * 0.62, y1: Hd, color: esOro });
  const zonaDe = (i: number): Zona | undefined => {
    const x = i % Wd, y = (i / Wd) | 0;
    return zonas.find((z) => x >= z.x0 && x <= z.x1 && y >= z.y0 && y <= z.y1);
  };
  const enZona = (i: number) => zonas.length > 0 && zonaDe(i) !== undefined;

  // Las letras y el techito del logo de Viena se borran (solo dentro de su zona)
  if (m.seguro) {
    const z = zonas[0];
    for (let i = 0; i < N; i++) {
      const x = i % Wd, y = (i / Wd) | 0;
      if (x < z.x0 || x > z.x1 || y < z.y0 || y > z.y1) continue;
      const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2];
      if (rojoAmplio(r, g, b) || azulAmplio(r, g, b)) esFondo[i] = 1;
    }
  }

  // Partes separadas: se descartan las que son del logo y las motas
  const etiqueta = new Int32Array(N).fill(-1);
  const partes: { pix: number; enLogo: number }[] = [];
  for (let s = 0; s < N; s++) {
    if (esFondo[s] || etiqueta[s] >= 0) continue;
    const id = partes.length; const p = { pix: 0, enLogo: 0 }; partes.push(p);
    const q = [s]; etiqueta[s] = id;
    while (q.length) {
      const i = q.pop()!; const x = i % Wd, y = (i / Wd) | 0;
      p.pix++;
      if (enZona(i)) p.enLogo++;
      if (x > 0 && !esFondo[i - 1] && etiqueta[i - 1] < 0) { etiqueta[i - 1] = id; q.push(i - 1); }
      if (x < Wd - 1 && !esFondo[i + 1] && etiqueta[i + 1] < 0) { etiqueta[i + 1] = id; q.push(i + 1); }
      if (y > 0 && !esFondo[i - Wd] && etiqueta[i - Wd] < 0) { etiqueta[i - Wd] = id; q.push(i - Wd); }
      if (y < Hd - 1 && !esFondo[i + Wd] && etiqueta[i + Wd] < 0) { etiqueta[i + Wd] = id; q.push(i + Wd); }
    }
  }
  if (!partes.length) return null;
  const mayor = Math.max(...partes.map((p) => p.pix));
  const queda = partes.map((p) => p.enLogo / p.pix < 0.6 && p.pix > Math.max(N * 0.0004, mayor * 0.004));
  // El logo pegado al producto no se puede borrar sin riesgo: va con sello
  if (partes.some((p, k) => queda[k] && p.enLogo > N * 0.004)) return null;

  // Máscara final con borde suave
  const alfa = new Uint8Array(N);
  let bx0 = Wd, by0 = Hd, bx1 = 0, by1 = 0;
  let restosLogo = 0;
  for (let i = 0; i < N; i++) {
    if (esFondo[i] || etiqueta[i] < 0 || !queda[etiqueta[i]]) continue;
    const x = i % Wd, y = (i / Wd) | 0;
    const tocaFondo = (x > 0 && esFondo[i - 1]) || (x < Wd - 1 && esFondo[i + 1]) || (y > 0 && esFondo[i - Wd]) || (y < Hd - 1 && esFondo[i + Wd]);
    alfa[i] = tocaFondo ? Math.min(255, Math.round((dist(i) / 60) * 255) + 60) : 255;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
    const z = zonas.length ? zonaDe(i) : undefined;
    if (z && z.color(data[i * 3], data[i * 3 + 1], data[i * 3 + 2])) restosLogo++;
  }
  if (bx1 <= bx0) return null;
  // Control: si quedó algo con los colores del logo en su rincón, va con sello
  if (restosLogo > Math.max(12, N * 0.00004)) return null;
  // Producto cortado en la foto original: queda mejor la foto tal cual
  if (bx0 <= 1 || by0 <= 1 || bx1 >= Wd - 2 || by1 >= Hd - 2) return null;
  // Producto muy chiquito (probablemente se perdió el producto): va con sello
  if ((bx1 - bx0) * (by1 - by0) < N * 0.02) return null;
  // Lo "recortado" llena un rectángulo entero: es una foto de escena con marco
  // (por ejemplo, un colchón en un dormitorio), no un producto suelto.
  let llenos = 0;
  for (let i = 0; i < N; i++) if (alfa[i] > 0) llenos++;
  const anchoB = bx1 - bx0 + 1, altoB = by1 - by0 + 1;
  if (anchoB > Wd * 0.8 && altoB > Hd * 0.6 && llenos / (anchoB * altoB) > 0.9) return null;

  // Se le quita el fondo mezclado en los bordes (el interior no se toca)
  const rgba = Buffer.alloc(N * 4);
  for (let i = 0; i < N; i++) {
    const a = alfa[i] / 255;
    for (let k = 0; k < 3; k++) {
      const c = data[i * 3 + k];
      rgba[i * 4 + k] = a > 0 && a < 1 ? Math.max(0, Math.min(255, Math.round((c - (1 - a) * fondo[k]) / a))) : c;
    }
    rgba[i * 4 + 3] = alfa[i];
  }
  let png = await sharp(rgba, { raw: { width: Wd, height: Hd, channels: 4 } })
    .extract({ left: bx0, top: by0, width: bx1 - bx0 + 1, height: by1 - by0 + 1 })
    .png().toBuffer();
  if (Wd < 600) {
    // foto chica del proveedor: agrandada al doble (clásico, sin IA)
    const m = await sharp(png).metadata();
    png = await sharp(png).resize((m.width ?? 0) * 2, (m.height ?? 0) * 2, { kernel: "lanczos3" }).sharpen({ sigma: 0.6 }).png().toBuffer();
  }
  const mm = await sharp(png).metadata();
  return { png, ancho: mm.width ?? 0, alto: mm.height ?? 0 };
}

// Producto apoyado sobre blanco: sombra de contacto + sombra suave
async function componer(r: Recorte): Promise<Buffer> {
  const L = LADO;
  const caja = { w: L * 0.82, h: L * 0.78, base: L * 0.91 };
  const esc = Math.min(caja.w / r.ancho, caja.h / r.alto);
  const w = Math.max(1, Math.round(r.ancho * esc)), h = Math.max(1, Math.round(r.alto * esc));
  const x = Math.round((L - w) / 2), y = Math.round(caja.base - h);
  const prod = await sharp(r.png).resize(w, h, { kernel: "lanczos3" }).png().toBuffer();
  const op = 0.22;
  const alfa = await sharp(prod).ensureAlpha().extractChannel("alpha").toBuffer();
  const silueta = await sharp({ create: { width: w, height: h, channels: 3, background: "#000000" } }).joinChannel(alfa).png().toBuffer();
  const pad = 50;
  const sombra = await sharp(silueta)
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .blur(20)
    .composite([{ input: Buffer.from([255, 255, 255, Math.round(op * 0.55 * 255)]), raw: { width: 1, height: 1, channels: 4 }, tile: true, blend: "dest-in" }])
    .png().toBuffer();
  const ew = Math.round(w * 0.85), eh = Math.max(12, Math.round(w * 0.06));
  const elipse = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${ew + 80}" height="${eh + 80}"><ellipse cx="${(ew + 80) / 2}" cy="${(eh + 80) / 2}" rx="${ew / 2}" ry="${eh / 2}" fill="black" fill-opacity="${op}"/></svg>`)).blur(12).png().toBuffer();
  // Se compone en un lienzo con margen (la sombra puede pasarse del borde) y
  // después se recorta al tamaño final.
  const M = pad + 60;
  const lienzo = await sharp({ create: { width: L + 2 * M, height: L + 2 * M, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 1 } } })
    .composite([
      { input: elipse, left: M + Math.round(L / 2 - (ew + 80) / 2), top: M + Math.round(caja.base - (eh + 80) / 2 - 4) },
      { input: sombra, left: M + x - pad, top: M + y - pad + Math.round(h * 0.02) },
      { input: prod, left: M + x, top: M + y },
    ])
    .png().toBuffer();
  return sharp(lienzo).extract({ left: M, top: M, width: L, height: L }).flatten({ background: "#ffffff" }).jpeg({ quality: 88, mozjpeg: true }).toBuffer();
}

// Foto de estudio o null si no es seguro limpiarla.
export async function fotoEstudio(buf: Buffer, origen: "proveedor" | "local"): Promise<Buffer | null> {
  try {
    const r = await recortar(buf, origen);
    if (!r || !r.ancho || !r.alto) return null;
    const final = await componer(r);
    // Control final: en la foto terminada no puede aparecer el logo
    if ((await medirLogo(final)).seguro) return null;
    return final;
  } catch {
    return null;
  }
}

export type ModoFoto = "estudio" | "sello";

// Foto del proveedor tal como la ve el público: de estudio si se puede, si no
// con el sello tapando el logo (aplicarSello, con su propio control final).
export async function fotoProveedorParaTienda(buf: Buffer, selloPng: Buffer): Promise<{ foto: Buffer; modo: ModoFoto }> {
  const estudio = await fotoEstudio(buf, "proveedor");
  if (estudio) return { foto: estudio, modo: "estudio" };
  return { foto: await aplicarSello(buf, selloPng), modo: "sello" };
}

// Foto vieja guardada (/public/imagenes): de estudio si se puede; si no, se
// tapan con el sello el logo viejo (abajo al centro) y, si lo tiene, el logo
// nuevo de Viena (con aplicarSello y su control final).
export async function fotoLocalParaTienda(buf: Buffer, selloPng: Buffer): Promise<{ foto: Buffer; modo: ModoFoto }> {
  const estudio = await fotoEstudio(buf, "local");
  if (estudio) return { foto: estudio, modo: "estudio" };
  let img = sharp(buf).flatten({ background: "#ffffff" });
  if (await tieneLogoViejo(buf)) {
    const sello = await sharp(selloPng).resize(250, 150, { fit: "fill" }).png().toBuffer();
    img = img.composite([{ input: sello, left: 275, top: 645 }]);
  }
  let foto = await img.jpeg({ quality: 90 }).toBuffer();
  if ((await medirLogo(foto)).seguro) foto = await aplicarSello(foto, selloPng);
  return { foto, modo: "sello" };
}
