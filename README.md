# Mi cuarto y mi PC gamer

App web para planear una meta de ahorro: remodelar la habitación y comprar un PC gamer.

- Dos listas de compras (PC gamer y Habitación) con precio por ítem, subtotal y total.
- Registro de ahorros con fecha y nota.
- Cálculo de cuánto falta. El dibujo del cuarto se colorea según el avance.
- Al marcar algo como comprado, se descuenta del dinero disponible.
- Copia de seguridad en archivo `.json` para descargar y cargar.

## Cómo se usa

Es un solo archivo, `index.html`, sin instalación. Se abre en el navegador o se publica con GitHub Pages:
**Settings → Pages → Deploy from a branch → `main` / `(root)` → Save**.

## Dónde quedan los datos

En el navegador de cada equipo (`localStorage`), no en este repositorio. No se sincronizan entre
equipos: para pasarlos de uno a otro, usa **Descargar copia** y **Cargar copia**. Si se borran los
datos del navegador, se pierden, así que conviene descargar una copia de vez en cuando.

Los datos con los que arranca la app están en la función `inicial()` de `index.html`.
