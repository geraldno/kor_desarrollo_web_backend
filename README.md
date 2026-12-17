# Archivo personal: tienda y archivo de ropa

Proyecto de **Desarrollo WEB Backend**: página web de una marca de ropa personal (Kor) con un archivo de prendas, colecciones, carrito de compras y un panel de administración.
Frontend en React + TypeScript (Vite), backend en NestJS + TypeORM y base de datos MySQL (XAMPP / phpMyAdmin). Los precios están en bolivianos (Bs).

## Qué incluye

- **Archivo** de prendas con foto, segunda foto al pasar el mouse, filtro por categoría (Jort, Thermal, Bottoms) y página propia de cada prenda con carrusel de fotos.
- **Colecciones**: menú desplegable, página de cada colección y banner automático en la portada (cambia cada 4 segundos; al hacer clic abre la colección).
- **Buscador** por nombre de prenda o de colección.
- **Carrito** con panel lateral, control de stock y página de pago (el cobro es simulado: solo se registra el pedido).
- **Administrador**: crear, editar, ocultar y restaurar prendas y colecciones (con fotos), ver el Panel de estadísticas, descargar el reporte en PDF y revisar el log de accesos.
- **Seguridad**: contraseñas con bcrypt, JWT, roles, reCAPTCHA de Google, bloqueo tras 3 intentos y recuperación de contraseña por correo.

- `kor/` frontend
- `kor-backend/` API REST
- `docker-compose.yml` y `k8s/` para Docker y Kubernetes
- `scripts/enviar-telegram.mjs` envía el enlace de GitHub a Telegram

## Ejecutarlo en desarrollo

1. Enciende MySQL en XAMPP y crea la base `kor_db` en phpMyAdmin.
2. En `kor-backend/` copia `.env.example` como `.env` y completa los valores (al menos `JWT_SECRET` y `ADMIN_EMAIL`). Para el reCAPTCHA de Google pon `RECAPTCHA_SECRET` ahí y, en `kor/.env`, `VITE_API_URL` y `VITE_RECAPTCHA_SITE_KEY` (sin esas claves se usa un CAPTCHA de imagen propio). Los `.env` no se suben a GitHub.
3. Backend: `cd kor-backend && npm install && npm run start:dev`. La API queda en http://localhost:3000 y su documentación en http://localhost:3000/api/docs
4. Frontend: `cd kor && npm install && npm run dev`, en http://localhost:5173
5. Crea una cuenta con el correo que pusiste en `ADMIN_EMAIL`: esa cuenta es administradora (ve Vender y Panel). Las demás son clientes.

Las tablas (`prendas`, `colecciones`, `usuarios`, `pedidos`, `pedido_items`, `logs_acceso`) se crean solas al arrancar el backend. Las fotos que sube el administrador se guardan en `kor-backend/uploads/` (no se suben a GitHub).

Para crear una colección: entra como administrador, abre Colecciones → "Administrar colecciones", pon el nombre y un banner horizontal (unos 1600×500 px). Luego, en Vender, asigna cada prenda a su colección.

## Dónde está cada requisito

| # | Requisito | Dónde verlo |
|---|-----------|-------------|
| 1 | Objetivo definido | Tienda y archivo personal de una marca de ropa |
| 2 | Menú | Barra superior (`kor/src/components/Encabezado.tsx`) con desplegables Archivo y Colecciones; cambia según el rol y se colapsa en el móvil |
| 3 | CRUD con eliminación lógica | Vender: crear, listar, editar y eliminar/restaurar prendas (`activo = false`; no se borra la fila). Las colecciones también se ocultan y se muestran en lugar de borrarse |
| 4 | Frontend en React | `kor/` |
| 5 | Backend en NestJS | `kor-backend/` |
| 6 | Validaciones | Formularios del frontend y `class-validator` en los DTO del backend |
| 7 | Reporte en PDF | Panel > Estadísticas > Descargar reporte en PDF (`GET /reportes/pdf`) |
| 8 | Gráfico estadístico | Panel > Estadísticas: barras por categoría (`GET /reportes/estadisticas`) |
| 9 | Fuerza de contraseña y encriptación | Medidor débil / intermedia / fuerte, la débil se rechaza, se guarda con bcrypt |
| 10 | Login, permisos y CAPTCHA | JWT, roles admin y cliente, reCAPTCHA de Google (con CAPTCHA de imagen propio como respaldo) |
| 11 | 3 intentos y bloqueo | Al tercer fallo la cuenta se bloquea `LOCK_MINUTES` minutos (5 por defecto) |
| 12 | Contraseña olvidada | Sección siguiente |
| 13 | Log de accesos | Tabla `logs_acceso` y Panel > Accesos (usuario, IP, evento, navegador, fecha) |
| 14 | Móvil | Diseño responsive |
| 15 | Swagger | http://localhost:3000/api/docs |
| 16 | GitHub y Telegram | Secciones más abajo |
| 17 | Sitio gratuito | Sección Despliegue |
| 18 | Docker | `docker compose up --build` |
| 19 | Kubernetes | `k8s/` |
| 20 | Agente inteligente | Opcional, no incluido |

