# Arquitectura y Decisiones Técnicas — RutARTINA

## 1. Stack Tecnológico
- **HTML5, CSS3 y JavaScript Vanilla (ES Modules):** Se eligió no usar frameworks ni bundlers para mantener la aplicación ligera, fácil de entender y sin pasos de compilación.
- **Leaflet.js + Argenmap (IGN Argentina):** Biblioteca abierta para mapas interactivos utilizando la capa base oficial del Instituto Geográfico Nacional (`capabaseargenmap`), en español y con la toponimia oficial argentina (incluyendo Islas Malvinas), sin necesidad de API keys.
- **Nominatim (OSM) y OSRM Público:** Servicios gratuitos para geocodificación (restringida a `countrycodes=ar`) y cálculo de rutas alternativas con geometría GeoJSON.

## 2. Lógica de Costos
- **Combustible:** Calculado en base a la distancia total en kilómetros, el consumo configurable del vehículo (`L/100 km`) y el precio por litro en ARS.
- **Peajes:** Estimación automática proporcional a la distancia en trayectos interurbanos (`>= 15 km`), aplicando un factor multiplicador según el vehículo (`1.0` para auto estándar, `0.5` para motocicleta). Todos los parámetros están centralizados en `config/tarifas.js`.
