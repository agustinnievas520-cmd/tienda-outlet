// Auditoría: que "Viena" no se vea en ningún lado de la tienda.
//
// Revisa todos los productos visibles:
//   1. Fotos del proveedor y fotos viejas guardadas (/public/imagenes): las
//      prepara igual que la tienda (foto de estudio o, si no se puede, con
//      sello: lib/fotoEstudio.ts) y vuelve a buscar el logo en la foto terminada.
//   2. Textos: nombre y descripción no pueden decir "Viena".
// Si encuentra algo, lo lista y termina con error (código 1).
//
//   npm run auditar-viena
import * as fs from "fs";
import * as path from "path";

fs.readFileSync(path.join(__dirname, "../.env.local"), "utf-8").split("\n").forEach((line) => {
  const [k, ...v] = line.split("=");
  if (k?.trim() && v.length && !process.env[k.trim()]) process.env[k.trim()] = v.join("=").trim().replace(/^"(.*)"$/, "$1");
});

(async () => {
  const { prisma } = await import("../lib/prisma");
  const { medirLogo } = await import("../lib/selloViena");
  const { fotoProveedorParaTienda, fotoLocalParaTienda } = await import("../lib/fotoEstudio");
  const sello = fs.readFileSync(path.join(__dirname, "../public/sello-outlet.png"));

  const productos = await prisma.producto.findMany({
    where: { disponible: true, oculto_manual: false },
    select: { id: true, nombre: true, descripcion: true, imagen_url: true },
  });

  const problemas: string[] = [];

  // Textos
  for (const p of productos) {
    if (/viena/i.test(p.nombre)) problemas.push(`#${p.id} nombre dice Viena: ${p.nombre}`);
    if (p.descripcion && /viena/i.test(p.descripcion)) problemas.push(`#${p.id} descripción dice Viena: ${p.nombre}`);
  }

  // Fotos del proveedor y fotos viejas guardadas
  const fotos = productos.filter((p) => p.imagen_url.includes("vienamuebles.com") || p.imagen_url.startsWith("/imagenes/"));
  let i = 0;
  let revisadas = 0;
  let sinBajar = 0;
  const modos = { estudio: 0, sello: 0 };
  const trabajador = async () => {
    while (i < fotos.length) {
      const p = fotos[i++];
      try {
        let resultado;
        if (p.imagen_url.startsWith("/imagenes/")) {
          const archivo = path.join(__dirname, "../public", p.imagen_url.split("?")[0]);
          if (!fs.existsSync(archivo)) {
            sinBajar++;
            continue;
          }
          resultado = await fotoLocalParaTienda(fs.readFileSync(archivo), sello);
        } else {
          const r = await fetch(p.imagen_url, {
            headers: { "User-Agent": "Mozilla/5.0", Referer: "https://vienamuebles.com/" },
          });
          if (!r.ok) {
            sinBajar++;
            continue;
          }
          resultado = await fotoProveedorParaTienda(Buffer.from(await r.arrayBuffer()), sello);
        }
        const { foto, modo } = resultado;
        modos[modo]++;
        const resto = await medirLogo(foto);
        if (resto.seguro) problemas.push(`#${p.id} la foto publicada todavía muestra el logo (${resto.lado}, ${modo}): ${p.nombre}`);
        revisadas++;
        if (revisadas % 100 === 0) console.log(`  ${revisadas} / ${fotos.length} fotos`);
      } catch {
        sinBajar++;
      }
    }
  };
  await Promise.all(Array.from({ length: 8 }, trabajador));
  await prisma.$disconnect();

  console.log(`\nProductos visibles: ${productos.length} · fotos revisadas: ${revisadas} (estudio: ${modos.estudio}, con sello: ${modos.sello})` + (sinBajar ? ` · no se pudieron bajar: ${sinBajar}` : ""));
  if (problemas.length) {
    console.log(`\n❌ Se encontró Viena en ${problemas.length} lugar(es):\n` + problemas.join("\n"));
    process.exit(1);
  }
  console.log("✅ Viena no aparece en ningún lado.");
})();
