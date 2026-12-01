// Celulares Android nuevos (lista del proveedor). Solo datos públicos: los
// costos y las ganancias NO se guardan acá, porque esto llega al navegador
// de los clientes.
//
// Para actualizar con una lista nueva: cambiar los datos, poner disponible:false
// a los que ya no están y cambiar ACTUALIZADO con la fecha de la lista.
//
// Fotos: imágenes oficiales de cada fabricante (Infinix, Motorola, Samsung y
// Xiaomi), guardadas en /public/android en 800x800 con fondo blanco.

export const ACTUALIZADO = "2026-12-01";

export type MarcaAndroid = "Samsung" | "Motorola" | "Xiaomi" | "Infinix";

export interface AndroidNuevo {
  id: string;
  marca: MarcaAndroid;
  modelo: string;
  almacenamiento: string;
  ram: string;
  foto: string;
  entrega: number;
  total: number; // precio total financiado (entrega + 4 cuotas mensuales)
  semanal: number; // 16 cuotas
  quincenal: number; // 8 cuotas
  mensual: number; // 4 cuotas
  disponible: boolean;
}

export const ORDEN_MARCAS: MarcaAndroid[] = ["Samsung", "Motorola", "Xiaomi", "Infinix"];

type Datos = Omit<AndroidNuevo, "total">;

const LISTA: Datos[] = [
  // Infinix
  { id: "infinix-hot-60i-256", marca: "Infinix", modelo: "Infinix Hot 60i", almacenamiento: "256 GB", ram: "8 GB", foto: "/android/infinix-hot-60i.webp", entrega: 150000, semanal: 29244, quincenal: 58488, mensual: 116975, disponible: true },
  { id: "infinix-note-60-pro-256", marca: "Infinix", modelo: "Infinix Note 60 Pro 5G", almacenamiento: "256 GB", ram: "8 GB", foto: "/android/infinix-note-60-pro.webp", entrega: 350000, semanal: 52682, quincenal: 105363, mensual: 210725, disponible: true },
  { id: "infinix-smart-20-128", marca: "Infinix", modelo: "Infinix Smart 20", almacenamiento: "128 GB", ram: "4 GB", foto: "/android/infinix-smart-20.webp", entrega: 130000, semanal: 27544, quincenal: 55088, mensual: 110175, disponible: true },
  // Motorola
  { id: "moto-g06-128", marca: "Motorola", modelo: "Motorola Moto G06", almacenamiento: "128 GB", ram: "4 GB", foto: "/android/moto-g06-128.webp", entrega: 150000, semanal: 22188, quincenal: 44375, mensual: 88750, disponible: true },
  { id: "moto-g06-64", marca: "Motorola", modelo: "Motorola Moto G06", almacenamiento: "64 GB", ram: "4 GB", foto: "/android/moto-g06-64.webp", entrega: 100000, semanal: 22125, quincenal: 44250, mensual: 88500, disponible: true },
  { id: "moto-g17-power-256", marca: "Motorola", modelo: "Motorola Moto G17 Power", almacenamiento: "256 GB", ram: "8 GB", foto: "/android/moto-g17-power.webp", entrega: 200000, semanal: 35938, quincenal: 71875, mensual: 143750, disponible: true },
  { id: "moto-g86-512", marca: "Motorola", modelo: "Motorola Moto G86 5G", almacenamiento: "512 GB", ram: "12 GB", foto: "/android/moto-g86.webp", entrega: 350000, semanal: 40632, quincenal: 81263, mensual: 162525, disponible: true },
  // Samsung
  { id: "galaxy-a07-128", marca: "Samsung", modelo: "Samsung Galaxy A07 LTE", almacenamiento: "128 GB", ram: "4 GB", foto: "/android/galaxy-a07.webp", entrega: 150000, semanal: 27250, quincenal: 54500, mensual: 109000, disponible: true },
  { id: "galaxy-a17-lte-128", marca: "Samsung", modelo: "Samsung Galaxy A17 LTE", almacenamiento: "128 GB", ram: "4 GB", foto: "/android/galaxy-a17-lte.webp", entrega: 200000, semanal: 32607, quincenal: 65213, mensual: 130425, disponible: true },
  { id: "galaxy-a17-256", marca: "Samsung", modelo: "Samsung Galaxy A17", almacenamiento: "256 GB", ram: "8 GB", foto: "/android/galaxy-a17.webp", entrega: 250000, semanal: 36213, quincenal: 72425, mensual: 144850, disponible: true },
  // Xiaomi
  { id: "redmi-a5-128", marca: "Xiaomi", modelo: "Xiaomi Redmi A5", almacenamiento: "128 GB", ram: "4 GB", foto: "/android/redmi-a5.webp", entrega: 150000, semanal: 23250, quincenal: 46500, mensual: 93000, disponible: true },
  { id: "redmi-note-15-pro-256", marca: "Xiaomi", modelo: "Xiaomi Redmi Note 15 Pro", almacenamiento: "256 GB", ram: "8 GB", foto: "/android/redmi-note-15-pro.webp", entrega: 300000, semanal: 40569, quincenal: 81138, mensual: 162275, disponible: true },
  { id: "redmi-note-17-256", marca: "Xiaomi", modelo: "Xiaomi Redmi Note 17", almacenamiento: "256 GB", ram: "8 GB", foto: "/android/redmi-note-17.webp", entrega: 280000, semanal: 34444, quincenal: 68888, mensual: 137775, disponible: true },
];

export const ANDROID_NUEVOS: AndroidNuevo[] = LISTA.map((p) => ({ ...p, total: p.entrega + p.mensual * 4 }));
