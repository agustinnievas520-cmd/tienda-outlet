import type { Metadata } from "next";
import { GARANTIA_DIAS, IPAD_Y_WATCH } from "@/lib/data/iphonesUsados";
import AppleUsados from "@/components/AppleUsados";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "iPad y Apple Watch con garantía y financiación — Outlet Hogar",
  description: `iPad y Apple Watch con ${GARANTIA_DIAS} días de garantía. Financiación en 4 meses solo con DNI.`,
};

export default async function IpadYAppleWatchPage({ searchParams }: { searchParams: Promise<{ v?: string }> }) {
  const { v } = await searchParams;
  return (
    <AppleUsados
      equipos={IPAD_Y_WATCH}
      titulo="iPad y Apple Watch"
      usado={false}
      vQuery={v}
      descripcion={
        <>
          iPad y Apple Watch con <strong className="text-[#3B2A1E]">{GARANTIA_DIAS} días de garantía</strong>. Pagalos de
          contado o con una entrega inicial y el resto en <strong className="text-[#3B2A1E]">4 meses</strong>: semanal,
          quincenal o mensual, <strong className="text-[#3B2A1E]">solo con DNI</strong>.
        </>
      }
    />
  );
}
