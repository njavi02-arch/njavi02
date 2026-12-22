# Coordinación entre agentes

La tienda (tema 206214398335, sin publicar) es la fuente de verdad. Este repositorio guarda copias, pruebas y decisiones.

| Zona | Quién la lleva | Última subida |
|---|---|---|
| Cesta, regalos, campaña, ediciones digitales, menú y catálogo del tema | Claude, rama `claude/kohi-v30-cesta-club` | 22/12/2026, V43 |
| Fichas de producto, comparativa de mercado | GPT Astra, cuando Javi se lo pida | Sin registro aquí |

Antes de escribir un archivo del tema: leer su `checksumMd5` y su `updatedAt`. Si no coincide con la copia más reciente (`kohi-v43/tema` y, si no está ahí, `kohi-v40/tema`), otro agente lo ha cambiado y hay que integrar, no sobrescribir.

- No tocar MAIN 206212694399 ni la copia de seguridad 206214463871.
- Precios: el PVP del formato de 30 g pasó de 12,90 € a 12,00 € el 22/12 a las 08:53. Shopify no registra quién lo hizo. No se ha revertido.
- Descuentos y existencias: nada creado ni modificado. Los borradores están en `kohi-v40/descuentos` y `kohi-v40/inventario`.
- V43: la tienda de prueba vive en `/?view=kc-tienda` (`sections/kohi-prueba.liquid`). No usa la cesta de Shopify y no se imprime en el tema publicado. El catálogo se regenera con `kohi-v43/datos/datos.py`.
- V43: Javi fijó Matcha Premium en 32,90 € (250 g), 49,90 € (500 g) y 79,90 € (1 kg). Ya está en Shopify, en borrador.
- V43: estrategia «Solo regalos». RITUAL apagado. Regalos apagados hasta tener contenido y entrega.
- Tras subir `settings_data.json` hay que releerlo: Shopify redondea los ajustes de tipo `number` a un decimal.
