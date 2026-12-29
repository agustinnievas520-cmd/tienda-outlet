import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { prisma } from "@/lib/prisma";
import { fotoProveedorParaTienda, fotoLocalParaTienda } from "@/lib/fotoEstudio";
import path from "path";
import fs from "fs";

const SELLO_PATH = path.join(process.cwd(), "public", "sello-outlet.png");

// Las fotos procesadas se guardan en la CDN de Vercel (s-maxage): cada foto se
// procesa una vez y después se sirve ya lista.
const CACHE_PROCESADA = "public, max-age=86400, s-maxage=2592000, stale-while-revalidate=604800";

// Fotos subidas: viven en la base, que cobra/limita cada lectura. Su dirección
// lleva la fecha de carga (/subidas/ID-FECHA) y cambia con cada foto nueva, así
// que la CDN puede guardarlas un año sin volver a pedirlas a la base.
const CACHE_SUBIDA = "public, max-age=2592000, s-maxage=31536000, immutable";
const CACHE_SUBIDA_SIN_FECHA = "public, max-age=3600, s-maxage=86400";

const VIENA_PLACEHOLDER ="https://vienamuebles.com/wp-content/uploads/clientResources/marca-y-producto_no-image.jpg";

const PLACEHOLDER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
  <rect width="400" height="300" fill="#f3f4f6"/>
  <g transform="translate(200,130)" fill="#d1d5db">
    <rect x="-40" y="-40" width="80" height="60" rx="4"/>
    <polygon points="-50,20 0,-10 50,20"/>
    <circle cx="20" cy="-20" r="10"/>
  </g>
  <text x="200" y="210" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#9ca3af">Sin imagen disponible</text>
</svg>`;

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get("url");

  if (!url) {
    return NextResponse.json({ error: "URL requerida" }, { status: 400 });
  }

  // Placeholder/logo de Viena (incl. el usado por el sitio nuevo como imagen de carga
  // cuando el producto no tiene foto real): devolver SVG neutro sin branding del proveedor
  if (url === VIENA_PLACEHOLDER || url.includes("logo-vienamuebles")) {
    return new NextResponse(PLACEHOLDER_SVG, {
      headers: {
        "Content-Type": "image/svg+xml",
        "Cache-Control": "public, max-age=86400",
      },
    });
  }

  // Fotos subidas desde el admin: ya vienen listas (con sello) desde la base.
  const subida = url.match(/^\/subidas\/(\d+)(-\d+)?$/);
  if (subida) {
    try {
      const foto = await prisma.fotoSubida.findUnique({ where: { productoId: Number(subida[1]) } });
      if (!foto) return NextResponse.json({ error: "Imagen no encontrada" }, { status: 404 });
      return new NextResponse(Buffer.from(foto.datos) as unknown as BodyInit, {
        headers: {
          "Content-Type": "image/jpeg",
          "Cache-Control": subida[2] ? CACHE_SUBIDA : CACHE_SUBIDA_SIN_FECHA,
        },
      });
    } catch {
      return NextResponse.json({ error: "Error al obtener imagen" }, { status: 500 });
    }
  }

  let raw: Buffer;
  let isLocal = false;

  if (url.startsWith("/imagenes/")) {
    // Imagen local: leer desde filesystem
    isLocal = true;
    const cleanPath = url.split("?")[0];
    const filePath = path.join(process.cwd(), "public", cleanPath);
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: "Imagen no encontrada" }, { status: 404 });
    }
    raw = fs.readFileSync(filePath);
  } else {
    // Imagen externa: validar origen
    const ALLOWED = [
      "https://vienamuebles.com/",
      "https://www.vienamuebles.com/",
      "https://http2.mlstatic.com/",
      "https://mlstatic.com/",
    ];
    if (!ALLOWED.some(prefix => url.startsWith(prefix))) {
      return NextResponse.json({ error: "Origen no permitido" }, { status: 403 });
    }

    const isML = url.includes("mlstatic.com");
    try {
      const res = await fetch(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          Referer: isML ? "https://www.mercadolibre.com.ar/" : "https://vienamuebles.com/",
        },
        next: { revalidate: 86400 },
      });
      if (!res.ok) {
        return NextResponse.json({ error: "Imagen no encontrada" }, { status: 404 });
      }
      raw = Buffer.from(await res.arrayBuffer());

      // Imágenes de MercadoLibre: ya son limpias, sin cover
      if (isML) {
        const processed = await sharp(raw).jpeg({ quality: 90 }).toBuffer();
        return new NextResponse(processed as unknown as BodyInit, {
          headers: {
            "Content-Type": "image/jpeg",
            "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
          },
        });
      }
    } catch {
      return NextResponse.json({ error: "Error al obtener imagen" }, { status: 500 });
    }
  }

  // Fotos viejas guardadas y fotos del proveedor: foto de estudio (producto
  // sobre blanco, logo BORRADO) si se puede limpiar con seguridad; si no, el
  // sello de Outlet Hogar tapa el logo (lib/fotoEstudio.ts, lib/selloViena.ts).
  try {
    const sello = fs.readFileSync(SELLO_PATH);
    const { foto, modo } = isLocal ? await fotoLocalParaTienda(raw!, sello) : await fotoProveedorParaTienda(raw!, sello);
    return new NextResponse(foto as unknown as BodyInit, {
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": CACHE_PROCESADA,
        "X-Foto": modo,
      },
    });
  } catch {
    return NextResponse.json({ error: "Error procesando imagen" }, { status: 500 });
  }
}
