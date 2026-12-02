"use client";

// Guía rápida de ventas del panel de vendedores: 5 pasos, botones para copiar
// los mensajes al cliente y el cierre "Vos vendés…". Solo presentación:
// el copiado lo hace el panel (copiarMensaje).
import type { ReactNode } from "react";

const DORADO = "#C9994F";

// Íconos de línea en dorado (mismo trazo para todos)
function Icono({ children, className = "w-8 h-8" }: { children: ReactNode; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke={DORADO} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {children}
    </svg>
  );
}
const IconoPublicar = () => (
  <Icono>
    <path d="M3 10v4a1 1 0 0 0 1 1h2l5 4V5L6 9H4a1 1 0 0 0-1 1z" />
    <path d="M15 9.5a3.5 3.5 0 0 1 0 5" />
    <path d="M18 7l2-1.5M18.5 12H21M18 17l2 1.5" />
  </Icono>
);
const IconoStock = () => (
  <Icono>
    <path d="M3 7.5 11 4l8 3.5v8L11 19l-8-3.5z" />
    <path d="M3 7.5 11 11l8-3.5M11 11v8" />
    <circle cx="18" cy="17" r="3.2" fill="white" />
    <path d="m16.6 17 1 1 1.8-1.9" />
  </Icono>
);
const IconoDatos = () => (
  <Icono>
    <rect x="5" y="4" width="14" height="17" rx="1.5" />
    <path d="M9 3h6v3H9z" />
    <path d="m8 10 1 1 2-2M8 14.5l1 1 2-2M13 10h3M13 14.5h3" />
  </Icono>
);
const IconoCliente = () => (
  <Icono>
    <circle cx="10" cy="8" r="3.5" />
    <path d="M3.5 20a6.5 6.5 0 0 1 10.5-5.1" />
    <circle cx="17.5" cy="17.5" r="3.5" />
    <path d="M17.5 16v3M16 17.5h3" />
  </Icono>
);
const IconoVenta = () => (
  <Icono>
    <rect x="4" y="5" width="16" height="11" rx="1.5" />
    <path d="M2.5 19h19" />
    <path d="m9.5 10.5 1.8 1.8 3.4-3.6" />
  </Icono>
);
const IconoDoc = () => (
  <Icono className="w-4 h-4 flex-shrink-0">
    <path d="M7 3h7l4 4v14H7z" />
    <path d="M14 3v4h4M9.5 12h5M9.5 15.5h5" />
  </Icono>
);
const IconoEscudo = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path d="M12 2.5 4.5 5.5v6c0 4.6 3.2 8.6 7.5 10 4.3-1.4 7.5-5.4 7.5-10v-6z" fill={DORADO} />
    <path d="m8.5 12 2.4 2.4 4.6-4.8" stroke="white" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const PASOS: { titulo: string; texto: ReactNode; icono: ReactNode }[] = [
  { titulo: "Publicá", icono: <IconoPublicar />, texto: "Seleccioná hasta 10 imágenes por vez y compartilas en WhatsApp, Instagram o Facebook." },
  { titulo: "Consultá stock", icono: <IconoStock />, texto: "Enviá el nombre y código del producto al grupo de WhatsApp para confirmar disponibilidad y fecha de entrega." },
  {
    titulo: "Enviá los datos",
    icono: <IconoDatos />,
    texto: (
      <>
        <strong className="text-[#3B2A1E]">Con el stock confirmado</strong>, enviá al grupo el producto (nombre y código) y{" "}
        <strong className="text-[#3B2A1E]">los datos completos del cliente</strong>. Si no lo conocés, solicitá también la
        validación adicional.
      </>
    ),
  },
  { titulo: "Cargá al cliente", icono: <IconoCliente />, texto: "Registrá al cliente en el sistema. Si ya está registrado, utilizá su ficha existente." },
  {
    titulo: "Cargá la venta",
    icono: <IconoVenta />,
    texto: (
      <>
        Registrá el producto, código, precio final, entrega inicial y cuotas acordadas. La venta quedará{" "}
        <strong className="text-[#3B2A1E]">pendiente de aprobación</strong> por Administración.
      </>
    ),
  },
];

const SERVICIOS: { texto: string; icono: ReactNode }[] = [
  { texto: "Validación", icono: <Icono className="w-6 h-6"><path d="M12 2.5 4.5 5.5v6c0 4.6 3.2 8.6 7.5 10 4.3-1.4 7.5-5.4 7.5-10v-6z" /><path d="m8.5 12 2.4 2.4 4.6-4.8" /></Icono> },
  { texto: "Logística", icono: <Icono className="w-6 h-6"><path d="M3 7.5 12 3.5l9 4v9l-9 4-9-4z" /><path d="M3 7.5l9 4 9-4M12 11.5v9M7.5 5.5l9 4" /></Icono> },
  { texto: "Entregas", icono: <Icono className="w-6 h-6"><path d="M2.5 6h11v10h-11zM13.5 9.5h4l3 3.5v3h-7" /><circle cx="6.5" cy="17.5" r="1.8" fill="white" /><circle cx="17" cy="17.5" r="1.8" fill="white" /></Icono> },
  { texto: "Cobranzas", icono: <Icono className="w-6 h-6"><ellipse cx="12" cy="6" rx="7" ry="2.5" /><path d="M5 6v4c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6M5 10v4c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-4M5 14v4c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-4" /></Icono> },
];

function Flecha() {
  return (
    <span className="hidden md:flex items-center text-[#C9994F] font-black text-xl px-0.5 select-none" aria-hidden="true">
      »
    </span>
  );
}

