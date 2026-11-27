import { CONFIG_ARGENTINA } from "../../config/tarifas.js";
import { geocodePlace, fetchRoutes } from "./api.js";
import { calculateRouteCosts, formatCurrency, formatDuration } from "./calculator.js";

const landingPage = document.getElementById("landing-page");
const countriesGrid = document.getElementById("countries-grid");
const appShell = document.getElementById("app-shell");
const form = document.getElementById("route-form");
const originInput = document.getElementById("origin-input");
const destinationInput = document.getElementById("destination-input");
const vehicleSelect = document.getElementById("vehicle-select");
const vehicleHint = document.getElementById("vehicle-hint");
const consumptionInput = document.getElementById("consumption-input");
const fuelPriceInput = document.getElementById("fuel-price-input");
const calculateBtn = document.getElementById("calculate-btn");
const statusMessage = document.getElementById("status-message");
const resultsSection = document.getElementById("results-section");
const routesList = document.getElementById("routes-list");

const REGIONES_AMERICA = [
  {
    titulo: "África",
    paises: [
      { nombre: "Argelia", coords: [28.0339, 1.6596], zoom: 5, iso: "dz" },
      { nombre: "Benín", coords: [9.3077, 2.3158], zoom: 7, iso: "bj" },
      { nombre: "Botsuana", coords: [-22.3285, 24.6849], zoom: 6, iso: "bw" },
      { nombre: "Burkina Faso", coords: [12.2383, -1.5616], zoom: 7, iso: "bf" },
      { nombre: "Cabo Verde", coords: [16.5388, -23.0418], zoom: 8, iso: "cv" },
      { nombre: "Costa de Marfil", coords: [7.54, -5.5471], zoom: 7, iso: "ci" },
      { nombre: "Egipto", coords: [26.8206, 30.8025], zoom: 6, iso: "eg" },
      { nombre: "Esuatini", coords: [-26.5225, 31.4659], zoom: 8, iso: "sz" },
      { nombre: "Gambia", coords: [13.4432, -15.3101], zoom: 8, iso: "gm" },
      { nombre: "Ghana", coords: [7.9465, -1.0232], zoom: 7, iso: "gh" },
      { nombre: "Guinea", coords: [9.9456, -9.6966], zoom: 7, iso: "gn" },
      { nombre: "Guinea-Bisáu", coords: [11.8037, -15.1804], zoom: 8, iso: "gw" },
      { nombre: "Lesoto", coords: [-29.61, 28.2336], zoom: 8, iso: "ls" },
      { nombre: "Liberia", coords: [6.4281, -9.4295], zoom: 7, iso: "lr" },
      { nombre: "Libia", coords: [26.3351, 17.2283], zoom: 5, iso: "ly" },
      { nombre: "Malí", coords: [17.5707, -3.9962], zoom: 5, iso: "ml" },
      { nombre: "Marruecos", coords: [31.7917, -7.0926], zoom: 6, iso: "ma" },
      { nombre: "Mauritania", coords: [21.0079, -10.9408], zoom: 6, iso: "mr" },
      { nombre: "Namibia", coords: [-22.9576, 18.4904], zoom: 6, iso: "na" },
      { nombre: "Níger", coords: [17.6078, 8.0817], zoom: 6, iso: "ne" },
      { nombre: "Nigeria", coords: [9.082, 8.6753], zoom: 6, iso: "ng" },
      { nombre: "Senegal", coords: [14.4974, -14.4524], zoom: 7, iso: "sn" },
      { nombre: "Sierra Leona", coords: [8.4606, -11.7799], zoom: 7, iso: "sl" },
      { nombre: "Sudáfrica", coords: [-30.5595, 22.9375], zoom: 5, iso: "za" },
      { nombre: "Sudán", coords: [12.8628, 30.2176], zoom: 5, iso: "sd" },
      { nombre: "Togo", coords: [8.6195, 0.8248], zoom: 7, iso: "tg" },
      { nombre: "Túnez", coords: [33.8869, 9.5375], zoom: 6, iso: "tn" },
    ],
  },
  {
    titulo: "América",
    paises: [
      { nombre: "Antigua y Barbuda", coords: [17.0608, -61.7964], zoom: 10, bandera: "antigua_y_barbuda.svg" },
      { nombre: "Argentina", coords: [-34.6037, -58.3816], zoom: 5, bandera: "argentina.svg" },
      { nombre: "Bahamas", coords: [25.0343, -77.3963], zoom: 7, bandera: "bahamas.svg" },
      { nombre: "Barbados", coords: [13.1939, -59.5432], zoom: 11, bandera: "barbados.svg" },
      { nombre: "Belice", coords: [17.1899, -88.4976], zoom: 8, bandera: "belice.svg" },
      { nombre: "Bolivia", coords: [-16.2902, -63.5887], zoom: 6, bandera: "bolivia.svg" },
      { nombre: "Brasil", coords: [-14.235, -51.9253], zoom: 4, bandera: "brasil.svg" },
      { nombre: "Canadá", coords: [56.1304, -106.3468], zoom: 4, bandera: "canada.svg" },
      { nombre: "Chile", coords: [-35.6751, -71.543], zoom: 5, bandera: "chile.svg" },
      { nombre: "Colombia", coords: [4.5709, -74.2973], zoom: 6, bandera: "colombia.svg" },
      { nombre: "Costa Rica", coords: [9.7489, -83.7534], zoom: 7, bandera: "costa_rica.svg" },
      { nombre: "Cuba", coords: [21.5218, -77.7812], zoom: 6, bandera: "cuba.svg" },
      { nombre: "Ecuador", coords: [-1.8312, -78.1834], zoom: 6, bandera: "ecuador.svg" },
      { nombre: "El Salvador", coords: [13.7942, -88.8965], zoom: 8, bandera: "el_salvador.svg" },
      { nombre: "Estados Unidos", coords: [37.0902, -95.7129], zoom: 4, bandera: "estados_unidos.svg" },
      { nombre: "Granada", coords: [12.1165, -61.679], zoom: 11, bandera: "granada.svg" },
      { nombre: "Guatemala", coords: [15.7835, -90.2308], zoom: 7, bandera: "guatemala.svg" },
      { nombre: "Guyana", coords: [4.8604, -58.9302], zoom: 7, bandera: "guyana.svg" },
      { nombre: "Haití", coords: [18.9712, -72.2852], zoom: 8, bandera: "haiti.svg" },
      { nombre: "Honduras", coords: [15.2, -86.2419], zoom: 7, bandera: "honduras.svg" },
      { nombre: "Jamaica", coords: [18.1096, -77.2975], zoom: 9, bandera: "jamaica.svg" },
      { nombre: "México", coords: [23.6345, -102.5528], zoom: 5, bandera: "mexico.svg" },
      { nombre: "Nicaragua", coords: [12.8654, -85.2072], zoom: 7, bandera: "nicaragua.svg" },
      { nombre: "Panamá", coords: [8.538, -80.7821], zoom: 7, bandera: "panama.svg" },
      { nombre: "Paraguay", coords: [-23.4425, -58.4438], zoom: 6, bandera: "paraguay.svg" },
      { nombre: "Perú", coords: [-9.19, -75.0152], zoom: 5, bandera: "peru.svg" },
      { nombre: "República Dominicana", coords: [18.7357, -70.1627], zoom: 8, bandera: "republica_dominicana.svg" },
      { nombre: "Trinidad y Tobago", coords: [10.6918, -61.2225], zoom: 9, bandera: "trinidad_y_tobago.svg" },
      { nombre: "Uruguay", coords: [-32.5228, -55.7658], zoom: 7, bandera: "uruguay.svg" },
      { nombre: "Venezuela", coords: [6.4238, -66.5897], zoom: 6, bandera: "venezuela.svg" },
    ],
  },
  {
    titulo: "Asia",
    paises: [
      { nombre: "Armenia", coords: [40.0691, 45.0382], zoom: 8, iso: "am" },
      { nombre: "Azerbaiyán", coords: [40.1431, 47.5769], zoom: 7, iso: "az" },
      { nombre: "Brunéi", coords: [4.5353, 114.7277], zoom: 9, iso: "bn" },
      { nombre: "Camboya", coords: [12.5657, 104.991], zoom: 7, iso: "kh" },
      { nombre: "Chipre", coords: [35.1264, 33.4299], zoom: 9, iso: "cy" },
      { nombre: "Filipinas", coords: [12.8797, 121.774], zoom: 6, iso: "ph" },
      { nombre: "Georgia", coords: [42.3154, 43.3569], zoom: 7, iso: "ge" },
      { nombre: "Indonesia", coords: [-0.7893, 113.9213], zoom: 5, iso: "id" },
      { nombre: "Kazajistán", coords: [48.0196, 66.9237], zoom: 5, iso: "kz" },
      { nombre: "Kirguistán", coords: [41.2044, 74.7661], zoom: 7, iso: "kg" },
      { nombre: "Laos", coords: [19.8563, 102.4955], zoom: 6, iso: "la" },
      { nombre: "Malasia", coords: [4.2105, 101.9758], zoom: 6, iso: "my" },
      { nombre: "Myanmar", coords: [21.9162, 95.956], zoom: 6, iso: "mm" },
      { nombre: "Singapur", coords: [1.3521, 103.8198], zoom: 11, iso: "sg" },
      { nombre: "Tailandia", coords: [15.87, 100.9925], zoom: 6, iso: "th" },
      { nombre: "Tayikistán", coords: [38.861, 71.2761], zoom: 7, iso: "tj" },
      { nombre: "Timor Oriental", coords: [-8.8742, 125.7275], zoom: 8, iso: "tl" },
      { nombre: "Turkmenistán", coords: [38.9697, 59.5563], zoom: 6, iso: "tm" },
      { nombre: "Turquía", coords: [38.9637, 35.2433], zoom: 6, iso: "tr" },
      { nombre: "Uzbekistán", coords: [41.3775, 64.5853], zoom: 6, iso: "uz" },
      { nombre: "Vietnam", coords: [14.0583, 108.2772], zoom: 6, iso: "vn" },
    ],
  },
  {
    titulo: "Europa",
    paises: [
      { nombre: "Albania", coords: [41.1533, 20.1683], zoom: 7, iso: "al" },
      { nombre: "Bielorrusia", coords: [53.7098, 27.9534], zoom: 6, iso: "by" },
      { nombre: "Bosnia y Herzegovina", coords: [43.9159, 17.6791], zoom: 7, iso: "ba" },
      { nombre: "Bulgaria", coords: [42.7339, 25.4858], zoom: 7, iso: "bg" },
      { nombre: "Croacia", coords: [45.1, 15.2], zoom: 7, iso: "hr" },
      { nombre: "Dinamarca", coords: [56.2639, 9.5018], zoom: 7, iso: "dk" },
      { nombre: "Eslovaquia", coords: [48.669, 19.699], zoom: 7, iso: "sk" },
      { nombre: "Eslovenia", coords: [46.1512, 14.9955], zoom: 8, iso: "si" },
      { nombre: "España", coords: [40.4637, -3.7492], zoom: 6, iso: "es" },
      { nombre: "Estonia", coords: [58.5953, 25.0136], zoom: 7, iso: "ee" },
      { nombre: "Finlandia", coords: [61.9241, 25.7482], zoom: 5, iso: "fi" },
      { nombre: "Grecia", coords: [39.0742, 21.8243], zoom: 6, iso: "gr" },
      { nombre: "Hungría", coords: [47.1625, 19.5033], zoom: 7, iso: "hu" },
      { nombre: "Irlanda", coords: [53.1424, -7.6921], zoom: 7, iso: "ie" },
      { nombre: "Islandia", coords: [64.9631, -19.0208], zoom: 6, iso: "is" },
      { nombre: "Italia", coords: [41.8719, 12.5674], zoom: 6, iso: "it" },
      { nombre: "Letonia", coords: [56.8796, 24.6032], zoom: 7, iso: "lv" },
      { nombre: "Lituania", coords: [55.1694, 23.8813], zoom: 7, iso: "lt" },
      { nombre: "Macedonia del Norte", coords: [41.6086, 21.7453], zoom: 8, iso: "mk" },
      { nombre: "Malta", coords: [35.9375, 14.3754], zoom: 11, iso: "mt" },
      { nombre: "Moldavia", coords: [47.4116, 28.3699], zoom: 7, iso: "md" },
      { nombre: "Montenegro", coords: [42.7087, 19.3744], zoom: 8, iso: "me" },
      { nombre: "Noruega", coords: [60.472, 8.4689], zoom: 5, iso: "no" },
      { nombre: "Polonia", coords: [51.9194, 19.1451], zoom: 6, iso: "pl" },
      { nombre: "Portugal", coords: [39.3999, -8.2245], zoom: 6, iso: "pt" },
      { nombre: "Reino Unido", coords: [55.3781, -3.436], zoom: 6, iso: "gb" },
      { nombre: "República Checa", coords: [49.8175, 15.473], zoom: 7, iso: "cz" },
      { nombre: "Rumania", coords: [45.9432, 24.9668], zoom: 6, iso: "ro" },
      { nombre: "Rusia", coords: [61.524, 105.3188], zoom: 3, iso: "ru" },
      { nombre: "Serbia", coords: [44.0165, 21.0059], zoom: 7, iso: "rs" },
      { nombre: "Suecia", coords: [60.1282, 18.6435], zoom: 5, iso: "se" },
      { nombre: "Ucrania", coords: [48.3794, 31.1656], zoom: 6, iso: "ua" },
    ],
  },
  {
    titulo: "Oceanía",
    paises: [
      { nombre: "Australia", coords: [-25.2744, 133.7751], zoom: 4, iso: "au" },
      { nombre: "Fiyi", coords: [-17.7134, 178.065], zoom: 8, iso: "fj" },
      { nombre: "Islas Marshall", coords: [7.1315, 171.1845], zoom: 7, iso: "mh" },
      { nombre: "Islas Salomón", coords: [-9.6457, 160.1562], zoom: 7, iso: "sb" },
      { nombre: "Kiribati", coords: [-3.3704, -168.734], zoom: 5, iso: "ki" },
      { nombre: "Micronesia", coords: [7.4256, 150.5508], zoom: 7, iso: "fm" },
      { nombre: "Nauru", coords: [-0.5228, 166.9315], zoom: 12, iso: "nr" },
      { nombre: "Nueva Zelanda", coords: [-40.9006, 174.886], zoom: 5, iso: "nz" },
      { nombre: "Palaos", coords: [7.515, 134.5825], zoom: 9, iso: "pw" },
      { nombre: "Papúa Nueva Guinea", coords: [-6.315, 143.9555], zoom: 6, iso: "pg" },
      { nombre: "Samoa", coords: [-13.759, -172.1046], zoom: 9, iso: "ws" },
      { nombre: "Tonga", coords: [-21.179, -175.1982], zoom: 8, iso: "to" },
      { nombre: "Tuvalu", coords: [-7.1095, 177.6493], zoom: 9, iso: "tv" },
      { nombre: "Vanuatu", coords: [-15.3767, 166.9592], zoom: 7, iso: "vu" },
    ],
  },
];

