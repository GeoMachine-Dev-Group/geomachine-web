"""Genera src/data/parkings-manuales.json: parkings que faltan en OSM, sacados de la web del propio parking o de su red.

Orden de preferencia: confirmados a mano (lista `hand`) > red mowiz TRUCK > red Moeve Truck Village.
Se descarta lo que esté a menos de 500 m de un certificado UE o de algo ya añadido (mismo sitio en dos redes).
Entradas (no se suben al repo, se rehacen al actualizar): mowiz.json = datos estructurados ParkingFacility de cada
ficha de mowiztruck.com/es; moeve.txt = «clave|nombre|dirección|lat|lon» de cada ficha de
moeve.es/es/cerca-de-ti/parking-programa-truck-village/ (la web exige navegador: se lee desde él).
Uso: python3 scripts/parkings-manuales.py mowiz.json moeve.txt src/data/parkings-certificados.json src/data/parkings-manuales.json
Después: node scripts/parkings-datos.mjs <osm.ndjson>
"""
import json, math, re, sys

mowiz_path, moeve_path, cert_path, out = sys.argv[1:5]


def km(a, b):
    r = math.pi / 180
    h = math.sin((b['lat'] - a['lat']) * r / 2) ** 2 + math.cos(a['lat'] * r) * math.cos(b['lat'] * r) * math.sin((b['lon'] - a['lon']) * r / 2) ** 2
    return 2 * 6371 * math.asin(math.sqrt(h))


hand = [
    {'id': 'WEB:alcazar-torrejon', 'kind': 'truck_parking', 'name': 'Alcázar Estacionamientos', 'lat': 40.47686, 'lon': -3.430137,
     'source': 'web', 'supervised': True, 'spaces': 80, 'address': 'Calle Mario Vargas Llosa 28, 28850 Torrejón de Ardoz (Madrid). A-2, salida 24',
     'url': 'https://alcazarestacionamientos.es/'},
    {'id': 'WEB:ctc-coslada', 'kind': 'truck_parking', 'name': 'Aparcamiento de camiones del Centro de Transportes de Coslada', 'lat': 40.43593, 'lon': -3.55464,
     'source': 'web', 'address': 'Centro de Transportes de Coslada, avenida de Alemania, 28821 Coslada (Madrid)',
     'url': 'https://www.cadenadesuministro.es/noticias/transportes-cerezuela-inaugura-un-aparcamiento-para-camiones-en-coslada_1223168_102.html'},
    {'id': 'WEB:mercamadrid', 'kind': 'truck_parking', 'name': 'Aparcamiento de camiones de Mercamadrid (plataforma baja)', 'lat': 40.35738, 'lon': -3.66748,
     'source': 'web', 'paid': True, 'toilets': True, 'shower': True, 'address': 'Mercamadrid, plataforma baja, 28053 Madrid',
     'url': 'https://www.mercamadrid.es/nuevos-aseos-duchas-aparcamiento-camiones/'},
    {'id': 'WEB:valdemoro-albresa', 'kind': 'truck_parking', 'name': 'Aparcamiento municipal de camiones de Valdemoro', 'lat': 40.21219, 'lon': -3.68672,
     'source': 'web', 'address': 'Calle París s/n, polígono industrial Albresa, 28342 Valdemoro (Madrid)',
     'url': 'https://turismo.valdemoro.es/direcciones/'},
    {'id': 'WEB:logival-silla', 'kind': 'truck_parking', 'name': 'Logival Parking', 'lat': 39.350606, 'lon': -0.424374,
     'source': 'web', 'supervised': True, 'spaces': 300, 'address': 'Avenida Espioca 275, 46460 Silla (Valencia)',
     'url': 'https://www.logival.eu/'},
    {'id': 'WEB:parcava-paterna', 'kind': 'truck_parking', 'name': 'Parcava Valencia', 'lat': 39.543197, 'lon': -0.467256,
     'source': 'web', 'supervised': True, 'address': 'Paterna (Valencia)',
     'url': 'https://www.parkingcamiones24hvalencia.es/'},
    {'id': 'WEB:sag-sagunto', 'kind': 'truck_parking', 'name': 'Parking de camiones de Sagunto (SAG, municipal)', 'lat': 39.662594, 'lon': -0.252196,
     'source': 'web', 'paid': True, 'supervised': True, 'spaces': 380, 'shower': True,
     'address': 'Calle Madame Curie, polígono industrial Sepes, 46520 Sagunto (Valencia)',
     'url': 'https://sag.es/parking-camiones-sagunto/'},
    {'id': 'WEB:campa-nules', 'kind': 'truck_parking', 'name': 'Campa Nules', 'lat': 39.825958, 'lon': -0.172972,
     'source': 'web', 'address': 'Calle B, polígono La Mina, 12520 Nules (Castellón). AP-7, A-7 y N-340',
     'url': 'https://www.parkingdecamiones.com/campa-nules-parking-camiones-castellon/'},
]

