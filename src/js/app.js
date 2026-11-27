import { CONFIG_ARGENTINA } from "../../config/tarifas.js";
import { VEHICULOS_ARGENTINA } from "../../config/vehiculos.js";
import { geocodePlace, fetchRoutes, fetchFuelPrices } from "./api.js";
import { calculateRouteCosts, formatCurrency, formatDuration } from "./calculator.js";

const landingPage = document.getElementById("landing-page");
const appShell = document.getElementById("app-shell");
const form = document.getElementById("route-form");
const originInput = document.getElementById("origin-input");
const destinationInput = document.getElementById("destination-input");
const vehicleSearch = document.getElementById("vehicle-search");
const vehiclesDatalist = document.getElementById("vehicles-datalist");
const vehicleHint = document.getElementById("vehicle-hint");
const fuelSelect = document.getElementById("fuel-select");
const fuelPriceLabel = document.getElementById("fuel-price-label");
const consumptionInput = document.getElementById("consumption-input");
const fuelPriceInput = document.getElementById("fuel-price-input");
const calculateBtn = document.getElementById("calculate-btn");
const statusMessage = document.getElementById("status-message");
const resultsSection = document.getElementById("results-section");
const routesList = document.getElementById("routes-list");

const PREVIEW_MODES = {
  auto: {
    model: "Fiat Cronos 1.3",
    consumption: "6.4 L/100 km",
    fuel: "Nafta Súper · YPF",
    total: "$ 104.850",
    fuelCost: "$ 91.150 (44.5 L)",
    tollCost: "$ 13.700 (100%)",
  },
  moto: {
    model: "Honda CB 190R",
    consumption: "2.8 L/100 km",
    fuel: "Nafta Súper · YPF",
    total: "$ 46.720",
    fuelCost: "$ 39.870 (19.5 L)",
    tollCost: "$ 6.850 (50%)",
  },
};

function initLandingInteractions() {
  document.querySelectorAll(".js-open-app").forEach((btn) => {
    btn.addEventListener("click", () => {
      landingPage.hidden = true;
      appShell.hidden = false;
      setTimeout(() => map.invalidateSize(), 60);
    });
  });

  const backBtn = document.getElementById("back-to-landing");
  if (backBtn) {
    backBtn.addEventListener("click", () => {
      appShell.hidden = true;
      landingPage.hidden = false;
    });
  }

  const toggleBtns = document.querySelectorAll(".preview-toggle .toggle-btn");
  toggleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      toggleBtns.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      const data = PREVIEW_MODES[btn.dataset.mode];
      if (!data) return;
      document.getElementById("preview-model").textContent = data.model;
      document.getElementById("preview-consumption").textContent = data.consumption;
      document.getElementById("preview-fuel").textContent = data.fuel;
      document.getElementById("preview-total").textContent = data.total;
      document.getElementById("preview-fuel-cost").textContent = data.fuelCost;
      document.getElementById("preview-toll-cost").textContent = data.tollCost;
    });
  });
}

initLandingInteractions();

let selectedVehicle = VEHICULOS_ARGENTINA.find((v) => v.etiqueta === "Fiat Cronos") || VEHICULOS_ARGENTINA[0];

// Poblar datalist de autocompletado desde config/vehiculos.js (generado desde SQLite)
function initVehicleSearch() {
  VEHICULOS_ARGENTINA.forEach((veh) => {
    const option = document.createElement("option");
    option.value = veh.etiqueta;
    option.label = `${veh.tipo === "moto" ? "Moto" : "Auto"} · ${veh.consumoRuta} L/100 km`;
    vehiclesDatalist.appendChild(option);
  });
  vehicleSearch.value = selectedVehicle.etiqueta;
  updateVehicleFromSearch();
}

