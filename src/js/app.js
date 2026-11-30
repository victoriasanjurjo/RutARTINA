import { CONFIG_ARGENTINA } from "../../config/tarifas.js";
import { VEHICULOS_ARGENTINA } from "../../config/vehiculos.js";
import { geocodePlace, suggestPlaces, fetchRoutes, fetchFuelPrices } from "./api.js";
import { calculateRouteCosts, formatCurrency, formatDuration } from "./calculator.js";

const landingPage = document.getElementById("landing-page");
const appShell = document.getElementById("app-shell");
const form = document.getElementById("route-form");
const originInput = document.getElementById("origin-input");
const destinationInput = document.getElementById("destination-input");
const vehicleSelect = document.getElementById("vehicle-select");
const vehicleHint = document.getElementById("vehicle-hint");
const fuelSelect = document.getElementById("fuel-select");
const fuelPriceLabel = document.getElementById("fuel-price-label");
const consumptionInput = document.getElementById("consumption-input");
const fuelPriceInput = document.getElementById("fuel-price-input");
const calculateBtn = document.getElementById("calculate-btn");
const statusMessage = document.getElementById("status-message");
const loadingSkeleton = document.getElementById("loading-skeleton");
const emptyState = document.getElementById("empty-state");
const resultsSection = document.getElementById("results-section");
const routesList = document.getElementById("routes-list");
const swapRouteBtn = document.getElementById("swap-route-btn");
const copySummaryBtn = document.getElementById("copy-summary-btn");
const mobileTabs = document.querySelectorAll(".mobile-tab");
const originSuggestions = document.getElementById("origin-suggestions");
const destinationSuggestions = document.getElementById("destination-suggestions");
const vehicleFilterChips = document.querySelectorAll(".filter-chip");
const fuelSourceBadge = document.getElementById("fuel-source-badge");
const paramsPreview = document.getElementById("params-preview");
const quickRouteChips = document.querySelectorAll(".quick-route-chip");

const resolvedPlaces = { origin: null, destination: null };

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

  appShell.dataset.mobileView = "sidebar";
  mobileTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const targetView = tab.dataset.view;
      appShell.dataset.mobileView = targetView;
      mobileTabs.forEach((t) => t.classList.toggle("is-active", t === tab));
      if (targetView === "map") {
        setTimeout(() => map.invalidateSize(), 60);
      }
    });
  });

  if (swapRouteBtn) {
    swapRouteBtn.addEventListener("click", () => {
      const prevOrigin = originInput.value;
      originInput.value = destinationInput.value;
      destinationInput.value = prevOrigin;
      const prevResolved = resolvedPlaces.origin;
      resolvedPlaces.origin = resolvedPlaces.destination;
      resolvedPlaces.destination = prevResolved;
      originInput.closest(".field-group")?.classList.remove("has-error");
      destinationInput.closest(".field-group")?.classList.remove("has-error");
    });
  }

  function updateParamsPreview() {
    if (!paramsPreview) return;
    const cons = Number.parseFloat(consumptionInput.value);
    const price = Number.parseFloat(fuelPriceInput.value);
    const consText = Number.isNaN(cons) ? "-" : cons.toFixed(1);
    const priceText = Number.isNaN(price) ? "-" : Math.round(price);
    paramsPreview.textContent = `${consText} L/100 km · $${priceText}/L`;
  }

  [originInput, destinationInput, consumptionInput, fuelPriceInput].forEach((input) => {
    input.addEventListener("input", () => {
      input.closest(".field-group")?.classList.remove("has-error");
      if (input === consumptionInput || input === fuelPriceInput) {
        updateParamsPreview();
      }
    });
  });

  function attachPlaceAutocomplete(inputEl, listEl, key) {
    let debounceTimer = null;
    let activeController = null;

    const closeList = () => {
      listEl.innerHTML = "";
      listEl.hidden = true;
    };

    inputEl.addEventListener("input", () => {
      resolvedPlaces[key] = null;
      const query = inputEl.value.trim();
      clearTimeout(debounceTimer);
      if (activeController) activeController.abort();

      if (query.length < 3) {
        closeList();
        return;
      }

      debounceTimer = setTimeout(async () => {
        activeController = new AbortController();
        try {
          const suggestions = await suggestPlaces(query, activeController.signal);
          listEl.innerHTML = "";
          if (suggestions.length === 0) {
            closeList();
            return;
          }

          suggestions.forEach((item) => {
            const li = document.createElement("li");
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "suggestion-item";
            btn.textContent = item.shortName;
            btn.addEventListener("click", () => {
              inputEl.value = item.shortName;
              resolvedPlaces[key] = item;
              inputEl.closest(".field-group")?.classList.remove("has-error");
              closeList();
            });
            li.appendChild(btn);
            listEl.appendChild(li);
          });
          listEl.hidden = false;
        } catch {
          // Ignorar errores de aborto de red
        }
      }, 320);
    });

    inputEl.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeList();
    });

    document.addEventListener("click", (e) => {
      if (!inputEl.closest(".autocomplete-group")?.contains(e.target)) {
        closeList();
      }
    });
  }

  if (originSuggestions && destinationSuggestions) {
    attachPlaceAutocomplete(originInput, originSuggestions, "origin");
    attachPlaceAutocomplete(destinationInput, destinationSuggestions, "destination");
  }

  quickRouteChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      originInput.value = chip.dataset.origin || "";
      destinationInput.value = chip.dataset.dest || "";
      resolvedPlaces.origin = null;
      resolvedPlaces.destination = null;
      form.requestSubmit();
    });
  });

  updateParamsPreview();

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

