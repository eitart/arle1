# Arle · Formulario de cita en pixel art

Aplicación web en React + Vite con una escena animada en pixel art de una chica motoquera con lentes conduciendo por una ciudad con la Torre 4000 y el Illimani de fondo, y un formulario interactivo que se abre al presionar **"No me abras"**.

## Desarrollo local

```bash
cd arle-1
npm install
npm run dev
```

Compilación de producción y vista previa local:

```bash
npm run build
npm run preview
```

## Desplegar en Render

### Opción A: Static Site manual (recomendada)
1. En Render, elige **New → Static Site** y conecta el repositorio `eitart/Arle`, rama `main`.
2. Configura:
   - **Root Directory:** `arle-1`
   - **Build Command:** `npm ci && npm run build`
   - **Publish Directory:** `dist`
3. En **Environment**, agrega `NODE_VERSION` = `20`.
4. En **Redirects/Rewrites**, agrega una regla **Rewrite**: `/*` → `/index.html`.

### Opción B: Blueprint (`arle-1/render.yaml`)
Este directorio incluye [`render.yaml`](./render.yaml) ya configurado con `rootDir: arle-1`.
1. En Render, elige **New → Blueprint** y conecta tu repositorio.
2. En **Blueprint Path**, indica `arle-1/render.yaml`.

## Recibir notificaciones cuando Arle confirme la cita

El formulario guarda un respaldo en `localStorage` y además envía notificaciones instantáneas al momento en que Arle presione **"Confirmar cita :)"**.

### Notificaciones push gratis al celular con `ntfy` (recomendado)
1. Instala la app gratuita **ntfy** en tu celular (iOS o Android).
2. Toca **"+"** y suscríbete a un tema (*topic*) largo y difícil de adivinar (por ejemplo: `arle-cita-9f3k2x8m`) en el servidor `ntfy.sh`.
3. En Render, ve a tu servicio → **Environment** y agrega la variable:
   - `VITE_NTFY_URL` = `https://ntfy.sh/<tu-tema>`
4. Ve a **Manual Deploy → Clear build cache & deploy**. *(Importante: Vite incrusta las variables `VITE_*` durante el build, así que cada vez que agregues o cambies una variable debes volver a desplegar).*
5. Prueba desde tu terminal que tu celular recibe el mensaje:
   ```bash
   curl -d "prueba" https://ntfy.sh/<tu-tema>
   ```
6. Abre la página publicada, llena el formulario y confirma para verificar que llega la cita completa.

### Alternativas opcionales (puedes activar varias a la vez)
- **Correo electrónico (Formspree):** crea un formulario en [formspree.io](https://formspree.io) y agrega `VITE_FORMSPREE_URL` = `https://formspree.io/f/<tu_id>`.
- **Discord:** crea un Webhook en tu canal privado y agrega `VITE_DISCORD_WEBHOOK_URL` = `https://discord.com/api/webhooks/...`.
- **Webhook JSON propio:** agrega `VITE_WEBHOOK_URL` = `https://tu-endpoint.com/webhook`.

> **Nota de seguridad:** Las variables `VITE_*` quedan visibles dentro del JS público compilado en el navegador. Usa un nombre de tema largo y difícil de adivinar en `ntfy` y no guardes llaves o tokens secretos en estas variables.
# arle1
