"use client";

// Carrito "Mi combo": herramienta de consulta, no de compra.
// Se guarda en el navegador del cliente (localStorage) y solo dice QUÉ
// producto es y CUÁNTOS: los precios NO se guardan, se buscan actualizados
// cada vez que se abre el carrito (así nunca quedan viejos ni se pueden
// tocar desde el navegador).
import { useSyncExternalStore } from "react";

export type TipoItem = "producto" | "apple" | "android";

export interface ItemCarrito {
  tipo: TipoItem;
  ref: string; // id de la base, id del equipo Apple o código del proveedor (Android)
  nombre: string; // para mostrar rápido; el precio se busca aparte
  foto: string;
  codigo: string | null;
  cantidad: number;
}

const CLAVE = "outlet_carrito_v1";
const EVENTO = "outlet-carrito";
export const EVENTO_AGREGADO = "outlet-carrito-agregado";
export const EVENTO_ABRIR = "outlet-carrito-abrir";
const MAX_CANTIDAD = 20;

const claveItem = (i: Pick<ItemCarrito, "tipo" | "ref">) => `${i.tipo}:${i.ref}`;

let cache: ItemCarrito[] | null = null;

function leer(): ItemCarrito[] {
  if (cache) return cache;
  try {
    const crudo = JSON.parse(localStorage.getItem(CLAVE) || "[]");
    cache = Array.isArray(crudo)
      ? crudo.filter((i) => i && typeof i.ref === "string" && ["producto", "apple", "android"].includes(i.tipo) && i.cantidad > 0)
      : [];
  } catch {
    cache = [];
  }
  return cache!;
}

function guardar(items: ItemCarrito[]) {
  cache = items;
  try {
    localStorage.setItem(CLAVE, JSON.stringify(items));
  } catch {
    // modo privado sin espacio: el carrito igual funciona en esta visita
  }
  window.dispatchEvent(new Event(EVENTO));
}

function suscribir(aviso: () => void) {
  const alCambiar = () => aviso();
  // otra pestaña cambió el carrito
  const alStorage = (e: StorageEvent) => {
    if (e.key === CLAVE) {
      cache = null;
      aviso();
    }
  };
  window.addEventListener(EVENTO, alCambiar);
  window.addEventListener("storage", alStorage);
  return () => {
    window.removeEventListener(EVENTO, alCambiar);
    window.removeEventListener("storage", alStorage);
  };
}

const VACIO: ItemCarrito[] = [];

// Lista del carrito (se actualiza sola en todos los componentes)
export function useCarrito(): ItemCarrito[] {
  return useSyncExternalStore(suscribir, leer, () => VACIO);
}

export function agregarAlCarrito(item: Omit<ItemCarrito, "cantidad">) {
  const items = leer();
  const k = claveItem(item);
  const existe = items.find((i) => claveItem(i) === k);
  const nuevos = existe
    ? items.map((i) => (claveItem(i) === k ? { ...i, cantidad: Math.min(MAX_CANTIDAD, i.cantidad + 1) } : i))
    : [...items, { ...item, cantidad: 1 }];
  guardar(nuevos);
  window.dispatchEvent(new CustomEvent(EVENTO_AGREGADO, { detail: item.nombre }));
}

export function cambiarCantidad(item: Pick<ItemCarrito, "tipo" | "ref">, cantidad: number) {
  const k = claveItem(item);
  if (cantidad <= 0) return quitarDelCarrito(item);
  guardar(leer().map((i) => (claveItem(i) === k ? { ...i, cantidad: Math.min(MAX_CANTIDAD, cantidad) } : i)));
}

export function quitarDelCarrito(item: Pick<ItemCarrito, "tipo" | "ref">) {
  const k = claveItem(item);
  guardar(leer().filter((i) => claveItem(i) !== k));
}

export function vaciarCarrito() {
  guardar([]);
}

export function abrirCarrito() {
  window.dispatchEvent(new Event(EVENTO_ABRIR));
}

export const claveDeItem = claveItem;
