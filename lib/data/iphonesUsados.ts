// Equipos Apple (lista del proveedor): iPhone usados, iPad y Apple Watch.
// Solo datos públicos: los costos y las ganancias NO se guardan acá, porque
// esto llega al navegador de los clientes.
//
// Para actualizar con una lista nueva: cambiar los datos, poner disponible:false
// a los que ya no están (no se borran, quedan como registro) y cambiar
// ACTUALIZADO con la fecha de la lista.

export const ACTUALIZADO = "2026-12-30";
export const GARANTIA_DIAS = 90;

export type TipoApple = "iPhone" | "iPad" | "Apple Watch";

export interface EquipoApple {
  id: string;
  tipo: TipoApple;
  modelo: string;
  capacidad: string; // almacenamiento (o tamaño de caja en el reloj)
  color: string;
  bateria?: number; // % (los iPad de la lista no la informan)
  bateriaModificada?: boolean; // batería reemplazada ("100% modificada")
  conCaja: boolean;
  garantia: string; // "90 días" | "oficial"
  observacion?: string; // detalle estético u otro aviso del proveedor
  ingresando?: boolean; // todavía no llegó: no es entrega inmediata
  foto: string; // imagen ilustrativa del modelo y color
  contado: number; // contado efectivo
  transferencia?: number; // contado por transferencia (si la lista lo informa)
  entrega: number;
  semanal: number; // 16 cuotas
  quincenal: number; // 8 cuotas
  mensual: number; // 4 cuotas
  disponible: boolean;
}

// Nombre histórico (los iPhone usados se cargaron primero)
export type IphoneUsado = EquipoApple;

export const ORDEN_MODELOS: string[] = [
  "iPhone 17 Pro Max",
  "iPhone 17 Pro",
  "iPhone 17",
  "iPhone 16 Pro Max",
  "iPhone 16 Pro",
  "iPhone 16",
  "iPhone 15 Pro Max",
  "iPhone 15 Pro",
  "iPhone 15",
  "iPhone 14 Pro Max",
  "iPhone 14 Pro",
  "iPhone 14",
  "iPhone 13 Pro Max",
  "iPhone 13",
  "iPad 10.ª generación",
  "iPad 9.ª generación",
  "Apple Watch SE 2",
];

const G90 = "90 días";

