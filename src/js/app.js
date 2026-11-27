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
    titulo: "América del Norte",
    paises: [
      { nombre: "Canadá", coords: [56.1304, -106.3468], zoom: 4, bandera: "canada.svg" },
      { nombre: "Estados Unidos", coords: [37.0902, -95.7129], zoom: 4, bandera: "estados_unidos.svg" },
      { nombre: "México", coords: [23.6345, -102.5528], zoom: 5, bandera: "mexico.svg" },
    ],
  },
  {
    titulo: "América Central y el Caribe",
    paises: [
      { nombre: "Antigua y Barbuda", coords: [17.0608, -61.7964], zoom: 10, bandera: "antigua_y_barbuda.svg" },
      { nombre: "Aruba", coords: [12.5211, -69.9683], zoom: 11, bandera: "aruba.svg" },
      { nombre: "Bahamas", coords: [25.0343, -77.3963], zoom: 7, bandera: "bahamas.svg" },
      { nombre: "Barbados", coords: [13.1939, -59.5432], zoom: 11, bandera: "barbados.svg" },
      { nombre: "Belice", coords: [17.1899, -88.4976], zoom: 8, bandera: "belice.svg" },
      { nombre: "Costa Rica", coords: [9.7489, -83.7534], zoom: 7, bandera: "costa_rica.svg" },
      { nombre: "Cuba", coords: [21.5218, -77.7812], zoom: 6, bandera: "cuba.svg" },
      { nombre: "El Salvador", coords: [13.7942, -88.8965], zoom: 8, bandera: "el_salvador.svg" },
      { nombre: "Granada", coords: [12.1165, -61.679], zoom: 11, bandera: "granada.svg" },
      { nombre: "Guatemala", coords: [15.7835, -90.2308], zoom: 7, bandera: "guatemala.svg" },
      { nombre: "Haití", coords: [18.9712, -72.2852], zoom: 8, bandera: "haiti.svg" },
      { nombre: "Honduras", coords: [15.2, -86.2419], zoom: 7, bandera: "honduras.svg" },
      { nombre: "Jamaica", coords: [18.1096, -77.2975], zoom: 9, bandera: "jamaica.svg" },
      { nombre: "Nicaragua", coords: [12.8654, -85.2072], zoom: 7, bandera: "nicaragua.svg" },
      { nombre: "Panamá", coords: [8.538, -80.7821], zoom: 7, bandera: "panama.svg" },
      { nombre: "Puerto Rico", coords: [18.2208, -66.5901], zoom: 9, bandera: "puerto_rico.svg" },
      { nombre: "República Dominicana", coords: [18.7357, -70.1627], zoom: 8, bandera: "republica_dominicana.svg" },
      { nombre: "Trinidad y Tobago", coords: [10.6918, -61.2225], zoom: 9, bandera: "trinidad_y_tobago.svg" },
    ],
  },
  {
    titulo: "América del Sur",
    paises: [
      { nombre: "Argentina", coords: [-34.6037, -58.3816], zoom: 5, bandera: "argentina.svg" },
      { nombre: "Bolivia", coords: [-16.2902, -63.5887], zoom: 6, bandera: "bolivia.svg" },
      { nombre: "Brasil", coords: [-14.235, -51.9253], zoom: 4, bandera: "brasil.svg" },
      { nombre: "Chile", coords: [-35.6751, -71.543], zoom: 5, bandera: "chile.svg" },
      { nombre: "Colombia", coords: [4.5709, -74.2973], zoom: 6, bandera: "colombia.svg" },
      { nombre: "Ecuador", coords: [-1.8312, -78.1834], zoom: 6, bandera: "ecuador.svg" },
      { nombre: "Guyana", coords: [4.8604, -58.9302], zoom: 7, bandera: "guyana.svg" },
      { nombre: "Paraguay", coords: [-23.4425, -58.4438], zoom: 6, bandera: "paraguay.svg" },
      { nombre: "Perú", coords: [-9.19, -75.0152], zoom: 5, bandera: "peru.svg" },
      { nombre: "Uruguay", coords: [-32.5228, -55.7658], zoom: 7, bandera: "uruguay.svg" },
      { nombre: "Venezuela", coords: [6.4238, -66.5897], zoom: 6, bandera: "venezuela.svg" },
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

      if (pais.bandera) {
        const img = document.createElement("img");
        img.src = `./assets/paises/${pais.bandera}`;
        img.alt = "";
        img.className = "country-flag";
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
