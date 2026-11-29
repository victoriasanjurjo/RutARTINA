import { CONFIG_ARGENTINA } from "../../config/tarifas.js";

const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";
const OSRM_URL = "https://router.project-osrm.org/route/v1/driving";
const ENERGIA_FUEL_URL =
  "https://datos.energia.gob.ar/api/3/action/datastore_search?resource_id=80ac25de-a44a-4445-9215-090cf55cfda5&limit=100";

/**
 * Obtiene precios actualizados de combustibles desde el endpoint oficial de Datos Energía.
 * Si falla la red o CORS, devuelve null para usar los valores locales de respaldo.
 * @returns {Promise<Array<{id: string, petrolera: string, nombre: string, unidad: string, precio: number}>|null>}
 */
export async function fetchFuelPrices() {
  try {
    const response = await fetch(ENERGIA_FUEL_URL, { headers: { Accept: "application/json" } });
    if (!response.ok) return null;

    const data = await response.json();
    const records = data?.result?.records;
    if (!Array.isArray(records) || records.length === 0) return null;

    const grouped = new Map();
    records.forEach((rec) => {
      const petrolera = (rec.empresabandera || rec.empresa || "Otra").trim();
      const producto = (rec.producto || "").trim();
      const precio = Number.parseFloat(rec.precio);
      if (!producto || Number.isNaN(precio) || precio <= 0) return;

      const key = `${petrolera}::${producto}`;
      if (!grouped.has(key)) {
        const unidad = producto.toUpperCase().includes("GNC") ? "m³" : "L";
        grouped.set(key, {
          id: key,
          petrolera,
          nombre: producto,
          unidad,
          precio: Math.round(precio),
        });
      }
    });

    return grouped.size > 0 ? Array.from(grouped.values()) : null;
  } catch {
    return null;
  }
}

/**
 * Normaliza abreviaturas comunes en búsquedas de localidades argentinas (Postel's Law).
 * @param {string} rawQuery
 * @returns {string}
 */
export function normalizePlaceQuery(rawQuery) {
  const cleaned = rawQuery.trim().replace(/\s+/g, " ");
  return cleaned
    .replace(/\bC\.?A\.?B\.?A\.?\b/gi, "Ciudad Autónoma de Buenos Aires")
    .replace(/\bBs\.?\s*As\.?\b/gi, "Buenos Aires");
}

/**
 * Obtiene sugerencias de localidades en Argentina usando Nominatim (OSM).
 * @param {string} query
 * @param {AbortSignal} [signal]
 * @returns {Promise<Array<{lat: number, lon: number, displayName: string, shortName: string}>>}
 */
export async function suggestPlaces(query, signal) {
  const normalized = normalizePlaceQuery(query);
  if (normalized.length < 3) return [];

  const params = new URLSearchParams({
    q: normalized,
    format: "json",
    limit: "5",
    countrycodes: CONFIG_ARGENTINA.paisCodigo,
    "accept-language": "es",
  });

  const response = await fetch(`${NOMINATIM_URL}?${params.toString()}`, {
    headers: { Accept: "application/json" },
    signal,
  });
  if (!response.ok) return [];

  const results = await response.json();
  if (!Array.isArray(results)) return [];

  return results.map((item) => {
    const parts = (item.display_name || "").split(",").map((p) => p.trim());
    const shortName = parts.slice(0, 3).join(", ") || item.display_name;
    return {
      lat: Number.parseFloat(item.lat),
      lon: Number.parseFloat(item.lon),
      displayName: item.display_name,
      shortName,
    };
  });
}

/**
 * Geocodifica una dirección o localidad en Argentina usando Nominatim (OSM).
 * @param {string} query Texto de búsqueda (ej. "Rosario, Santa Fe").
 * @returns {Promise<{lat: number, lon: number, displayName: string}>}
 */
export async function geocodePlace(query) {
  const normalized = normalizePlaceQuery(query);
  const params = new URLSearchParams({
    q: normalized,
    format: "json",
    limit: "1",
    countrycodes: CONFIG_ARGENTINA.paisCodigo,
    "accept-language": "es",
  });

  const response = await fetch(`${NOMINATIM_URL}?${params.toString()}`, {
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Error al buscar "${query}" (HTTP ${response.status}).`);
  }

  const results = await response.json();
  if (!Array.isArray(results) || results.length === 0) {
    throw new Error(`No se encontró la ubicación "${query}" en Argentina.`);
  }

  const first = results[0];
  return {
    lat: Number.parseFloat(first.lat),
    lon: Number.parseFloat(first.lon),
    displayName: first.display_name,
  };
}

/**
 * Obtiene rutas alternativas entre origen y destino usando OSRM público.
 * @param {{lat: number, lon: number}} origin
 * @param {{lat: number, lon: number}} destination
 * @returns {Promise<Array<{distance: number, duration: number, geometry: object}>>}
 */
export async function fetchRoutes(origin, destination) {
  const coordinates = `${origin.lon},${origin.lat};${destination.lon},${destination.lat}`;
  const params = new URLSearchParams({
    alternatives: "3",
    overview: "full",
    geometries: "geojson",
  });

  const response = await fetch(`${OSRM_URL}/${coordinates}?${params.toString()}`);
  if (!response.ok) {
    throw new Error(`Error al calcular la ruta (HTTP ${response.status}).`);
  }

  const data = await response.json();
  if (data.code !== "Ok" || !Array.isArray(data.routes) || data.routes.length === 0) {
    throw new Error("No se encontraron rutas disponibles entre esos puntos.");
  }

  return data.routes;
}
