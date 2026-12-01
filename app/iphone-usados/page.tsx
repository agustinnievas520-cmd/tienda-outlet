import type { Metadata } from "next";
import { GARANTIA_DIAS, IPHONES_USADOS } from "@/lib/data/iphonesUsados";
import AppleUsados from "@/components/AppleUsados";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "iPhone Usados con garantía y financiación — Outlet Hogar",
  description: `iPhone 13, 14, 15, 16 y 17 usados con garantía. Financiación en 4 meses solo con DNI.`,
};

export default async function IphoneUsadosPage({ searchParams }: { searchParams: Promise<{ v?: string }> }) {
  const { v } = await searchParams;
  return (
    <AppleUsados
      equipos={IPHONES_USADOS}
      titulo="iPhone Usados"
      usado
      vQuery={v}
      descripcion={
        <>
          Equipos seleccionados con <strong className="text-[#3B2A1E]">{GARANTIA_DIAS} días de garantía</strong> (o garantía
          oficial, según el equipo). Pagalos de contado o con una entrega inicial y el resto en{" "}
          <strong className="text-[#3B2A1E]">4 meses</strong>: semanal, quincenal o mensual,{" "}
          <strong className="text-[#3B2A1E]">solo con DNI</strong>.
        </>
      }
    />
  );
}
