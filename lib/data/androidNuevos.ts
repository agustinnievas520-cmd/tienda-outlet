// Celulares Android nuevos (lista del proveedor). Solo datos públicos: los
// costos y las ganancias NO se guardan acá, porque esto llega al navegador
// de los clientes.
//
// El identificador de cada equipo es el CÓDIGO DEL PROVEEDOR (así no hay
// duplicados al actualizar la lista).
//
// Para actualizar con una lista nueva: cambiar los datos, poner disponible:false
// a los que ya no están y cambiar ACTUALIZADO con la fecha de la lista.
//
// Fotos: imágenes oficiales de cada fabricante (Samsung, Motorola, Xiaomi e
// Infinix), guardadas en /public/android en 800x800 con fondo blanco.

export const ACTUALIZADO = "2026-12-01";

export type MarcaAndroid = "Samsung" | "Motorola" | "Xiaomi" | "Infinix";

export interface AndroidNuevo {
  codigo: string; // código del proveedor (identificador único)
  marca: MarcaAndroid;
  modelo: string;
  almacenamiento: string;
  ram: string;
  foto: string;
  contado: number; // precio de contado
  entrega: number; // entrega inicial (financiado)
  total: number; // precio total financiado (entrega + 4 cuotas mensuales)
  semanal: number; // 16 cuotas
  quincenal: number; // 8 cuotas
  mensual: number; // 4 cuotas
  disponible: boolean;
}

export const ORDEN_MARCAS: MarcaAndroid[] = ["Samsung", "Motorola", "Xiaomi", "Infinix"];

type Fila = [codigo: string, modelo: string, almacenamiento: string, ram: string, foto: string, contado: number, entrega: number, semanal: number, quincenal: number, mensual: number];

