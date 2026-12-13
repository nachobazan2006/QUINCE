# Prueba independiente del catálogo

Base verificada en GitHub y en el checkout: da79b9f8474382096ecb4c62c6cd153b380dc6ef.

Se reutilizaron las fichas y los slugs de MUSCULOSA DRY FIT HOMBRE y JOGGER ESSENTIAL. Las bajas afectan únicamente la colección solicitada. Se conservó /instituciones para enlaces existentes.

Rugby conserva el orden editorial de referencia. En las demás colecciones se muestran primero camisetas, remeras y musculosas, después shorts y polleras de juego, luego medias y al final las demás prendas. Dentro de cada grupo se conserva el orden del catálogo. La clasificación usa el nombre comercial visible.

La tarjeta de hockey usa la toma frontal. La galería muestra frente, espalda y prenda sola, siguiendo la secuencia de las fichas de referencia. Las tres tomas originales de 1200 × 1600 se convirtieron a WebP de 480, 960 y 1200 px sin ampliar. El repositorio contiene solo las variantes del catálogo.

Plus Jakarta Sans se sirve localmente con Fontsource y la licencia OFL acompaña el build. Queda pendiente Futura Condensed Extrabold hasta disponer del archivo y la licencia web. Los títulos mantienen sus estilos previos en ausencia de la fuente.

## Verificación

El build de Vite compiló 65 módulos. assets:verify comprobó por HTTP local 465 WebP del manifiesto, sus dimensiones y hashes, los seis JSON y sus referencias. Chromium comprobó cinco listados a 375 × 812 y 1440 × 900, su orden completo, la carga de Plus Jakarta Sans, la ruta /instituciones y la navegación desde hockey a las tres fotos. Sin errores de página, respuestas HTTP fallidas ni desborde horizontal en los listados verificados.

El script histórico verificar-catalogo.mjs se detiene porque exige 24 fichas con fotos sin-escudos y el commit base contiene 23. No hay scripts npm de lint ni test. La base no incluye workflows ni configuración de despliegue por rama. El archivo _redirects contiene reglas de navegación.

## Aprendizaje

products.json controla la pertenencia a cada categoría. obtenerProductosColeccion filtra y ordena la lista que React recibe para renderizar las tarjetas. Como ejercicio, ubicá JOGGER ESSENTIAL en el JSON y seguí sus categoryIds hasta los nombres visibles en categories.json.