function initLandingPage() {
  REGIONES_AMERICA.forEach((region) => {
    const details = document.createElement("details");
    details.className = "accordion-item";

    const summary = document.createElement("summary");
    summary.className = "accordion-header";
    summary.textContent = region.titulo;
    details.appendChild(summary);

    const body = document.createElement("div");
    body.className = "accordion-body";

    region.paises.forEach((pais) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "country-btn";

      if (pais.bandera || pais.iso) {
        const img = document.createElement("img");
        img.src = pais.bandera
          ? `./assets/paises/${pais.bandera}`
          : `https://flagcdn.com/${pais.iso}.svg`;
        img.alt = "";
        img.className = "country-flag";
        img.loading = "lazy";
        btn.appendChild(img);
      }

      const span = document.createElement("span");
      span.textContent = pais.nombre;
      btn.appendChild(span);

      btn.addEventListener("click", () => {
        landingPage.hidden = true;
        appShell.hidden = false;
        map.setView(pais.coords, pais.zoom);
        setTimeout(() => map.invalidateSize(), 50);
      });
      body.appendChild(btn);
    });

    details.appendChild(body);
    countriesGrid.appendChild(details);
  });
}

initLandingPage();

// Poblar selector de vehículos desde CONFIG_ARGENTINA
function initVehicleSelector() {
  Object.values(CONFIG_ARGENTINA.vehiculos).forEach((veh) => {
    const option = document.createElement("option");
    option.value = veh.id;
    option.textContent = `${veh.nombre} (${veh.consumoRuta} L/100 km)`;
    vehicleSelect.appendChild(option);
  });
  vehicleSelect.value = "VEH-02";
  fuelPriceInput.value = CONFIG_ARGENTINA.precioNaftaSuperDefault;
  updateVehicleSelection();
}

