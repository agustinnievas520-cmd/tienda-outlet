// Auditoría: que "Viena" no se vea en ningún lado de la tienda.
//
// Revisa todos los productos visibles:
//   1. Fotos del proveedor y fotos viejas guardadas (/public/imagenes): las
//      prepara igual que la tienda (foto de estudio o, si no se puede, con
//      sello: lib/fotoEstudio.ts) y vuelve a buscar el logo en la foto terminada.
//   2. Fotos subidas a la base (/subidas: las de Photoroom, galería del proveedor,
//      fábrica o el admin): busca restos del logo en TODA la foto
//      (lib/rastroViena.ts). Como los productos de colores también pueden
//      marcarse, una foto marcada tiene que revisarse a ojo; las ya revisadas
//      quedan anotadas en scripts/viena-revisadas.json con la huella de la foto,
//      así que si la foto cambia hay que volver a revisarla.
//   3. Textos: nombre y descripción no pueden decir "Viena".
// Si encuentra algo, lo lista y termina con error (código 1).
//
//   npm run auditar-viena
//   npm run auditar-viena -- --revisadas 123,456   (anota esas fotos como revisadas a ojo, sin logo)
import * as fs from "fs";
import * as path from "path";
import { createHash } from "crypto";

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

  // Fotos subidas a la base: se publican tal cual, así que se busca el logo en toda la foto.
  const { buscarRastroLogo } = await import("../lib/rastroViena");
  const archivoRevisadas = path.join(__dirname, "viena-revisadas.json");
  const revisadasAOjo: Record<string, string> = fs.existsSync(archivoRevisadas) ? JSON.parse(fs.readFileSync(archivoRevisadas, "utf-8")) : {};
  const huella = (b: Buffer) => createHash("sha1").update(b).digest("hex");
  const iArg = process.argv.indexOf("--revisadas");
  const anotar = new Set(iArg > 0 ? (process.argv[iArg + 1] || "").split(",").map(Number).filter(Boolean) : []);
  const conSubida = productos.filter((p) => p.imagen_url.startsWith("/subidas/"));
  const subidas = await prisma.fotoSubida.findMany({ where: { productoId: { in: conSubida.map((p) => p.id) } }, select: { productoId: true, datos: true } });
  let marcadas = 0;
  for (const p of conSubida) {
    const f = subidas.find((s) => s.productoId === p.id);
    if (!f) {
      problemas.push(`#${p.id} la foto subida no está en la base: ${p.nombre}`);
      continue;
    }
    const buf = Buffer.from(f.datos);
    const r = await buscarRastroLogo(buf);
    if (!r.sospechosa) continue;
    marcadas++;
    const h = huella(buf);
    if (anotar.has(p.id)) revisadasAOjo[p.id] = h;
    if (revisadasAOjo[p.id] === h) continue;
    problemas.push(`#${p.id} foto subida para revisar a ojo (${r.motivo}): ${p.nombre}`);
  }
  if (anotar.size) fs.writeFileSync(archivoRevisadas, JSON.stringify(revisadasAOjo, null, 1) + "\n");
  await prisma.$disconnect();

  console.log(`\nProductos visibles: ${productos.length} · fotos revisadas: ${revisadas} (estudio: ${modos.estudio}, con sello: ${modos.sello})` + (sinBajar ? ` · no se pudieron bajar: ${sinBajar}` : ""));
  console.log(`Fotos subidas: ${subidas.length} · marcadas para mirar: ${marcadas} (ya revisadas a ojo: ${marcadas - problemas.filter((x) => x.includes("revisar a ojo")).length})`);
  if (problemas.length) {
    console.log(`\n❌ Se encontró Viena en ${problemas.length} lugar(es):\n` + problemas.join("\n"));
    process.exit(1);
  }
  console.log("✅ Viena no aparece en ningún lado.");
})();
