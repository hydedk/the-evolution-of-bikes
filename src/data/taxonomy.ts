import { stories } from './stories';
import { bikes } from './bikes';
import { englishStories, englishBikes } from './english';

export const themeIds = [
  'loeb-og-store-oejeblikke',
  'ryttere',
  'teknik',
  'kost-traening-og-videnskab',
  'cykelkultur',
  'samfund-og-tidsaand',
  'menneskene-bag',
] as const;

export type ThemeId = typeof themeIds[number];
export type ContentType = 'historie' | 'cykel' | 'komponent';

export const themes: Record<ThemeId, { da: string; en: string; daIntro: string; enIntro: string }> = {
  'loeb-og-store-oejeblikke': { da: 'Løb og store øjeblikke', en: 'Races and defining moments', daIntro: 'Løb, afgørelser og episoder, hvor resultatlisten kun fortæller en del af historien.', enIntro: 'Races, decisions and episodes in which the result sheet tells only part of the story.' },
  ryttere: { da: 'Periodens ryttere', en: 'Riders of the period', daIntro: 'Rytterne som mennesker, konkurrenter og produkter af deres tid.', enIntro: 'Riders as people, competitors and products of their time.' },
  teknik: { da: 'Cykler og tekniske nybrud', en: 'Bicycles and technical change', daIntro: 'Mekanik, materialer og løsninger, der ændrede cyklen eller måden, den blev kørt på.', enIntro: 'Mechanics, materials and solutions that changed the bicycle or the way it was ridden.' },
  'kost-traening-og-videnskab': { da: 'Kost, træning og videnskab', en: 'Nutrition, training and science', daIntro: 'Fra koteletter og mavefornemmelse til energiplaner, laboratorier og watt.', enIntro: 'From chops and instinct to fuelling plans, laboratories and watts.' },
  cykelkultur: { da: 'Cykelkultur og hverdagsliv', en: 'Cycling culture and everyday life', daIntro: 'Cykling uden for resultatlisten: samlere, tilskuere, motionsryttere og daglig brug.', enIntro: 'Cycling beyond the results: collectors, spectators, amateur riders and everyday use.' },
  'samfund-og-tidsaand': { da: 'Samfund og tidsånd', en: 'Society and the times', daIntro: 'Politik, medier, arbejde og de vilkår, der formede cyklingen omkring banen og landevejen.', enIntro: 'Politics, media, work and the conditions that shaped cycling beyond road and track.' },
  'menneskene-bag': { da: 'Menneskene bag cyklingen', en: 'The people behind cycling', daIntro: 'Mekanikere, soigneurs, arrangører og andre, som fik løb og cykler til at fungere.', enIntro: 'Mechanics, soigneurs, organisers and others who kept races and bicycles working.' },
};

export const periods = [
  ['1800-1899', 'Fra de første løb – 1899', 'From the first races to 1899'], ['1900-1920', '1900–1920', '1900–1920'],
  ['1920-1930', '1920–1929', '1920–1929'], ['1930-1939', '1930–1939', '1930–1939'],
  ['1940-1949', '1940–1949', '1940–1949'], ['1950-1959', '1950–1959', '1950–1959'],
  ['1960-1969', '1960–1969', '1960–1969'], ['1970-1979', '1970–1979', '1970–1979'],
  ['1980-1989', '1980–1989', '1980–1989'], ['1990-1999', '1990–1999', '1990–1999'],
  ['2000-2009', '2000–2009', '2000–2009'], ['2010-2019', '2010–2019', '2010–2019'],
  ['2020-2029', '2020–2029', '2020–2029'],
] as const;

type Classification = { period: string; primary: ThemeId; secondary?: ThemeId[] };