const LISTA: Record<MarcaAndroid, Fila[]> = {
  Infinix: [
    ["13996", "Infinix Smart 20", "128 GB", "4 GB", "infinix-smart-20", 340700, 130000, 27544, 55088, 110175],
    ["13711", "Infinix Hot 60i", "256 GB", "8 GB", "infinix-hot-60i", 367900, 150000, 29244, 58488, 116975],
    ["13712", "Infinix Note 60 Pro 5G", "256 GB", "8 GB", "infinix-note-60-pro", 842900, 350000, 52682, 105363, 210725],
  ],
  Motorola: [
    ["13931", "Motorola Moto G06", "64 GB", "4 GB", "moto-g06-64", 254000, 100000, 22125, 44250, 88500],
    ["13458", "Motorola Moto G06", "128 GB", "4 GB", "moto-g06-128", 305000, 150000, 22188, 44375, 88750],
    ["13031", "Motorola Moto G15", "256 GB", "4 GB", "moto-g15", 356000, 150000, 28500, 57000, 114000],
    ["13878", "Motorola Moto G17 Power", "256 GB", "8 GB", "moto-g17-power", 475000, 200000, 35938, 71875, 143750],
    ["13307", "Motorola Moto G56 5G", "256 GB", "8 GB", "moto-g56", 509000, 300000, 31813, 63625, 127250],
    ["14035", "Motorola Moto G56 5G", "256 GB", "12 GB", "moto-g56", 527700, 300000, 32982, 65963, 131925],
    ["13879", "Motorola Moto G77", "256 GB", "8 GB", "moto-g77", 541300, 280000, 35082, 70163, 140325],
    ["14085", "Motorola Moto G86 5G", "256 GB", "8 GB", "moto-g86", 640600, 280000, 41288, 82575, 165150],
    ["14086", "Motorola Moto G86 5G", "512 GB", "12 GB", "moto-g86", 700100, 350000, 40632, 81263, 162525],
    ["14087", "Motorola Moto G86 Power 5G", "256 GB", "8 GB", "moto-g86-power", 652500, 350000, 37657, 75313, 150625],
    ["13657", "Motorola Edge 70 Fusion", "256 GB", "8 GB", "moto-edge-70-fusion", 790200, 350000, 49388, 98775, 197550],
  ],
  Samsung: [
    ["13262", "Samsung Galaxy A07 LTE", "64 GB", "4 GB", "galaxy-a07", 274400, 100000, 23400, 46800, 93600],
    ["13255", "Samsung Galaxy A07 LTE", "128 GB", "4 GB", "galaxy-a07", 356000, 150000, 27250, 54500, 109000],
    ["12742", "Samsung Galaxy A16 LTE", "128 GB", "4 GB", "galaxy-a16", 359400, 160000, 28088, 56175, 112350],
    ["13721", "Samsung Galaxy A17 LTE", "128 GB", "4 GB", "galaxy-a17-lte", 391700, 200000, 32607, 65213, 130425],
    ["13589", "Samsung Galaxy A17 LTE", "256 GB", "8 GB", "galaxy-a17-lte", 529400, 250000, 36213, 72425, 144850],
    ["13991", "Samsung Galaxy A27 5G", "256 GB", "8 GB", "galaxy-a27", 822500, 350000, 51407, 102813, 205625],
    ["13598", "Samsung Galaxy A37 5G", "256 GB", "8 GB", "galaxy-a37", 825900, 350000, 51619, 103238, 206475],
    ["12890", "Samsung Galaxy A56 5G", "256 GB", "12 GB", "galaxy-a56", 941500, 380000, 56969, 113938, 227875],
    ["13599", "Samsung Galaxy A57 5G", "256 GB", "8 GB", "galaxy-a57", 902400, 450000, 50150, 100300, 200600],
    ["13810", "Samsung Galaxy A57 5G", "256 GB", "12 GB", "galaxy-a57", 1016300, 450000, 57269, 114538, 229075],
    ["14088", "Samsung Galaxy A57 5G", "512 GB", "12 GB", "galaxy-a57", 1256000, 850000, 50375, 100750, 201500],
    ["13459", "Samsung Galaxy S25 FE", "256 GB", "8 GB", "galaxy-s25-fe", 1184600, 650000, 58413, 116825, 233650],
    ["12786", "Samsung Galaxy S25 Ultra 5G", "256 GB", "12 GB", "galaxy-s25-ultra", 1665700, 950000, 75982, 151963, 303925],
    ["12787", "Samsung Galaxy S25 Ultra 5G", "512 GB", "12 GB", "galaxy-s25-ultra", 1939400, 1100000, 86838, 173675, 347350],
    ["13926", "Samsung Galaxy S26 FE 5G", "256 GB", "8 GB", "galaxy-s26-fe", 1507600, 850000, 69225, 138450, 276900],
    ["13713", "Samsung Galaxy S26 5G", "256 GB", "12 GB", "galaxy-s26", 1499100, 850000, 68694, 137388, 274775],
    ["13877", "Samsung Galaxy S26 5G", "512 GB", "12 GB", "galaxy-s26", 1711600, 1000000, 75725, 151450, 302900],
    ["13716", "Samsung Galaxy S26 Plus 5G", "256 GB", "12 GB", "galaxy-s26-plus", 1647000, 950000, 74813, 149625, 299250],
    ["13534", "Samsung Galaxy S26 Ultra 5G", "512 GB", "12 GB", "galaxy-s26-ultra", 2231800, 1400000, 89488, 178975, 357950],
  ],
  Xiaomi: [
    ["12936", "Xiaomi Redmi A5", "64 GB", "3 GB", "redmi-a5", 271000, 100000, 23188, 46375, 92750],
    ["12893", "Xiaomi Redmi A5", "128 GB", "4 GB", "redmi-a5", 322000, 150000, 23250, 46500, 93000],
    ["13480", "Xiaomi Redmi Note 15", "256 GB", "8 GB", "redmi-note-15", 485200, 250000, 33450, 66900, 133800],
    ["13990", "Xiaomi Redmi Note 17", "256 GB", "8 GB", "redmi-note-17", 531100, 280000, 34444, 68888, 137775],
    ["13410", "Xiaomi Redmi Note 15 Pro", "256 GB", "8 GB", "redmi-note-15-pro", 649100, 300000, 40569, 81138, 162275],
    ["13550", "Xiaomi Redmi Note 15 Pro+ 5G", "256 GB", "8 GB", "redmi-note-15-pro-plus", 834400, 430000, 47150, 94300, 188600],
    ["13686", "Xiaomi Redmi Note 15 Pro+ 5G", "512 GB", "12 GB", "redmi-note-15-pro-plus", 989100, 500000, 52444, 104888, 209775],
  ],
};

export const ANDROID_NUEVOS: AndroidNuevo[] = (Object.keys(LISTA) as MarcaAndroid[]).flatMap((marca) =>
  LISTA[marca].map(([codigo, modelo, almacenamiento, ram, foto, contado, entrega, semanal, quincenal, mensual]) => ({
    codigo,
    marca,
    modelo,
    almacenamiento,
    ram,
    foto: `/android/${foto}.webp`,
    contado,
    entrega,
    total: entrega + mensual * 4,
    semanal,
    quincenal,
    mensual,
    disponible: true,
  }))
);
