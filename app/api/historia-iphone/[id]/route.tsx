import { NextRequest } from "next/server";
import { ImageResponse } from "next/og";
import fs from "fs/promises";
import path from "path";
import { GARANTIA_DIAS, EQUIPOS_APPLE, precioExacto, textoBateria } from "@/lib/data/iphonesUsados";
import {
  W,
  H,
  cargarFuentes,
  logo,
  prepararFoto,
  Historia,
  Escudo,
} from "@/lib/historiaEstilo";

// Historia 1080x1920 para los equipos Apple (iPhone usados, iPad y Apple
// Watch): mismo diseño blanco y dorado que la de los productos, con los valores
// fijos de la lista (contado, entrega y 16/8/4 cuotas), la garantía de cada
// equipo, su observación si la tiene y el aviso de "ingresando".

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
  const p = EQUIPOS_APPLE.find((x) => x.id === id && x.disponible);
  if (!p) return new Response("Equipo no encontrado", { status: 404 });

  const [fotoSrc, logoSrc, fuentes] = await Promise.all([
    foto(p.foto),
    logo(),
    cargarFuentes(),
  ]);
  const cuotaExacta = (v: number) => precioExacto(v).replace(/\s/g, "");
  const opciones = [
    { titulo: "SEMANAL", cuota: p.semanal, texto: cuotaExacta(p.semanal), detalle: "16 cuotas semanales" },
    { titulo: "QUINCENAL", cuota: p.quincenal, texto: cuotaExacta(p.quincenal), detalle: "8 cuotas quincenales" },
    { titulo: "MENSUAL", cuota: p.mensual, texto: cuotaExacta(p.mensual), detalle: "4 cuotas mensuales" },
  ];

  const detalle = [p.capacidad, p.color, textoBateria(p), p.conCaja ? "Con caja" : "Sin caja"]
    .filter(Boolean)
    .join(" · ");

  return new ImageResponse(
    (
      <Historia
        logoSrc={logoSrc}
        etiqueta={{
          icono: <Escudo size={50} />,
          texto: p.garantia === "oficial" ? "GARANTÍA OFICIAL" : `${GARANTIA_DIAS} DÍAS DE GARANTÍA`,
        }}
        foto={fotoSrc}
        categoria={p.tipo === "iPhone" ? "iPhone usado" : `${p.tipo} usado`}
        nombre={p.modelo}
        detalle={detalle}
        aviso={p.observacion}
        precios={{ contado: p.contado, transferencia: p.transferencia, entrega: p.entrega, opciones }}
        nota={
          p.ingresando
            ? { texto: "Equipo ingresando · fecha de entrega a confirmar · Imagen ilustrativa", destacada: true }
            : { texto: "Consultar stock · Imagen ilustrativa" }
        }
        boton="Consultá con tu vendedor"
      />
    ),
    { width: W, height: H, fonts: fuentes, headers: { "Cache-Control": "no-store" } }
  );
}