# Dirección de cada ficha mowiz (streetAddress de su JSON-LD), limpiada a mano. Donde la ficha solo da un código Plus o
# un dato que no cuadra con sus coordenadas (5, 19, 25, 29, 45, 49, 55), manda la ficha Moeve del mismo sitio o la calle
# que sale de las coordenadas (Nominatim). Comprobado el 5 dic 2026.
MOWIZ_ADDRESS = {
    11: 'Arantzar kalea 21, 01400 Laudio/Llodio (Álava)',
    13: 'Calle Eratóstenes 15, 28906 Getafe (Madrid)',
    15: 'Camino del Álamo 2, 28947 Fuenlabrada (Madrid)',
    19: 'Carretera A-4, km 47,3, 28300 Aranjuez (Madrid)',
    21: 'Carretera de Santander 34-36, 34003 Palencia',
    25: 'Paseo de los Cosillos, 45221 Esquivias (Toledo)',
    27: 'Carretera de Pinto a Parla, km 5, 28320 Pinto (Madrid)',
    29: 'Calle Mas de Alagón 7, 46394 Riba-roja de Túria (Valencia)',
    31: 'CV-411, 46900 Torrent (Valencia)',
    33: 'Carretera Fuente en Corts 231, 46013 Valencia',
    35: 'Muelle de Ribera Poniente, puerto de Almería, 04002 Almería',
    41: "Carrer de l'Alcota 13, 46940 Manises (Valencia)",
    43: 'Calle Migjorn 4, 12539 Les Alqueries (Castellón)',
    45: 'Calle Bélgica, polígono La Granadina, 03340 San Isidro (Alicante)',
    47: 'Calle Joaquín Turina 17, polígono Francisco Montenegro, Huelva',
    49: 'Autovía A-2, 19160 Guadalajara',
    51: 'A-1, km 187, 09349 Fontioso (Burgos)',
    53: 'N-620, km 313, 37500 Valdecarpinteros, Ciudad Rodrigo (Salamanca)',
    55: 'A-2, km 107, 19268 Mirabueno (Guadalajara)',
    57: 'A-4, km 280, 23210 Los Ríos, Guarromán (Jaén)',
    59: 'Avenida Diagonal Plaza 11, 50197 Zaragoza',
    61: 'N-232, calle del Pilar, parcela 5, 26511 El Villar de Arnedo (La Rioja)',
    63: 'Autovía A-3, km 266,1, 46315 Caudete de las Fuentes (Valencia)',
    65: 'Carretera de Irún a Vitoria-Gasteiz (A-1), km 392, 31809 Ziordia (Navarra)',
}

mowiz = []
for m in json.load(open(mowiz_path)):
    f = set(m['features'])
    n = int(re.search(r'/(\d+)$', m['url']).group(1))
    p = {'id': f'WEB:mowiz-{n}', 'kind': 'truck_parking', 'name': m['name'],
         'lat': round(m['lat'], 6), 'lon': round(m['lon'], 6), 'source': 'web', 'url': m['url']}
    if n in MOWIZ_ADDRESS: p['address'] = MOWIZ_ADDRESS[n]
    if 'Seguridad 24/7' in f: p['supervised'] = True
    if 'Aseos' in f: p['toilets'] = True
    if 'Duchas' in f: p['shower'] = True
    mowiz.append(p)

moeve = []
for line in open(moeve_path, encoding='utf8'):
    key, name, addr, lat, lon = line.rstrip('\n').split('|')
    moeve.append({'id': 'WEB:moeve-' + key.split('/')[1], 'kind': 'truck_parking', 'name': name.strip(), 'lat': float(lat), 'lon': float(lon),
                  'source': 'web', 'address': addr.strip(' ,'),
                  'url': 'https://www.moeve.es/es/cerca-de-ti/parking-programa-truck-village/' + key})

certified = json.load(open(cert_path))
rows, dropped = [], []
for p in hand + mowiz + moeve:
    near = [q for q in certified + rows if km(p, q) < 0.5]
    if near:
        dropped.append(f"{p['name']} ~ {near[0]['name']}")
    else:
        rows.append(p)

with open(out, 'w') as fh:
    fh.write('[\n' + ',\n'.join('  ' + json.dumps(r, ensure_ascii=False) for r in rows) + '\n]\n')
print(len(rows), 'sitios;', len(dropped), 'repetidos:', file=sys.stderr)
for d in dropped: print('  -', d, file=sys.stderr)
