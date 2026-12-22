# V26 a V28: portada sencilla, coherencia visual y movimiento

Copia de los archivos cambiados en el tema sin publicar 206312276351. El tema es la fuente de verdad.

- `tema/`: archivos del tema. Falta `config/settings_data.json` a propósito: contiene datos de contacto.
- `pruebas/`: recorridos con Playwright y `panel300.py`, una lista de comprobación con 300 perfiles simulados. No son opiniones de clientes.

Piezas nuevas: `sections/kohi-senses.liquid`, `snippets/kohi-title.liquid` (`*texto*` pasa a cursiva), `assets/kohi-motion.js` y `assets/kohi-motion.css`. El movimiento solo actúa con `html[data-kc-motion=play]`; sin él, todo el contenido se ve.

Shopify rechaza sin avisar una sección cuyo nombre pase de 25 caracteres. Comprobar siempre `checksumMd5` después de subir.
