// Equipos Apple (lista del proveedor): iPhone usados, iPad y Apple Watch.
// Solo datos públicos: los costos y las ganancias NO se guardan acá, porque
// esto llega al navegador de los clientes.
//
// Para actualizar con una lista nueva: cambiar los datos, poner disponible:false
// a los que ya no están (no se borran, quedan como registro) y cambiar
// ACTUALIZADO con la fecha de la lista.

export const ACTUALIZADO = "2026-12-01";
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
  contado: number;
  entrega: number;
  total: number; // precio total financiado (entrega + 4 cuotas mensuales)
  semanal: number; // 16 cuotas
  quincenal: number; // 8 cuotas
  mensual: number; // 4 cuotas
  disponible: boolean;
}

// Nombre histórico (los iPhone usados se cargaron primero)
export type IphoneUsado = EquipoApple;

export const ORDEN_MODELOS: string[] = [
  "iPhone 17 Pro Max",
  "iPhone 16 Pro Max",
  "iPhone 16 Pro",
  "iPhone 16",
  "iPhone 15 Pro",
  "iPhone 14 Pro",
  "iPhone 13 Pro Max",
  "iPhone 13",
  "iPad 10.ª generación",
  "iPad 9.ª generación",
  "Apple Watch SE 2",
];

type Datos = Omit<EquipoApple, "total">;
const G90 = "90 días";

