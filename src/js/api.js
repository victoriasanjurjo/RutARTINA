import { CONFIG_ARGENTINA } from "../../config/tarifas.js";

const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";
const OSRM_URL = "https://router.project-osrm.org/route/v1/driving";

/**
 * Geocodifica una dirección o localidad en Argentina usando Nominatim (OSM).
 * @param {string} query Texto de búsqueda (ej. "Rosario, Santa Fe").
 * @returns {Promise<{lat: number, lon: number, displayName: string}>}
 */
export async function geocodePlace(query) {
  const params = new URLSearchParams({
    q: query,
    format: "json",
    limit: "1",
    countrycodes: CONFIG_ARGENTINA.paisCodigo,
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
    alternatives: "true",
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