const storyClassifications: Record<string, Classification> = {
  'cochise-paa-vej-ned-til-pregonero': { period: '1960-1969', primary: 'loeb-og-store-oejeblikke' },
  'piet-tog-hjem-gennem-klitterne': { period: '1990-1999', primary: 'loeb-og-store-oejeblikke' },
  'rene-herse-krankleje-1938': { period: '1930-1939', primary: 'menneskene-bag' },
  'john-olsen-adelaide-grand-prix': { period: '1990-1999', primary: 'loeb-og-store-oejeblikke' },
  'mike-turtur-adelaide-1999': { period: '1990-1999', primary: 'loeb-og-store-oejeblikke' },
  'stuart-ogrady-roger-legeay-adelaide': { period: '1990-1999', primary: 'loeb-og-store-oejeblikke' },
  'omloop-muren-vollering-van-der-poel': { period: '2020-2029', primary: 'loeb-og-store-oejeblikke' },
  'erik-zabel-varmen-adelaide': { period: '1990-1999', primary: 'loeb-og-store-oejeblikke' },
  'tour-down-under-protour-greipel-davis': { period: '2000-2009', primary: 'loeb-og-store-oejeblikke' },
  'jay-vine-tour-down-under-2026': { period: '2020-2029', primary: 'loeb-og-store-oejeblikke' },
  'to-gange-par-nummer-7': { period: '2020-2029', primary: 'cykelkultur' },
  'mike-melton-ol-cykler-1984': { period: '1980-1989', primary: 'teknik' },
  'thaddaeus-robl-friedenau': { period: '1900-1920', primary: 'ryttere' },
  'giro-faerrest-point-1909': { period: '1900-1920', primary: 'loeb-og-store-oejeblikke' },
  'chris-scharmin-oostnieuwkerke-1986': { period: '1980-1989', primary: 'loeb-og-store-oejeblikke' },
  'mills-vaeltepeter-sikkerhedscykel': { period: '1800-1899', primary: 'teknik' },
  'uae-tour-jebel-hafeet-2027': { period: '2020-2029', primary: 'loeb-og-store-oejeblikke' },
  'walter-ruett-joe-fogler': { period: '1900-1920', primary: 'ryttere' },
  'milano-torino-1876': { period: '1800-1899', primary: 'loeb-og-store-oejeblikke' },
  'conconi-testen-moser': { period: '1980-1989', primary: 'kost-traening-og-videnskab' },
  'zilioli-merckx-angers-1970': { period: '1970-1979', primary: 'ryttere' },
  'piet-moeskops-ordrup-1921': { period: '1920-1930', primary: 'ryttere' },
  'effer-pladehjul-roskilde': { period: '1980-1989', primary: 'teknik' },
  'fem-hollandske-cykelhistorier': { period: '1950-1959', primary: 'loeb-og-store-oejeblikke' },
  'delgado-segovia-1985': { period: '1980-1989', primary: 'loeb-og-store-oejeblikke' },
  'louis-westrus-friesland-1970': { period: '1970-1979', primary: 'loeb-og-store-oejeblikke' },
  'tom-simpson-vm-1965': { period: '1960-1969', primary: 'loeb-og-store-oejeblikke' },
  'roger-riviere-hjelm-1958': { period: '1950-1959', primary: 'teknik' },
  'graham-webb-heerlen-1967': { period: '1960-1969', primary: 'loeb-og-store-oejeblikke' },
  'reno-olsen-roskilde-1982': { period: '1980-1989', primary: 'loeb-og-store-oejeblikke' },
  'butted-staalroer': { period: '1930-1939', primary: 'teknik' },
  'bartlett-aftageligt-daek-1890': { period: '1800-1899', primary: 'teknik' },
  'catford-westerham-hill-1887': { period: '1800-1899', primary: 'loeb-og-store-oejeblikke' },
  'charles-murphy-damptog-1899': { period: '1800-1899', primary: 'loeb-og-store-oejeblikke' },
  'michelin-punkteringen-1891': { period: '1800-1899', primary: 'teknik' },
  'rammeopretning-staalramme': { period: '1940-1949', primary: 'teknik' },
  'saesonstart-down-under-2027': { period: '2020-2029', primary: 'loeb-og-store-oejeblikke' },
  'balsamo-vos-vm-leuven-2021': { period: '2020-2029', primary: 'loeb-og-store-oejeblikke', secondary: ['menneskene-bag'] },
  'frances-willard-gladys': { period: '1800-1899', primary: 'samfund-og-tidsaand', secondary: ['cykelkultur'] },
  'eileen-gray-kvindernes-startplads': { period: '1970-1979', primary: 'menneskene-bag' },
  'rammebyggeren-bag-sponsorens-navn': { period: '1970-1979', primary: 'teknik' },
  'styr-frempind-foer-1950': { period: '1930-1939', primary: 'teknik' },
  'banecyklen-fast-gear-uden-bremser': { period: '1950-1959', primary: 'loeb-og-store-oejeblikke' },
  'coppi-verdensmester-lugano-1953': { period: '1950-1959', primary: 'loeb-og-store-oejeblikke' },
  'sarah-maddock-cyklede-i-nederdel': { period: '1800-1899', primary: 'samfund-og-tidsaand' },
  'styrtape-foer-1950': { period: '1930-1939', primary: 'teknik' },
  'pino-cerami-sene-sejre': { period: '1960-1969', primary: 'ryttere' },
  'sadelpindens-diameter-staalrammer': { period: '1970-1979', primary: 'teknik' },
  'thorvald-ellegaard-fra-fangel-til-verdensbanerne': { period: '1900-1920', primary: 'ryttere' },
  'wattmaaleren-flyttede-laboratoriet-ud-paa-vejen': { period: '1980-1989', primary: 'kost-traening-og-videnskab' },
  'coppi-koblet-lugano-1951': { period: '1950-1959', primary: 'loeb-og-store-oejeblikke' },
  'zipp-motorsport-aerodynamik': { period: '1980-1989', primary: 'teknik' },
  'queen-bicycle-race-1978': { period: '1970-1979', primary: 'cykelkultur' },
  'carl-hellemann-vm-ordrup-1903': { period: '1900-1920', primary: 'ryttere' },
  'mavic-zap-mektronic-elektroniske-gear': { period: '1990-1999', primary: 'teknik' },
  'hinault-sallanches-1980': { period: '1980-1989', primary: 'loeb-og-store-oejeblikke' },
  'bausager-marcussen-to-veje-i-professionel-cykling': { period: '1980-1989', primary: 'ryttere' },
  'lakeringen-foer-pulverlakken': { period: '1930-1939', primary: 'teknik' },
  'eluf-dalgaard-bane-og-landevej': { period: '1950-1959', primary: 'ryttere' },
  'vm-ronse-1988': { period: '1980-1989', primary: 'loeb-og-store-oejeblikke' },
  'soeren-lilholt-angrebslyst': { period: '1980-1989', primary: 'ryttere' },
  'hjelm-regler-sikkerhed': { period: '2000-2009', primary: 'samfund-og-tidsaand' },
  'muffer-lugs-staalramme': { period: '1940-1949', primary: 'teknik' },
  'kaj-allan-olsen-fritz-ravn-makkerskab': { period: '1950-1959', primary: 'ryttere' },
  'rolf-soerensen-klassikernes-dansker': { period: '1990-1999', primary: 'ryttere' },
  'bremsekabler-foer-1950': { period: '1930-1939', primary: 'teknik' },
  'klamer-lykke-kay-werners-makkere': { period: '1960-1969', primary: 'ryttere' },
  'guimard-tre-tour-kaptajner': { period: '1980-1989', primary: 'menneskene-bag' },
  'montreal-vm-1974-merckx': { period: '1970-1979', primary: 'loeb-og-store-oejeblikke' },
  'bottecchia-sidste-tur-1927': { period: '1920-1930', primary: 'ryttere' },
  'shimano-600-arabesque': { period: '1970-1979', primary: 'teknik' },
  'hans-henrik-oersted-forfoelgelse': { period: '1980-1989', primary: 'ryttere' },
  'leif-mortensen-amatoer-til-professionel': { period: '1970-1979', primary: 'ryttere' },
  'danguillaume-fredsloeb-1969': { period: '1960-1969', primary: 'loeb-og-store-oejeblikke' },
  'stan-ockers-styrtet-i-antwerpen': { period: '1950-1959', primary: 'ryttere' },
  'orla-nord-dansk-banepioner': { period: '1900-1920', primary: 'ryttere' },
  'gaffelender-foer-1950': { period: '1940-1949', primary: 'teknik' },
  'forgaffelbygning-foer-1950': { period: '1900-1920', primary: 'teknik' },
  'kay-werner-sagde-nej-til-par-nummer-et': { period: '1950-1959', primary: 'cykelkultur' },
  'vito-di-tano-cykelcross': { period: '1970-1979', primary: 'ryttere' },
  'arndt-schleicher-madrid-2005': { period: '2000-2009', primary: 'loeb-og-store-oejeblikke' },
  'ivy-thorp-ctc': { period: '1970-1979', primary: 'samfund-og-tidsaand' },
  'jacques-moujica-1949-1950': { period: '1940-1949', primary: 'ryttere' },
  'simplex-super-lj': { period: '1970-1979', primary: 'teknik' },
  'krankboksmuffen-foer-1950': { period: '1900-1920', primary: 'teknik' },
  'werner-grundahl-forum-1936': { period: '1930-1939', primary: 'cykelkultur' },
  'maertens-saronni-moser-vm-1981': { period: '1980-1989', primary: 'loeb-og-store-oejeblikke' },
  'floyd-landis-us-postal': { period: '2000-2009', primary: 'samfund-og-tidsaand' },
  'ugo-de-rosa-cusano-milanino': { period: '1960-1969', primary: 'menneskene-bag' },
  'alcyon-edmond-gentil': { period: '1900-1920', primary: 'menneskene-bag' },
  'alfredo-binda-rome-1932': { period: '1930-1939', primary: 'loeb-og-store-oejeblikke' },
  'freddy-maertens-horse-1977': { period: '1970-1979', primary: 'loeb-og-store-oejeblikke' },
  'wilier-triestina-code': { period: '1940-1949', primary: 'samfund-og-tidsaand' },
  'willy-falck-hansen-forum-1934': { period: '1930-1939', primary: 'cykelkultur' },
  'colnago-c35-ferrari-1989': { period: '1980-1989', primary: 'teknik', secondary: ['menneskene-bag', 'cykelkultur'] },
  'maertens-montreal-1974': { period: '1970-1979', primary: 'loeb-og-store-oejeblikke', secondary: ['ryttere', 'samfund-og-tidsaand'] },
  'haandslyng-kabiner-144-timer-forum': { period: '1930-1939', primary: 'cykelkultur', secondary: ['loeb-og-store-oejeblikke', 'samfund-og-tidsaand'] },
  'michele-ferrari-traening-doping': { period: '1990-1999', primary: 'kost-traening-og-videnskab', secondary: ['samfund-og-tidsaand', 'menneskene-bag'] },
  'jan-van-hout-timerekord-1933': { period:'1930-1939', primary:'ryttere', secondary:['samfund-og-tidsaand'] },
  'rytteren-sin-egen-mekaniker': { period: '1900-1920', primary: 'teknik', secondary: ['menneskene-bag', 'loeb-og-store-oejeblikke'] },
  'fausto-coppi-malaria-1960': { period: '1960-1969', primary: 'kost-traening-og-videnskab', secondary: ['ryttere', 'samfund-og-tidsaand'] },
  'bert-oosterbosch-winschoten-1985': { period: '1980-1989', primary: 'ryttere', secondary: ['loeb-og-store-oejeblikke', 'samfund-og-tidsaand'] },
  'gresse-nasq-motorpace': { period: '1900-1920', primary: 'teknik', secondary: ['menneskene-bag', 'cykelkultur'] },
  'blodtransfusioner-ol-1984': { period: '1980-1989', primary: 'kost-traening-og-videnskab', secondary: ['samfund-og-tidsaand', 'loeb-og-store-oejeblikke'] },
  'coppi-bartali-et-delt-italien': { period: '1940-1949', primary: 'samfund-og-tidsaand', secondary: ['ryttere', 'loeb-og-store-oejeblikke'] },
  'tour-of-guangxi-2026': { period: '2010-2019', primary: 'loeb-og-store-oejeblikke', secondary: ['ryttere', 'samfund-og-tidsaand'] },
  'merckx-gimondi-mendrisio-1971': { period: '1970-1979', primary: 'loeb-og-store-oejeblikke', secondary: ['ryttere', 'samfund-og-tidsaand'] },
  'james-moore-foerste-cykelloeb-1868': { period: '1800-1899', primary: 'loeb-og-store-oejeblikke', secondary: ['ryttere', 'samfund-og-tidsaand'] },
  'jaap-eden-verdensmester-paa-is-og-bane': { period: '1800-1899', primary: 'ryttere', secondary: ['loeb-og-store-oejeblikke', 'samfund-og-tidsaand'] },
  'kund-rindboel-tempoproeve-1983': { period: '1980-1989', primary: 'cykelkultur', secondary: ['ryttere', 'loeb-og-store-oejeblikke'] },
  'dumoulin-naturpause-giro-2017': { period: '2010-2019', primary: 'loeb-og-store-oejeblikke', secondary: ['ryttere', 'kost-traening-og-videnskab'] },
  'hinault-arbejderprotest-paris-nice-1984': { period: '1980-1989', primary: 'samfund-og-tidsaand', secondary: ['ryttere', 'loeb-og-store-oejeblikke'] },
  'jeannie-longo-fransk-mester-2011': { period: '2010-2019', primary: 'ryttere', secondary: ['loeb-og-store-oejeblikke', 'samfund-og-tidsaand'] },
  'fiorenzo-magni-slange-giro-1956': { period: '1950-1959', primary: 'teknik', secondary: ['loeb-og-store-oejeblikke', 'menneskene-bag'] },
  'tilskuercyklen-der-kostede-lapebie-paris-roubaix': { period: '1930-1939', primary: 'loeb-og-store-oejeblikke', secondary: ['teknik', 'ryttere'] },
  'kondomet-der-kostede-pollentier-den-gule-troeje': { period: '1970-1979', primary: 'loeb-og-store-oejeblikke', secondary: ['kost-traening-og-videnskab', 'ryttere'] },
  'a-man-of-steel': { period: '2010-2019', primary: 'cykelkultur', secondary: ['ryttere', 'menneskene-bag'] },
  'par-nummer-syv': { period: '1950-1959', primary: 'cykelkultur', secondary: ['loeb-og-store-oejeblikke', 'ryttere'] },
  'principia-og-den-danske-aluminiumsdroem': { period: '1990-1999', primary: 'teknik', secondary: ['menneskene-bag', 'cykelkultur'] },
  'ole-ritter-timerekord-1968': { period: '1960-1969', primary: 'loeb-og-store-oejeblikke', secondary: ['ryttere', 'teknik'] },
  'mavic-neutral-service': { period: '1970-1979', primary: 'menneskene-bag', secondary: ['teknik', 'loeb-og-store-oejeblikke'] },
  'da-brooklyn-holdet-gjorde-gios-blaa': { period: '1970-1979', primary: 'teknik', secondary: ['cykelkultur', 'menneskene-bag'] },
  'olano-vm-1995': { period: '1990-1999', primary: 'loeb-og-store-oejeblikke', secondary: ['ryttere', 'teknik'] },
  'yvonne-reynders-kulcykel-og-verdensmesterskaber': { period: '1960-1969', primary: 'ryttere', secondary: ['cykelkultur', 'samfund-og-tidsaand'] },
  'tourens-taxaregning-1926': { period: '1920-1930', primary: 'loeb-og-store-oejeblikke', secondary: ['menneskene-bag', 'cykelkultur'] },
  'campagnolo-cambio-corsa': { period: '1940-1949', primary: 'teknik', secondary: ['ryttere', 'menneskene-bag'] },
  'shimano-dura-ace-ax': { period: '1980-1989', primary: 'teknik', secondary: ['samfund-og-tidsaand', 'cykelkultur'] },
  'liege-bastogne-liege-1980': { period: '1980-1989', primary: 'loeb-og-store-oejeblikke', secondary: ['ryttere', 'kost-traening-og-videnskab'] },
  'major-taylor-verdensmester': { period: '1800-1899', primary: 'samfund-og-tidsaand', secondary: ['ryttere', 'loeb-og-store-oejeblikke'] },
  'ugo-bianchi-let-banescykel-1948': { period: '1940-1949', primary: 'teknik', secondary: ['menneskene-bag', 'cykelkultur'] },
  'da-pulsen-kom-med-ud-paa-landevejen': { period: '1980-1989', primary: 'kost-traening-og-videnskab', secondary: ['teknik', 'samfund-og-tidsaand'] },
  'peppino-drali-bianchi-ved-filebaenken': { period: '1970-1979', primary: 'menneskene-bag', secondary: ['teknik', 'cykelkultur'] },
  'da-pastaen-overtog-morgenbordet': { period: '1980-1989', primary: 'kost-traening-og-videnskab', secondary: ['cykelkultur', 'menneskene-bag'] },
  'tourmad-i-1930erne': { period: '1930-1939', primary: 'kost-traening-og-videnskab', secondary: ['samfund-og-tidsaand', 'menneskene-bag'] },
  'faliero-masi-vigorelli': { period: '1960-1969', primary: 'menneskene-bag', secondary: ['teknik'] },
  'da-fjernsynet-fandt-touren': { period: '1950-1959', primary: 'samfund-og-tidsaand', secondary: ['cykelkultur', 'loeb-og-store-oejeblikke'] },
  'keetie-van-oosten-hage': { period: '1970-1979', primary: 'ryttere', secondary: ['cykelkultur', 'menneskene-bag'] },
  'annie-londonderry-verden-rundt': { period: '1800-1899', primary: 'cykelkultur', secondary: ['samfund-og-tidsaand', 'ryttere'] },
  'tour-1947-rationering': { period: '1940-1949', primary: 'kost-traening-og-videnskab', secondary: ['samfund-og-tidsaand', 'loeb-og-store-oejeblikke'] },
  '7-eleven-europa': { period: '1980-1989', primary: 'samfund-og-tidsaand', secondary: ['cykelkultur', 'menneskene-bag'] },
  'lotus-108-boardman-1992': { period: '1990-1999', primary: 'menneskene-bag', secondary: ['teknik', 'loeb-og-store-oejeblikke'] },
  'teddy-hale-seksdagesloeb-1896': { period: '1800-1899', primary: 'loeb-og-store-oejeblikke', secondary: ['ryttere', 'kost-traening-og-videnskab'] },
  'albert-champion-roubaix-til-taendroer': { period: '1800-1899', primary: 'menneskene-bag', secondary: ['loeb-og-store-oejeblikke', 'teknik'] },
  'soigneuren-og-maden-i-1970erne': { period: '1970-1979', primary: 'kost-traening-og-videnskab', secondary: ['menneskene-bag', 'cykelkultur'] },
  'stifinderen-der-sendte-touren-over-tourmalet': { period: '1900-1920', primary: 'menneskene-bag', secondary: ['loeb-og-store-oejeblikke', 'samfund-og-tidsaand'] },
  'eugene-christophe-smedjen-1913': { period: '1900-1920', primary: 'teknik', secondary: ['loeb-og-store-oejeblikke', 'ryttere'] },
  'henri-desgrange-og-den-selvhjulpne-rytter': { period: '1900-1920', primary: 'menneskene-bag', secondary: ['samfund-og-tidsaand', 'loeb-og-store-oejeblikke'] },
  'apoteket-paa-styret': { period: '1900-1920', primary: 'kost-traening-og-videnskab', secondary: ['cykelkultur', 'samfund-og-tidsaand'] },
  'to-tandhjul-og-en-skruenoegle': { period: '1900-1920', primary: 'teknik', secondary: ['cykelkultur', 'menneskene-bag'] },
  'gemmelegen-om-giroens-sorte-troeje': { period: '1940-1949', primary: 'loeb-og-store-oejeblikke', secondary: ['ryttere', 'cykelkultur'] },
  'marco-pantani-manden-bag-piraten': { period: '1990-1999', primary: 'ryttere', secondary: ['loeb-og-store-oejeblikke', 'samfund-og-tidsaand'] },
  'herning-seksdagesloeb-1974': { period: '1970-1979', primary: 'cykelkultur', secondary: ['loeb-og-store-oejeblikke', 'samfund-og-tidsaand'] },
  'mogens-frey-tour-1970': { period: '1970-1979', primary: 'loeb-og-store-oejeblikke', secondary: ['ryttere'] },
  'niels-fredborg-mexico-1968': { period: '1960-1969', primary: 'ryttere', secondary: ['loeb-og-store-oejeblikke'] },
  'christine-lueber-tour-2015': { period: '2010-2019', primary: 'menneskene-bag', secondary: ['samfund-og-tidsaand'] },
  'colnago-magni-pedalarm-1955': { period: '1950-1959', primary: 'menneskene-bag', secondary: ['teknik', 'loeb-og-store-oejeblikke'] },
  'bartali-italien-1948': { period: '1940-1949', primary: 'samfund-og-tidsaand', secondary: ['ryttere', 'loeb-og-store-oejeblikke'] },
  'fredsloebet-1948': { period: '1940-1949', primary: 'samfund-og-tidsaand', secondary: ['loeb-og-store-oejeblikke'] },
  'paris-brest-paris-1891-charles-terront': { period: '1800-1899', primary: 'loeb-og-store-oejeblikke', secondary: ['ryttere', 'teknik'] },
  'paris-roubaix-1949-to-vindere': { period: '1940-1949', primary: 'loeb-og-store-oejeblikke', secondary: ['samfund-og-tidsaand'] },
  'drillium-vaegtbesparelse': { period: '1960-1969', primary: 'teknik', secondary: ['cykelkultur'] },
  'banecykling-ellegaard-1912': { period: '1900-1920', primary: 'ryttere', secondary: ['loeb-og-store-oejeblikke', 'cykelkultur'] },
  'da-vaekkeuret-kostede-20-minutter-paa-paris-roubaix-ruten': { period: '2010-2019', primary: 'cykelkultur', secondary: ['loeb-og-store-oejeblikke'] },
  'da-tour-de-france-flyttede-ind-paa-boernevaerelset': { period: '1930-1939', primary: 'cykelkultur', secondary: ['samfund-og-tidsaand'] },
  'christian-christensen-tour-de-france-1913': { period: '1900-1920', primary: 'ryttere', secondary: ['loeb-og-store-oejeblikke'] },
  'den-hvide-oedemark-og-hoensefarmerens-toerst': { period: '2000-2009', primary: 'cykelkultur', secondary: ['kost-traening-og-videnskab'] },
  'tom-simpson-mont-ventoux-1967': { period: '1960-1969', primary: 'kost-traening-og-videnskab', secondary: ['ryttere', 'samfund-og-tidsaand'] },
  'beryl-burton-12-timersrekord-1967': { period: '1960-1969', primary: 'ryttere', secondary: ['loeb-og-store-oejeblikke', 'samfund-og-tidsaand'] },
  'bordeaux-paris-1965': { period: '1960-1969', primary: 'loeb-og-store-oejeblikke', secondary: ['teknik'] },
  'tour-feltets-dopingprotest-1966': { period: '1960-1969', primary: 'samfund-og-tidsaand', secondary: ['kost-traening-og-videnskab', 'loeb-og-store-oejeblikke'] },
  'anquetil-poulidor-puy-de-dome-1964': { period: '1960-1969', primary: 'loeb-og-store-oejeblikke', secondary: ['ryttere'] },
  'da-regntoejet-kom-med-op-i-solen': { period: '2010-2019', primary: 'cykelkultur', secondary: ['kost-traening-og-videnskab'] },
  'coppi-stelvio-1953': { period: '1950-1959', primary: 'loeb-og-store-oejeblikke', secondary: ['ryttere'] },
  'soevnloeshed-smoer-og-kolde-oel': { period: '1920-1930', primary: 'kost-traening-og-videnskab', secondary: ['cykelkultur'] },
  'cykelsportens-vilde-vesten': { period: '1900-1920', primary: 'samfund-og-tidsaand', secondary: ['loeb-og-store-oejeblikke', 'cykelkultur'] },
  'snyd-soem-tour-de-france-1904': { period: '1900-1920', primary: 'loeb-og-store-oejeblikke', secondary: ['samfund-og-tidsaand'] },
  'da-gearene-kom-og-oel-narrede-feltet': { period: '1930-1939', primary: 'teknik', secondary: ['loeb-og-store-oejeblikke', 'cykelkultur'] },
  'campagnolo-quick-release': { period: '1920-1930', primary: 'teknik', secondary: ['ryttere'] },
  'aldo-bini-maglia-nera-1948': { period: '1940-1949', primary: 'ryttere', secondary: ['loeb-og-store-oejeblikke'] },
  'leroica-gamle-cykler-nye-veje': { period: '1990-1999', primary: 'cykelkultur', secondary: ['samfund-og-tidsaand'] },
  'skibby-koppenberg-1987': { period: '1980-1989', primary: 'loeb-og-store-oejeblikke', secondary: ['ryttere'] },
  'moser-timerekord-1984': { period: '1980-1989', primary: 'teknik', secondary: ['loeb-og-store-oejeblikke', 'kost-traening-og-videnskab'] },
  'look-klikpedal-hinault-1985': { period: '1980-1989', primary: 'teknik', secondary: ['ryttere', 'cykelkultur'] },
  'gavia-sneetapen-1988': { period: '1980-1989', primary: 'loeb-og-store-oejeblikke', secondary: ['ryttere', 'menneskene-bag'] },
  'lemond-fignon-otte-sekunder-1989': { period: '1980-1989', primary: 'loeb-og-store-oejeblikke', secondary: ['teknik', 'ryttere'] },
  'boonen-paris-roubaix-2009': { period: '2000-2009', primary: 'loeb-og-store-oejeblikke', secondary: ['ryttere', 'teknik'] },
  'operacion-puerto-2006': { period: '2000-2009', primary: 'samfund-og-tidsaand', secondary: ['kost-traening-og-videnskab', 'loeb-og-store-oejeblikke'] },
  'bjarne-riis-team-csc': { period: '2000-2009', primary: 'menneskene-bag', secondary: ['samfund-og-tidsaand', 'kost-traening-og-videnskab'] },
  'carbon-og-68-kilo': { period: '2000-2009', primary: 'teknik', secondary: ['menneskene-bag', 'samfund-og-tidsaand'] },
  'froome-finestre-2018': { period: '2010-2019', primary: 'loeb-og-store-oejeblikke', secondary: ['ryttere', 'kost-traening-og-videnskab'] },
  'tignes-etapen-stoppet-2019': { period: '2010-2019', primary: 'loeb-og-store-oejeblikke', secondary: ['samfund-og-tidsaand', 'ryttere'] },
  'gilbert-flandern-rundt-2017': { period: '2010-2019', primary: 'loeb-og-store-oejeblikke', secondary: ['ryttere'] },
  'sram-etap-traadloese-gear': { period: '2010-2019', primary: 'teknik', secondary: ['menneskene-bag', 'cykelkultur'] },
  'festina-sagen-tour-de-france-1998': { period: '1990-1999', primary: 'samfund-og-tidsaand', secondary: ['kost-traening-og-videnskab', 'loeb-og-store-oejeblikke'] },
  'ivo-faltoni-mekaniker-giro-1954': { period: '1950-1959', primary: 'menneskene-bag', secondary: ['teknik'] },
  'da-michelin-navnet-blev-et-problem': { period: '1940-1949', primary: 'menneskene-bag', secondary: ['samfund-og-tidsaand'] },
  'suntour-shimano-gearkrigen': { period: '1960-1969', primary: 'teknik', secondary: ['samfund-og-tidsaand'] },
  'gunnar-asmussen-funny-bike': { period: '1980-1989', primary: 'teknik', secondary: ['ryttere'] },
  'favorit-f11-en-cykel-og-en-ungdom': { period: '1950-1959', primary: 'cykelkultur', secondary: ['ryttere', 'teknik'] },
  'alfonsina-strada-giro-1924': { period: '1920-1930', primary: 'ryttere', secondary: ['samfund-og-tidsaand', 'loeb-og-store-oejeblikke'] },
  'tour-de-france-1926-den-laengste': { period: '1920-1930', primary: 'loeb-og-store-oejeblikke', secondary: ['ryttere', 'samfund-og-tidsaand'] },
  'peter-schroder-vaerksted-1920': { period: '1920-1930', primary: 'menneskene-bag', secondary: ['teknik', 'cykelkultur'] },
  'tour-1930-nationalhold-og-reklamekaravane': { period: '1930-1939', primary: 'samfund-og-tidsaand', secondary: ['loeb-og-store-oejeblikke', 'menneskene-bag'] },
  'gino-bartali-tour-1938': { period: '1930-1939', primary: 'ryttere', secondary: ['loeb-og-store-oejeblikke', 'samfund-og-tidsaand'] },
  'circuit-de-france-1942': { period: '1940-1949', primary: 'samfund-og-tidsaand', secondary: ['loeb-og-store-oejeblikke', 'menneskene-bag'] },
  'gino-bartali-kurer-under-krigen': { period: '1940-1949', primary: 'menneskene-bag', secondary: ['ryttere', 'samfund-og-tidsaand'] },
  'fausto-coppi-fra-krigsfange-til-comeback': { period: '1940-1949', primary: 'ryttere', secondary: ['samfund-og-tidsaand', 'loeb-og-store-oejeblikke'] },
  'jean-robic-vender-touren-1947': { period: '1940-1949', primary: 'loeb-og-store-oejeblikke', secondary: ['ryttere', 'samfund-og-tidsaand'] },
  'campagnolo-gran-sport-parallelogram': { period: '1950-1959', primary: 'teknik', secondary: ['menneskene-bag'] },
  'roger-walkowiak-tour-1956': { period: '1950-1959', primary: 'loeb-og-store-oejeblikke', secondary: ['ryttere'] },
  'charly-gaul-monte-bondone-1956': { period: '1950-1959', primary: 'loeb-og-store-oejeblikke', secondary: ['ryttere', 'kost-traening-og-videnskab'] },
  'tour-start-amsterdam-1954': { period: '1950-1959', primary: 'samfund-og-tidsaand', secondary: ['loeb-og-store-oejeblikke', 'cykelkultur'] },
  'fausto-coppi-la-bomba': { period: '1950-1959', primary: 'kost-traening-og-videnskab', secondary: ['ryttere', 'samfund-og-tidsaand'] },
  'wim-van-est-aubisque-1951': { period: '1950-1959', primary: 'loeb-og-store-oejeblikke', secondary: ['ryttere', 'teknik'] },
  'alfredo-binda-giro-1930': { period: '1920-1930', primary: 'ryttere', secondary: ['loeb-og-store-oejeblikke', 'samfund-og-tidsaand'] },
};

