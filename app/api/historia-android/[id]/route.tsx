import { NextRequest } from "next/server";
import { ImageResponse } from "next/og";
import fs from "fs/promises";
import path from "path";
import { ANDROID_NUEVOS } from "@/lib/data/androidNuevos";
import {
  W,
  H,
  cargarFuentes,
  logo,
  prepararFoto,
  Historia,
  Escudo,
} from "@/lib/historiaEstilo";

// Historia 1080x1920 para los Android nuevos: mismo diseño blanco y dorado que
// la de los productos, con los valores fijos de la lista (contado, entrega y
// 16/8/4 cuotas). El id de la URL es el código del proveedor.

export const dynamic = "force-dynamic";

async function foto(rel: string) {
  try {
    const buf = await fs.readFile(path.join(process.cwd(), "public", rel.replace(/^\//, "")));
    return await prepararFoto(buf, 10);
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = ANDROID_NUEVOS.find((x) => x.codigo === id && x.disponible);
  if (!p) return new Response("Equipo no encontrado", { status: 404 });

  const [fotoSrc, logoSrc, fuentes] = await Promise.all([
    foto(p.foto),
    logo(),
    cargarFuentes(),
  ]);
  const opciones = [
    { titulo: "SEMANAL", cuota: p.semanal, detalle: "16 cuotas semanales" },
    { titulo: "QUINCENAL", cuota: p.quincenal, detalle: "8 cuotas quincenales" },
    { titulo: "MENSUAL", cuota: p.mensual, detalle: "4 cuotas mensuales" },
  ];

  return new ImageResponse(
    (
      <Historia
        logoSrc={logoSrc}
        etiqueta={{ icono: <Escudo size={50} />, texto: "EQUIPO NUEVO" }}
        foto={fotoSrc}
        categoria="Android nuevo"
        nombre={p.modelo}
        detalle={`${p.almacenamiento} · ${p.ram} RAM`}
        codigo={p.codigo}
        precios={{ contado: p.contado, entrega: p.entrega, opciones }}
        nota={{ texto: "Sujeto a confirmación de stock" }}
        boton="Consultá con tu vendedor"
      />
    ),
    { width: W, height: H, fonts: fuentes, headers: { "Cache-Control": "no-store" } }
  );
}
