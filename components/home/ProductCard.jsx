"use client";
import styles from "./ProductCard.module.css";
import BotonAgregar from "@/components/carrito/BotonAgregar";

const WA_DEFAULT = "5403401642045";

function fmt(n) {
  return Math.round(n).toLocaleString("es-AR");
}

export default function ProductCard({ product, whatsappNumero = WA_DEFAULT }) {
  const WA = whatsappNumero;
  const { nombre, codigo, precio_contado, precio_financiado, precio_cuota, cuotas, imagen_url, entrega_inicial } = product;
  const waMsg = encodeURIComponent(`Hola, me interesa: ${nombre}${codigo ? ` (Cód. ${codigo})` : ""}`);
  const descuento = precio_financiado > precio_contado
    ? Math.round(((precio_financiado - precio_contado) / precio_financiado) * 100)
    : 0;
  const imgSrc = `/api/imagen?v=17&url=${encodeURIComponent((imagen_url || "").split("?")[0])}`;

  return (
    <a
      href={`https://wa.me/${WA}?text=${waMsg}`}
      target="_blank"
      rel="noopener noreferrer"
      className={styles.card}
    >
      <div className={styles.imgWrap}>
        {descuento > 0 && <span className={styles.disc}>{descuento}% OFF</span>}
        <img
          src={imgSrc}
          alt={nombre}
          className={styles.img}
          loading="lazy"
          onError={(e) => { e.currentTarget.style.opacity = "0"; }}
        />
        <div className={styles.imgMask} />
        {/* Agregar al carrito sin abrir WhatsApp (la tarjeta entera es el link) */}
        {product.id != null && (
          <BotonAgregar
            variante="chico"
            className="absolute bottom-2 right-2 z-[2]"
            item={{ tipo: "producto", ref: String(product.id), nombre, foto: imgSrc, codigo: codigo ?? null }}
          />
        )}
      </div>
      <div className={styles.body}>
        <p className={styles.name}>{nombre}</p>
        {codigo && <span className={styles.codigo}>Cód. {codigo}</span>}
        {precio_financiado > precio_contado && (
          <span className={styles.oldPrice}>${fmt(precio_financiado)}</span>
        )}
        <span className={styles.price}>${fmt(precio_contado)}</span>
        <span className={styles.cuota}>Hasta {cuotas} cuotas sin interés</span>
        {entrega_inicial > 0 && (
          <span className={styles.entrega}>Entrega: ${fmt(entrega_inicial)}</span>
        )}
      </div>
    </a>
  );
}