function updateVehicleSelection() {
  const selected = CONFIG_ARGENTINA.vehiculos[vehicleSelect.value];
  if (!selected) return;
  consumptionInput.value = selected.consumoRuta.toFixed(1);
  const peajeLabel = selected.factorPeaje < 1 ? "Peaje 50%" : "Peaje 100%";
  vehicleHint.textContent = `${selected.modelos} · ${peajeLabel}`;
}

vehicleSelect.addEventListener("change", updateVehicleSelection);
initVehicleSelector();

// Inicializar mapa Leaflet
const map = L.map("map").setView(
  CONFIG_ARGENTINA.centroMapaDefault,
  CONFIG_ARGENTINA.zoomDefault
);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  maxZoom: 19,
}).addTo(map);

const routeLayerGroup = L.layerGroup().addTo(map);
const markerLayerGroup = L.layerGroup().addTo(map);
let renderedPolylines = [];

// Actualizar consumo sugerido al cambiar de vehículo
form.querySelectorAll('input[name="vehicle"]').forEach((radio) => {
  radio.addEventListener("change", (event) => {
    const selected = CONFIG_ARGENTINA.vehiculos[event.target.value];
    if (selected) {
      consumptionInput.value = selected.consumoLitrosPor100Km.toFixed(1);
    }
  });
});