const bikePeriods: Record<string, string> = {
  'battaglin-oria-7020': '1990-1999',
  'vitus-992': '1990-1999',
  'favorit-f11-1959': '1950-1959',
  'olympia-1978': '1970-1979', 'bernardi-ca-1980': '1980-1989', 'faggin-1986': '1980-1989', 'scapin-k6': '2010-2019',
  'principia-evolution': '2000-2009', 'gios-super-record': '1970-1979', 'rossin-record': '1970-1979', 'asmussen-super-prestige': '1980-1989',
  'colnago-super-thron': '1990-1999', 'colnago-1993-tange-prestige': '1990-1999', 'giame': '1950-1959', 'stella-veneta': '1940-1949',
  'schroder-1965': '1960-1969', 'koga-miyata-gentsracer-aero': '1980-1989', 'atala-sanremo': '1970-1979',
  'cycles-france-sport': '1900-1920', 'wonder-saint-etienne': '1930-1939',
};

export const components = [
  { slug: 'campagnolo-cambio-corsa', year: '1946', title: 'Campagnolo Cambio Corsa', text: 'To håndtag, et løst baghjul og et gearskift, der krævede både mod og balance.', enText: 'Two levers, a released rear wheel and a gear change that demanded balance and a particular sequence.', period: '1940-1949' },
  { slug: 'campagnolo-valentino', year: '1967', title: 'Campagnolo Valentino', text: 'Da Campagnolo forsøgte at bygge til andre end eliten.', enText: 'Campagnolo’s attempt to build a derailleur for riders outside the professional elite.', period: '1960-1969' },
  { slug: 'shimano-600-ex-arabesque', year: '1978', title: 'Shimano 600 EX Arabesque', text: 'Japansk præcision klædt på til den europæiske racercykel.', enText: 'Japanese engineering dressed for the European racing bicycle.', period: '1970-1979' },
] as const;

