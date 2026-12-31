// Diseño de las historias que descargan los vendedores (productos, iPhone
// usados y Android nuevos): fondo blanco con detalles dorados, logo arriba,
// el producto grande en el centro y debajo nombre, precios, cuotas y el botón
// de WhatsApp. Las tres rutas usan <Historia>, así todas se ven iguales.
import sharp from "sharp";
import fs from "fs/promises";
import path from "path";
import type { ReactNode } from "react";
import { formatearPrecio } from "@/lib/calculos";

export const W = 1080;
export const H = 1920;
const MARGEN = 48;
const ANCHO = W - MARGEN * 2;

export const TINTA = "#2A1F17";
const GRIS = "#6B6258";
export const DORADO = "#C29243";
const DORADO_TEXTO = "#B8862F";
const ORO = "linear-gradient(135deg, #B9873A 0%, #DDB566 45%, #EFD18F 60%, #C99A4C 100%)";
const BORDE = "#EADFCC";
const SOMBRA = "0 10px 28px rgba(90,62,25,0.10)";

export async function cargarFuentes() {
  const dir = path.join(process.cwd(), "lib", "fonts");
  const pesos = [400, 600, 700, 800] as const;
  const datos = await Promise.all(pesos.map((p) => fs.readFile(path.join(dir, `inter-${p}.woff`))));
  return pesos.map((weight, i) => ({ name: "Inter", data: datos[i], weight, style: "normal" as const }));
}

// Logo de la marca: la casita dorada y el nombre en su color original.
export async function logo(): Promise<{ icono: string; texto: string }> {
  const dir = path.join(process.cwd(), "public");
  const [icono, texto] = await Promise.all([
    fs.readFile(path.join(dir, "logo-casa-icono.png")),
    fs.readFile(path.join(dir, "logo-casa-texto.png")),
  ]);
  return {
    icono: `data:image/png;base64,${icono.toString("base64")}`,
    texto: `data:image/png;base64,${texto.toString("base64")}`,
  };
}

export function formatearWhatsapp(numero: string): string {
  // 5493401642045 → 3401 642045 (formato local para leer fácil)
  const local = numero.replace(/^54/, "").replace(/^9/, "").replace(/^0/, "");
  if (local.length === 10) return `${local.slice(0, 4)} ${local.slice(4)}`;
  return local;
}

// "$ 406.600" → "$406.600" (más compacto, como en los carteles)
export function precio(valor: number): string {
  return formatearPrecio(valor).replace(/\s/g, "");
}

export type FotoHistoria = { src: string; w: number; h: number };

// Foto lista para la historia: fondo blanco, sin bordes vacíos alrededor
// (para que el producto se vea lo más grande posible) y con sus medidas.
export async function prepararFoto(buf: Buffer, umbral = 18): Promise<FotoHistoria | null> {
  try {
    let img = sharp(buf).flatten({ background: "#ffffff" });
    try {
      img = sharp(await img.clone().trim({ background: "#ffffff", threshold: umbral }).toBuffer());
    } catch {
      // si no hay nada que recortar, sigue con la original
    }
    const { data, info } = await img
      .resize(1000, 1000, { fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 90 })
      .toBuffer({ resolveWithObject: true });
    return { src: `data:image/jpeg;base64,${data.toString("base64")}`, w: info.width, h: info.height };
  } catch {
    return null;
  }
}

// ─── Íconos (dibujados a mano para no depender de archivos) ──────────────

export function Rayo({ size }: { size: number }) {
  return (
    <svg width={size * 0.62} height={size} viewBox="0 0 62 100">
      <path d="M 40 2 L 4 56 H 30 L 22 98 L 58 40 H 32 Z" fill="white" />
    </svg>
  );
}

export function Escudo({ size }: { size: number }) {
  return (
    <svg width={size * 0.85} height={size} viewBox="0 0 86 100">
      <g stroke="white" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M 43 6 L 78 18 V 46 C 78 70, 62 86, 43 94 C 24 86, 8 70, 8 46 V 18 Z" />
        <path d="M 27 50 L 39 62 L 61 38" />
      </g>
    </svg>
  );
}

