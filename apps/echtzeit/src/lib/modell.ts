// Reine Rechenlogik ohne React, damit sie direkt mit `node --test` prüfbar ist.

export type KategorieId = 'arbeit' | 'haushalt' | 'wege' | 'erledigung' | 'lernen';

export type Aufgabe = {
  id: string;
  titel: string;
  kategorie: KategorieId;
  /** Deine Schätzung in Minuten */
  schaetzung: number;
  /** Bisher gemessene Zeit aus abgeschlossenen Timer-Abschnitten */
  gemessenMs: number;
  /** Tatsächliche Dauer in Minuten, sobald erledigt */
  gebraucht?: number;
  erledigtAm?: number;
  beispiel?: boolean;
};

export type Muster = { faktor: number; streuung: number; anzahl: number };
export type Modell = { gesamt: Muster; je: Record<KategorieId, Muster> };

const IDS: KategorieId[] = ['arbeit', 'haushalt', 'wege', 'erledigung', 'lernen'];
/** So viele gedachte Messungen ziehen das Ergebnis zurück zur Vorannahme. */
const VORGEWICHT = 2;
/** Nach so vielen neueren Messungen zählt eine Messung nur noch halb. */
const HALBWERT = 10;
const STREUUNG_START = 0.3;

type Probe = { log: number; kategorie: KategorieId };

function schaetze(proben: Probe[], vorLog: number, vorStreuung: number): Muster {
  let gewicht = VORGEWICHT;
  let summe = VORGEWICHT * vorLog;
  proben.forEach((p, i) => {
    const w = 0.5 ** (i / HALBWERT);
    gewicht += w;
    summe += w * p.log;
  });
  const mittel = summe / gewicht;
  let varianz = VORGEWICHT * vorStreuung ** 2;
  proben.forEach((p, i) => {
    varianz += 0.5 ** (i / HALBWERT) * (p.log - mittel) ** 2;
  });
  return { faktor: Math.exp(mittel), streuung: Math.sqrt(varianz / gewicht), anzahl: proben.length };
}

/**
 * Lernt aus erledigten Aufgaben, um welchen Faktor du dich verschätzt.
 * Gerechnet wird mit Logarithmen, damit „doppelt so lang“ und „halb so lang“
 * gleich stark zählen. Kategorien mit wenigen Messungen lehnen sich ans Gesamtbild an.
 */
export function lerne(aufgaben: Aufgabe[]): Modell {
  const proben = aufgaben
    .filter((a) => a.gebraucht !== undefined && a.gebraucht > 0 && a.schaetzung > 0)
    .sort((a, b) => (b.erledigtAm ?? 0) - (a.erledigtAm ?? 0))
    .map((a) => ({
      // Ausreißer begrenzen, z. B. ein über Nacht vergessener Timer
      log: Math.log(Math.min(5, Math.max(0.2, a.gebraucht! / a.schaetzung))),
      kategorie: a.kategorie,
    }));
  const gesamt = schaetze(proben, 0, STREUUNG_START);
  const je = Object.fromEntries(
    IDS.map((id) => [
      id,
      schaetze(proben.filter((p) => p.kategorie === id), Math.log(gesamt.faktor), gesamt.streuung),
    ]),
  ) as Record<KategorieId, Muster>;
  return { gesamt, je };
}

/** Realistische Dauer in ganzen Minuten */
export function realistisch(schaetzung: number, kategorie: KategorieId, modell: Modell): number {
  return Math.max(1, Math.round(schaetzung * modell.je[kategorie].faktor));
}

const MIN = 60_000;

export type Block = { aufgabe: Aufgabe; dauer: number; start: number; ende: number };
export type Plan = {
  bloecke: Block[];
  start: number;
  ende: number;
  endeNachGefuehl: number;
  frueh: number;
  spaet: number;
  /** Positiv: Puffer in Minuten. Negativ: so viele Minuten fehlen. Nur mit Zielzeit. */
  puffer?: number;
};

/**
 * Reiht offene Aufgaben aneinander. Mit Zielzeit wird rückwärts gerechnet:
 * Der Start ist dann der späteste Zeitpunkt, der noch reicht.
 */
export function plane(offen: Aufgabe[], modell: Modell, jetzt: number, bisherMs: (a: Aufgabe) => number, ziel?: number): Plan {
  let gefuehl = 0;
  let varianz = 0;
  const reste = offen.map((aufgabe) => {
    const dauer = realistisch(aufgabe.schaetzung, aufgabe.kategorie, modell);
    const bisher = bisherMs(aufgabe) / MIN;
    // Wer schon über der Prognose liegt, ist meist nicht sofort fertig: ein Zehntel bleibt übrig.
    const rest = Math.max(dauer - bisher, dauer * 0.1);
    gefuehl += Math.max(aufgabe.schaetzung - bisher, 0);
    varianz += (rest * modell.je[aufgabe.kategorie].streuung) ** 2;
    return { aufgabe, dauer, rest };
  });
  const summe = reste.reduce((s, r) => s + r.rest, 0);
  const puffer = ziel === undefined ? undefined : Math.floor((ziel - jetzt) / MIN - summe);
  const start = ziel !== undefined && puffer! > 0 ? ziel - summe * MIN : jetzt;

  let t = start;
  const bloecke = reste.map(({ aufgabe, dauer, rest }) => {
    const block = { aufgabe, dauer, start: t, ende: t + rest * MIN };
    t = block.ende;
    return block;
  });
  // 1,28 Standardabweichungen: etwa acht von zehn Tagen liegen in dieser Spanne
  const spanne = 1.28 * Math.sqrt(varianz) * MIN;
  return {
    bloecke, start, ende: t, puffer,
    endeNachGefuehl: jetzt + gefuehl * MIN,
    frueh: Math.max(jetzt, t - spanne),
    spaet: t + spanne,
  };
}

export function uhrzeit(ms: number): string {
  const d = new Date(ms);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function dauerText(min: number): string {
  const m = Math.round(min);
  if (m < 60) return `${m} Min.`;
  const rest = m % 60;
  return rest ? `${Math.floor(m / 60)} Std. ${rest} Min.` : `${m / 60} Std.`;
}

export function stoppuhr(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const mm = String(Math.floor((s % 3600) / 60)).padStart(h ? 2 : 1, '0');
  return `${h ? `${h}:` : ''}${mm}:${String(s % 60).padStart(2, '0')}`;
}

export function gleicherTag(a: number, b: number): boolean {
  return new Date(a).toDateString() === new Date(b).toDateString();
}
