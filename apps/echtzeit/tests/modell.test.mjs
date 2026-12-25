import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dauerText, lerne, plane, realistisch, stoppuhr } from '../src/lib/modell.ts';

let n = 0;
const a = (schaetzung, gebraucht, kategorie = 'arbeit') => ({
  id: String(++n), titel: 'x', kategorie, schaetzung, gemessenMs: 0, gebraucht,
  erledigtAm: gebraucht ? n : undefined,
});
const nah = (ist, soll, tol) => assert.ok(Math.abs(ist - soll) < tol, `${ist} statt ${soll}`);
const keine = () => 0;

test('ohne Messungen bleibt die Schätzung unverändert', () => {
  assert.equal(realistisch(30, 'arbeit', lerne([])), 30);
});
test('eine einzelne Messung korrigiert nur vorsichtig', () => {
  const f = lerne([a(30, 60)]).gesamt.faktor;
  assert.ok(f > 1.1 && f < 1.5, String(f));
});
test('viele gleiche Messungen nähern sich dem wahren Faktor', () => {
  nah(lerne(Array.from({ length: 30 }, () => a(30, 45))).je.arbeit.faktor, 1.5, 0.05);
});
test('doppelt und halb so lang heben sich auf', () => {
  nah(lerne([a(30, 60), a(30, 15)]).gesamt.faktor, 1, 0.03);
});
test('Kategorien werden getrennt gelernt, unbekannte folgen dem Gesamtbild', () => {
  const m = lerne([...Array.from({ length: 8 }, () => a(20, 40, 'haushalt')), ...Array.from({ length: 8 }, () => a(20, 20, 'wege'))]);
  assert.ok(m.je.haushalt.faktor > 1.7);
  assert.ok(m.je.wege.faktor < 1.15);
  nah(m.je.lernen.faktor, m.gesamt.faktor, 1e-9);
});
test('neuere Messungen zählen mehr', () => {
  const alt = Array.from({ length: 10 }, () => a(30, 60));
  const neu = Array.from({ length: 10 }, () => a(30, 30));
  assert.ok(lerne([...alt, ...neu]).gesamt.faktor < Math.SQRT2 * 0.95);
});
test('ein vergessener Timer verzerrt nicht unbegrenzt', () => {
  assert.equal(lerne([a(10, 5000)]).gesamt.faktor, lerne([a(10, 50)]).gesamt.faktor);
});
test('Plan reiht Aufgaben lückenlos auf', () => {
  const p = plane([a(30), a(20)], lerne([]), 0, keine);
  assert.equal(p.bloecke[1].start, p.bloecke[0].ende);
  assert.equal(p.ende, 50 * 60_000);
  assert.ok(p.frueh < p.ende && p.spaet > p.ende);
});
test('Zielzeit ergibt den spätesten Start', () => {
  const p = plane([a(30)], lerne([]), 0, keine, 100 * 60_000);
  assert.equal(p.start, 70 * 60_000);
  assert.equal(p.puffer, 70);
});
test('zu knappe Zielzeit startet sofort und meldet die fehlenden Minuten', () => {
  const p = plane([a(30)], lerne([]), 0, keine, 10 * 60_000);
  assert.equal(p.start, 0);
  assert.equal(p.puffer, -20);
});
test('gemessene Zeit verkürzt den Rest, aber nie auf null', () => {
  nah(plane([a(30)], lerne([]), 0, () => 10 * 60_000).ende, 20 * 60_000, 1);
  nah(plane([a(30)], lerne([]), 0, () => 90 * 60_000).ende, 3 * 60_000, 1);
});
test('Zeitformate', () => {
  assert.equal(dauerText(59.6), '1 Std.');
  assert.equal(dauerText(95), '1 Std. 35 Min.');
  assert.equal(stoppuhr(65_000), '1:05');
  assert.equal(stoppuhr(3_661_000), '1:01:01');
});
