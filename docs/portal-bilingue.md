# Guía de Comunidad y SEO

El menú **Recursos y asesoría** y el pie del sitio dan acceso a las páginas en ambos idiomas. Las cuatro secciones comparten los colores, la tipografía y los controles del portal. En el panel, entra en **Comunidad y SEO** con una cuenta administradora.

| Sección | Español | Inglés |
|---|---|---|
| Inversión | `/inversiones-inmobiliarias-cancun` | `/en/invest-in-cancun-real-estate` |
| Galería | `/galeria` | `/en/gallery` |
| Requerimientos | `/busquedas-clientes` | `/en/client-requirements` |
| Opiniones y referidos | `/opiniones` | `/en/client-reviews` |

## Publicación y privacidad

- En **Requerimientos y opiniones**, comprueba que el texto sea del cliente, esté autorizado y no incluya datos privados. Si hay datos personales, deja el envío sin publicar. Revisa la traducción opcional y aprueba. El correo de contacto solo aparece en el panel. Los referidos son privados y se pueden archivar.
- Se muestran las últimas 20 opiniones aprobadas. Los requerimientos duran 90 días desde su primera aprobación. Ocultar y volver a mostrar conserva la fecha original. Los perfiles del CRM conservan sus reglas de consentimiento y tienen un límite de 90 días desde la creación.
- Los ejemplos promocionales están separados y rotulados. Cada día de Cancún se elige un perfil mediante vecinos cercanos del inventario público con precio total y datos suficientes. Si OpenAI está disponible, elige entre esos perfiles sin inventar cifras. Al entrar el ejemplo 21 se retira el más antiguo. La vigencia máxima de una edición es 30 días. Si falta inventario elegible, la tarea vuelve a intentarlo cada 15 minutos. No se crean clientes ni solicitudes en el CRM.
- En **Galería y logos**, carga imágenes autorizadas en JPG, PNG o WebP de hasta 10 MB. Para una vista, elige la región y escribe los pies en ambos idiomas. Para AMPI y REALTOR® elige el destino de pie de página y usa el archivo institucional autorizado. El logo nuevo reemplaza al anterior sin borrar su registro. Solo se muestran logotipos activos.
- En **Promociones** hay un mensaje general y cinco mensajes condicionados. Activa cada uno cuando se hayan validado su alcance, condiciones y vigencia. Se muestran en la guía de inversión.
- La galería inicial usa ocho fotos con licencia y una selección de 39 vistas del inventario. El contador refleja las disponibles. Si cambia la versión de una foto seleccionada o deja de ser pública, se retira de la galería. El administrador puede ocultar y recuperar vistas. En móvil se puede compartir el enlace y, en navegadores compatibles, el archivo del inventario o una carga propia. Las imágenes con atribución se comparten con su página de créditos.

## Contenido e idiomas

Las traducciones revisadas de 185 títulos distintos se aplican al texto español correspondiente. Los nombres de desarrollos conservan su grafía. Para títulos nuevos se comprueban las cifras, el tipo, la operación y los nombres antes de mostrar el texto en inglés. El original queda en la base. Conviene revisar los títulos con giros locales o nombres que también son palabras comunes.

En **Desarrollos → Fotos y descripción**, escribe nombre y zona o ciudad. Activa la consulta de información pública y pulsa **Generar descripción**. Se comprueba que las fuentes citadas figuren en la búsqueda. La propuesta se revisa antes de aplicar. Solo la investigación de desarrollos permite empezar sin fotos. Las descripciones de las fotos usan el encuadre de cada imagen. La información complementaria de [Mondrian](https://mondrianresidencescancun.com.mx/) y [Shark Tower](https://www.sharktowercancun.mx/amenities/) se vincula al identificador y nombre exactos. Las fotos de unidades se identifican por separado de las del conjunto.

## Configuración del servidor

El inicio de la aplicación crea las tablas `portal_entries`, `portal_media` y `portal_settings` de forma idempotente. La copia de seguridad habitual de PostgreSQL debe incluirlas. Los secretos se definen en el alojamiento y no en el repositorio.

| Configuración | Uso |
|---|---|
| `PORTAL_DAILY` | Por defecto activo en producción. `false` suspende la tarea de ejemplos. La caducidad se aplica también al consultar la página. |
| `OPENAI_API_KEY`, `OPENAI_MODEL`, `AI_IMAGE_ANALYSIS` | Generación de textos, traducción, visión y búsqueda web. Se requiere acceso y cuota del proveedor. |
| `DAILY_BLOG_ENABLED`, `DAILY_BLOG_HOUR`, `DAILY_BLOG_MODEL` | El blog comprueba la edición desde las 8 h locales por defecto. Alterna 15 temas. Si las fuentes recientes no cumplen los controles, se descarta el borrador. Revisar el historial de ejecuciones en Blog. |
| `GA4_MEASUREMENT_ID` | Identificador G de GA4. El navegador inicia la medición solo tras aceptar las cookies opcionales. |
| `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION` | Valores de contenido de las etiquetas de verificación del dominio. |
| `GSC_CLIENT_ID`, `GSC_CLIENT_SECRET`, `GSC_REFRESH_TOKEN` | Credenciales OAuth de la cuenta con acceso a la propiedad de Search Console y permiso de lectura. |
| `GSC_SITE_URL` | Identificador exacto de la propiedad. Para una propiedad de dominio, usar `sc-domain:puertocancun.center`. Para una propiedad con prefijo, usar la URL completa con barra final. |

El panel SEO permite consultar [rendimiento orgánico](https://developers.google.com/webmaster-tools/v1/searchanalytics/query) durante 28 días, con tres días de margen para los datos, y [verificar una URL pública](https://developers.google.com/webmaster-tools/v1/urlInspection.index/inspect). El tráfico empieza a medirse al conectar las cuentas. Una URL accesible con metadatos válidos no garantiza indexación ni posición.

## Créditos de fotos añadidas

Se conservaron las proporciones y se generaron versiones WebP. Las atribuciones y licencias acompañan cada imagen.

- [Vista de Bay View Grand](https://commons.wikimedia.org/wiki/File:Bay_View_Grand_Condo_-_panoramio.jpg) y [alberca](https://commons.wikimedia.org/wiki/File:Pool_at_Bay_View_Grand_Condo_-_panoramio.jpg), Dameon Hudson, 2009, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Ambas se presentan como archivo histórico.
- [Marina Puerto Cancún](https://commons.wikimedia.org/wiki/File:Puerto_Canc%C3%BAn_entrance.jpg), LittleT889, 2021. [La Isla](https://commons.wikimedia.org/wiki/File:LaIslaCancun201905p2.jpg), Cvmontuy, 2019. [Playa de Xcaret](https://commons.wikimedia.org/wiki/File:The_Beach_at_Xcaret_Park.jpg), FeldBum, 2016. Las tres versiones se distribuyen bajo [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- [Gran Cenote, Tulum](https://commons.wikimedia.org/wiki/File:Gran_cenote_Tulum_(21379178572).jpg), dronepicr, 2015, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/).

## Verificación del despliegue

Ejecutar `npm run verify` y las pruebas de integración con bases de datos desechables. Tras el despliegue en Seenode, comparar `node asset-version.js` con la versión del servicio mediante `scripts/deploy-smoke.js`. Comprobar `/sitemap.xml`, `/robots.txt`, las dos versiones de cada sección, el pie de página y las autorizaciones del panel. El flujo de GitHub solo dispara y verifica el despliegue de Seenode cuando existe `SEENODE_DEPLOY_HOOK_URL`.