export const EQUIPOS_APPLE: EquipoApple[] = [
  // ── Lista del 30/12/2026 (20 equipos, precios exactos con centavos) ──
  { id: "13-128-blanco-84", tipo: "iPhone", modelo: "iPhone 13", capacidad: "128 GB", color: "Blanco", bateria: 84, conCaja: true, garantia: G90, foto: "/iphones/13-blanco.webp", contado: 724200, transferencia: 732450, entrega: 280000, semanal: 45778.13, quincenal: 91556.25, mensual: 183112.5, disponible: true },
  { id: "14-128-blanco-83", tipo: "iPhone", modelo: "iPhone 14", capacidad: "128 GB", color: "Blanco", bateria: 83, conCaja: true, garantia: G90, foto: "/iphones/14-blanco.webp", contado: 793800, transferencia: 803050, entrega: 280000, semanal: 51440.63, quincenal: 102881.25, mensual: 205762.5, disponible: true },
  { id: "14pro-128-dorado-100-sin-caja", tipo: "iPhone", modelo: "iPhone 14 Pro", capacidad: "128 GB", color: "Dorado", bateria: 100, bateriaModificada: true, conCaja: false, garantia: G90, foto: "/iphones/14pro-dorado.webp", contado: 1002600, transferencia: 1014850, entrega: 280000, semanal: 70928.13, quincenal: 141856.25, mensual: 283712.5, disponible: true },
  { id: "14promax-256-violeta-100", tipo: "iPhone", modelo: "iPhone 14 Pro Max", capacidad: "256 GB", color: "Violeta", bateria: 100, bateriaModificada: true, conCaja: true, garantia: G90, foto: "/iphones/14promax-violeta.webp", contado: 1176600, transferencia: 1191350, entrega: 480000, semanal: 75709.38, quincenal: 151418.75, mensual: 302837.5, disponible: true },
  { id: "15-128-rosa-84", tipo: "iPhone", modelo: "iPhone 15", capacidad: "128 GB", color: "Rosa", bateria: 84, conCaja: true, garantia: G90, foto: "/iphones/15-rosa.webp", contado: 967800, transferencia: 979550, entrega: 350000, semanal: 61221.88, quincenal: 122443.75, mensual: 244887.5, disponible: true },
  { id: "15-128-negro-86", tipo: "iPhone", modelo: "iPhone 15", capacidad: "128 GB", color: "Negro", bateria: 86, conCaja: false, garantia: G90, foto: "/iphones/15-negro.webp", contado: 933000, transferencia: 944250, entrega: 350000, semanal: 59015.63, quincenal: 118031.25, mensual: 236062.5, disponible: true },
  { id: "15-128-negro-100", tipo: "iPhone", modelo: "iPhone 15", capacidad: "128 GB", color: "Negro", bateria: 100, bateriaModificada: true, conCaja: true, garantia: G90, observacion: "Presenta detalles de pintura", foto: "/iphones/15-negro.webp", contado: 976500, transferencia: 988375, entrega: 350000, semanal: 61773.44, quincenal: 123546.88, mensual: 247093.75, disponible: true },
  { id: "15promax-256-natural-83", tipo: "iPhone", modelo: "iPhone 15 Pro Max", capacidad: "256 GB", color: "Titanio natural", bateria: 83, conCaja: true, garantia: G90, foto: "/iphones/15promax-natural.webp", contado: 1272300, transferencia: 1288425, entrega: 750000, semanal: 68026.56, quincenal: 136053.13, mensual: 272106.25, disponible: true },
  { id: "16-128-negro-89", tipo: "iPhone", modelo: "iPhone 16", capacidad: "128 GB", color: "Negro", bateria: 89, conCaja: true, garantia: G90, foto: "/iphones/16-negro.webp", contado: 1211400, transferencia: 1226650, entrega: 750000, semanal: 61040.63, quincenal: 122081.25, mensual: 244162.5, disponible: true },
  { id: "16-128-negro-88", tipo: "iPhone", modelo: "iPhone 16", capacidad: "128 GB", color: "Negro", bateria: 88, conCaja: true, garantia: G90, foto: "/iphones/16-negro.webp", contado: 1263600, transferencia: 1279600, entrega: 750000, semanal: 67475, quincenal: 134950, mensual: 269900, disponible: true },
  { id: "16-128-blanco-91", tipo: "iPhone", modelo: "iPhone 16", capacidad: "128 GB", color: "Blanco", bateria: 91, conCaja: true, garantia: G90, foto: "/iphones/16-blanco.webp", contado: 1281000, transferencia: 1297250, entrega: 750000, semanal: 68578.13, quincenal: 137156.25, mensual: 274312.5, disponible: true },
  { id: "16-128-blanco-92", tipo: "iPhone", modelo: "iPhone 16", capacidad: "128 GB", color: "Blanco", bateria: 92, conCaja: true, garantia: G90, foto: "/iphones/16-blanco.webp", contado: 1298400, transferencia: 1314900, entrega: 750000, semanal: 69681.25, quincenal: 139362.5, mensual: 278725, disponible: true },
  { id: "16pro-128-natural-88", tipo: "iPhone", modelo: "iPhone 16 Pro", capacidad: "128 GB", color: "Titanio natural", bateria: 88, conCaja: true, garantia: G90, foto: "/iphones/16pro-natural.webp", contado: 1420200, transferencia: 1438450, entrega: 800000, semanal: 80528.13, quincenal: 161056.25, mensual: 322112.5, disponible: true },
  { id: "16promax-256-natural-88", tipo: "iPhone", modelo: "iPhone 16 Pro Max", capacidad: "256 GB", color: "Titanio natural", bateria: 88, conCaja: true, garantia: G90, foto: "/iphones/16promax-natural.webp", contado: 1559400, transferencia: 1579650, entrega: 900000, semanal: 89353.13, quincenal: 178706.25, mensual: 357412.5, disponible: true },
  { id: "17-256-negro-91", tipo: "iPhone", modelo: "iPhone 17", capacidad: "256 GB", color: "Negro", bateria: 91, conCaja: true, garantia: G90, foto: "/iphones/17-negro.webp", contado: 1646400, transferencia: 1667900, entrega: 900000, semanal: 97993.75, quincenal: 195987.5, mensual: 391975, disponible: true },
  { id: "17-256-verde-92", tipo: "iPhone", modelo: "iPhone 17", capacidad: "256 GB", color: "Verde", bateria: 92, conCaja: true, garantia: G90, foto: "/iphones/17-verde.webp", contado: 1663800, transferencia: 1685550, entrega: 900000, semanal: 99096.88, quincenal: 198193.75, mensual: 396387.5, disponible: true },
  { id: "17pro-256-silver-91", tipo: "iPhone", modelo: "iPhone 17 Pro", capacidad: "256 GB", color: "Silver", bateria: 91, conCaja: true, garantia: G90, foto: "/iphones/17pro-silver.webp", contado: 1994400, transferencia: 2020900, entrega: 1100000, semanal: 110681.25, quincenal: 221362.5, mensual: 442725, disponible: true },
  { id: "17promax-256-azul-96", tipo: "iPhone", modelo: "iPhone 17 Pro Max", capacidad: "256 GB", color: "Azul", bateria: 96, conCaja: false, garantia: G90, foto: "/iphones/17promax-azul.webp", contado: 2211900, transferencia: 2241525, entrega: 1200000, semanal: 124470.31, quincenal: 248940.63, mensual: 497881.25, disponible: true },
  { id: "17promax-256-silver-100", tipo: "iPhone", modelo: "iPhone 17 Pro Max", capacidad: "256 GB", color: "Silver", bateria: 100, conCaja: true, garantia: "oficial", foto: "/iphones/17promax-silver.webp", contado: 2255400, transferencia: 2285650, entrega: 1200000, semanal: 127228.13, quincenal: 254456.25, mensual: 508912.5, disponible: true },
  { id: "ipad9-64-gris", tipo: "iPad", modelo: "iPad 9.ª generación", capacidad: "64 GB", color: "Gris", conCaja: false, garantia: G90, foto: "/iphones/ipad9-gris.webp", contado: 706800, transferencia: 714800, entrega: 250000, semanal: 41550, quincenal: 83100, mensual: 166200, disponible: true },

  // ── Publicados antes (01/12/2026), siguen a la venta con su precio ──
  { id: "13-128-azul-79", tipo: "iPhone", modelo: "iPhone 13", capacidad: "128 GB", color: "Azul", bateria: 79, conCaja: true, garantia: G90, foto: "/iphones/13-azul.webp", contado: 633200, entrega: 250000, semanal: 42700, quincenal: 85400, mensual: 170800, disponible: true },
  { id: "13-128-blanco-79", tipo: "iPhone", modelo: "iPhone 13", capacidad: "128 GB", color: "Blanco", bateria: 79, conCaja: true, garantia: G90, foto: "/iphones/13-blanco.webp", contado: 633200, entrega: 250000, semanal: 42700, quincenal: 85400, mensual: 170800, disponible: true },
  { id: "13-128-azul-87", tipo: "iPhone", modelo: "iPhone 13", capacidad: "128 GB", color: "Azul", bateria: 87, conCaja: false, garantia: G90, foto: "/iphones/13-azul.webp", contado: 667600, entrega: 250000, semanal: 44850, quincenal: 89700, mensual: 179400, disponible: true },
  { id: "13-128-negro-87", tipo: "iPhone", modelo: "iPhone 13", capacidad: "128 GB", color: "Negro", bateria: 87, conCaja: true, garantia: G90, foto: "/iphones/13-negro.webp", contado: 676200, entrega: 250000, semanal: 45388, quincenal: 90775, mensual: 181550, disponible: true },
  { id: "13-128-blanco-100", tipo: "iPhone", modelo: "iPhone 13", capacidad: "128 GB", color: "Blanco", bateria: 100, bateriaModificada: true, conCaja: true, garantia: G90, foto: "/iphones/13-blanco.webp", contado: 702000, entrega: 250000, semanal: 47000, quincenal: 94000, mensual: 188000, disponible: true },
  { id: "13promax-256-negro-100", tipo: "iPhone", modelo: "iPhone 13 Pro Max", capacidad: "256 GB", color: "Negro", bateria: 100, bateriaModificada: true, conCaja: true, garantia: G90, foto: "/iphones/13promax-negro.webp", contado: 942800, entrega: 430000, semanal: 53925, quincenal: 107850, mensual: 215700, disponible: true },
  { id: "14pro-128-dorado-100", tipo: "iPhone", modelo: "iPhone 14 Pro", capacidad: "128 GB", color: "Dorado", bateria: 100, bateriaModificada: true, conCaja: true, garantia: G90, ingresando: true, foto: "/iphones/14pro-dorado.webp", contado: 942800, entrega: 430000, semanal: 53925, quincenal: 107850, mensual: 215700, disponible: true },
  { id: "15pro-128-natural-85", tipo: "iPhone", modelo: "iPhone 15 Pro", capacidad: "128 GB", color: "Titanio natural", bateria: 85, conCaja: true, garantia: G90, ingresando: true, foto: "/iphones/15pro-natural.webp", contado: 1080400, entrega: 500000, semanal: 61275, quincenal: 122550, mensual: 245100, disponible: true },
  { id: "16-128-rosa-89", tipo: "iPhone", modelo: "iPhone 16", capacidad: "128 GB", color: "Rosa", bateria: 89, conCaja: false, garantia: G90, foto: "/iphones/16-rosa.webp", contado: 1226600, entrega: 600000, semanal: 64163, quincenal: 128325, mensual: 256650, disponible: true },
  { id: "16pro-128-negro-89a", tipo: "iPhone", modelo: "iPhone 16 Pro", capacidad: "128 GB", color: "Titanio negro", bateria: 89, conCaja: true, garantia: G90, observacion: "Lente de cámara despintado", foto: "/iphones/16pro-negro.webp", contado: 1329800, entrega: 700000, semanal: 70613, quincenal: 141225, mensual: 282450, disponible: true },
  { id: "16pro-128-natural-90", tipo: "iPhone", modelo: "iPhone 16 Pro", capacidad: "128 GB", color: "Titanio natural", bateria: 90, conCaja: true, garantia: G90, foto: "/iphones/16pro-natural.webp", contado: 1372800, entrega: 700000, semanal: 73300, quincenal: 146600, mensual: 293200, disponible: true },
  { id: "16pro-256-desierto-88", tipo: "iPhone", modelo: "iPhone 16 Pro", capacidad: "256 GB", color: "Titanio del desierto", bateria: 88, conCaja: true, garantia: G90, foto: "/iphones/16pro-desierto.webp", contado: 1458800, entrega: 800000, semanal: 72425, quincenal: 144850, mensual: 289700, disponible: true },
  { id: "16promax-256-blanco-90", tipo: "iPhone", modelo: "iPhone 16 Pro Max", capacidad: "256 GB", color: "Titanio blanco", bateria: 90, conCaja: true, garantia: G90, foto: "/iphones/16promax-blanco.webp", contado: 1596400, entrega: 900000, semanal: 77900, quincenal: 155800, mensual: 311600, disponible: true },
  { id: "ipad10-64-plata", tipo: "iPad", modelo: "iPad 10.ª generación", capacidad: "64 GB", color: "Plateado", conCaja: false, garantia: G90, foto: "/iphones/ipad10-plata.webp", contado: 719200, entrega: 300000, semanal: 41825, quincenal: 83650, mensual: 167300, disponible: true },
  { id: "watchse2-40-blanco-94", tipo: "Apple Watch", modelo: "Apple Watch SE 2", capacidad: "40 mm", color: "Blanco", bateria: 94, conCaja: true, garantia: G90, foto: "/iphones/watchse2-estelar.webp", contado: 445600, entrega: 180000, semanal: 32225, quincenal: 64450, mensual: 128900, disponible: true },

  // ── Ya no están en la lista (quedan como registro, no se muestran) ──
  { id: "13-128-blanco-87", tipo: "iPhone", modelo: "iPhone 13", capacidad: "128 GB", color: "Blanco", bateria: 87, conCaja: true, garantia: G90, foto: "/iphones/13-blanco.webp", contado: 0, entrega: 280000, semanal: 45900, quincenal: 91800, mensual: 183600, disponible: false },
  { id: "14-128-blanco-80", tipo: "iPhone", modelo: "iPhone 14", capacidad: "128 GB", color: "Blanco", bateria: 80, conCaja: false, garantia: G90, foto: "/iphones/14-blanco.webp", contado: 0, entrega: 280000, semanal: 46938, quincenal: 93875, mensual: 187750, disponible: false },
  { id: "15-128-rosa-85", tipo: "iPhone", modelo: "iPhone 15", capacidad: "128 GB", color: "Rosa", bateria: 85, conCaja: false, garantia: G90, foto: "/iphones/15-rosa.webp", contado: 0, entrega: 380000, semanal: 56782, quincenal: 113563, mensual: 227125, disponible: false },
  { id: "16-128-blanco-89", tipo: "iPhone", modelo: "iPhone 16", capacidad: "128 GB", color: "Blanco", bateria: 89, conCaja: true, garantia: G90, foto: "/iphones/16-blanco.webp", contado: 0, entrega: 750000, semanal: 59100, quincenal: 118200, mensual: 236400, disponible: false },
  { id: "16pro-128-negro-89b", tipo: "iPhone", modelo: "iPhone 16 Pro", capacidad: "128 GB", color: "Negro", bateria: 89, conCaja: true, garantia: G90, foto: "/iphones/16pro-negro.webp", contado: 0, entrega: 900000, semanal: 59063, quincenal: 118125, mensual: 236250, disponible: false },
  { id: "16pro-256-blanco-89", tipo: "iPhone", modelo: "iPhone 16 Pro", capacidad: "256 GB", color: "Blanco", bateria: 89, conCaja: true, garantia: G90, foto: "/iphones/16pro-blanco.webp", contado: 0, entrega: 900000, semanal: 63213, quincenal: 126425, mensual: 252850, disponible: false },
];

