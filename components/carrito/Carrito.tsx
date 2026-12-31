"use client";

// Ícono del carrito en la barra superior + panel "Mi combo" + aviso al agregar.
// Está en la barra superior, que está en todas las páginas de la tienda y ya
// recibe el WhatsApp correcto (el del vendedor si el cliente entró por su link).
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  useCarrito,
  cambiarCantidad,
  quitarDelCarrito,
  claveDeItem,
  EVENTO_AGREGADO,
  EVENTO_ABRIR,
  type ItemCarrito,
} from "@/lib/carrito";
import { formatearPrecio } from "@/lib/calculos";
import { limpiarNumero } from "@/lib/telefono";
import { EQUIPOS_APPLE, precioExacto } from "@/lib/data/iphonesUsados";
import { ANDROID_NUEVOS } from "@/lib/data/androidNuevos";
import { IconoCarrito } from "./BotonAgregar";

interface Condiciones {
  disponible: boolean;
  ingresando?: boolean;
  contado: number | null; // null = sin precio publicado
  transferencia?: number;
  exacto?: boolean; // cuotas con centavos (equipos Apple)
  entrega: number | null;
  cuotas: { modalidad: string; cantidad: number; valor: number }[];
}

const PREFERENCIAS = ["Semanal", "Quincenal", "Mensual", "Me da igual"] as const;
const ABREVIADO: Record<string, string> = { semanales: "sem.", quincenales: "quinc.", mensuales: "mens." };
const CLAVE_PREF = "outlet_carrito_pref_v1";

// Precios y condiciones actuales de cada producto (nunca del carrito guardado)
async function condicionesDe(item: ItemCarrito): Promise<Condiciones> {
  if (item.tipo === "apple") {
    const p = EQUIPOS_APPLE.find((x) => x.id === item.ref);
    if (!p || !p.disponible) return { disponible: false, contado: null, entrega: null, cuotas: [] };
    return {
      disponible: true,
      ingresando: p.ingresando,
      transferencia: p.transferencia,
      exacto: true,
      contado: p.contado,
      entrega: p.entrega,
      cuotas: [
        { modalidad: "semanales", cantidad: 16, valor: p.semanal },
        { modalidad: "quincenales", cantidad: 8, valor: p.quincenal },
        { modalidad: "mensuales", cantidad: 4, valor: p.mensual },
      ],
    };
  }
  if (item.tipo === "android") {
    const p = ANDROID_NUEVOS.find((x) => x.codigo === item.ref);
    if (!p || !p.disponible) return { disponible: false, contado: null, entrega: null, cuotas: [] };
    return {
      disponible: true,
      contado: p.contado,
      entrega: p.entrega,
      cuotas: [
        { modalidad: "semanales", cantidad: 16, valor: p.semanal },
        { modalidad: "quincenales", cantidad: 8, valor: p.quincenal },
        { modalidad: "mensuales", cantidad: 4, valor: p.mensual },
      ],
    };
  }
  const r = await fetch(`/api/productos/${encodeURIComponent(item.ref)}`);
  if (!r.ok) return { disponible: false, contado: null, entrega: null, cuotas: [] };
  const p = await r.json();
  const PLURAL: Record<string, string> = { Semanal: "semanales", Quincenal: "quincenales", Mensual: "mensuales" };
  return {
    disponible: !!p.disponible,
    contado: p.tienePrecio ? p.precio_contado : null,
    entrega: p.tienePrecio ? (p.opciones?.[0]?.entrega ?? p.entrega_inicial) : null,
    cuotas: p.tienePrecio
      ? (p.opciones ?? []).map((o: { modalidad: string; cuotas: number; cuota: number }) => ({
          modalidad: PLURAL[o.modalidad] ?? o.modalidad,
          cantidad: o.cuotas,
          valor: o.cuota,
        }))
      : [],
  };
}

function soloNumeros(texto: string): number {
  return Number(texto.replace(/\D/g, "")) || 0;
}

