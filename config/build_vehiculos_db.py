import json
import os
import sqlite3

VEHICULOS = [
    # Autos y Pick-ups más vendidos en Argentina (últimos 15 años)
    ("auto", "Fiat", "Cronos", 5.6, 1.0),
    ("auto", "Peugeot", "208", 5.8, 1.0),
    ("auto", "Toyota", "Hilux", 9.8, 1.0),
    ("auto", "Volkswagen", "Gol Trend", 6.2, 1.0),
    ("auto", "Volkswagen", "Polo", 5.8, 1.0),
    ("auto", "Volkswagen", "Amarok", 9.5, 1.0),
    ("auto", "Chevrolet", "Onix", 5.7, 1.0),
    ("auto", "Chevrolet", "Cruze", 6.3, 1.0),
    ("auto", "Chevrolet", "Tracker", 6.5, 1.0),
    ("auto", "Toyota", "Etios", 5.5, 1.0),
    ("auto", "Toyota", "Yaris", 5.6, 1.0),
    ("auto", "Toyota", "Corolla", 6.1, 1.0),
    ("auto", "Toyota", "Corolla Cross", 6.8, 1.0),
    ("auto", "Ford", "Ranger", 9.8, 1.0),
    ("auto", "Ford", "Ka", 5.5, 1.0),
    ("auto", "Ford", "EcoSport", 6.9, 1.0),
    ("auto", "Ford", "Focus", 6.4, 1.0),
    ("auto", "Renault", "Sandero", 6.3, 1.0),
    ("auto", "Renault", "Kangoo", 6.8, 1.0),
    ("auto", "Renault", "Duster", 7.2, 1.0),
    ("auto", "Renault", "Clio Mio", 5.6, 1.0),
    ("auto", "Fiat", "Palio", 6.0, 1.0),
    ("auto", "Fiat", "Mobi", 5.2, 1.0),
    ("auto", "Fiat", "Toro", 7.5, 1.0),
    ("auto", "Nissan", "Versa", 5.6, 1.0),
    ("auto", "Nissan", "Frontier", 9.6, 1.0),
    ("auto", "Citroën", "C3", 5.9, 1.0),
    ("auto", "Jeep", "Renegade", 6.8, 1.0),
    # Autos clásicos / viejos populares en Argentina
    ("auto", "Fiat", "147", 6.8, 1.0),
    ("auto", "Fiat", "Duna", 7.0, 1.0),
    ("auto", "Fiat", "Uno", 6.5, 1.0),
    ("auto", "Renault", "12 (R12)", 7.5, 1.0),
    ("auto", "Renault", "9", 7.2, 1.0),
    ("auto", "Renault", "19", 7.4, 1.0),
    ("auto", "Peugeot", "504", 8.5, 1.0),
    ("auto", "Peugeot", "206", 6.2, 1.0),
    ("auto", "Ford", "Falcon", 11.5, 1.0),
    ("auto", "Ford", "Escort", 7.2, 1.0),
    ("auto", "Chevrolet", "Corsa", 6.4, 1.0),
    ("auto", "Chevrolet", "Classic", 6.3, 1.0),
    ("auto", "Chevrolet", "Astra", 7.2, 1.0),
    ("auto", "Chevrolet", "Spin", 7.1, 1.0),
    ("auto", "Chevrolet", "S10", 9.6, 1.0),
    ("auto", "Volkswagen", "Gol", 6.8, 1.0),
    ("auto", "Volkswagen", "Bora", 7.3, 1.0),
    ("auto", "Volkswagen", "Fox", 6.4, 1.0),
    ("auto", "Volkswagen", "Suran", 6.7, 1.0),
    ("auto", "Volkswagen", "Voyage", 6.3, 1.0),
    ("auto", "Volkswagen", "Saveiro", 6.9, 1.0),
    ("auto", "Fiat", "Siena", 6.4, 1.0),
    ("auto", "Fiat", "Punto", 6.1, 1.0),
    ("auto", "Fiat", "Strada", 6.8, 1.0),
    ("auto", "Ford", "Fiesta", 6.0, 1.0),
    ("auto", "Peugeot", "207", 6.1, 1.0),
    ("auto", "Peugeot", "307", 6.8, 1.0),
    ("auto", "Peugeot", "308", 6.6, 1.0),
    ("auto", "Peugeot", "Partner", 6.9, 1.0),
    ("auto", "Renault", "Clio", 5.8, 1.0),
    ("auto", "Renault", "Mégane", 6.9, 1.0),
    ("auto", "Renault", "Logan", 6.4, 1.0),
    ("auto", "Citroën", "Berlingo", 6.9, 1.0),
    ("auto", "Citroën", "C4", 6.8, 1.0),
    ("auto", "Honda", "Civic", 6.4, 1.0),
    ("auto", "Honda", "Fit", 5.7, 1.0),
    ("auto", "Honda", "HR-V", 6.6, 1.0),
    # Motos más vendidas en Argentina (últimos 15 años)
    ("moto", "Honda", "Wave 110S", 2.0, 0.5),
    ("moto", "Motomel", "B110", 2.1, 0.5),
    ("moto", "Corven", "Energy 110", 2.1, 0.5),
    ("moto", "Gilera", "Smash 110", 2.1, 0.5),
    ("moto", "Keller", "Crono Classic 110", 2.1, 0.5),
    ("moto", "Zanella", "ZB 110", 2.1, 0.5),
    ("moto", "Honda", "GLH 150 Gaucha", 2.4, 0.5),
    ("moto", "Honda", "XR 150L", 2.6, 0.5),
    ("moto", "Honda", "XR 250 Tornado", 3.5, 0.5),
    ("moto", "Yamaha", "FZ-S FI 150", 2.3, 0.5),
    ("moto", "Yamaha", "YBR 125", 2.2, 0.5),
    ("moto", "Bajaj", "Rouser NS 200", 3.1, 0.5),
    ("moto", "Royal Enfield", "Himalayan 411", 3.8, 0.5),
    ("moto", "Benelli", "TRK 502", 4.3, 0.5),
    # Motos históricas y más vendidas de los últimos 30 años en Argentina
    ("moto", "Honda", "CG 150 Titan", 2.4, 0.5),
    ("moto", "Honda", "Biz 125", 2.1, 0.5),
    ("moto", "Honda", "CB 190R", 2.6, 0.5),
    ("moto", "Honda", "CBX 250 Twister", 3.3, 0.5),
    ("moto", "Honda", "XR 125L", 2.5, 0.5),
    ("moto", "Yamaha", "Crypton 110", 2.0, 0.5),
    ("moto", "Yamaha", "XTZ 125", 2.5, 0.5),
    ("moto", "Yamaha", "XTZ 250", 3.4, 0.5),
    ("moto", "Yamaha", "FZ16", 2.4, 0.5),
    ("moto", "Suzuki", "AX 100", 2.5, 0.5),
    ("moto", "Suzuki", "GN 125", 2.3, 0.5),
    ("moto", "Suzuki", "EN 125", 2.3, 0.5),
    ("moto", "Motomel", "Skua 150", 2.6, 0.5),
    ("moto", "Corven", "Triax 150", 2.6, 0.5),
    ("moto", "Zanella", "RX 150", 2.5, 0.5),
    ("moto", "Guerrero", "Trip 110", 2.1, 0.5),
    ("moto", "Bajaj", "Rouser 135", 2.2, 0.5),
    ("moto", "Bajaj", "Dominar 400", 3.8, 0.5),
]

