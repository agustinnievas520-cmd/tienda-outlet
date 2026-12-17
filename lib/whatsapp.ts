import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";

// Etiqueta del caché de vendedores: el admin la invalida al crear, editar
// o borrar un vendedor, así los cambios se ven enseguida.
export const TAG_VENDEDORES = "vendedores";

type VendedorLink = { nombre: string; localidad: string; socia: string; whatsapp: string; activo: boolean };

async function conReintentos<T>(fn: () => Promise<T>, intentos = 3): Promise<T> {
  let error: unknown;
  for (let i = 0; i < intentos; i++) {
    try {
      return await fn();
    } catch (e) {
      error = e;
      if (i < intentos - 1) await new Promise((r) => setTimeout(r, 500 * (i + 1)));
    }
  }
  throw error;
}

// El vendedor de un link queda guardado en el caché del sitio (10 minutos,
// y si la base no responde al renovarlo se sigue usando el guardado). Así,
// si la base falla un momento, la consulta igual le llega al vendedor y no
// al número principal.
const buscarVendedor = unstable_cache(
  (codigo: string): Promise<VendedorLink | null> =>
    conReintentos(() =>
      prisma.vendedor.findUnique({
        where: { codigo },
        select: { nombre: true, localidad: true, socia: true, whatsapp: true, activo: true },
      })
    ),
  ["vendedor-por-codigo"],
  { revalidate: 600, tags: [TAG_VENDEDORES] }
);

// Último dato bueno de cada vendedor en esta instancia del servidor, por si
// también falla el caché (por ejemplo, la primera vez que se pide).
const ultimoConocido = new Map<string, VendedorLink | null>();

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
    let vendedor: VendedorLink | null | undefined;
    try {
      vendedor = await buscarVendedor(v);
      ultimoConocido.set(v, vendedor);
    } catch (error) {
      vendedor = ultimoConocido.get(v);
      console.error(`Error al buscar vendedor "${v}"${vendedor ? " (uso el último dato guardado)" : ""}:`, error);
    }
    if (vendedor?.activo && vendedor.whatsapp) {
      return { activo: vendedor.whatsapp, fijo: vendedor.whatsapp, puntoVenta: puntoVentaDe(vendedor) };
    }
  }
  return { activo: numero1 };
}
