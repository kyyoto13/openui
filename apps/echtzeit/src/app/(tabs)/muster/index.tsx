import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { DauerBalken } from '@/components/dauer-balken';
import { Knopf } from '@/components/knopf';
import { Seite } from '@/components/seite';
import { Zeichen } from '@/components/zeichen';
import { kategorie, KATEGORIEN, useFarben, zahlen } from '@/lib/gestaltung';
import { lerne } from '@/lib/modell';
import { aktionen, useZustand } from '@/lib/zustand';

function kernaussage(faktor: number): string {
  const prozent = Math.round(Math.abs(faktor - 1) * 100);
  if (prozent < 5) return 'Du schätzt deine Zeit ziemlich genau.';
  return `Du brauchst ${prozent} % ${faktor > 1 ? 'länger' : 'weniger Zeit'}, als du denkst.`;
}

export default function MusterSeite() {
  const f = useFarben();
  const { aufgaben } = useZustand();
  const modell = lerne(aufgaben);
  const fertig = aufgaben
    .filter((a) => a.gebraucht !== undefined)
    .sort((a, b) => (b.erledigtAm ?? 0) - (a.erledigtAm ?? 0));
  const zeilen = KATEGORIEN.filter((k) => modell.je[k.id].anzahl > 0).sort((a, b) => modell.je[b.id].faktor - modell.je[a.id].faktor);
  const max = Math.max(1, ...zeilen.map((k) => modell.je[k.id].faktor));

  if (fertig.length === 0) {
    return (
      <Seite titel="Muster">
        <Text style={{ color: f.text, fontSize: 22, lineHeight: 28, fontWeight: '600' }}>Noch nichts gemessen</Text>
        <Text style={{ color: f.leise, fontSize: 17, lineHeight: 24 }}>
          Starte bei einer Aufgabe den Timer und tippe am Ende auf den Haken. Hier siehst du dann, wobei du dich am meisten verschätzt.
        </Text>
        {aufgaben.length === 0 && <Knopf art="leise" titel="Mit Beispieldaten ansehen" onPress={aktionen.beispieleLaden} />}
      </Seite>
    );
  }

  return (
    <Seite titel="Muster">
      <Text style={{ color: f.text, fontSize: 28, lineHeight: 34, fontWeight: '600', letterSpacing: -0.3 }}>
        {fertig.length < 3 ? 'Noch zu wenig Messungen für ein klares Bild.' : kernaussage(modell.gesamt.faktor)}
      </Text>

      <View style={{ gap: 18 }}>
        <Text style={{ color: f.leise, fontSize: 17, lineHeight: 24 }}>So lange dauert es, wenn du eine Stunde schätzt:</Text>
        {zeilen.map((k) => (
          <DauerBalken key={k.id} id={k.id} max={max} faktor={modell.je[k.id].faktor} anzahl={modell.je[k.id].anzahl} />
        ))}
        <Text style={{ color: f.leise, fontSize: 13, lineHeight: 18 }}>
          Kräftig ist deine Schätzung, hell die Zeit, die dazukommt. Neuere Messungen zählen mehr. Alles bleibt auf diesem Gerät.
        </Text>
      </View>

      <View style={{ gap: 4 }}>
        <Text role="heading" style={{ color: f.text, fontSize: 20, fontWeight: '600', paddingBottom: 4 }}>Letzte Messungen</Text>
        {fertig.slice(0, 20).map((a) => (
          <Pressable key={a.id} accessibilityRole="button" accessibilityHint="Gemessene Zeit korrigieren"
            onPress={() => router.push({ pathname: '/aufgabe', params: { id: a.id } })}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 }}>
            <Zeichen name={kategorie(a.kategorie).symbol} farbe={f.leise} />
            <Text numberOfLines={1} style={{ flex: 1, color: f.text, fontSize: 17 }}>{a.titel}</Text>
            <Text style={[zahlen, { color: f.leise, fontSize: 15 }]}>{a.gebraucht} statt {a.schaetzung} Min.</Text>
          </Pressable>
        ))}
      </View>
      {aufgaben.some((a) => a.beispiel) && <Knopf art="warnung" titel="Beispieldaten entfernen" onPress={aktionen.beispieleEntfernen} />}
    </Seite>
  );
}
