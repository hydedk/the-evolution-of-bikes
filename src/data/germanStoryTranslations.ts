export type GermanStoryTranslation = {
  id: string;
  sourceAdminVersion: number;
  copy: {
    title: string; description: string; deck: string; seoTitle: string; year: string;
    blocks: { heading: boolean; text: string }[];
  };
  hero: { captionDe: string; altDe: string; creditDe: string };
  relatedPeriod: { slug: string; years: string; title: string };
};

// Local translation tests. This list does not approve publication or article links.
export const germanStoryTranslations: Record<string, GermanStoryTranslation> = {
  'soeren-lilholt-angrebslyst': {
    id: 'hist-000280', sourceAdminVersion: 5,
    copy: {
      title: 'Søren Lilholt fuhr, um anzugreifen',
      description: 'Das Grüne Trikot der Tour musste er wieder abgeben. Seinen Sieg in Harelbeke 1990 konnte Søren Lilholt behalten.',
      deck: 'Das Grüne Trikot der Tour musste er wieder abgeben. Seinen Sieg in Harelbeke 1990 konnte Søren Lilholt behalten.',
      seoTitle: 'Søren Lilholt fuhr, um anzugreifen | The Evolution of Bikes',
      year: '1988–1990',
      blocks: [
        { heading: false, text: 'Søren Lilholt trug bei der Tour de France das Grüne Trikot. Das war 1988 und 1989. Noch viele Jahre später erzählte er davon, wie viel Arbeit es machte, das Trikot zu verteidigen. Nach Lilholts eigener Erinnerung war Sean Kelly ein ausgesprochen unzufriedener Gegner. Der Däne hatte sich in eine Wertung eingemischt, bei der auch die großen Namen mitreden wollten.' },
        { heading: false, text: 'Lilholt gewann nie die abschließende Punktewertung der Tour. Während des Rennens gehörte die Führung jedoch ihm, und am nächsten Tag musste sie verteidigt werden. Die Konkurrenten wollten ihm sowohl die Punkte als auch das Trikot abnehmen.' },
        { heading: true, text: 'Punkte vor den Bergen' },
        { heading: false, text: 'Auch ein Fahrer, der weit von der Gesamtführung entfernt liegt, kann einen Grund haben, früh anzugreifen. Punkte im Ziel und bei Zwischensprints zählen für eine andere Wertung als die Gesamtzeit. Ein Sprinter kann auf einen Massensprint warten. Ein angriffslustiger Fahrer kann versuchen, die Punkte unterwegs zu holen, während die Sprinter noch im Feld sitzen.' },
        { heading: false, text: 'Lilholt hatte auch das Rote Trikot getragen, das damals für die Zwischensprints der Tour vergeben wurde. Diese Wertung gibt es nicht mehr. Auf den Bildern aus seinen Tour-Jahren steht das Rote Trikot deshalb für eine Führung, die im heutigen Rennprogramm nicht mehr zu finden ist. Das Grüne Trikot zeigte die Führung in der Punktewertung an und war ebenfalls für sich genommen kein Zeichen eines Etappensiegs.' },
        { heading: false, text: '1988 wurde Lilholt außerdem dänischer Straßenmeister der Profis vor Bjarne Riis und Kim Eriksen. Das Meistertrikot behielt er bis zum Rennen im folgenden Jahr. Während ein Führungstrikot bei der Tour von Tag zu Tag den Besitzer wechseln konnte, begleitete ihn die dänische Meisterschaft durch die Saison.' },
        { heading: true, text: 'Ein Samstag in Harelbeke' },
        { heading: false, text: 'Am 24. März 1990 gewann Lilholt das E3-Rennen in Harelbeke. Fabio Roscioli wurde Zweiter und Adrie van der Poel Dritter. Der Däne, der oft durch seine Angriffe auffiel, hatte seinen Vorsprung diesmal bis ins Ziel gehalten.' },
        { heading: false, text: 'Er fuhr für Histor-Sigma. Auf den belgischen Straßen boten die kurzen Anstiege und wechselnden Gruppen viele Möglichkeiten zum Angreifen, aber auch dazu, die Kräfte zu früh zu verbrauchen. Lilholt kam allein ins Ziel. Als er später von der Saison 1990 erzählte, hob er den Sieg vor Roscioli und Van der Poel hervor. An der Ziellinie war keiner der beiden da, gegen den er hätte sprinten müssen.' },
        { heading: false, text: 'Mit dem Sieg kam er auf die Siegerliste eines Rennens, das schon viele belgische Klassikerspezialisten vor ihm gewonnen hatten. Hier blieb das Ergebnis stehen, als das Rennen des Tages vorbei war. Es wartete keine neue Etappe, auf der die Führung den Besitzer wechseln konnte.' },
        { heading: true, text: 'Fünf Jahre bei der Tour' },
        { heading: false, text: 'Lilholt startete von 1988 bis 1992 fünfmal bei der Tour de France. Die langen Etappenrennen gaben ihm viele Tage zum Angreifen, aber auch viele Tage, an denen die Ausreißer eingeholt wurden. Ein misslungener Versuch strich die nächste Etappe nicht aus dem Programm. Es musste weitergefahren werden, auch wenn die Kräfte für einen Ausreißversuch verbraucht worden waren, den das Feld wieder eingeholt hatte.' },
        { heading: false, text: 'Bei der Tour brachten ihm seine Versuche unterwegs sowohl das Rote als auch das Grüne Trikot. In Harelbeke 1990 reichten die Kräfte, um sich ganz abzusetzen. Als er das Ziel erreichte, waren Roscioli und Van der Poel noch hinter ihm.' },
      ],
    },
    hero: {
      captionDe: 'Søren Lilholt auf dem Podium nach seinem E3-Sieg 1990, laut CyclingWorld. Nutzungsrecht ungeklärt.',
      altDe: 'Podiumsfoto mit Søren Lilholt nach dem E3-Rennen.',
      creditDe: 'Bei CyclingWorld nicht angegeben',
    },
    relatedPeriod: { slug: '1960-1969', years: '1960–1969', title: 'Als das Rennrad seine moderne Form fand' },
  },
};
