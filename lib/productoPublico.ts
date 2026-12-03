// Lo que se le manda al navegador de un producto de la base: solo datos de
// venta, ya calculados. NUNCA el costo, la ganancia ni la dirección del
// producto en el proveedor (ver CLAUDE.md).
import type { Configuracion, Producto } from "@prisma/client";
import {
  calcularPrecioContado,
  calcularPrecioCuota,
  calcularPrecioFinanciado,
  calcularEntregaInicial,
  calcularOpcionesFinanciamiento,
} from "@/lib/calculos";

export interface OpcionPublica {
  modalidad: "Semanal" | "Quincenal" | "Mensual";
  cuotas: number;
  frecuencia: "semana" | "quincena" | "mes";
  entrega: number;
  cuota: number;
  ventaFinal: number;
}

export interface ProductoPublico {
  id: number;
  nombre: string;
  categoria: string;
  codigo: string | null;
  descripcion: string | null;
  imagen_url: string;
  disponible: boolean;
  tienePrecio: boolean;
  precio_contado: number;
  precio_financiado: number;
  precio_cuota: number;
  cuotas: number;
  entrega_inicial: number;
  opciones: OpcionPublica[]; // semanal, quincenal y mensual
}

export function productoPublico(p: Producto, config: Configuracion): ProductoPublico {
  const tienePrecio = p.precio_costo > 0;
  const precio_financiado = calcularPrecioFinanciado(p.precio_costo, config);
  return {
    id: p.id,
    nombre: p.nombre,
    categoria: p.categoria,
    codigo: p.codigo,
    descripcion: p.descripcion,
    imagen_url: p.imagen_url,
    disponible: p.disponible,
    tienePrecio,
    precio_contado: calcularPrecioContado(p.precio_costo, config),
    precio_financiado,
    precio_cuota: calcularPrecioCuota(p.precio_costo, config),
    cuotas: config.cuotas,
    entrega_inicial: calcularEntregaInicial(p.precio_costo),
    // Sin la ganancia ni el costo: solo lo que ve el cliente
    opciones: tienePrecio
      ? calcularOpcionesFinanciamiento(p.precio_costo, precio_financiado).map(
          ({ modalidad, cuotas, frecuencia, entrega, cuota, ventaFinal }) => ({ modalidad, cuotas, frecuencia, entrega, cuota, ventaFinal })
        )
      : [],
  };
}
