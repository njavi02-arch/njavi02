# Coordinación entre agentes

**Atención:** el tema 206312276351 «KOHI · Compra de prueba V48» es el PUBLICADO desde el 22/12/2026, 13:12 UTC, con autorización de Javi. La versión anterior, 206214398335, queda guardada sin publicar para volver atrás. Todo cambio en el tema publicado lo ven los clientes: trabajar en una copia y pedir permiso antes de publicar. La cesta de prueba solo aparece con el enlace de vista previa. Este repositorio guarda copias, pruebas y decisiones.

| Zona | Quién la lleva | Última subida |
|---|---|---|
| Cesta, regalos, campaña, ediciones digitales, menú y catálogo del tema | Claude, rama `claude/kohi-v30-cesta-club` | 22/12/2026, V28 (posterior a V48) |
| Fichas de producto, comparativa de mercado | GPT Astra, cuando Javi se lo pida | Sin registro aquí |

Antes de escribir un archivo del tema: leer su `checksumMd5` y su `updatedAt`. Si no coincide con la copia más reciente (`kohi-v28/tema`, después `kohi-v48/tema`, `kohi-v46/tema`, `kohi-v43/tema` y `kohi-v40/tema`), otro agente lo ha cambiado y hay que integrar, no sobrescribir.

- No tocar MAIN 206212694399 ni la copia de seguridad 206214463871.
- Precios: el PVP del formato de 30 g pasó de 12,90 € a 12,00 € el 22/12 a las 08:53. Shopify no registra quién lo hizo. No se ha revertido.
- Descuentos y existencias: nada creado ni modificado. Los borradores están en `kohi-v40/descuentos` y `kohi-v40/inventario`.
- V43: la tienda de prueba vive en `/?view=kc-tienda` (`sections/kohi-prueba.liquid`). No usa la cesta de Shopify y no se imprime en el tema publicado. El catálogo se regenera con `kohi-v43/datos/datos.py`.
- V43: Javi fijó Matcha Premium en 32,90 € (250 g), 49,90 € (500 g) y 79,90 € (1 kg). Ya está en Shopify, en borrador.
- V43: estrategia «Solo regalos». RITUAL apagado. Regalos apagados hasta tener contenido y entrega.
- Tras subir `settings_data.json` hay que releerlo: Shopify redondea los ajustes de tipo `number` a un decimal.
- V44: el catálogo público y la tienda de prueba comparten datos (`snippets/kohi-prueba-datos.liquid`). Se regeneran con `kohi-v46/datos/datos.py`.
- V46: fotos `kohi-v46-*.webp` y tres vídeos `kohi-v46-*.mp4` en los archivos de Shopify. Un vídeo por página: portada tras los destacados, Nuestra Historia y Ritual Club. Los vídeos anteriores siguen en Shopify.
- V46: las latas generadas no son envases reales. No usarlas como foto de producto ni enseñar textos de procedencia o de grado.
- V46: la copia de `settings_data.json` va sin los datos de contacto. No subirla al tema tal cual; partir siempre de la que tiene Shopify.
- V48: la cesta DEMO se imprime una vez desde `layout/theme.liquid`, solo en sesiones de vista previa o en el editor. Las páginas marcan su sitio con `data-kt-mount` (`tienda`, `premium`, `destacados`) y lo que sustituyen con `data-kt-native`. El icono de la cesta abre la DEMO.
- V28 (encargo posterior a V48): copia en `kohi-v28`. Publicado con autorización de Javi. Copia de seguridad previa: tema 206315127167.
- Dos descuentos automáticos de regalo creados en Shopify y desactivados. No activarlos hasta que los regalos se puedan entregar.
- Este repositorio es público: no guardar aquí costes, inventario ni documentos de proveedores.
