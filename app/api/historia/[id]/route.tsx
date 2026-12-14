import { NextRequest } from "next/server";
import { ImageResponse } from "next/og";
import { prisma } from "@/lib/prisma";
import {
  calcularPrecioContado,
  calcularPrecioFinanciado,
  calcularOpcionesFinanciamiento,
} from "@/lib/calculos";
import { GET as obtenerImagen } from "@/app/api/imagen/route";
import { CATEGORIAS } from "@/lib/viena";
import {
  W,
  H,
  cargarFuentes,
  logo,
  prepararFoto,
  Historia,
  Rayo,
} from "@/lib/historiaEstilo";

// Genera una imagen vertical (1080x1920) lista para historias de Instagram /
// estados de WhatsApp: foto del producto, código, contado, entrega, cuotas
// semanal/quincenal/mensual y el botón "Consultá con tu vendedor". Diseño blanco y dorado (ver lib/historiaEstilo.tsx).

export const dynamic = "force-dynamic";

const PLURAL: Record<string, string> = { semana: "semanales", quincena: "quincenales", mes: "mensuales" };

// Foto del producto ya limpia (mismo proceso que usa la página).
async function fotoProducto(request: NextRequest, imagenUrl: string) {
  try {
    const url = new URL("/api/imagen", request.url);
    url.searchParams.set("url", imagenUrl.split("?")[0]);
    const res = await obtenerImagen(new NextRequest(url));
    if (!res.ok || !res.headers.get("content-type")?.startsWith("image/jpeg")) return null;
    return await prepararFoto(Buffer.from(await res.arrayBuffer()));
  } catch {
    return null;
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const id = Number((await params).id);

  const [producto, config] = await Promise.all([
    Number.isFinite(id) ? prisma.producto.findUnique({ where: { id } }) : null,
    prisma.configuracion.findFirst(),
  ]);
  if (!producto || !config) {
    return new Response("Producto no encontrado", { status: 404 });
  }

  const [foto, logoSrc, fuentes] = await Promise.all([
    fotoProducto(request, producto.imagen_url),
    logo(),
    cargarFuentes(),
  ]);

  const tienePrecio = producto.precio_costo > 0;
  const opciones = tienePrecio
    ? calcularOpcionesFinanciamiento(
        producto.precio_costo,
        calcularPrecioFinanciado(producto.precio_costo, config)
      )
    : [];
  const entrega = opciones[0]?.entrega ?? 0;
  const contado = tienePrecio ? calcularPrecioContado(producto.precio_costo, config) : 0;

  const categoria = CATEGORIAS.find((c) => c.slug === producto.categoria || c.nombre === producto.categoria)?.nombre;

  return new ImageResponse(
    (
      <Historia
        logoSrc={logoSrc}
        etiqueta={{ icono: <Rayo size={52} />, texto: "ENTREGA INMEDIATA" }}
        foto={foto}
        categoria={categoria}
        nombre={producto.nombre}
        codigo={producto.codigo}
        precios={
          tienePrecio
            ? {
                contado,
                entrega,
                opciones: opciones.map((op) => ({
                  titulo: op.modalidad.toUpperCase(),
                  cuota: op.cuota,
                  detalle: `${op.cuotas} cuotas ${PLURAL[op.frecuencia]}`,
                })),
              }
            : null
        }
        boton="Consultá con tu vendedor"
      />
    ),
    {
      width: W,
      height: H,
      fonts: fuentes,
      headers: { "Cache-Control": "no-store" },
    }
  );
}
