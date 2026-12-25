import { useSyncExternalStore } from 'react';

import type { Aufgabe, KategorieId } from './modell';
import { lies, schreibe } from './speicher';

type Zustand = {
  aufgaben: Aufgabe[];
  /** Der Timer ist nur ein Startzeitpunkt. Er läuft also weiter, wenn iOS die App beendet. */
  laeuft: { id: string; seit: number } | null;
  ziel: number | null;
};

const KEY = 'echtzeit.v1';

function lade(): Zustand {
  try {
    const roh = JSON.parse(lies(KEY) ?? '');
    if (Array.isArray(roh?.aufgaben)) return roh;
  } catch {}
  return { aufgaben: [], laeuft: null, ziel: null };
}

let zustand = lade();
const hoerer = new Set<() => void>();

function setze(teil: Partial<Zustand>) {
  zustand = { ...zustand, ...teil };
  schreibe(KEY, JSON.stringify(zustand));
  hoerer.forEach((h) => h());
}

export function useZustand(): Zustand {
  return useSyncExternalStore(
    (h) => {
      hoerer.add(h);
      return () => hoerer.delete(h);
    },
    () => zustand,
    () => zustand,
  );
}

const neueId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
const aendere = (id: string, teil: Partial<Aufgabe>) =>
  zustand.aufgaben.map((a) => (a.id === id ? { ...a, ...teil } : a));

export function gemessen(a: Aufgabe, laeuft: Zustand['laeuft'], jetzt: number): number {
  return a.gemessenMs + (laeuft?.id === a.id ? Math.max(0, jetzt - laeuft.seit) : 0);
}

function angehalten(): Aufgabe[] {
  const { laeuft, aufgaben } = zustand;
  return aufgaben.map((a) => (a.id === laeuft?.id ? { ...a, gemessenMs: gemessen(a, laeuft, Date.now()) } : a));
}

export const aktionen = {
  hinzufuegen(titel: string, kategorie: KategorieId, schaetzung: number) {
    setze({ aufgaben: [...zustand.aufgaben, { id: neueId(), titel, kategorie, schaetzung, gemessenMs: 0 }] });
  },
  bearbeiten(id: string, teil: Partial<Aufgabe>) {
    setze({ aufgaben: aendere(id, teil) });
  },
  loeschen(id: string) {
    setze({
      aufgaben: zustand.aufgaben.filter((a) => a.id !== id),
      laeuft: zustand.laeuft?.id === id ? null : zustand.laeuft,
    });
  },
  /** Startet eine Aufgabe und zieht sie nach vorn. Eine andere laufende wird pausiert. */
  starten(id: string) {
    const alle = angehalten();
    const diese = alle.filter((a) => a.id === id);
    setze({ aufgaben: [...diese, ...alle.filter((a) => a.id !== id)], laeuft: { id, seit: Date.now() } });
  },
  pausieren() {
    setze({ aufgaben: angehalten(), laeuft: null });
  },
  abschliessen(id: string, minuten?: number) {
    const a = angehalten().find((x) => x.id === id);
    if (!a) return;
    const gebraucht = Math.max(1, Math.round(minuten ?? a.gemessenMs / 60_000));
    setze({
      aufgaben: aendere(id, { gemessenMs: a.gemessenMs, gebraucht, erledigtAm: Date.now() }),
      laeuft: zustand.laeuft?.id === id ? null : zustand.laeuft,
    });
  },
  /** Verschiebt eine offene Aufgabe um einen Platz in der Tagesreihenfolge. */
  verschieben(id: string, richtung: -1 | 1) {
    const offen = zustand.aufgaben.filter((a) => a.gebraucht === undefined);
    const i = offen.findIndex((a) => a.id === id);
    const j = i + richtung;
    if (i < 0 || j < 0 || j >= offen.length) return;
    [offen[i], offen[j]] = [offen[j], offen[i]];
    setze({ aufgaben: [...offen, ...zustand.aufgaben.filter((a) => a.gebraucht !== undefined)] });
  },
  setzeZiel(ziel: number | null) {
    setze({ ziel });
  },
  beispieleLaden() {
    const tag = 86_400_000;
    const gestern = Date.now() - tag;
    const historie: [string, KategorieId, number, number][] = [
      ['Präsentation überarbeiten', 'arbeit', 45, 70], ['E-Mails beantworten', 'arbeit', 20, 34],
      ['Angebot schreiben', 'arbeit', 60, 85], ['Bad putzen', 'haushalt', 20, 38],
      ['Wäsche aufhängen', 'haushalt', 10, 16], ['Küche aufräumen', 'haushalt', 15, 29],
      ['Zum Bahnhof', 'wege', 15, 17], ['Zur Ärztin', 'wege', 25, 27],
      ['Einkaufen', 'erledigung', 30, 44], ['Paket abholen', 'erledigung', 15, 19],
      ['Vokabeln', 'lernen', 20, 18], ['Kapitel 4 lesen', 'lernen', 40, 47],
    ];
    const offen: [string, KategorieId, number][] = [
      ['Monatsbericht fertigstellen', 'arbeit', 60], ['Wohnzimmer aufräumen', 'haushalt', 30],
      ['Lebensmittel einkaufen', 'erledigung', 30], ['Zu Mira fahren', 'wege', 25],
    ];
    setze({
      laeuft: null,
      aufgaben: [
        ...zustand.aufgaben,
        ...offen.map(([titel, kategorie, schaetzung]) => ({ id: neueId(), titel, kategorie, schaetzung, gemessenMs: 0, beispiel: true })),
        ...historie.map(([titel, kategorie, schaetzung, gebraucht], i) => ({
          id: neueId(), titel, kategorie, schaetzung, gebraucht, gemessenMs: gebraucht * 60_000,
          erledigtAm: gestern - (i * tag) / 3, beispiel: true,
        })),
      ],
    });
  },
  beispieleEntfernen() {
    const aufgaben = zustand.aufgaben.filter((a) => !a.beispiel);
    setze({ aufgaben, laeuft: aufgaben.some((a) => a.id === zustand.laeuft?.id) ? zustand.laeuft : null });
  },
};
