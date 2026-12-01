# Outlet Hogar — reglas del proyecto

## REGLA 1: "Viena" nunca se ve en la tienda

El proveedor (Viena Muebles) no puede aparecer en nada que vea un cliente: ni el logo en las fotos, ni el nombre en textos, ni sus URLs. Solo el panel `/admin` puede mostrarlo (es de uso interno).

**Fotos**
- Toda foto del proveedor que llega al público pasa por `/api/imagen`, que usa `aplicarSello` de `lib/selloViena.ts` para tapar el logo con el sello de Outlet Hogar. Nunca mostrar una URL de `vienamuebles.com` directo en el frontend (tampoco en historias, modales, combos ni secciones nuevas).
- `aplicarSello` tiene un control final: después de sellar vuelve a buscar el logo en la foto sellada y, si todavía aparece, tapa también ese rincón. No sacar ese control.
- Si se toca la detección del logo (`lib/selloViena.ts`), hay que:
  1. comparar el detector viejo y el nuevo sobre todas las fotos de la tienda y revisar a ojo cada foto que cambie;
  2. correr `npm run auditar-viena` y que termine en ✅.

**Textos**
- Nombres, descripciones (también las generadas con IA), títulos y metadatos no pueden decir "Viena".

**Control**
- `npm run auditar-viena` revisa todos los productos visibles (fotos selladas y textos) y termina con error si encuentra Viena en algún lado. Correrlo después de cualquier cambio en fotos, sello, sincronización o textos de productos.

## Otras reglas

- No mostrar costos ni ganancias en nada que llegue al navegador del cliente (por ejemplo `lib/data/iphonesUsados.ts` y `lib/data/androidNuevos.ts` solo tienen precios de venta).