const LISTA: Datos[] = [
  // ── Lista actual (01/12/2026) ──
  { id: "13-128-azul-79", tipo: "iPhone", modelo: "iPhone 13", capacidad: "128 GB", color: "Azul", bateria: 79, conCaja: true, garantia: G90, foto: "/iphones/13-azul.webp", contado: 633200, entrega: 250000, semanal: 42700, quincenal: 85400, mensual: 170800, disponible: true },
  { id: "13-128-blanco-79", tipo: "iPhone", modelo: "iPhone 13", capacidad: "128 GB", color: "Blanco", bateria: 79, conCaja: true, garantia: G90, foto: "/iphones/13-blanco.webp", contado: 633200, entrega: 250000, semanal: 42700, quincenal: 85400, mensual: 170800, disponible: true },
  { id: "13-128-azul-87", tipo: "iPhone", modelo: "iPhone 13", capacidad: "128 GB", color: "Azul", bateria: 87, conCaja: false, garantia: G90, foto: "/iphones/13-azul.webp", contado: 667600, entrega: 250000, semanal: 44850, quincenal: 89700, mensual: 179400, disponible: true },
  { id: "13-128-negro-87", tipo: "iPhone", modelo: "iPhone 13", capacidad: "128 GB", color: "Negro", bateria: 87, conCaja: true, garantia: G90, foto: "/iphones/13-negro.webp", contado: 676200, entrega: 250000, semanal: 45388, quincenal: 90775, mensual: 181550, disponible: true },
  { id: "13-128-blanco-100", tipo: "iPhone", modelo: "iPhone 13", capacidad: "128 GB", color: "Blanco", bateria: 100, bateriaModificada: true, conCaja: true, garantia: G90, foto: "/iphones/13-blanco.webp", contado: 702000, entrega: 250000, semanal: 47000, quincenal: 94000, mensual: 188000, disponible: true },
  { id: "13promax-256-negro-100", tipo: "iPhone", modelo: "iPhone 13 Pro Max", capacidad: "256 GB", color: "Negro", bateria: 100, bateriaModificada: true, conCaja: true, garantia: G90, foto: "/iphones/13promax-negro.webp", contado: 942800, entrega: 430000, semanal: 53925, quincenal: 107850, mensual: 215700, disponible: true },
  { id: "14pro-128-dorado-100", tipo: "iPhone", modelo: "iPhone 14 Pro", capacidad: "128 GB", color: "Dorado", bateria: 100, bateriaModificada: true, conCaja: true, garantia: G90, ingresando: true, foto: "/iphones/14pro-dorado.webp", contado: 942800, entrega: 430000, semanal: 53925, quincenal: 107850, mensual: 215700, disponible: true },
  { id: "15pro-128-natural-85", tipo: "iPhone", modelo: "iPhone 15 Pro", capacidad: "128 GB", color: "Titanio natural", bateria: 85, conCaja: true, garantia: G90, ingresando: true, foto: "/iphones/15pro-natural.webp", contado: 1080400, entrega: 500000, semanal: 61275, quincenal: 122550, mensual: 245100, disponible: true },
  { id: "16-128-negro-89", tipo: "iPhone", modelo: "iPhone 16", capacidad: "128 GB", color: "Negro", bateria: 89, conCaja: true, garantia: G90, foto: "/iphones/16-negro.webp", contado: 1166400, entrega: 600000, semanal: 60400, quincenal: 120800, mensual: 241600, disponible: true },
  { id: "16-128-negro-88", tipo: "iPhone", modelo: "iPhone 16", capacidad: "128 GB", color: "Negro", bateria: 88, conCaja: true, garantia: G90, foto: "/iphones/16-negro.webp", contado: 1218000, entrega: 600000, semanal: 63625, quincenal: 127250, mensual: 254500, disponible: true },
  { id: "16-128-rosa-89", tipo: "iPhone", modelo: "iPhone 16", capacidad: "128 GB", color: "Rosa", bateria: 89, conCaja: false, garantia: G90, foto: "/iphones/16-rosa.webp", contado: 1226600, entrega: 600000, semanal: 64163, quincenal: 128325, mensual: 256650, disponible: true },
  { id: "16pro-128-negro-89a", tipo: "iPhone", modelo: "iPhone 16 Pro", capacidad: "128 GB", color: "Titanio negro", bateria: 89, conCaja: true, garantia: G90, observacion: "Lente de cámara despintado", foto: "/iphones/16pro-negro.webp", contado: 1329800, entrega: 700000, semanal: 70613, quincenal: 141225, mensual: 282450, disponible: true },
  { id: "16pro-128-natural-88", tipo: "iPhone", modelo: "iPhone 16 Pro", capacidad: "128 GB", color: "Titanio natural", bateria: 88, conCaja: true, garantia: G90, foto: "/iphones/16pro-natural.webp", contado: 1355600, entrega: 700000, semanal: 72225, quincenal: 144450, mensual: 288900, disponible: true },
  { id: "16pro-128-natural-90", tipo: "iPhone", modelo: "iPhone 16 Pro", capacidad: "128 GB", color: "Titanio natural", bateria: 90, conCaja: true, garantia: G90, foto: "/iphones/16pro-natural.webp", contado: 1372800, entrega: 700000, semanal: 73300, quincenal: 146600, mensual: 293200, disponible: true },
  { id: "16pro-256-desierto-88", tipo: "iPhone", modelo: "iPhone 16 Pro", capacidad: "256 GB", color: "Titanio del desierto", bateria: 88, conCaja: true, garantia: G90, foto: "/iphones/16pro-desierto.webp", contado: 1458800, entrega: 800000, semanal: 72425, quincenal: 144850, mensual: 289700, disponible: true },
  { id: "16promax-256-blanco-90", tipo: "iPhone", modelo: "iPhone 16 Pro Max", capacidad: "256 GB", color: "Titanio blanco", bateria: 90, conCaja: true, garantia: G90, foto: "/iphones/16promax-blanco.webp", contado: 1596400, entrega: 900000, semanal: 77900, quincenal: 155800, mensual: 311600, disponible: true },
  { id: "17promax-256-azul-96", tipo: "iPhone", modelo: "iPhone 17 Pro Max", capacidad: "256 GB", color: "Azul", bateria: 96, conCaja: false, garantia: "oficial", foto: "/iphones/17promax-azul.webp", contado: 2129600, entrega: 1300000, semanal: 89350, quincenal: 178700, mensual: 357400, disponible: true },
  { id: "ipad9-64-gris", tipo: "iPad", modelo: "iPad 9.ª generación", capacidad: "64 GB", color: "Gris", conCaja: false, garantia: G90, foto: "/iphones/ipad9-gris.webp", contado: 650400, entrega: 250000, semanal: 40650, quincenal: 81300, mensual: 162600, disponible: true },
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

export const EQUIPOS_APPLE: EquipoApple[] = LISTA.map((p) => ({ ...p, total: p.entrega + p.mensual * 4 }));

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