## Qué pasa cuando alguien olvida su contraseña (punto 12)

1. En Ingresar pulsa "Olvidé mi contraseña", escribe su correo y resuelve el CAPTCHA.
2. El servidor genera un token aleatorio de 32 bytes. En la base de datos guarda solo su hash SHA-256 y una caducidad de 15 minutos, y envía por correo el enlace `/?token=...`. La respuesta es la misma exista o no el correo, para no revelar qué cuentas existen.
3. Al abrir el enlace, el usuario elige una contraseña nueva, con la misma regla de fortaleza que el registro.
4. El token es de un solo uso. Al cambiar la contraseña (que se guarda con bcrypt) se borra el token, se levanta cualquier bloqueo y se anota el evento en el log.

Sin `SMTP_HOST` en el `.env`, el enlace aparece en la consola del backend (modo desarrollo). Para correo real configura las variables `SMTP_*` (por ejemplo Gmail con una contraseña de aplicación).

## Docker

```
docker compose up --build
```

- Tienda: http://localhost:8080
- API y Swagger: http://localhost:3000/api/docs
- phpMyAdmin: http://localhost:8081 (usuario `root`, contraseña `root123` o la de `DB_PASSWORD`)

Compose crea su propio MySQL, independiente del de XAMPP. Los secretos de demostración se pueden cambiar con un `.env` junto al compose (ver `.env.example`).

## Kubernetes

Hace falta Kubernetes activado en Docker Desktop (o minikube / kind).

```
docker build -t kor-backend:1.0 ./kor-backend
docker build -t kor-frontend:1.0 --build-arg VITE_API_URL=http://localhost:3000 ./kor
kubectl apply -f k8s/
kubectl get pods -n archivo
kubectl port-forward -n archivo svc/backend 3000:3000
kubectl port-forward -n archivo svc/frontend 8080:80
```

Los dos `port-forward` van en terminales distintas. Con minikube, carga antes las imágenes: `minikube image load kor-backend:1.0` y `minikube image load kor-frontend:1.0`.
El backend corre con una sola réplica a propósito: el CAPTCHA se guarda en la memoria del proceso. Para escalar hay que moverlo a Redis o a la base de datos.

## GitHub

El repositorio debe mencionar la materia (Desarrollo WEB Backend): ya está en este README y conviene incluirla también en la descripción del repositorio. El `.gitignore` de la raíz deja fuera `node_modules`, `dist`, los `.env`, las fotos subidas (`uploads/`) y los `.zip`.

Si `kor-backend` tiene su propia carpeta oculta `.git` (el generador de Nest la crea), bórrala antes: en PowerShell, `Remove-Item -Recurse -Force kor-backend\.git`. Si no, GitHub tratará esa carpeta como un repositorio aparte y no subirá su código.

```
git init
git add .
git commit -m "Archivo personal: tienda de ropa (React + NestJS)"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/archivo-personal.git
git push -u origin main
```

Antes de subir, comprueba con `git status` que no aparezca ningún `.env` (solo deben verse los `.env.example`), ni `uploads/`, ni archivos `.zip`.

## Enviar el enlace a Telegram

1. En Telegram habla con @BotFather, crea un bot con `/newbot` y guarda el token.
2. Escríbele un mensaje a tu bot (o agrégalo al chat donde quieres recibir el aviso).
3. Abre `https://api.telegram.org/bot<TOKEN>/getUpdates` y copia el `id` de `chat`.
4. En PowerShell:

```
$env:TELEGRAM_BOT_TOKEN="TU_TOKEN"; $env:TELEGRAM_CHAT_ID="TU_CHAT_ID"
node scripts/enviar-telegram.mjs https://github.com/TU_USUARIO/archivo-personal https://tu-sitio.vercel.app
```

El segundo enlace (el sitio publicado) es opcional: envíalo cuando completes el despliegue. Si tu "Inbox" es el de un docente, pídele el bot o el chat al que debes escribir.

## Despliegue gratuito

La combinación gratuita que verifiqué es: frontend estático en Vercel, Netlify o Cloudflare Pages; backend en Render con Docker; base de datos en TiDB Cloud Starter (compatible con MySQL). Los planes gratuitos cambian, así que revisa sus límites antes de la entrega.

1. Base de datos: en TiDB Cloud crea una instancia Starter y copia host, puerto (4000), usuario y contraseña desde "Connect".
2. Backend en Render: Web Service, Docker, directorio raíz `kor-backend`, ruta de salud `/salud`. Variables: `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME`, `DB_SSL=true`, `JWT_SECRET`, `ADMIN_EMAIL`, `TRUST_PROXY=1` y `FRONTEND_URL` con la URL del frontend.
3. Frontend: directorio raíz `kor`, framework Vite, variable `VITE_API_URL` con la URL pública del backend.
4. Vuelve a Render y confirma que `FRONTEND_URL` coincide con la URL final del frontend (de eso depende el CORS y el enlace de recuperación).

Un servicio gratuito de Render se duerme tras 15 minutos sin tráfico y tarda cerca de un minuto en despertar: abre la URL del backend antes de la demostración.
