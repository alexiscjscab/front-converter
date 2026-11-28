# Utilia — herramientas digitales para tus archivos

Frontend independiente en Next.js App Router, React y TypeScript. El proyecto está organizado para añadir herramientas futuras sin concentrar el comportamiento en la página:

- `app/`: rutas y layout.
- `components/ui/`: controles de interfaz reutilizables (botones, campos numéricos y selects).
- `components/tools/`: componentes del flujo de conversión.
- `styles/`: CSS Modules, separados de componentes y lógica.
- `hooks/`: estado y acciones de usuario.
- `services/`: comunicación multipart con la API.
- `types/` y `utils/`: contratos compartidos, validación y utilidades de archivos.

## Requisitos, instalación y ejecución

Requiere Node.js 20.9 o posterior. En PowerShell:

```powershell
npm.cmd install
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
npm.cmd run dev
```

Edita `.env.local` y define `NEXT_PUBLIC_API_URL` con la URL base de la API; por ejemplo, para desarrollo local:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080/api/v1
```

`.env.local` está excluido de Git. `.env.example` solo es una plantilla; la aplicación no tiene una URL de backend alternativa codificada y muestra un error claro si falta la variable. Para producción, define la misma variable en la configuración del proveedor (por ejemplo, Vercel) con la URL desplegada del backend. La aplicación añade `/images/convert` y `/pdfs/from-images` a la base configurada. Abre http://localhost:3000 para el frontend y http://localhost:8080/docs para Swagger local.

El navegador envía multipart sin fijar manualmente `Content-Type`, para que el navegador añada el boundary. El backend debe permitir CORS desde el origen del frontend y exponer `Content-Disposition` (`Access-Control-Expose-Headers: Content-Disposition`) para que el navegador pueda leer el nombre sugerido; si no está expuesto, el frontend usa un nombre de respaldo.

## Herramientas

- **Idiomas:** el selector `EN` / `ES` cambia toda la interfaz, mensajes, accesibilidad y bienvenida. La preferencia se guarda en el navegador; el idioma predeterminado es español.
- **Convertir imagen:** formatos de entrada JPEG/JPG, PNG, WebP, TIFF, GIF estático y AVIF; salida PNG, JPEG, WebP, TIFF, GIF o AVIF. Se excluyen SVG y BMP. Las dimensiones originales se conservan; calidad entre 1 y 100.
- **Crear PDF:** hasta 10 imágenes, orden y giro por página, tamaño A4/Letter/Fit, orientación, calidad y márgenes de 0 a 100 mm.
- **Resultado:** previsualización de imagen o PDF, nombre sugerido de `Content-Disposition` y descarga explícita. Los objetos URL se revocan al reemplazar el resultado o desmontar el flujo.
- **Errores de servicio:** los errores de red se muestran en el idioma seleccionado, detienen el estado de procesamiento y permiten reintentar. Las solicitudes se cancelan tras 120 segundos para evitar que la interfaz quede cargando indefinidamente.
- **Validación del cliente:** máximo de 15 MB por archivo; también se valida en el backend. La API puede rechazar GIF animados.

Los archivos se envían al servidor para procesarse. La interfaz no promete almacenamiento temporal ni permanente.

## Validación

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run test:e2e
npm.cmd run build
```

Las pruebas Playwright interceptan las solicitudes para verificar contratos, estados, previews y descargas; no reemplazan la API productiva.

## Despliegue en Vercel

1. Importa este repositorio como aplicación Next.js.
2. Define `NEXT_PUBLIC_API_URL` para cada entorno con el origen y prefijo API del backend, por ejemplo `https://api.ejemplo.com/api/v1`.
3. Configura CORS en el backend para permitir el dominio HTTPS de Vercel.
4. Despliega y vuelve a desplegar cuando cambie la variable pública, ya que Next.js la incorpora al bundle del cliente.

El pie de página enlaza el nombre de Alexis Beas a su [portafolio](https://alexisbeasdev.vercel.app/) y muestra accesos a su [GitHub](https://github.com/alexiscjscab) y [LinkedIn](https://www.linkedin.com/in/alexis-beas-dev/).
