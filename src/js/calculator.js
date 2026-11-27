import { CONFIG_ARGENTINA } from "../../config/tarifas.js";

/**
 * Calcula los costos de combustible y peajes estimados para una ruta.
 * @param {object} route Ruta devuelta por OSRM ({ distance, duration, geometry }).
 * @param {object} options
 * @param {"auto"|"moto"} options.vehicleType Tipo de vehículo.
 * @param {number} options.consumptionPer100Km Consumo en litros cada 100 km.
 * @param {number} options.fuelPricePerLiter Precio del combustible en ARS por litro.
 * @returns {object} Métricas y costos calculados.
 */
export function calculateRouteCosts(route, { vehicleType, factorPeaje, consumptionPer100Km, fuelPricePerLiter }) {
  const vehicle = CONFIG_ARGENTINA.vehiculos[vehicleType] ?? CONFIG_ARGENTINA.vehiculos["VEH-02"];
  const tollFactor = typeof factorPeaje === "number" ? factorPeaje : vehicle.factorPeaje;
  const distanceKm = route.distance / 1000;
  const durationMinutes = Math.round(route.duration / 60);

  const liters = (distanceKm / 100) * consumptionPer100Km;
  const fuelCost = Math.round(liters * fuelPricePerLiter);

  // Estimación automática de peajes por distancia interurbana y factor de vehículo
  let tollCost = 0;
  if (distanceKm >= CONFIG_ARGENTINA.peajes.distanciaMinimaKm) {
    const baseToll = (distanceKm / 100) * CONFIG_ARGENTINA.peajes.costoPromedioPor100KmAuto;
    tollCost = Math.round(baseToll * tollFactor);
  }

  const totalCost = fuelCost + tollCost;

  return {
    distanceKm,
    durationMinutes,
    liters,
    fuelCost,
    tollCost,
    totalCost,
    geometry: route.geometry,
  };
}

/**
 * Formatea un monto en Pesos Argentinos.
 * @param {number} amount
 * @returns {string}
 */
export function formatCurrency(amount) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: CONFIG_ARGENTINA.moneda,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Formatea una duración en minutos a horas y minutos.
 * @param {number} totalMinutes
 * @returns {string}
 */
export function formatDuration(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes} min`;
  return `${hours} h ${minutes} min`;
}
