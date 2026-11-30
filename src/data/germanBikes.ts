import { bikes } from './bikes';

const copy: Record<string, { year?: string; place: string; text: string; status?: string }> = {
  'cycles-france-sport': { place: 'Toulouse, Frankreich', text: 'Das Fahrrad, das fast 100 Jahre in einer Scheune wartete, mit einem Namensschild aus Messing und einem Flugblatt im Lenker.' },
  'wonder-saint-etienne': { place: 'Saint-Étienne, Frankreich', text: 'Monsieur Pauberts Rennrad für Straße und Bahn, erhalten mit Kaufbeleg, Originallack und Super Champion Course.' },
  'stella-veneta': { place: 'Conegliano, Italien', text: 'Ein italienisches Rennrad mit Campagnolo Cambio Corsa: der Schaltung mit zwei langen Hebeln, die Gleichgewicht und eine feste Reihenfolge verlangte.' },
  giame: { year: 'Frühe 1950er Jahre', place: 'Turin, Italien', text: 'Ein seltenes Turiner Rennrad, dessen gebohrte Sattelstütze, Simplex-Schaltung und erhaltene Giamé-Teile vom Streben nach geringem Gewicht erzählen.' },
  'favorit-f11-1959': { place: 'Tschechoslowakei / Serbien', status: 'Das Fahrrad eines Lesers · nicht in der Sammlung', text: 'Ein goldfarbenes Favorit-Rennrad mit Kaufbeleg, Vereinsausweis und Fotos seines ersten Besitzers Srbinko Drakšan.' },
  'schroder-1965': { place: 'Kopenhagen, Dänemark', text: 'Ein handgebautes Reynolds 531-Rennrad aus Kopenhagen. Das Werkstattbuch verbindet PS 1018 B mit Gert V. Nilsen und dem 22. Mai 1965.' },
  'gios-super-record': { place: 'Turin, Italien', text: 'Ein Gios-blaues Columbus-Rennrad mit Campagnolo Super Record und Details aus der großen Zeit des Brooklyn-Teams.' },
  'rossin-record': { place: 'Cavenago Brianza, Italien', text: 'Ein frühes italienisches Columbus SL-Rennrad mit Campagnolo Record, pantografierten Details und markantem gelb-blauem Lack.' },
  'olympia-1978': { year: '1978, laut Angabe', place: 'Italien', status: 'Früher in der Sammlung', text: 'Ein orangefarbenes italienisches Stahlrennrad mit Campagnolo Nuovo Gran Sport, Universal-Bremsen und Ofmega-Kurbelsatz, durch Besitzerfotos dokumentiert.' },
  'atala-sanremo': { place: 'Italien', status: 'Früher in der Sammlung', text: 'Ein rotes italienisches Rennrad mit Campagnolo, Gipiemme und einem Namen, der bis zu den Anfängen des Giro zurückführt.' },
  'bernardi-ca-1980': { place: 'Italien', status: 'Früher in der Sammlung', text: 'Ein türkisfarbenes italienisches Stahlrennrad mit Campagnolo Nuovo Gran Sport, Hochflanschnaben und Universal-Bremsen; die Verbindung zu Guido De Bernardi ist ungesichert.' },
  'koga-miyata-gentsracer-aero': { year: 'Modell 1983', place: 'Niederlande / Japan', status: 'Früher in der Sammlung', text: 'Ein silbergrünes Stahlrennrad mit Shimano 600 AX und Dyna-Drive aus der ersten großen aerodynamischen Komponentenphase.' },
  'faggin-1986': { place: 'Padua, Italien', text: 'Ein italienisches Columbus Aelle-Rennrad in originaler Netzlackierung mit Shimano 600 und Cinelli: eine Verbindung zweier Fahrradindustrien.' },
  'asmussen-super-prestige': { place: 'Aarhus, Dänemark', text: 'Ein dänisches Zeitfahrrad nach Sonderanfertigung mit kleinem Vorderrad, tiefem Vorderbau und Campagnolo aus der Funny-Bike-Zeit.' },
  'colnago-1993-tange-prestige': { place: 'Cambiago, Italien', text: 'Ein italienisches Rennrad aus japanischen Tange Prestige-Stahlrohren mit Shimano Dura-Ace der 7400-Serie und Campagnolo Shamal-Hochprofilrädern.' },
  'vitus-992': { place: 'Frankreich / Herning', status: 'Neu in der Sammlung · nicht restauriert', text: 'Ein französisches geklebtes Aluminiumrennrad mit dänischer Rahmennummer, Shimano 105 und Henning Jørgensens Namen auf den Rohren.' },
  'colnago-super-thron': { place: 'Cambiago, Italien', status: 'Früher in der Sammlung', text: 'Ein klassischer gemuffter Stahlrahmen mit Campagnolo Chorus und Shamal-Laufrädern aus dem Jahrzehnt, in dem Carbon an Bedeutung gewann.' },
  'battaglin-oria-7020': { place: 'Marostica, Italien', status: 'Neu in der Sammlung', text: 'Ein italienisches Aluminiumrennrad mit kräftigem Lack der 1990er Jahre, Shimano Ultegra und Campagnolo Atlanta 1996-Felgen.' },
  'principia-evolution': { place: 'Dänemark', text: 'Ein dänisches Aluminiumrennrad mit großen geformten Rohren, WEAVE-Carbongabel und Dura-Ace-Teilen aus den Jahren um Principias Eigentümerwechsel.' },
  'scapin-k6': { place: 'Italien', text: 'Ein modernes italienisches Carbonrennrad mit Campagnolo, Fulcrum-Laufrädern und aufeinander abgestimmtem Rahmen, Aufbau und Sitzposition.' },
};

export const germanBikes = bikes.map(bike => {
  const translation = copy[bike.slug];
  if (!translation) throw new Error(`Missing German collection translation: ${bike.slug}`);
  return { ...bike, status: undefined, ...translation };
});