// iPhone usados (página /iphone-usados)
export const IPHONES_USADOS = EQUIPOS_APPLE.filter((p) => p.tipo === "iPhone");
// iPad y Apple Watch (página /ipad-y-apple-watch)
export const IPAD_Y_WATCH = EQUIPOS_APPLE.filter((p) => p.tipo !== "iPhone");

// Textos comunes de cada equipo (tarjeta, panel e historia)
export function textoBateria(p: EquipoApple): string | null {
  if (p.bateria === undefined) return null;
  return `Batería ${p.bateria}%${p.bateriaModificada ? " (modificada)" : ""}`;
}
export function textoGarantia(p: EquipoApple): string {
  return p.garantia === "oficial" ? "Garantía oficial" : `Garantía ${p.garantia}`;
}

// Precio con sus centavos cuando los tiene ("$ 45.778,13"; sin centavos queda
// "$ 724.200"). Las cuotas de estos equipos se publican exactas, sin redondear.
export function precioExacto(valor: number): string {
  const decimales = Number.isInteger(valor) ? 0 : 2;
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  }).format(valor);
}

export type Modalidad = "semanal" | "quincenal" | "mensual";
export const CUOTAS: Record<Modalidad, number> = { semanal: 16, quincenal: 8, mensual: 4 };

// Las tres modalidades suman lo mismo que las 4 mensuales: si por redondeo hay
// centavos de diferencia, se corrigen en la última cuota. Devuelve null cuando
// todas las cuotas son iguales (y en la lista vieja, que viene en pesos enteros).
export function ultimaCuota(p: EquipoApple, modalidad: Modalidad): number | null {
  if (p.transferencia === undefined) return null;
  const financiado = Math.round(p.mensual * 100) * CUOTAS.mensual;
  const cuota = Math.round(p[modalidad] * 100);
  const ultima = financiado - cuota * (CUOTAS[modalidad] - 1);
  return ultima === cuota ? null : ultima / 100;
}
