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

mowiz = []
for m in json.load(open(mowiz_path)):
    f = set(m['features'])
    p = {'id': 'WEB:mowiz-' + re.search(r'/(\d+)$', m['url']).group(1), 'kind': 'truck_parking', 'name': m['name'],
         'lat': round(m['lat'], 6), 'lon': round(m['lon'], 6), 'source': 'web', 'url': m['url']}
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