function Dni({ size }: { size: number }) {
  return (
    <svg width={size} height={size * 0.72} viewBox="0 0 100 72">
      <g stroke={TINTA} strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <rect x="4" y="4" width="92" height="64" rx="8" />
        <circle cx="30" cy="32" r="8" />
        <path d="M 16 54 C 18 44, 42 44, 44 54" />
        <path d="M 56 26 H 84 M 56 38 H 84 M 56 50 H 74" />
      </g>
    </svg>
  );
}

function Calendario({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <g stroke={DORADO} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <rect x="8" y="16" width="84" height="76" rx="12" />
        <path d="M 8 38 H 92 M 30 6 V 24 M 70 6 V 24" />
      </g>
      <g fill={DORADO}>
        <rect x="24" y="50" width="12" height="10" rx="2" />
        <rect x="44" y="50" width="12" height="10" rx="2" />
        <rect x="64" y="50" width="12" height="10" rx="2" />
        <rect x="24" y="68" width="12" height="10" rx="2" />
        <rect x="44" y="68" width="12" height="10" rx="2" />
      </g>
    </svg>
  );
}

function Whatsapp({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <path
        d="M 50 8 C 26 8, 8 26, 8 49 C 8 57, 10 64, 14 70 L 8 92 L 31 86 C 37 89, 43 91, 50 91 C 73 91, 92 73, 92 49 C 92 26, 73 8, 50 8 Z"
        stroke={DORADO}
        strokeWidth={7}
        strokeLinejoin="round"
        fill="none"
      />
      <path
        d="M 36 28 C 33 28, 29 32, 29 38 C 29 50, 46 68, 60 70 C 66 71, 71 67, 71 63 L 71 59 L 61 54 L 56 60 C 50 58, 42 50, 40 44 L 46 39 L 41 28 Z"
        fill={DORADO}
      />
    </svg>
  );
}

// Curvas doradas en las cuatro esquinas del fondo blanco
function Adornos() {
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", top: 0, left: 0 }}>
      <defs>
        <linearGradient id="oro" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#B07F33" />
          <stop offset="0.45" stopColor="#E3BE74" />
          <stop offset="0.6" stopColor="#F4DDA6" />
          <stop offset="1" stopColor="#C08F42" />
        </linearGradient>
        <linearGradient id="oroSuave" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F1DDB3" />
          <stop offset="1" stopColor="#FBF3E4" />
        </linearGradient>
      </defs>
      {/* Arriba a la izquierda */}
      <path d="M 0 0 H 300 C 190 40, 80 120, 0 250 Z" fill="url(#oroSuave)" />
      <path d="M 0 0 H 210 C 130 30, 50 90, 0 170 Z" fill="url(#oro)" />
      <path d="M 0 214 C 70 110, 170 44, 268 0" stroke="#FFFFFF" strokeWidth={10} fill="none" opacity={0.7} />
      {/* Arriba a la derecha */}
      <path d={`M ${W} 0 H ${W - 300} C ${W - 190} 40, ${W - 80} 120, ${W} 250 Z`} fill="url(#oroSuave)" />
      <path d={`M ${W} 0 H ${W - 210} C ${W - 130} 30, ${W - 50} 90, ${W} 170 Z`} fill="url(#oro)" />
      <path d={`M ${W} 214 C ${W - 70} 110, ${W - 170} 44, ${W - 268} 0`} stroke="#FFFFFF" strokeWidth={10} fill="none" opacity={0.7} />
      {/* Abajo, más suaves */}
      <path d={`M 0 ${H} V ${H - 220} C 70 ${H - 110}, 170 ${H - 40}, 300 ${H} Z`} fill="url(#oroSuave)" opacity={0.9} />
      <path d={`M 0 ${H} V ${H - 120} C 50 ${H - 60}, 110 ${H - 20}, 190 ${H} Z`} fill="url(#oro)" opacity={0.85} />
      <path d={`M ${W} ${H} V ${H - 220} C ${W - 70} ${H - 110}, ${W - 170} ${H - 40}, ${W - 300} ${H} Z`} fill="url(#oroSuave)" opacity={0.9} />
      <path d={`M ${W} ${H} V ${H - 120} C ${W - 50} ${H - 60}, ${W - 110} ${H - 20}, ${W - 190} ${H} Z`} fill="url(#oro)" opacity={0.85} />
    </svg>
  );
}