export default function GuiaVentas({
  onCopiarBasicos,
  onCopiarValidacion,
}: {
  onCopiarBasicos: () => void;
  onCopiarValidacion: () => void;
}) {
  return (
    <section className="mt-3 bg-white/70 border border-[#EADBC4] rounded-2xl p-2.5 md:p-4 shadow-sm" aria-label="Cómo realizar una venta">
      {/* Encabezado de la guía */}
      <div className="flex items-center justify-between gap-3">
        <div className="hidden md:flex items-center gap-2 pr-4 border-r border-[#EADBC4]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-casa-icono.png" alt="" className="h-9 w-auto" />
          <div className="leading-none">
            <p className="text-[15px] font-extrabold text-[#3B2A1E] tracking-wide">OUTLET</p>
            <p className="text-[15px] font-extrabold text-[#C9994F] tracking-wide">HOGAR</p>
          </div>
        </div>
        <div className="flex-1 text-center md:text-left md:pl-1">
          <p className="hidden md:block text-[10px] tracking-[0.35em] text-[#5A4530]">PANEL DE VENDEDORES</p>
          <h2
            className="text-xl md:text-2xl font-extrabold text-[#0E0D0B] leading-tight inline-block border-b-2 border-[#C9994F] pb-0.5"
            style={{ fontFamily: "inherit" }}
          >
            ¿Cómo realizar una venta?
          </h2>
        </div>
        <div className="hidden sm:flex items-center gap-2 bg-[#F3EADC] border border-[#E7C47A] rounded-xl px-3 py-1.5">
          <Icono className="w-6 h-6">
            <path d="M4 20v-4M9 20v-7M14 20v-5M19 20V9" />
            <path d="m4 12 5-4 4 3 7-7M16 4h4v4" />
          </Icono>
          <p className="text-xs font-extrabold text-[#3B2A1E] leading-tight">
            5 PASOS
            <br />
            SIMPLES
          </p>
        </div>
      </div>

      {/* Pasos */}
      <ol className="mt-3 md:mt-4 flex flex-col md:flex-row md:items-stretch gap-1.5 md:gap-1">
        {PASOS.map((p, i) => {
          const destacado = i === 2;
          return (
            <li key={p.titulo} className={`contents`}>
              {i > 0 && <Flecha />}
              <div
                className={`relative flex md:flex-col items-start md:items-center gap-2 md:gap-1.5 bg-white rounded-xl md:rounded-2xl px-2.5 py-2 md:px-3 md:pt-5 md:pb-2.5 md:text-center ${
                  destacado ? "border-2 border-[#C9994F] shadow-md md:flex-[1.35]" : "border border-[#EADBC4] md:flex-1"
                }`}
              >
                {/* Número */}
                <span className="md:absolute md:-top-3 md:left-1/2 md:-translate-x-1/2 flex-shrink-0 bg-[#C9994F] text-white text-xs md:text-sm font-extrabold rounded-md md:rounded-lg px-1.5 md:px-2 py-0.5 shadow-sm">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="hidden md:block">{p.icono}</div>
                <div className="flex-1 min-w-0 md:flex md:flex-col md:items-center">
                  <p className="inline-block bg-[#F3EADC] text-[#0E0D0B] font-bold text-[13px] md:text-sm rounded-full px-2.5 md:px-3 py-0.5">{p.titulo}</p>
                  <p className="text-[11.5px] text-[#5A4530] leading-snug mt-0.5 md:mt-1">{p.texto}</p>
                  {destacado && (
                    <div className="flex flex-wrap md:justify-center gap-1 md:gap-1.5 mt-1.5 md:mt-2">
                      <button
                        onClick={onCopiarBasicos}
                        className="flex items-center gap-1 text-[10.5px] md:text-[11px] font-semibold text-[#3B2A1E] bg-[#FBF6EE] hover:bg-[#F3EADC] border border-[#E7C47A] rounded-lg px-1.5 md:px-2 py-1"
                      >
                        <IconoDoc />
                        Copiar datos básicos
                      </button>
                      <button
                        onClick={onCopiarValidacion}
                        className="flex items-center gap-1 text-[10.5px] md:text-[11px] font-semibold text-[#3B2A1E] bg-[#FBF6EE] hover:bg-[#F3EADC] border border-[#E7C47A] rounded-lg px-1.5 md:px-2 py-1"
                      >
                        <IconoDoc />
                        Copiar validación adicional
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      {/* Cierre */}
      <div className="mt-2 md:mt-3 grid grid-cols-1 md:grid-cols-[auto_1fr_auto] items-center gap-1.5 md:gap-4">
        <div className="flex items-center gap-2 bg-[#F3EADC] rounded-xl px-3 py-2">
          <IconoEscudo className="w-7 h-7 flex-shrink-0" />
          <p className="text-[12px] font-semibold text-[#3B2A1E] leading-tight">
            No confirmes la venta al cliente
            <br className="hidden md:block" /> hasta la aprobación de Administración.
          </p>
        </div>
        <p className="text-center text-[15px] md:text-lg font-extrabold text-[#0E0D0B] leading-tight md:border-l md:border-r md:border-[#EADBC4] md:px-4">
          <span className="text-[#C9994F]">Vos vendés.</span> Nosotros nos encargamos del resto.
        </p>
        <div className="grid grid-cols-4 gap-1 md:gap-3">
          {SERVICIOS.map((s) => (
            <div key={s.texto} className="flex flex-col items-center gap-0.5">
              {s.icono}
              <span className="text-[10.5px] font-semibold text-[#3B2A1E]">{s.texto}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
