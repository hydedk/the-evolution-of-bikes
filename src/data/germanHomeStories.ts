import { approvedStories20261102 } from './approvedStories20261102';
import type { StoryMeta } from './stories';

// Teasers only. Article access and publication dates remain controlled by the
// original story list and promotion plan; these translations do not release articles.
const copy: Record<string, { title: string; text: string }> = {
  'soeren-lilholt-angrebslyst': {
    title: 'Søren Lilholt fuhr, um anzugreifen',
    text: 'Das Grüne Trikot der Tour musste er wieder abgeben. Seinen Sieg in Harelbeke 1990 konnte Søren Lilholt behalten.',
  },
  'vm-ronse-1988': {
    title: 'Der umstrittene WM-Sprint in Ronse',
    text: 'Fondriest kam vorbei, als Bauer und Criquielion zusammenstießen. Der WM-Sprint 1988 wurde auf der Straße und am Jurytisch entschieden.',
  },
  'snyd-soem-tour-de-france-1904': {
    title: 'Betrug, Nägel und die Tour de France im Chaos',
    text: 'Der Skandal, der die Tour beinahe beendete, und der Weg vom Wanderzirkus zum organisierten Sport.',
  },
  'peppino-drali-bianchi-ved-filebaenken': {
    title: 'Bianchi auf dem Unterrohr, Drali an der Werkbank',
    text: 'Peppino Drali baute in Mailand maßgefertigte Bianchi-Rahmen. Der Name auf dem Rohr kam von der großen Fabrik; die Passform und die Handarbeit kamen aus der kleinen Werkstatt.',
  },
  'soigneuren-og-maden-i-1970erne': {
    title: 'Steak um fünf und Kaffee mit Cognac',
    text: 'Bevor es Gels und genaue Kohlenhydratpläne gab, packte der Soigneur Sandwiches, Obst und Kuchen ein, füllte die Trinkflaschen und versuchte, die Fahrer über einen langen Arbeitstag hinweg mit Essen zu versorgen.',
  },
  'hjelm-regler-sikkerhed': {
    title: 'Als der Helm zur Pflicht wurde',
    text: 'Im Mai 2003 musste Jacky Durand seinen Ledersturzring austauschen. Eine neue Vorschrift war vom Verhandlungstisch auf der Straße angekommen.',
  },
  'muffer-lugs-staalramme': {
    title: 'Die Muffen, die den Stahlrahmen zusammenhielten',
    text: 'Bevor der Lack aufgetragen wurde, mussten Rohre und Muffen zusammenpassen. Ein altes Wonder zeigt die Kanten, die erhalten blieben.',
  },
  'kaj-allan-olsen-fritz-ravn-makkerskab': {
    title: 'Olsen und Ravn: zwei unterschiedliche Stopps bei der Tour',
    text: 'Fritz Ravns Kette und Kaj Allan Olsens Handgelenk erzählen von zwei der dänischen Tour-Versuche im Jahr 1958.',
  },
  'rolf-soerensen-klassikernes-dansker': {
    title: 'Rolf Sørensens letzte Kilometer in Flandern',
    text: 'Ballerini griff an, Moncassin schloss die Lücke, und Sørensen trat an. Die Flandern-Rundfahrt 1997 wurde vor dem gemeinsamen Sprint entschieden.',
  },
  'bremsekabler-foer-1950': {
    title: 'Die Bremszüge verliefen frei über dem Lenker',
    text: 'Am Wonder-Rennrad lassen sich die Bögen der Bremszüge von den Hebeln aus verfolgen. Sie mussten Zugkraft übertragen und zugleich Platz zum Lenken lassen.',
  },
  'klamer-lykke-kay-werners-makkere': {
    title: 'Klamer und Lykke: jeder mit seinem Platz an Kay Werners Seite',
    text: 'Klamer hatte die Erwartungen mitgeprägt. Palle Lykke übernahm einen Platz und hatte seine eigene Karriere noch vor sich.',
  },
  'guimard-tre-tour-kaptajner': {
    title: 'Guimard musste einen neuen Kapitän finden',
    text: 'Hinault konnte 1983 nicht starten. Fignon war noch nie die Tour gefahren. Guimard musste die Mannschaft durch den Juli bringen.',
  },
  'montreal-vm-1974-merckx': {
    title: 'Merckx holte in Montréal das dritte Trikot',
    text: 'Poulidor hielt bis zum Schluss mit. Am Mont Royal vollendete Merckx seine Saison mit Giro, Tour und Weltmeisterschaft.',
  },
  'bottecchia-sidste-tur-1927': {
    title: 'Bottecchias letzte Fahrt blieb ungeklärt',
    text: 'Er wurde verletzt im Friaul gefunden und starb zwölf Tage später. Die Theorien nahmen bald mehr Raum ein als die gesicherten Angaben.',
  },
  'shimano-600-arabesque': {
    title: 'Die Arabesken sollten zum Stahlrahmen passen',
    text: 'Shimano 600 EX erhielt 1978 Ornamente und praktische Lösungen, in die Hinweise europäischer Mechaniker eingeflossen waren.',
  },
  'hans-henrik-oersted-forfoelgelse': {
    title: 'Ørsted musste sich das Trikot zurückholen',
    text: 'Doyle war 1986 knapp zwei Sekunden schneller. Im Jahr darauf gewann Ørsted seinen dritten WM-Titel in der Einerverfolgung der Profis.',
  },
  'leif-mortensen-amatoer-til-professionel': {
    title: 'Mortensen ging mit zu den Profis',
    text: '1969 Gold vor Monseré, 1970 Silber hinter ihm. Bei BIC wartete an Ocañas Seite eine andere Aufgabe.',
  },
  'eileen-gray-kvindernes-startplads': {
    title: 'Eileen Gray wollte das Rennen ins Programm bringen',
    text: 'Vor dem olympischen Start 1984 lagen Jahrzehnte der Arbeit mit Veranstaltern, Reisen und Absagen. Gray machte weiter.',
  },
  'rammebyggeren-bag-sponsorens-navn': {
    title: 'Der Rahmenbauer hinter dem Namen auf dem Unterrohr',
    text: 'De Rosa baute für Merckx. Der Aufkleber verriet nicht unbedingt, wer den Rahmen gelötet hatte.',
  },
  'styr-frempind-foer-1950': {
    title: 'Der Bolzen, der das Vorderrad auf Kurs hielt',
    text: 'Lenker und Schaftvorbau des Wonder zeigen zwei Verbindungen, die beide halten mussten, wenn der Fahrer lenkte.',
  },
  'banecyklen-fast-gear-uden-bremser': {
    title: 'Die Pedale drehten sich hinter der Ziellinie weiter',
    text: 'Der starre Gang verband die Beine des Fahrers mit dem Hinterrad. Auch nach dem Sprint musste das Rad weitergeführt werden.',
  },
  'coppi-verdensmester-lugano-1953': {
    title: 'Coppi schüttelte am Crespera den letzten Begleiter ab',
    text: 'Derycke hielt zunächst mit. Bei der WM in Lugano 1953 kam Coppi dennoch allein ins Ziel.',
  },
  'sarah-maddock-cyklede-i-nederdel': {
    title: 'Sarah Maddock behielt ihren Rock an',
    text: '1893 Anfängerin, im Jahr darauf schon in Melbourne. Maddock fuhr weite Strecken, ohne allen Forderungen nach neuer Radkleidung zu folgen.',
  },
  'styrtape-foer-1950': {
    title: 'Das Lenkerband musste auch den Händen gefallen',
    text: 'Holdsworth bot 1939 glänzendes oder mattes Band an. Für den Griff am Lenker gab es mehr als eine Rolle Baumwolle.',
  },
};

export function germanHomeStory(story: StoryMeta) {
  const release = approvedStories20261102[story.slug as keyof typeof approvedStories20261102];
  const existing = release && 'de' in release ? release.de : undefined;
  const translation = copy[story.slug] ?? (existing ? { title: existing.title, text: existing.description } : undefined);
  if (!translation) throw new Error(`Missing German homepage teaser: ${story.slug}`);
  return {
    ...story, ...translation,
    year: story.year.replace(/(\d{4})’erne/g, '$1er-Jahre'),
  };
}