// ─── Cálculo de renglones (para darle a la foto todo el lugar que sobra) ──

// Ancho aproximado de cada letra en Inter negrita, en "em"
function anchoLetra(c: string): number {
  if (c === " ") return 0.26;
  if (/[MWmw@]/.test(c)) return 0.88;
  if (/[A-ZÁÉÍÓÚÑ]/.test(c)) return /[IJ]/.test(c) ? 0.32 : 0.7;
  if (/[0-9]/.test(c)) return 0.62;
  if (/[iljtfrI.,:;'´|!·]/.test(c)) return 0.3;
  if (/[a-záéíóúñü]/.test(c)) return 0.58;
  return 0.5;
}

function medir(texto: string, tam: number): number {
  let total = 0;
  for (const c of texto) total += anchoLetra(c) * tam;
  return total;
}

function renglones(texto: string, tam: number, ancho: number): number {
  let n = 1;
  let largo = 0;
  for (const palabra of texto.split(/\s+/).filter(Boolean)) {
    const l = medir(palabra, tam);
    const espacio = medir(" ", tam);
    if (largo === 0) largo = l;
    else if (largo + espacio + l <= ancho) largo += espacio + l;
    else {
      n++;
      largo = l;
    }
  }
  return n;
}

// Tamaño de letra para que un precio entre en su recuadro
function tamPrecio(texto: string, base: number, ancho: number): number {
  return Math.min(base, Math.floor(ancho / medir(texto, 1)));
}

// ─── La historia completa ────────────────────────────────────────────

// texto: cuota ya escrita (los equipos Apple la llevan con centavos)
type Opcion = { titulo: string; cuota: number; detalle: string; texto?: string };

export type DatosHistoria = {
  logoSrc: { icono: string; texto: string };
  etiqueta: { icono: ReactNode; texto: string };
  foto: FotoHistoria | null;
  categoria?: string;
  nombre: string;
  detalle?: string;
  codigo?: string | null;
  aviso?: string | null;
  // transferencia: segundo precio de contado (solo los equipos Apple que lo tienen)
  precios: { contado: number; transferencia?: number; entrega: number; opciones: Opcion[] } | null;
  nota?: { texto: string; destacada?: boolean } | null;
  boton: string;
};

export function Historia(d: DatosHistoria) {
  const textoCodigo = d.codigo ? `Cód. ${d.codigo}` : "";
  const anchoCodigo = d.codigo ? Math.ceil(medir(textoCodigo, 34) + 64) : 0;

  // El nombre se achica si es largo (hasta 3 renglones). Si con el código al
  // lado no entra en 2 renglones, el código pasa a la fila de la categoría.
  const elegir = (ancho: number) => {
    for (const t of [66, 60, 54]) {
      const n = renglones(d.nombre, t, ancho);
      if (n <= 2) return { tam: t, lineas: n };
    }
    for (const t of [54, 48, 44, 40]) {
      const n = renglones(d.nombre, t, ancho);
      if (n <= 3) return { tam: t, lineas: n };
    }
    return { tam: 40, lineas: renglones(d.nombre, 40, ancho) };
  };
  const alLado = d.codigo ? elegir(ANCHO - anchoCodigo - 24) : null;
  const codigoArriba = !!d.codigo && (alLado!.lineas > 2 || (alLado!.tam < 60 && !!d.categoria));
  const anchoNombre = d.codigo && !codigoArriba ? ANCHO - anchoCodigo - 24 : ANCHO;
  const { tam: tamNombre, lineas } = codigoArriba || !d.codigo ? elegir(ANCHO) : alLado!;
  const lineasDetalle = d.detalle ? renglones(d.detalle, 34, anchoNombre) : 0;
  const pastillaCodigo = (
    <div
      style={{
        display: "flex",
        flexShrink: 0,
        background: "#F4EADB",
        borderRadius: 999,
        padding: "10px 30px",
        fontSize: 34,
        fontWeight: 600,
      }}
    >
      {textoCodigo}
    </div>
  );

  // Alto de todo lo que no es la foto (con un poco de margen de sobra)
  const ocupado =
    100 + 125 + 34 + 100 + // logo y etiquetas
    48 + // aire arriba y abajo de la foto
    (d.categoria || codigoArriba ? (codigoArriba ? 74 : 56) : 0) +
    Math.ceil(lineas * tamNombre * 1.1) +
    lineasDetalle * 44 +
    (d.aviso ? 48 : 0) +
    (d.precios ? 30 + 176 + 18 + 180 : 30 + 130) +
    (d.nota ? 48 : 0) +
    30 + 108 + // botón
    90; // aire abajo (barra de Instagram)
  const altoFoto = Math.max(360, H - ocupado);
  const escala = d.foto ? Math.min(ANCHO / d.foto.w, altoFoto / d.foto.h) : 1;

  return (
    <div
      style={{
        width: W,
        height: H,
        display: "flex",
        flexDirection: "column",
        background: "#FFFFFF",
        fontFamily: "Inter",
        color: TINTA,
        position: "relative",
        overflow: "hidden",
        padding: `100px ${MARGEN}px 90px`,
      }}
    >
      <Adornos />

      {/* Logo */}
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 26, height: 125 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={d.logoSrc.icono} width={150} height={120} alt="" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={d.logoSrc.texto} width={440} height={116} alt="" />
      </div>

      {/* Etiqueta dorada + SOLO CON DNI */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 34, height: 100 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            background: ORO,
            color: "white",
            borderRadius: 999,
            padding: "0 40px 0 32px",
            height: 92,
            fontSize: d.etiqueta.texto.length > 18 ? 34 : 40,
            fontWeight: 700,
            letterSpacing: 0.5,
            boxShadow: "0 8px 20px rgba(150,105,35,0.28)",
          }}
        >
          {d.etiqueta.icono}
          {d.etiqueta.texto}
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            background: "white",
            border: `3px solid ${DORADO}`,
            borderRadius: 40,
            padding: "0 32px 0 26px",
            height: 92,
          }}
        >
          <Dni size={66} />
          <div style={{ display: "flex", flexDirection: "column", fontSize: 32, fontWeight: 700, lineHeight: 1.05 }}>
            <span>SOLO</span>
            <span>CON DNI</span>
          </div>
        </div>
      </div>

      {/* Producto */}
      <div style={{ display: "flex", flexGrow: 1, alignItems: "center", justifyContent: "center", margin: "24px 0" }}>
        {d.foto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={d.foto.src} width={Math.round(d.foto.w * escala)} height={Math.round(d.foto.h * escala)} alt="" />
        ) : (
          <div style={{ display: "flex", fontSize: 40, color: "#9ca3af" }}>Sin imagen</div>
        )}
      </div>

      {/* Categoría */}
      {(d.categoria || codigoArriba) && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", height: codigoArriba ? 74 : 56 }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 30, fontWeight: 700, letterSpacing: 7, color: DORADO_TEXTO }}>
            {(d.categoria ?? "").toUpperCase()}
          </div>
          {d.categoria && <div style={{ display: "flex", width: 64, height: 4, borderRadius: 2, background: ORO, marginTop: 10 }} />}
        </div>
        {codigoArriba && pastillaCodigo}
        </div>
      )}

      {/* Nombre, detalle y código */}
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 24 }}>
        <div style={{ display: "flex", flexDirection: "column", width: anchoNombre }}>
          <div style={{ display: "flex", fontSize: tamNombre, fontWeight: 700, lineHeight: 1.1, letterSpacing: -1.2 }}>
            {d.nombre}
          </div>
          {d.detalle && (
            <div style={{ display: "flex", fontSize: 34, color: GRIS, lineHeight: 1.3, marginTop: 4 }}>{d.detalle}</div>
          )}
        </div>
        {d.codigo && !codigoArriba && <div style={{ display: "flex", marginBottom: 6 }}>{pastillaCodigo}</div>}
      </div>
      {d.aviso && (
        <div style={{ display: "flex", fontSize: 30, fontWeight: 600, color: "#92400E", marginTop: 10 }}>⚠ {d.aviso}</div>
      )}

      {/* Precios */}
      {d.precios ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 30 }}>
          <div style={{ display: "flex", gap: 22 }}>
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                height: 176,
                background: "white",
                border: `2px solid ${BORDE}`,
                borderRadius: 34,
                boxShadow: SOMBRA,
              }}
            >
              <div style={{ display: "flex", fontSize: 32, fontWeight: 600, color: "#4A4038", letterSpacing: 0.5 }}>
                {d.precios.transferencia ? "CONTADO EFECTIVO" : "PRECIO CONTADO"}
              </div>
              <div style={{ display: "flex", fontSize: tamPrecio(precio(d.precios.contado), d.precios.transferencia ? 70 : 86, 430), fontWeight: 800, letterSpacing: -2.5, lineHeight: 1.1 }}>
                {precio(d.precios.contado)}
              </div>
              {d.precios.transferencia && (
                <div style={{ display: "flex", fontSize: 27, fontWeight: 600, color: GRIS, marginTop: 4 }}>
                  {`Transferencia ${precio(d.precios.transferencia)}`}
                </div>
              )}
            </div>
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                height: 176,
                background: ORO,
                borderRadius: 34,
                boxShadow: "0 12px 28px rgba(150,105,35,0.30)",
              }}
            >
              <div style={{ display: "flex", fontSize: 32, fontWeight: 700, color: TINTA, letterSpacing: 0.5 }}>
                ENTREGA INICIAL
              </div>
              <div style={{ display: "flex", fontSize: tamPrecio(precio(d.precios.entrega), 86, 430), fontWeight: 800, letterSpacing: -2.5, lineHeight: 1.1, color: "white" }}>
                {precio(d.precios.entrega)}
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 18 }}>
            {d.precios.opciones.map((op) => (
              <div
                key={op.titulo}
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  height: 180,
                  background: "white",
                  border: `2px solid ${BORDE}`,
                  borderRadius: 30,
                  boxShadow: SOMBRA,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 31, fontWeight: 700 }}>
                  <Calendario size={36} />
                  {op.titulo}
                </div>
                <div style={{ display: "flex", fontSize: tamPrecio(op.texto ?? precio(op.cuota), 62, 270), fontWeight: 800, color: DORADO_TEXTO, letterSpacing: -1.5, marginTop: 4 }}>
                  {op.texto ?? precio(op.cuota)}
                </div>
                <div style={{ display: "flex", fontSize: 26, color: GRIS, marginTop: 2 }}>{op.detalle}</div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: 130,
            marginTop: 30,
            border: `2px solid ${BORDE}`,
            borderRadius: 34,
            boxShadow: SOMBRA,
            fontSize: 52,
            fontWeight: 700,
          }}
        >
          Consultá precio y planes
        </div>
      )}
      {d.nota && (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            marginTop: 14,
            fontSize: 28,
            color: d.nota.destacada ? "#92400E" : GRIS,
            fontWeight: d.nota.destacada ? 600 : 400,
          }}
        >
          {d.nota.texto}
        </div>
      )}

      {/* Botón de WhatsApp */}
      <div style={{ display: "flex", justifyContent: "center", marginTop: 30 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 22,
            width: 860,
            height: 108,
            background: "white",
            border: `3px solid ${DORADO}`,
            borderRadius: 999,
            fontSize: 46,
            fontWeight: 600,
            letterSpacing: -0.5,
            boxShadow: SOMBRA,
          }}
        >
          <Whatsapp size={62} />
          {d.boton}
        </div>
      </div>
    </div>
  );
}