function updateVehicleFromSearch() {
  const query = vehicleSearch.value.trim().toLowerCase();
  const match = VEHICULOS_ARGENTINA.find((v) => v.etiqueta.toLowerCase() === query);
  if (match) {
    selectedVehicle = match;
    consumptionInput.value = match.consumoRuta.toFixed(1);
    const tipoLabel = match.tipo === "moto" ? "Motocicleta" : "Auto / Pick-up";
    const peajeLabel = match.factorPeaje < 1 ? "Peaje 50%" : "Peaje 100%";
    vehicleHint.textContent = `${tipoLabel} · ${peajeLabel}`;
  } else {
    vehicleHint.textContent = "Modelo personalizado · Ajusta el consumo manualmente";
  }
}

vehicleSearch.addEventListener("input", updateVehicleFromSearch);
vehicleSearch.addEventListener("change", updateVehicleFromSearch);
initVehicleSearch();

let activeFuels = CONFIG_ARGENTINA.combustibles;

function renderFuelOptions(fuels) {
  activeFuels = fuels;
  fuelSelect.innerHTML = "";
  activeFuels.forEach((comb) => {
    const option = document.createElement("option");
    option.value = comb.id;
    option.textContent = `${comb.petrolera} — ${comb.nombre} ($${comb.precio}/${comb.unidad})`;
    fuelSelect.appendChild(option);
  });
  fuelSelect.value = activeFuels[0]?.id || "";
  updateFuelSelection();
}

async function initFuelSelector() {
  renderFuelOptions(CONFIG_ARGENTINA.combustibles);
  const liveFuels = await fetchFuelPrices();
  if (liveFuels && liveFuels.length > 0) {
    renderFuelOptions(liveFuels);
  }
}

function updateFuelSelection() {
  const selected = activeFuels.find((c) => c.id === fuelSelect.value);
  if (!selected) return;
  fuelPriceInput.value = selected.precio;
  fuelPriceLabel.textContent = `Precio (ARS/${selected.unidad})`;
}

fuelSelect.addEventListener("change", updateFuelSelection);
initFuelSelector();

// Inicializar mapa Leaflet
const map = L.map("map").setView(
  CONFIG_ARGENTINA.centroMapaDefault,
  CONFIG_ARGENTINA.zoomDefault
);

L.tileLayer(
  "https://wms.ign.gob.ar/geoserver/gwc/service/tms/1.0.0/capabaseargenmap@EPSG%3A3857@png/{z}/{x}/{-y}.png",
  {
    attribution:
      '&copy; <a href="https://www.ign.gob.ar/">Instituto Geográfico Nacional (IGN)</a> | <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    tms: true,
    maxZoom: 18,
  }
).addTo(map);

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

  const bestCost = evaluatedRoutes[0]?.totalCost ?? 0;

  evaluatedRoutes.forEach((route, index) => {
    const isBest = index === 0;
    const diffCost = route.totalCost - bestCost;
    const diffLabel = !isBest && diffCost > 0 ? ` (+${formatCurrency(diffCost)})` : "";
    const refuelText =
      route.refuelStops.length > 0
        ? `Cargar combustible cerca del ${route.refuelStops.map((km) => `km ${km}`).join(" y ")}`
        : "Autonomía suficiente (sin paradas obligatorias)";

    const card = document.createElement("article");
    card.className = `route-card ${isBest ? "is-best is-selected" : ""}`;
    card.tabIndex = 0;

    card.innerHTML = `
      <div class="route-card-header">
        <span class="route-badge">${isBest ? "Mejor ruta" : `Alternativa ${index}${diffLabel}`}</span>
        <span class="route-total mono">${formatCurrency(route.totalCost)}</span>
      </div>
      <div class="route-metrics">
        <span>Distancia: <strong>${route.distanceKm.toFixed(1)} km</strong></span>
        <span>Tiempo: <strong>${formatDuration(route.durationMinutes)}</strong></span>
        <span>Combustible: <strong>${formatCurrency(route.fuelCost)}</strong> (${route.liters.toFixed(1)} L)</span>
        <span>Peajes est.: <strong>${formatCurrency(route.tollCost)}</strong></span>
      </div>
      <div class="route-refuel-tip">${refuelText}</div>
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
  const factorPeaje = selectedVehicle?.factorPeaje ?? 1.0;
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
          factorPeaje,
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