let activeFuels = CONFIG_ARGENTINA.combustibles;
let activeVehicleFilter = "all";
let selectedVehicle = VEHICULOS_ARGENTINA.find((v) => v.etiqueta === "Fiat Cronos") || VEHICULOS_ARGENTINA[0];

// Poblar selector de vehículos desde config/vehiculos.js (generado desde SQLite)
function renderVehicleOptions(filterType = "all") {
  activeVehicleFilter = filterType;
  const filtered =
    filterType === "all"
      ? VEHICULOS_ARGENTINA
      : VEHICULOS_ARGENTINA.filter((v) => v.tipo === filterType);

  vehicleSelect.innerHTML = "";
  filtered.forEach((veh) => {
    const option = document.createElement("option");
    option.value = String(veh.id);
    const tipoLabel = veh.tipo === "moto" ? "Moto" : "Auto";
    option.textContent = `${veh.etiqueta} — ${tipoLabel} (${veh.consumoRuta.toFixed(1)} L/100 km)`;
    vehicleSelect.appendChild(option);
  });

  const customOption = document.createElement("option");
  customOption.value = "custom";
  customOption.textContent = "Modelo personalizado — Ajustar consumo manual";
  vehicleSelect.appendChild(customOption);

  // Si el vehículo actual pertenece al catálogo filtrado se mantiene; si no, se selecciona el primero del catálogo
  const stillVisible = selectedVehicle && filtered.some((v) => v.id === selectedVehicle.id);
  if (stillVisible) {
    vehicleSelect.value = String(selectedVehicle.id);
  } else if (filtered.length > 0) {
    vehicleSelect.value = String(filtered[0].id);
  } else {
    vehicleSelect.value = "custom";
  }

  updateVehicleSelection();
}

function initVehicleSelector() {
  renderVehicleOptions("all");

  vehicleFilterChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      vehicleFilterChips.forEach((c) => c.classList.toggle("is-active", c === chip));
      renderVehicleOptions(chip.dataset.vehicleType || "all");
    });
  });
}

function updateVehicleSelection() {
  const val = vehicleSelect.value;
  if (val === "custom") {
    const isMoto = activeVehicleFilter === "moto";
    const factorPeaje = isMoto ? 0.5 : 1.0;
    selectedVehicle = {
      id: "custom",
      tipo: isMoto ? "moto" : "auto",
      etiqueta: "Personalizado",
      factorPeaje,
    };
    const peajeLabel = factorPeaje < 1 ? "Peaje 50%" : "Peaje 100%";
    vehicleHint.textContent = `Modelo personalizado · ${peajeLabel} · Ajusta el consumo manualmente`;
  } else {
    const match = VEHICULOS_ARGENTINA.find((v) => String(v.id) === val);
    if (match) {
      selectedVehicle = match;
      consumptionInput.value = match.consumoRuta.toFixed(1);
      const tipoLabel = match.tipo === "moto" ? "Motocicleta" : "Auto / Pick-up";
      const peajeLabel = match.factorPeaje < 1 ? "Peaje 50%" : "Peaje 100%";
      vehicleHint.textContent = `${tipoLabel} · ${peajeLabel}`;
    }
  }

  if (paramsPreview && fuelSelect?.value) {
    const cons = Number.parseFloat(consumptionInput.value);
    const price = Number.parseFloat(fuelPriceInput.value);
    const selectedFuel = activeFuels.find((c) => c.id === fuelSelect.value);
    const unit = selectedFuel?.unidad || "L";
    paramsPreview.textContent = `${Number.isNaN(cons) ? "-" : cons.toFixed(1)} L/100 km · $${Number.isNaN(price) ? "-" : Math.round(price)}/${unit}`;
  }
}

vehicleSelect.addEventListener("change", updateVehicleSelection);
initVehicleSelector();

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
    if (fuelSourceBadge) {
      fuelSourceBadge.textContent = "Precios oficiales en vivo";
      fuelSourceBadge.classList.add("is-live");
    }
  }
}