function setStatus(message, type = "info") {
  if (!message) {
    statusMessage.textContent = "";
    statusMessage.className = "status-message";
    return;
  }
  statusMessage.textContent = message;
  statusMessage.className = `status-message is-visible is-${type}`;
}

function clearMapLayers() {
  routeLayerGroup.clearLayers();
  markerLayerGroup.clearLayers();
  renderedPolylines = [];
}

function selectRoute(index) {
  const cards = routesList.querySelectorAll(".route-card");
  cards.forEach((card, idx) => {
    card.classList.toggle("is-selected", idx === index);
  });

  renderedPolylines.forEach((layer, idx) => {
    if (idx === index) {
      layer.bringToFront();
      map.fitBounds(layer.getBounds(), { padding: [40, 40] });
    }
  });
}

function renderResults(evaluatedRoutes) {
  routesList.innerHTML = "";
  resultsSection.hidden = false;

  evaluatedRoutes.forEach((route, index) => {
    const isBest = index === 0;
    const card = document.createElement("article");
    card.className = `route-card ${isBest ? "is-best is-selected" : ""}`;
    card.tabIndex = 0;

    card.innerHTML = `
      <div class="route-card-header">
        <span class="route-badge">${isBest ? "Mejor ruta" : `Alternativa ${index}`}</span>
        <span class="route-total">${formatCurrency(route.totalCost)}</span>
      </div>
      <div class="route-metrics">
        <span>Distancia: <strong>${route.distanceKm.toFixed(1)} km</strong></span>
        <span>Tiempo: <strong>${formatDuration(route.durationMinutes)}</strong></span>
        <span>Combustible: <strong>${formatCurrency(route.fuelCost)}</strong> (${route.liters.toFixed(1)} L)</span>
        <span>Peajes est.: <strong>${formatCurrency(route.tollCost)}</strong></span>
      </div>
    `;

    card.addEventListener("click", () => selectRoute(index));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectRoute(index);
      }
    });

    routesList.appendChild(card);

    // Dibujar en el mapa (las alternativas primero, la mejor al frente)
    const polyline = L.geoJSON(route.geometry, {
      style: {
        color: isBest ? "#059669" : "#64748b",
        weight: isBest ? 6 : 4,
        opacity: isBest ? 0.95 : 0.65,
      },
    }).addTo(routeLayerGroup);

    renderedPolylines.push(polyline);
  });

  if (renderedPolylines.length > 0) {
    renderedPolylines[0].bringToFront();
    map.fitBounds(renderedPolylines[0].getBounds(), { padding: [40, 40] });
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const originQuery = originInput.value.trim();
  const destQuery = destinationInput.value.trim();
  const vehicleType = vehicleSelect.value || "VEH-02";
  const consumptionPer100Km = Number.parseFloat(consumptionInput.value);
  const fuelPricePerLiter = Number.parseFloat(fuelPriceInput.value);

  if (!originQuery || !destQuery) {
    setStatus("Por favor, ingresa un origen y un destino.", "error");
    return;
  }

  if (Number.isNaN(consumptionPer100Km) || consumptionPer100Km <= 0 || Number.isNaN(fuelPricePerLiter) || fuelPricePerLiter <= 0) {
    setStatus("Verifica que el consumo y el precio del combustible sean mayores a 0.", "error");
    return;
  }

  calculateBtn.disabled = true;
  resultsSection.hidden = true;
  clearMapLayers();
  setStatus("Buscando ubicaciones y calculando rutas...", "info");

  try {
    const [origin, destination] = await Promise.all([
      geocodePlace(originQuery),
      geocodePlace(destQuery),
    ]);

    L.marker([origin.lat, origin.lon]).addTo(markerLayerGroup).bindPopup(`<strong>Origen:</strong> ${origin.displayName}`);
    L.marker([destination.lat, destination.lon]).addTo(markerLayerGroup).bindPopup(`<strong>Destino:</strong> ${destination.displayName}`);

    const rawRoutes = await fetchRoutes(origin, destination);
    const evaluatedRoutes = rawRoutes
      .map((route) =>
        calculateRouteCosts(route, {
          vehicleType,
          consumptionPer100Km,
          fuelPricePerLiter,
        })
      )
      .sort((a, b) => a.totalCost - b.totalCost);

    setStatus("");
    renderResults(evaluatedRoutes);
  } catch (error) {
    setStatus(error.message || "Ocurrió un error al calcular la ruta.", "error");
  } finally {
    calculateBtn.disabled = false;
  }
});
