// Busca restos del logo del proveedor en CUALQUIER parte de una foto ya terminada
// (no solo en el rincón exacto, como medirLogo de lib/selloViena.ts).
//
// El logo junta letras rojo carmín con un techito y una frase azul marino. Se recorre
// la foto con una ventana chica y se marca si:
//   1. en algún lugar aparecen el rojo y el azul del logo juntos, o
//   2. hay una mancha azul marino en un rincón de abajo, que es donde va el logo
//      (a veces la IA borra las letras y deja solo el techito azul).
// Productos de colores (juguetes, pantallas, luces) también pueden marcarse: por eso
// la auditoría pide revisar a ojo cada foto marcada y anota las que ya se revisaron.
import sharp from "sharp";
import { esAzulViena, esRojoViena } from "./selloViena";

const N = 400; // la foto se analiza achicada a 400 x 400
const V = 40; // ventana de 40 x 40
const PASO = 8;
const UMBRAL_MEZCLA = 6; // mínimo de píxeles rojos Y azules juntos
const UMBRAL_AZUL_RINCON = 40; // mínimo de píxeles azules en un rincón de abajo

export interface Rastro {
  sospechosa: boolean;
  motivo: string;
}

export async function buscarRastroLogo(buf: Buffer): Promise<Rastro> {
  const { data } = await sharp(buf).flatten({ background: "#ffffff" }).removeAlpha()
    .resize(N, N, { fit: "fill" }).raw().toBuffer({ resolveWithObject: true });
  // Sumas acumuladas de rojos y azules para contar cada ventana rápido.
  const W = N + 1;
  const sr = new Int32Array(W * W), sa = new Int32Array(W * W);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const k = (y * N + x) * 3;
      const r = data[k], g = data[k + 1], b = data[k + 2];
      const i = (y + 1) * W + (x + 1);
      sr[i] = (esRojoViena(r, g, b) ? 1 : 0) + sr[i - 1] + sr[i - W] - sr[i - W - 1];
      sa[i] = (esAzulViena(r, g, b) ? 1 : 0) + sa[i - 1] + sa[i - W] - sa[i - W - 1];
    }
  }
  const suma = (s: Int32Array, x: number, y: number) => s[(y + V) * W + x + V] - s[y * W + x + V] - s[(y + V) * W + x] + s[y * W + x];
  for (let y = 0; y + V <= N; y += PASO) {
    for (let x = 0; x + V <= N; x += PASO) {
      const rojos = suma(sr, x, y), azules = suma(sa, x, y);
      if (Math.min(rojos, azules) >= UMBRAL_MEZCLA) return { sospechosa: true, motivo: `rojo y azul del logo juntos (${rojos}/${azules})` };
      const rincon = y >= N * 0.6 && (x + V <= N * 0.3 || x >= N * 0.7);
      if (rincon && azules >= UMBRAL_AZUL_RINCON) return { sospechosa: true, motivo: `mancha azul en un rincón de abajo (${azules})` };
    }
  }
  return { sospechosa: false, motivo: "" };
}