function updateFuelSelection() {
  const selected = activeFuels.find((c) => c.id === fuelSelect.value);
  if (!selected) return;
  fuelPriceInput.value = selected.precio;
  fuelPriceLabel.textContent = `Precio (ARS/${selected.unidad})`;
  if (paramsPreview) {
    const cons = Number.parseFloat(consumptionInput.value);
    paramsPreview.textContent = `${Number.isNaN(cons) ? "-" : cons.toFixed(1)} L/100 km · $${Math.round(selected.precio)}/${selected.unidad}`;
  }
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
let lastEvaluatedRoutes = [];
let selectedRouteIndex = 0;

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

function getPolylineStyle(idx, activeIdx) {
  if (idx === activeIdx) {
    return { color: "#0a0a0a", weight: 6, opacity: 1 };
  }
  if (idx === 0) {
    return { color: "#059669", weight: 5, opacity: 0.8 };
  }
  return { color: "#71717a", weight: 4, opacity: 0.55 };
}

function selectRoute(index, { scrollCard = false } = {}) {
  selectedRouteIndex = index;
  const cards = routesList.querySelectorAll(".route-card");
  cards.forEach((card, idx) => {
    const isSelected = idx === index;
    card.classList.toggle("is-selected", isSelected);
    if (isSelected && scrollCard) {
      card.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });

  renderedPolylines.forEach((layer, idx) => {
    layer.setStyle(getPolylineStyle(idx, index));
    if (idx === index) {
      layer.bringToFront();
      map.fitBounds(layer.getBounds(), { padding: [40, 40] });
    }
  });
}

if (copySummaryBtn) {
  copySummaryBtn.addEventListener("click", async () => {
    const route = lastEvaluatedRoutes[selectedRouteIndex];
    if (!route) return;
    const summary = [
      `RutARTINA — ${originInput.value.trim()} → ${destinationInput.value.trim()}`,
      `Vehículo: ${selectedVehicle?.etiqueta || "Personalizado"} (${consumptionInput.value} L/100 km)`,
      `Distancia: ${route.distanceKm.toFixed(1)} km · Tiempo: ${formatDuration(route.durationMinutes)}`,
      `Combustible: ${formatCurrency(route.fuelCost)} (${route.liters.toFixed(1)} L)`,
      `Peajes est.: ${formatCurrency(route.tollCost)}`,
      `Costo total estimado: ${formatCurrency(route.totalCost)}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(summary);
      copySummaryBtn.textContent = "¡Copiado!";
      copySummaryBtn.classList.add("is-copied");
      setTimeout(() => {
        copySummaryBtn.textContent = "Copiar resumen";
        copySummaryBtn.classList.remove("is-copied");
      }, 2000);
    } catch {
      setStatus("No se pudo copiar al portapapeles en este navegador.", "error");
    }
  });
}

function renderResults(evaluatedRoutes) {
  lastEvaluatedRoutes = evaluatedRoutes;
  selectedRouteIndex = 0;
  routesList.innerHTML = "";
  if (emptyState) emptyState.hidden = true;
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

    const polyline = L.geoJSON(route.geometry, {
      style: getPolylineStyle(index, 0),
    }).addTo(routeLayerGroup);

    polyline.on("click", () => selectRoute(index, { scrollCard: true }));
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

  originInput.closest(".field-group")?.classList.toggle("has-error", !originQuery);
  destinationInput.closest(".field-group")?.classList.toggle("has-error", !destQuery);
  consumptionInput.closest(".field-group")?.classList.toggle("has-error", Number.isNaN(consumptionPer100Km) || consumptionPer100Km <= 0);
  fuelPriceInput.closest(".field-group")?.classList.toggle("has-error", Number.isNaN(fuelPricePerLiter) || fuelPricePerLiter <= 0);

  if (!originQuery || !destQuery) {
    setStatus("Por favor, ingresa un origen y un destino.", "error");
    return;
  }

  if (Number.isNaN(consumptionPer100Km) || consumptionPer100Km <= 0 || Number.isNaN(fuelPricePerLiter) || fuelPricePerLiter <= 0) {
    setStatus("Verifica que el consumo y el precio del combustible sean mayores a 0.", "error");
    return;
  }

  calculateBtn.disabled = true;
  calculateBtn.textContent = "Calculando ruta...";
  resultsSection.hidden = true;
  if (emptyState) emptyState.hidden = true;
  if (loadingSkeleton) loadingSkeleton.hidden = false;
  clearMapLayers();
  setStatus("1/2 · Ubicando origen y destino...", "info");

  try {
    const [origin, destination] = await Promise.all([
      resolvedPlaces.origin || geocodePlace(originQuery),
      resolvedPlaces.destination || geocodePlace(destQuery),
    ]);

    setStatus("2/2 · Calculando rutas alternativas y costos...", "info");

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
    if (emptyState) emptyState.hidden = false;
    setStatus(error.message || "Ocurrió un error al calcular la ruta.", "error");
  } finally {
    if (loadingSkeleton) loadingSkeleton.hidden = true;
    calculateBtn.disabled = false;
    calculateBtn.textContent = "Calcular mejor ruta y costos";
  }
});
