"use client";

// Botón "Agregar al carrito" (Mi combo). Va al lado del botón de WhatsApp de
// cada producto; no lo reemplaza.
import { agregarAlCarrito, type ItemCarrito } from "@/lib/carrito";

export function IconoCarrito({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M3 4h2l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.7a1.5 1.5 0 0 0 1.5-1.1L21 8H6.2" />
      <circle cx="9.5" cy="20" r="1.3" />
      <circle cx="17.5" cy="20" r="1.3" />
    </svg>
  );
}

export default function BotonAgregar({
  item,
  variante = "bloque",
  deshabilitado = false,
  className = "",
}: {
  item: Omit<ItemCarrito, "cantidad">;
  // bloque: botón ancho debajo del de WhatsApp · tarjeta: igual pero más bajo
  // (grillas de 2 columnas en celular) · chico: botón redondo sobre la foto
  variante?: "bloque" | "tarjeta" | "chico";
  deshabilitado?: boolean;
  className?: string;
}) {
  const agregar = (e: React.MouseEvent) => {
    // por si está dentro de un link (tarjetas del inicio)
    e.preventDefault();
    e.stopPropagation();
    if (!deshabilitado) agregarAlCarrito(item);
  };

  if (variante === "chico") {
    return (
      <button
        type="button"
        onClick={agregar}
        disabled={deshabilitado}
        aria-label={`Agregar ${item.nombre} al carrito`}
        title="Agregar al carrito"
        className={`flex items-center justify-center w-9 h-9 rounded-full bg-white/95 border border-[#C9994F] text-[#3B2A1E] shadow-sm hover:bg-[#C9994F] hover:text-white transition-colors disabled:opacity-40 ${className}`}
      >
        <IconoCarrito className="w-[18px] h-[18px]" />
      </button>
    );
  }

  const tamanio = variante === "tarjeta" ? "rounded-xl py-2 text-xs sm:text-sm gap-1.5" : "rounded-2xl py-2.5 gap-2";
  return (
    <button
      type="button"
      onClick={agregar}
      disabled={deshabilitado}
      className={`flex items-center justify-center w-full border-2 border-[#C9994F] text-[#3B2A1E] font-semibold hover:bg-[#C9994F] hover:text-white transition-colors disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-[#3B2A1E] ${tamanio} ${className}`}
    >
      <IconoCarrito />
      Agregar al carrito
    </button>
  );
}