db_path = os.path.join("config", "vehiculos_argentina.db")
if os.path.exists(db_path):
    os.remove(db_path)

conn = sqlite3.connect(db_path)
cur = conn.cursor()
cur.execute(
    """
    CREATE TABLE vehiculos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tipo TEXT NOT NULL,
        marca TEXT NOT NULL,
        modelo TEXT NOT NULL,
        consumo_ruta REAL NOT NULL,
        factor_peaje REAL NOT NULL
    )
    """
)
cur.executemany(
    "INSERT INTO vehiculos (tipo, marca, modelo, consumo_ruta, factor_peaje) VALUES (?, ?, ?, ?, ?)",
    VEHICULOS,
)
conn.commit()

rows = cur.execute(
    "SELECT id, tipo, marca, modelo, consumo_ruta, factor_peaje FROM vehiculos ORDER BY marca, modelo"
).fetchall()
conn.close()

js_data = [
    {
        "id": r[0],
        "tipo": r[1],
        "marca": r[2],
        "modelo": r[3],
        "etiqueta": f"{r[2]} {r[3]}",
        "consumoRuta": r[4],
        "factorPeaje": r[5],
    }
    for r in rows
]

with open(os.path.join("config", "vehiculos.js"), "w", encoding="utf-8") as f:
    f.write("// Generado desde config/vehiculos_argentina.db\n")
    f.write("export const VEHICULOS_ARGENTINA = ")
    json.dump(js_data, f, ensure_ascii=False, indent=2)
    f.write(";\n")

print(f"OK: {len(js_data)} vehiculos en SQLite y vehiculos.js")
