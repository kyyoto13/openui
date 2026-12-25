# Echtzeit

Ein Tagesplaner für das iPhone, der lernt, wie lange du wirklich brauchst.

Du schätzt eine Aufgabe, startest den Timer und tippst am Ende auf den Haken. Echtzeit vergleicht Schätzung und Messung je Kategorie und korrigiert damit deinen nächsten Plan:

- **Heute** zeigt, wann du wirklich fertig bist, oder rückwärts gerechnet, wann du spätestens anfangen musst.
- **Muster** zeigt, wobei du dich am meisten verschätzt.

Alle Daten bleiben auf dem Gerät. Es gibt kein Konto und keinen Server.

## Starten

```bash
cd apps/echtzeit
npm install
npx expo start
```

Auf dem iPhone den QR-Code mit Expo Go öffnen, oder auf einem Mac mit Xcode `npx expo run:ios` ausführen. `npm run web` öffnet eine Browser-Vorschau.

## Prüfen

```bash
npm test
npm run typecheck
```

## Aufbau

| Pfad | Inhalt |
| --- | --- |
| `src/lib/modell.ts` | Lernen und Planen, reine Funktionen |
| `src/lib/zustand.ts` | Aufgaben, Timer, Speicherung |
| `src/components/glas.tsx` | Liquid Glass mit Ersatz für „Transparenz reduzieren“, älteres iOS, Android und Web |
| `src/components/app-tabs.tsx` | Native Tableiste mit laufendem Timer als Zubehör |
| `src/app/` | Bildschirme |

Dateien mit `.web.tsx` gelten nur für den Browser. Dort wird das Glas mit CSS angenähert, auf dem iPhone kommt es vom System (ab iOS 26).

Vor einer Veröffentlichung müssen `bundleIdentifier` und `package` in `app.json` ersetzt werden.
