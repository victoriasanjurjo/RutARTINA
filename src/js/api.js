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
