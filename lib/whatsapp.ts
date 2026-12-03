import { prisma } from "@/lib/prisma";

// Códigos válidos en el link del vendedor: ?v=1, ?v=2 (los dos números
// históricos de la Configuración) o ?v=<codigo> de un vendedor cargado
// en la sección "Vendedores" del admin (letras, números y guiones).
const CODIGO_VALIDO = /^[a-z0-9-]{1,40}$/;

export function esCodigoVendedor(v: string | null | undefined): v is string {
  return !!v && CODIGO_VALIDO.test(v);
}

// Convierte un nombre ("Juan Pérez") en un código para el link ("juan-perez").
export function generarCodigo(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

// El formato de WhatsApp vive en lib/telefono.ts (se usa también en el navegador)
export { limpiarNumero } from "@/lib/telefono";

// El ?v= de la URL actual manda; si no hay, se usa la cookie que el
// middleware dejó guardada la primera vez que el visitante entró con
// un link de vendedor (así el pin se mantiene en toda la visita).
export function vendedorActivo(
  queryV: string | undefined,
  cookieV: string | undefined
): string | undefined {
  if (esCodigoVendedor(queryV)) return queryV;
  if (esCodigoVendedor(cookieV)) return cookieV;
  return undefined;
}

export interface WhatsappResuelto {
  // Número para los botones generales (barra superior, footer, etc.)
  activo: string;
  // Si el visitante vino por un vendedor puntual, su número (todas las
  // consultas van ahí). Si no, undefined y se reparte entre 1 y 2.
  fijo?: string;
  // Si el vendedor del link es de otra localidad (no El Trébol), esa
  // localidad se muestra en la página como "Punto de venta".
  puntoVenta?: PuntoVenta;
}

export interface PuntoVenta {
  localidad: string; // "Arteaga"
  encargado: string; // "Federico Sangiovani" o "Federico Sangiovani y Jazmin Palmucci"
  varios: boolean; // true si atienden dos (para decir "te atienden" / "encargados")
}

const SEDE = "el trebol";
const MINUSCULAS = new Set(["de", "del", "la", "las", "los", "el", "y"]);

// "LAS ROSAS" → "Las Rosas", "SAN MARTIN DE LAS ESCOBAS" → "San Martin de las Escobas"
export function nombrePropio(texto: string): string {
  return texto
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map((p, i) => (i > 0 && MINUSCULAS.has(p) ? p : p.charAt(0).toUpperCase() + p.slice(1)))
    .join(" ");
}

function sinTildes(texto: string): string {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

// Punto de venta de un vendedor: solo si cargó una localidad distinta de la sede
export function puntoVentaDe(vendedor: { nombre: string; localidad: string; socia?: string }): PuntoVenta | undefined {
  const loc = vendedor.localidad?.trim();
  if (!loc || sinTildes(loc) === SEDE) return undefined;
  const socia = vendedor.socia?.trim();
  const encargado = nombrePropio(vendedor.nombre) + (socia ? ` y ${nombrePropio(socia)}` : "");
  return { localidad: nombrePropio(loc), encargado, varios: !!socia };
}

// Resuelve a qué WhatsApp va un lead según el código del vendedor.
// Sin código → vendedor principal (y en el catálogo se alterna con el 2).
// v=1 / v=2 → números de la Configuración. Otro código → vendedor de la
// tabla Vendedor (si existe y está activo); si no existe, va al principal.
export async function resolverWhatsapp(
  v: string | undefined,
  numero1: string,
  numero2: string
): Promise<WhatsappResuelto> {
  if (v === "1") return { activo: numero1, fijo: numero1 };
  if (v === "2" && numero2) return { activo: numero2, fijo: numero2 };
  if (v && v !== "1" && v !== "2") {
    try {
      const vendedor = await prisma.vendedor.findUnique({ where: { codigo: v } });
      if (vendedor?.activo && vendedor.whatsapp) {
        return { activo: vendedor.whatsapp, fijo: vendedor.whatsapp, puntoVenta: puntoVentaDe(vendedor) };
      }
    } catch (error) {
      console.error("Error al buscar vendedor:", error);
    }
  }
  return { activo: numero1 };
}
