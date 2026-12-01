# Estrellas de La Serena · fase 1

Web con reservas para un negocio ficticio (trabajo de clase). HTML, CSS y JavaScript, sin librerías.

| Quiero cambiar | Archivo |
|---|---|
| Precios, máximo de personas, días, luna llena | `js/datos.js` |
| Textos de la portada | `index.html` (inglés: `en/index.html`) |
| Textos del formulario de reserva | `js/datos.js` |
| Planes por público (parejas, jubilados…) | `con-quien.html` |
| Página de grupos | `grupos.html` (inglés: `en/groups.html`) |
| Respuestas del asistente | `js/asistente.js` |
| Colores y tipos de letra | `css/estilos.css` (arriba, en `:root`) |
| Dónde se guardan las reservas | `js/almacen.js` (`leer` y `guardar`) |
| Cálculo de la luna y la puesta de sol | `js/cielo.js` |
| Panel de Elena | `panel.html` y `js/panel.js` |

## Una reserva

`id, creada, estado, tipo, experiencia, fecha, nocheB, personas, precio, nombre, email, empresa, idioma, codigo, consentimiento, historial`

Estados: `confirmada`, `movida` (pasó a su noche B), `anulada` (por el cliente), `devuelta` (nubes sin noche B).

Se guarda en `localStorage`, en el navegador de quien reserva. Las plazas no se guardan: se cuentan al momento con las reservas activas, así que al anular se liberan solas. El pago es simulado.

Tipos de letra: Young Serif y Figtree (licencia SIL OFL).

## Qué hay en las carpetas

- `publicaciones/`: las tres publicaciones de lanzamiento.
- `redes/`: un post para redes sociales (imagen de Canva hecha con IA), cómo se vería publicado, su texto y una captura simulada de la historia.
- `anuncios/`: los ocho anuncios por público (hechos con Canva; imágenes ilustrativas hechas con IA).