export type ContentItem = {
  id: string; type: ContentType; year: string; sortYear: number; title: string; text: string;
  period: string; periods: string[]; primaryTheme: ThemeId; secondaryThemes: ThemeId[]; themes: ThemeId[];
  canonicalUrl: string; englishUrl: string; image?: string;
};

const numberFrom = (year: string) => Number(year.match(/\d{4}/)?.[0] ?? 0);
const siteImagePath = (image: string) => /^(?:https?:)?\/\//.test(image) || image.startsWith('/') ? image : `/${image}`;

const knownPeriods = new Set(periods.map(([id]) => id));
const validateClassification = (id: string, classification: Classification) => {
  if (!knownPeriods.has(classification.period as typeof periods[number][0])) throw new Error(`${id} har en ukendt periode: ${classification.period}`);
  const assignedThemes = [classification.primary, ...(classification.secondary ?? [])];
  if (new Set(assignedThemes).size !== assignedThemes.length) throw new Error(`${id} har samme tema mere end én gang`);
  if ((classification.secondary?.length ?? 0) > 2) throw new Error(`${id} har mere end to sekundære temaer`);
  return classification;
};

export const contentItems: ContentItem[] = [
  ...stories.map((story) => {
    const c = storyClassifications[story.slug];
    if (!c) throw new Error(`Historien ${story.slug} mangler periode- og temaklassifikation`);
    validateClassification(story.slug, c);
    return { id: story.slug, type: 'historie' as const, year: story.year, sortYear: numberFrom(story.year), title: story.title, text: story.text, period: c.period, periods: story.periods, primaryTheme: c.primary, secondaryThemes: c.secondary ?? [], themes: [c.primary, ...(c.secondary ?? [])], canonicalUrl: `/historier/${story.slug}/`, englishUrl: `/en/stories/${story.slug}/`, image: siteImagePath(typeof story.image === 'string' ? story.image : story.image.src) };
  }),
  ...bikes.map((bike) => {
    const period = bikePeriods[bike.slug];
    if (!period || !knownPeriods.has(period as typeof periods[number][0])) throw new Error(`Cyklen ${bike.slug} mangler en gyldig periode`);
    return { id: bike.slug, type: 'cykel' as const, year: bike.year, sortYear: numberFrom(bike.year), title: bike.title, text: bike.text, period, periods: [period], primaryTheme: 'teknik' as const, secondaryThemes: ['cykelkultur'] as ThemeId[], themes: ['teknik', 'cykelkultur'] as ThemeId[], canonicalUrl: `/cykler/${bike.slug}/`, englishUrl: `/en/bikes/${bike.slug}/`, image: `/${bike.image}` };
  }),
  ...components.map((component) => ({ id: component.slug, type: 'komponent' as const, year: component.year, sortYear: numberFrom(component.year), title: component.title, text: component.text, period: component.period, periods: [component.period], primaryTheme: 'teknik' as const, secondaryThemes: [] as ThemeId[], themes: ['teknik'] as ThemeId[], canonicalUrl: `/komponenter/${component.slug}/`, englishUrl: `/en/components/${component.slug}/` })),
];

export const contentForPeriod = (period: string) => contentItems.filter((item) => item.periods.includes(period));
export const contentForTheme = (theme: ThemeId) => contentItems.filter((item) => item.themes.includes(theme));

const englishStoryBySlug = new Map(englishStories.map((item) => [item.slug, item]));
const englishBikeBySlug = new Map(englishBikes.map((item) => [item.slug, item]));

export const localizeContent = (items: ContentItem[], language: 'da' | 'en') => language === 'da' ? items : items
  .filter((item) => item.type !== 'historie' || englishStoryBySlug.has(item.id))
  .filter((item) => item.type !== 'cykel' || englishBikeBySlug.has(item.id))
  .map((item) => {
  const translated = item.type === 'historie' ? englishStoryBySlug.get(item.id) : item.type === 'cykel' ? englishBikeBySlug.get(item.id) : undefined;
  const component = item.type === 'komponent' ? components.find((entry) => entry.slug === item.id) : undefined;
  return { ...item, year: translated?.year ?? item.year, title: translated?.title ?? item.title, text: translated?.text ?? component?.enText ?? item.text };
});
