# Outlet Hogar — reglas del proyecto

## REGLA 1: "Viena" nunca se ve en la tienda

El proveedor (Viena Muebles) no puede aparecer en nada que vea un cliente: ni el logo en las fotos, ni el nombre en textos, ni sus URLs. Solo el panel `/admin` puede mostrarlo (es de uso interno).

**Fotos**
- Toda foto del proveedor (y toda foto vieja de `/public/imagenes`) que llega al público pasa por `/api/imagen`, que usa `lib/fotoEstudio.ts`: si la foto se puede limpiar con seguridad, el producto va sobre fondo blanco con el logo **borrado**; si no, `aplicarSello` de `lib/selloViena.ts` tapa el logo con el sello de Outlet Hogar. Nunca mostrar una URL de `vienamuebles.com` directo en el frontend (tampoco en historias, modales, combos ni secciones nuevas).
- Controles que no se sacan: `aplicarSello` vuelve a buscar el logo en la foto sellada y, si todavía aparece, tapa también ese rincón; `fotoEstudio` descarta la foto de estudio (y usa el sello) si quedan colores del logo en su rincón, si el logo toca el producto o si la foto terminada todavía muestra el logo.
- Si se toca la detección del logo (`lib/selloViena.ts`), hay que:
  1. comparar el detector viejo y el nuevo sobre todas las fotos de la tienda y revisar a ojo cada foto que cambie;
  2. correr `npm run auditar-viena` y que termine en ✅.

**Textos**
- Nombres, descripciones (también las generadas con IA), títulos y metadatos no pueden decir "Viena".

**Control**
- `npm run auditar-viena` revisa todos los productos visibles (fotos del proveedor y fotos viejas, tal como las publica la tienda, fotos subidas a la base y textos) y termina con error si encuentra Viena en algún lado. Correrlo después de cualquier cambio en fotos, sello, sincronización o textos de productos.
- Las fotos subidas (`/subidas`: Photoroom, galería del proveedor, fábrica, admin) se publican tal cual. La auditoría busca restos del logo en toda la foto (`lib/rastroViena.ts`); como los productos de colores también se marcan, cada foto marcada se mira a ojo y, si no tiene el logo, se anota con `npm run auditar-viena -- --revisadas id1,id2` (queda en `scripts/viena-revisadas.json` con la huella de la foto; si la foto cambia, hay que volver a mirarla). Nunca anotar una foto sin haberla mirado.
- Antes de mandar fotos a una IA que completa productos, no tapar el logo con un recuadro blanco: le borra un pedazo al producto. Revisar cada resultado a ojo: la IA a veces deja restos del logo que los detectores no ven.

## Fotos propias de los productos

- Una foto propia (`/subidas/...` o `/imagenes/...`) nunca se reemplaza sola: la sincronización la conserva aunque el producto se quede sin stock y vuelva, y aunque el proveedor cambie su foto, su dirección o su nombre (se reconoce por código de artículo).

## Otras reglas

- No mostrar costos ni ganancias en nada que llegue al navegador del cliente (por ejemplo `lib/data/iphonesUsados.ts` y `lib/data/androidNuevos.ts` solo tienen precios de venta).
