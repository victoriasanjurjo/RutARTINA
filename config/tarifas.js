/**
 * Configuración de referencia para Argentina (valores editables).
 * Todos los montos están expresados en Pesos Argentinos (ARS).
 */
export const CONFIG_ARGENTINA = {
  moneda: "ARS",
  simboloMoneda: "$",
  paisCodigo: "ar",
  centroMapaDefault: [-34.6037, -58.3816], // Buenos Aires
  zoomDefault: 6,

  /**
   * Perfiles de vehículos base.
   * consumoLitrosPor100Km: consumo promedio combinado en ruta.
   * precioLitroDefault: precio de referencia de Nafta Súper / Infinia en ARS.
   * factorPeaje: multiplicador respecto a la tarifa base de auto (motos suelen pagar ~50%).
   */
  vehiculos: {
    auto: {
      id: "auto",
      nombre: "Auto estándar",
      consumoLitrosPor100Km: 8.0,
      precioLitroDefault: 1150,
      factorPeaje: 1.0,
    },
    moto: {
      id: "moto",
      nombre: "Motocicleta",
      consumoLitrosPor100Km: 3.5,
      precioLitroDefault: 1150,
      factorPeaje: 0.5,
    },
  },

  /**
   * Parámetros de estimación automática de peajes por distancia/autopista.
   * Al usar OSRM público sin base de datos de cabinas exactas, se estima
   * una tarifa promedio por cada tramo de autopista/ruta concesionada.
   */
  peajes: {
    // Porcentaje aproximado de rutas nacionales/autopistas con peaje en trayectos interurbanos
    costoPromedioPor100KmAuto: 2200,
    // Mínimo de distancia (km) para considerar peajes en trayectos interurbanos
    distanciaMinimaKm: 15,
  },
};
