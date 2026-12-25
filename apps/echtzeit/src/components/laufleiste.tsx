import { Pressable, Text, View } from 'react-native';

import { tippen } from '@/lib/haptik';
import { kategorie, useFarben, zahlen } from '@/lib/gestaltung';
import { useJetzt } from '@/lib/jetzt';
import { lerne, realistisch, stoppuhr } from '@/lib/modell';
import { aktionen, gemessen, useZustand } from '@/lib/zustand';

import { SYMBOLE, Zeichen } from './zeichen';

/** Laufender Timer. Sitzt auf dem iPhone im Glas über der Tableiste. */
export function Laufleiste() {
  const f = useFarben();
  const { aufgaben, laeuft } = useZustand();
  const jetzt = useJetzt(1000);
  const a = aufgaben.find((x) => x.id === laeuft?.id);
  if (!a) return null;
  const ms = gemessen(a, laeuft, jetzt);
  const soll = realistisch(a.schaetzung, a.kategorie, lerne(aufgaben));
  return (
    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingLeft: 16, paddingRight: 6, gap: 10 }}>
      <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: kategorie(a.kategorie).farbe }} />
      <Text numberOfLines={1} style={{ flex: 1, color: f.text, fontSize: 15, fontWeight: '600' }}>{a.titel}</Text>
      <Text
        accessibilityLabel={`${Math.floor(ms / 60_000)} von voraussichtlich ${soll} Minuten`}
        style={[zahlen, { color: ms > soll * 60_000 ? f.warnung : f.text, fontSize: 17, fontWeight: '600' }]}>
        {stoppuhr(ms)}
      </Text>
      <Pressable accessibilityRole="button" accessibilityLabel="Pausieren" onPress={() => { tippen(); aktionen.pausieren(); }}
        style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
        <Zeichen name={SYMBOLE.pause} farbe={f.text} />
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Fertig" onPress={() => { tippen(); aktionen.abschliessen(a.id); }}
        style={{ width: 40, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: f.akzent }}>
        <Zeichen name={SYMBOLE.haken} farbe={f.aufAkzent} />
      </Pressable>
    </View>
  );
}