export default function Carrito({ whatsappNumero }: { whatsappNumero: string }) {
  const items = useCarrito();
  const [abierto, setAbierto] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [condiciones, setCondiciones] = useState<Record<string, Condiciones | "cargando">>({});
  const [entregaDisponible, setEntregaDisponible] = useState(0);
  const [preferencia, setPreferencia] = useState<string>("");
  const [montado, setMontado] = useState(false);

  const cantidadTotal = items.reduce((s, i) => s + i.cantidad, 0);

  // Preferencias opcionales guardadas (entrega disponible y forma de pago)
  useEffect(() => {
    setMontado(true);
    try {
      const p = JSON.parse(localStorage.getItem(CLAVE_PREF) || "{}");
      if (typeof p.entrega === "number") setEntregaDisponible(p.entrega);
      if (typeof p.preferencia === "string") setPreferencia(p.preferencia);
    } catch {
      // sin preferencias guardadas
    }
  }, []);
  useEffect(() => {
    if (!montado) return;
    try {
      localStorage.setItem(CLAVE_PREF, JSON.stringify({ entrega: entregaDisponible, preferencia }));
    } catch {
      // sin espacio: no pasa nada
    }
  }, [entregaDisponible, preferencia, montado]);

  // Aviso al agregar y apertura desde otros lugares
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const alAgregar = (e: Event) => {
      setAviso((e as CustomEvent<string>).detail || "Producto");
      clearTimeout(t);
      t = setTimeout(() => setAviso(null), 4500);
    };
    const alAbrir = () => setAbierto(true);
    window.addEventListener(EVENTO_AGREGADO, alAgregar);
    window.addEventListener(EVENTO_ABRIR, alAbrir);
    return () => {
      clearTimeout(t);
      window.removeEventListener(EVENTO_AGREGADO, alAgregar);
      window.removeEventListener(EVENTO_ABRIR, alAbrir);
    };
  }, []);

  // Al abrir: precios actualizados de cada producto
  const cargarCondiciones = useCallback(async () => {
    const pendientes = items.filter((i) => !condiciones[claveDeItem(i)]);
    if (!pendientes.length) return;
    setCondiciones((c) => ({ ...c, ...Object.fromEntries(pendientes.map((i) => [claveDeItem(i), "cargando" as const])) }));
    const resultados = await Promise.all(
      pendientes.map(async (i) => {
        try {
          return [claveDeItem(i), await condicionesDe(i)] as const;
        } catch {
          return [claveDeItem(i), { disponible: true, contado: null, entrega: null, cuotas: [] } as Condiciones] as const;
        }
      })
    );
    setCondiciones((c) => ({ ...c, ...Object.fromEntries(resultados) }));
  }, [items, condiciones]);

  useEffect(() => {
    if (abierto) cargarCondiciones();
  }, [abierto, cargarCondiciones]);

  // Cerrar con Escape y no mover la página de fondo
  useEffect(() => {
    if (!abierto) return;
    const alTeclear = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    window.addEventListener("keydown", alTeclear);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", alTeclear);
      document.body.style.overflow = overflow;
    };
  }, [abierto]);

  const totalContado = useMemo(() => {
    let total = 0;
    let completo = true;
    for (const i of items) {
      const c = condiciones[claveDeItem(i)];
      // se suman los precios tal como se ven (redondeados a pesos)
      if (c && c !== "cargando" && c.contado != null) total += Math.round(c.contado) * i.cantidad;
      else completo = false;
    }
    return { total, completo };
  }, [items, condiciones]);

  const urlWhatsapp = useMemo(() => {
    const lineas = items.map((i) => `• ${i.cantidad} x ${i.nombre}${i.codigo ? ` — Cód. ${i.codigo}` : ""}`);
    const extra = [
      entregaDisponible > 0 ? `Entrega inicial disponible: ${formatearPrecio(entregaDisponible)}` : null,
      preferencia ? `Prefiero pagar: ${preferencia.toLowerCase()}` : null,
    ].filter(Boolean);
    const mensaje =
      `¡Hola! Armé este combo en Outlet Hogar y quiero una cotización:\n\n${lineas.join("\n")}` +
      (extra.length ? `\n\n${extra.join("\n")}` : "");
    return `https://wa.me/${limpiarNumero(whatsappNumero)}?text=${encodeURIComponent(mensaje)}`;
  }, [items, entregaDisponible, preferencia, whatsappNumero]);

  return (
    <>
      {/* Ícono con contador */}
      <button
        type="button"
        onClick={() => setAbierto(true)}
        aria-label={`Mi combo: ${cantidadTotal} ${cantidadTotal === 1 ? "producto" : "productos"}`}
        className="relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-[#E0D2BC] bg-white text-[#3B2A1E] hover:border-[#C9994F] transition-colors flex-shrink-0"
      >
        <IconoCarrito className="w-[22px] h-[22px]" />
        {montado && cantidadTotal > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-[#C9994F] text-white text-[11px] font-bold flex items-center justify-center">
            {cantidadTotal}
          </span>
        )}
      </button>

      {/* Aviso al agregar */}
      {aviso && !abierto && (
        <div className="fixed z-[70] bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-md bg-[#0E0D0B] text-white rounded-2xl shadow-2xl px-4 py-3">
          <p className="text-sm">
            <span className="text-[#E7C47A] font-semibold">✓ Agregado a tu combo:</span>{" "}
            <span className="line-clamp-1 inline">{aviso}</span>
          </p>
          <div className="flex gap-2 mt-2.5">
            <button
              type="button"
              onClick={() => setAviso(null)}
              className="flex-1 text-sm font-semibold border border-white/30 rounded-xl py-2 hover:bg-white/10"
            >
              Seguir viendo productos
            </button>
            <button
              type="button"
              onClick={() => {
                setAviso(null);
                setAbierto(true);
              }}
              className="flex-1 text-sm font-semibold bg-[#C9994F] rounded-xl py-2 hover:bg-[#b5873f]"
            >
              Ver mi carrito
            </button>
          </div>
        </div>
      )}

      {/* Panel Mi combo: lateral en computadora, desde abajo en celular */}
      {abierto && (
        <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label="Mi combo">
          <button type="button" aria-label="Cerrar" onClick={() => setAbierto(false)} className="absolute inset-0 bg-black/40" />
          <div className="absolute bottom-0 inset-x-0 max-h-[88vh] rounded-t-3xl md:inset-y-0 md:right-0 md:left-auto md:w-[420px] md:max-h-none md:rounded-none bg-[#F7F1E8] flex flex-col shadow-2xl text-[#3B2A1E]">
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#EADBC4] bg-white rounded-t-3xl md:rounded-none">
              <div>
                <p className="text-lg font-bold leading-tight">Mi combo</p>
                <p className="text-xs text-[#5A4530]">
                  {cantidadTotal} {cantidadTotal === 1 ? "producto" : "productos"} · armalo y pedí tu cotización
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAbierto(false)}
                className="w-9 h-9 rounded-full hover:bg-[#F3EADC] text-xl leading-none"
                aria-label="Cerrar"
              >
                ×
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
              {items.length === 0 && (
                <div className="text-center py-12">
                  <IconoCarrito className="w-10 h-10 mx-auto text-[#C9994F]" />
                  <p className="font-semibold mt-2">Tu combo está vacío</p>
                  <p className="text-sm text-[#5A4530] mt-1">Tocá &quot;Agregar al carrito&quot; en los productos que te interesan.</p>
                  <button
                    type="button"
                    onClick={() => setAbierto(false)}
                    className="mt-4 text-sm font-semibold bg-[#C9994F] text-white rounded-xl px-4 py-2"
                  >
                    Ver productos
                  </button>
                </div>
              )}

              {items.map((i) => {
                const c = condiciones[claveDeItem(i)];
                return (
                  <div key={claveDeItem(i)} className="bg-white rounded-2xl border border-[#EADBC4] p-2.5 flex gap-2.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={i.foto} alt="" className="w-16 h-16 object-contain rounded-xl bg-white flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold leading-tight line-clamp-2">{i.nombre}</p>
                      {i.codigo && <p className="text-[11px] text-gray-400 font-mono">Cód. {i.codigo}</p>}
                      {c === "cargando" || !c ? (
                        <p className="text-xs text-gray-400 mt-1">Buscando precio actual…</p>
                      ) : !c.disponible ? (
                        <p className="text-xs text-amber-800 mt-1">Sin stock en este momento: consultá a tu vendedor.</p>
                      ) : c.contado == null ? (
                        <p className="text-xs text-[#5A4530] mt-1">Consultá precio y planes.</p>
                      ) : (
                        <div className="mt-1 text-xs leading-snug">
                          <p>
                            <span className="text-[#5A4530]">{c.transferencia ? "Contado efectivo" : "Contado"}</span>{" "}
                            <strong>{formatearPrecio(c.contado)}</strong>
                            {c.transferencia && (
                              <span className="text-[#5A4530]"> · transferencia {formatearPrecio(c.transferencia)}</span>
                            )}
                            {c.ingresando && <span className="ml-1 text-amber-800">· 🕒 Ingresando</span>}
                          </p>
                          {c.entrega != null && c.cuotas.length > 0 && (
                            <p className="text-[#5A4530]">
                              o entrega {formatearPrecio(c.entrega)} y{" "}
                              {c.cuotas
                                .map((q) => `${q.cantidad} ${ABREVIADO[q.modalidad] ?? q.modalidad} de ${c.exacto ? precioExacto(q.valor) : formatearPrecio(q.valor)}`)
                                .join(" · ")}
                            </p>
                          )}
                        </div>
                      )}
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center border border-[#EADBC4] rounded-full">
                          <button
                            type="button"
                            onClick={() => cambiarCantidad(i, i.cantidad - 1)}
                            className="w-8 h-8 text-lg leading-none"
                            aria-label="Restar uno"
                          >
                            −
                          </button>
                          <span className="w-6 text-center text-sm font-semibold">{i.cantidad}</span>
                          <button
                            type="button"
                            onClick={() => cambiarCantidad(i, i.cantidad + 1)}
                            className="w-8 h-8 text-lg leading-none"
                            aria-label="Sumar uno"
                          >
                            +
                          </button>
                        </div>
                        <button type="button" onClick={() => quitarDelCarrito(i)} className="text-xs text-[#A67A3A] underline">
                          Eliminar
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {items.length > 0 && (
                <div className="bg-white rounded-2xl border border-[#EADBC4] p-3 space-y-3">
                  <p className="text-xs font-bold tracking-widest text-[#A67A3A]">OPCIONAL · PARA TU COTIZACIÓN</p>
                  <label className="block">
                    <span className="text-sm font-semibold">¿Cuánto tenés para la entrega inicial?</span>
                    <input
                      inputMode="numeric"
                      placeholder="Ej: $300.000"
                      value={entregaDisponible ? formatearPrecio(entregaDisponible) : ""}
                      onChange={(e) => setEntregaDisponible(soloNumeros(e.target.value))}
                      className="mt-1 w-full border border-[#EADBC4] rounded-xl px-3 py-2 text-base outline-none focus:border-[#C9994F]"
                    />
                  </label>
                  <div>
                    <span className="text-sm font-semibold">¿Cómo preferís pagar las cuotas?</span>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {PREFERENCIAS.map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setPreferencia(preferencia === p ? "" : p)}
                          aria-pressed={preferencia === p}
                          className={`text-sm px-3 py-1.5 rounded-full border ${
                            preferencia === p ? "bg-[#C9994F] border-[#C9994F] text-white" : "bg-white border-[#EADBC4]"
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-[#EADBC4] bg-white px-4 pt-3 pb-4 space-y-2">
                {totalContado.total > 0 && (
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="text-[#5A4530]">Total de contado (referencia)</span>
                    <strong className="text-base">
                      {formatearPrecio(totalContado.total)}
                      {!totalContado.completo && " + consultar"}
                    </strong>
                  </div>
                )}
                <p className="text-[11px] text-[#5A4530]">
                  La financiación del combo la arma tu vendedor a tu medida. Esto es una consulta, no una compra.
                </p>
                <a
                  href={urlWhatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5b] text-white font-semibold py-3.5 rounded-2xl"
                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
                    <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.94.95-3.48-.22-.36a9.43 9.43 0 1 1 7.99 4.41m8.02-17.45A11.27 11.27 0 0 0 12.05.75C5.8.75.72 5.83.72 12.08c0 2 .52 3.95 1.52 5.67L.62 23.25l5.64-1.48a11.3 11.3 0 0 0 5.78 1.47h.01c6.25 0 11.33-5.08 11.33-11.33 0-3.03-1.18-5.87-3.31-8.01" />
                  </svg>
                  Cotizar mi combo por WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => setAbierto(false)}
                  className="w-full text-sm font-semibold text-[#3B2A1E] py-1.5"
                >
                  Seguir viendo productos
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
