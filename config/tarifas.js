/**
 * Configuración de referencia para Argentina (valores editables).
 * Basado en docs/Consumo_y_Costos_Nafta_Argentina_2026.csv.
 * Todos los montos están expresados en Pesos Argentinos (ARS).
 */
export const CONFIG_ARGENTINA = {
  moneda: "ARS",
  simboloMoneda: "$",
  paisCodigo: "ar",
  centroMapaDefault: [-34.6037, -58.3816], // Buenos Aires
  zoomDefault: 6,
  precioNaftaSuperDefault: 2049,

  /**
   * Catálogo de vehículos según Consumo_y_Costos_Nafta_Argentina_2026.csv.
   * consumoRuta: consumo_ruta_l_100km (L/100 km).
   * factorPeaje: 1.0 para autos/SUV/pick-ups, 0.5 para motocicletas.
   */
  vehiculos: {
    "VEH-01": {
      id: "VEH-01",
      nombre: "Auto Urbano / Citycar",
      subtipo: "Segmento A - Motor 1.0 a 1.2",
      modelos: "Fiat Mobi, Renault Kwid, Hyundai i10",
      consumoRuta: 5.2,
      consumoMixto: 6.2,
      factorPeaje: 1.0,
    },
    "VEH-02": {
      id: "VEH-02",
      nombre: "Hatchback Compacto",
      subtipo: "Segmento B - Motor 1.0T a 1.6",
      modelos: "Peugeot 208, VW Polo, Chevrolet Onix, Toyota Yaris",
      consumoRuta: 5.8,
      consumoMixto: 7.1,
      factorPeaje: 1.0,
    },
    "VEH-03": {
      id: "VEH-03",
      nombre: "Sedán Compacto",
      subtipo: "Segmento B con baúl - Motor 1.3 a 1.6",
      modelos: "Fiat Cronos, Nissan Versa, Chevrolet Onix Plus, VW Virtus",
      consumoRuta: 5.6,
      consumoMixto: 7.2,
      factorPeaje: 1.0,
    },
    "VEH-04": {
      id: "VEH-04",
      nombre: "Sedán Mediano",
      subtipo: "Segmento C - Motor 1.4T a 2.0",
      modelos: "Toyota Corolla, VW Vento, Nissan Sentra, Chevrolet Cruze",
      consumoRuta: 6.2,
      consumoMixto: 7.9,
      factorPeaje: 1.0,
    },
    "VEH-05": {
      id: "VEH-05",
      nombre: "Sedán Grande / Ejecutivo",
      subtipo: "Segmento D - Motor 2.0T a V6",
      modelos: "Toyota Camry, Honda Accord, VW Passat, Audi A4",
      consumoRuta: 7.2,
      consumoMixto: 9.3,
      factorPeaje: 1.0,
    },
    "VEH-06": {
      id: "VEH-06",
      nombre: "SUV Compacta (B-SUV)",
      subtipo: "Crossover urbano - Motor 1.0T a 1.6",
      modelos: "VW Nivus/T-Cross, Chevrolet Tracker, Jeep Renegade, Fiat Pulse",
      consumoRuta: 6.5,
      consumoMixto: 8.0,
      factorPeaje: 1.0,
    },
    "VEH-07": {
      id: "VEH-07",
      nombre: "SUV Mediana (C-SUV)",
      subtipo: "Familiar - Motor 1.3T a 2.0",
      modelos: "Toyota Corolla Cross, VW Taos, Jeep Compass, Ford Territory",
      consumoRuta: 7.4,
      consumoMixto: 9.1,
      factorPeaje: 1.0,
    },
    "VEH-08": {
      id: "VEH-08",
      nombre: "SUV Grande / Todoterreno",
      subtipo: "7 asientos / 4x4 - Motor 2.0T a 2.8/V6",
      modelos: "Toyota SW4, Jeep Commander, Ford Bronco Sport, VW Tiguan",
      consumoRuta: 9.2,
      consumoMixto: 11.3,
      factorPeaje: 1.0,
    },
    "VEH-09": {
      id: "VEH-09",
      nombre: "Auto Híbrido (HEV)",
      subtipo: "Sedán o SUV híbrido no enchufable",
      modelos: "Toyota Corolla Hybrid, Corolla Cross Hybrid, Renault Arkana",
      consumoRuta: 5.1,
      consumoMixto: 4.8,
      factorPeaje: 1.0,
    },
    "VEH-10": {
      id: "VEH-10",
      nombre: "Utilitario Liviano / Furgón",
      subtipo: "Trabajo urbano y reparto",
      modelos: "Renault Kangoo, Peugeot Partner, Fiat Fiorino",
      consumoRuta: 6.8,
      consumoMixto: 8.1,
      factorPeaje: 1.0,
    },
    "VEH-11": {
      id: "VEH-11",
      nombre: "Pick-up Compacta / Intermedia",
      subtipo: "Uso mixto ciudad/carga",
      modelos: "Fiat Toro, Ford Maverick, Renault Oroch, Chevrolet Montana",
      consumoRuta: 7.5,
      consumoMixto: 9.0,
      factorPeaje: 1.0,
    },
    "VEH-12": {
      id: "VEH-12",
      nombre: "Pick-up Mediana (Naftera)",
      subtipo: "Chasis largueros - Motor 2.5 a V6",
      modelos: "Toyota Hilux 2.7, Ford Ranger V6, Nissan Frontier Nafta",
      consumoRuta: 10.2,
      consumoMixto: 12.3,
      factorPeaje: 1.0,
    },
    "VEH-13": {
      id: "VEH-13",
      nombre: "Deportivo / Coupé",
      subtipo: "Alta performance - Motor Turbo / V6-V8",
      modelos: "Ford Mustang, VW Golf GTI, Toyota GR Yaris, BMW Serie 2",
      consumoRuta: 8.5,
      consumoMixto: 11.1,
      factorPeaje: 1.0,
    },
    "VEH-14": {
      id: "VEH-14",
      nombre: "Moto Baja Cilindrada",
      subtipo: "110cc a 150cc",
      modelos: "Honda Wave 110, Yamaha FZ, Honda GLH 150",
      consumoRuta: 2.1,
      consumoMixto: 2.2,
      factorPeaje: 0.5,
    },
    "VEH-15": {
      id: "VEH-15",
      nombre: "Moto Media/Alta Cilindrada",
      subtipo: "250cc a 650cc+",
      modelos: "Royal Enfield Himalayan, Honda Tornado, Benelli TRK",
      consumoRuta: 3.8,
      consumoMixto: 4.1,
      factorPeaje: 0.5,
    },
  },

  /**
   * Catálogo de combustibles según Precios_Combustibles_Argentina_2026.csv.
   */
  combustibles: [
    { id: "COMB-01", petrolera: "YPF", tipo: "Nafta Súper", nombre: "Súper (Grado 2)", unidad: "L", precio: 2049 },
    { id: "COMB-02", petrolera: "YPF", tipo: "Nafta Premium", nombre: "Infinia (Grado 3)", unidad: "L", precio: 2246 },
    { id: "COMB-03", petrolera: "YPF", tipo: "Gasoil Común", nombre: "Diesel 500 (Grado 2)", unidad: "L", precio: 2199 },
    { id: "COMB-04", petrolera: "YPF", tipo: "Gasoil Premium", nombre: "Infinia Diesel (Grado 3)", unidad: "L", precio: 2379 },
    { id: "COMB-05", petrolera: "YPF", tipo: "GNC", nombre: "Gas Natural Comprimido", unidad: "m³", precio: 835 },
    { id: "COMB-06", petrolera: "Shell", tipo: "Nafta Súper", nombre: "Shell Súper", unidad: "L", precio: 2161 },
    { id: "COMB-07", petrolera: "Shell", tipo: "Nafta Premium", nombre: "Shell V-Power Nafta", unidad: "L", precio: 2436 },
    { id: "COMB-08", petrolera: "Shell", tipo: "Gasoil Común", nombre: "Shell Evolux Diesel", unidad: "L", precio: 2282 },
    { id: "COMB-09", petrolera: "Shell", tipo: "Gasoil Premium", nombre: "Shell V-Power Diesel", unidad: "L", precio: 2537 },
    { id: "COMB-10", petrolera: "Shell", tipo: "GNC", nombre: "Gas Natural Comprimido", unidad: "m³", precio: 830 },
    { id: "COMB-11", petrolera: "Axion Energy", tipo: "Nafta Súper", nombre: "Axion Súper", unidad: "L", precio: 2117 },
    { id: "COMB-12", petrolera: "Axion Energy", tipo: "Nafta Premium", nombre: "Quantium Nafta", unidad: "L", precio: 2383 },
    { id: "COMB-13", petrolera: "Axion Energy", tipo: "Gasoil Común", nombre: "Axion Diesel X10", unidad: "L", precio: 2297 },
    { id: "COMB-14", petrolera: "Axion Energy", tipo: "Gasoil Premium", nombre: "Quantium Diesel X10", unidad: "L", precio: 2513 },
    { id: "COMB-15", petrolera: "Axion Energy", tipo: "GNC", nombre: "Gas Natural Comprimido", unidad: "m³", precio: 862 },
    { id: "COMB-16", petrolera: "Puma Energy", tipo: "Nafta Súper", nombre: "Puma Súper", unidad: "L", precio: 2059 },
    { id: "COMB-17", petrolera: "Puma Energy", tipo: "Nafta Premium", nombre: "Max Premium", unidad: "L", precio: 2310 },
    { id: "COMB-18", petrolera: "Puma Energy", tipo: "Gasoil Común", nombre: "Puma Diesel", unidad: "L", precio: 2227 },
    { id: "COMB-19", petrolera: "Puma Energy", tipo: "Gasoil Premium", nombre: "Ion Puma Diesel", unidad: "L", precio: 2447 },
    { id: "COMB-20", petrolera: "Puma Energy", tipo: "GNC", nombre: "Gas Natural Comprimido", unidad: "m³", precio: 855 },
  ],

  /**
   * Parámetros de estimación automática de peajes por distancia/autopista.
   */
  peajes: {
    costoPromedioPor100KmAuto: 2200,
    distanciaMinimaKm: 15,
  },
};
