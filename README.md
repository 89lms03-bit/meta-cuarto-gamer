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

En el navegador (`localStorage`) y, si la app está conectada, también en una hoja privada de Google
Sheets. Este repositorio no contiene datos ni la clave de conexión.

### Conectar con Google Sheets

1. En la hoja: **Extensiones → Apps Script** y pega `google-apps-script.gs`.
2. Ejecuta `preparar` una vez y autoriza el acceso a esa hoja.
3. En la pestaña Resumen, escribe una clave en la celda **Clave de la app**. Se puede cambiar cuando quieras.
4. **Implementar → Nueva implementación → Aplicación web**, ejecutada como tú y con acceso para
   cualquier usuario. Sin la clave, el servicio no entrega ni recibe nada.
5. Abre la app una vez en cada equipo con `#c=ID_DE_IMPLEMENTACION` al final de la dirección y
   escribe la clave. No publiques ese enlace: es la mitad de la protección.

Cada cambio se envía solo. Sin internet, queda guardado y se envía después. Entre equipos conectados,
para cada registro gana el cambio más reciente.
