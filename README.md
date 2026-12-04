# Rincón de Buenas Vibras — Página web para dar ánimos

Una página web interactiva, cálida y responsiva hecha con HTML, CSS y JavaScript puro, lista para subir a **GitHub** y publicar gratis con **GitHub Pages**.

## Estructura de carpetas

```text
animo-especial/
├── index.html          # Estructura principal de la página
├── README.md           # Esta guía de uso
├── assets/
│   └── hero-te.jpg     # Ilustración principal
├── css/
│   └── styles.css      # Estilos, colores cálidos y diseño responsivo
└── js/
    └── app.js          # Lógica interactiva (abrazos, frasco, cupones, calma)
```

## Cómo personalizarla antes de subirla

1. Puedes abrir `index.html` en tu navegador y usar el botón **Personalizar** arriba a la derecha para probar cómo se ve con su nombre.
2. Para que el nombre quede fijo para cualquier persona que abra tu enlace de GitHub, abre `js/app.js` y cambia estas dos líneas al inicio del objeto `state`:
   - `recipientName: "persona especial"` → pon su nombre o apodo.
   - `senderName: "quien te quiere mucho"` → pon tu nombre.
3. También puedes editar los mensajes de `DEFAULT_NOTES` o los `DEFAULT_COUPONS` dentro de `js/app.js`.

## Cómo subirla a GitHub y publicarla con GitHub Pages

1. Crea un repositorio nuevo en [github.com](https://github.com) (por ejemplo, `animo-especial`) y déjalo **Público**.
2. Sube **todo el contenido** de esta carpeta (`index.html`, `README.md`, `assets/`, `css/`, `js/`) a la rama `main`.
3. En tu repositorio, ve a **Settings** → **Pages**.
4. En **Source**, selecciona **Deploy from a branch**, elige la rama `main` y la carpeta `/ (root)`, y haz clic en **Save**.
5. En 1–2 minutos GitHub te dará tu enlace (`https://tu-usuario.github.io/animo-especial/`) para enviárselo por mensaje.
