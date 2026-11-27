# Rutas de Nuestro Mundo

Aplicación web en **HTML, CSS y JavaScript Vanilla** que sirve para visualizar las mejores rutas entre dos puntos en el mapa de América, calculando además el costo estimado en **combustible y peajes** según el tipo de vehículo.

## Características Principales
- **Búsqueda de rutas en Argentina:** Geocodificación con Nominatim (OpenStreetMap) y cálculo de rutas alternativas con OSRM.
- **Perfiles de vehículo:** Auto estándar (`~8.0 L/100 km`, peaje 100%) y Motocicleta (`~3.5 L/100 km`, peaje 50%), con consumo y precio de combustible editables.
- **Comparativa de costos:** Ordena las rutas encontradas de menor a mayor costo total (combustible + peajes estimados) y las muestra en un mapa interactivo con Leaflet.

## Estructura del Proyecto

```text
.
├── assets/
│   └── favicon.svg          # Ícono de la aplicación
├── config/
│   └── tarifas.js           # Parámetros de vehículos, moneda y peajes (ARS)
├── docs/
│   └── ARQUITECTURA.md      # Decisiones técnicas y diseño
├── src/
│   ├── css/
│   │   └── styles.css       # Estilos responsivos y accesibles
│   └── js/
│       ├── api.js           # Integración con Nominatim y OSRM
│       ├── app.js           # Controlador principal y mapa Leaflet
│       └── calculator.js    # Cálculo de combustible, peajes y formatos
├── tests/
│   └── test-calculator.html # Pruebas unitarias en navegador
├── .gitignore
├── index.html               # Punto de entrada de la aplicación
├── LICENSE.txt              # Licencia MIT
└── README.md
```

## Cómo Ejecutar

Debido a que utiliza **ES Modules** (`type="module"`), debes abrir la aplicación mediante un servidor web local (no directamente con `file://`):

1. Con Python (si está instalado):
   ```bash
   python -m http.server 8080
   ```
2. O usando la extensión **Live Server** en VS Code.
3. Abre `http://localhost:8080` en tu navegador.
4. Para ver las pruebas unitarias, abre `http://localhost:8080/tests/test-calculator.html`.
