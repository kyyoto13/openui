import { Text, View } from 'react-native';

import { kategorie, useFarben, zahlen } from '@/lib/gestaltung';
import { dauerText, type KategorieId } from '@/lib/modell';

/** Aus einer gefühlten Stunde wird so viel echte Zeit. Der helle Teil ist die Überziehung. */
export function DauerBalken({ id, faktor, anzahl, max }: { id: KategorieId; faktor: number; anzahl: number; max: number }) {
  const f = useFarben();
  const k = kategorie(id);
  const anteil = (x: number) => `${(x / max) * 100}%` as const;
  return (
    <View accessible accessibilityLabel={`${k.name}: Aus 60 Minuten werden ${Math.round(60 * faktor)}. ${anzahl} Messungen.`} style={{ gap: 7 }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
        <Text style={{ color: f.text, fontSize: 17, fontWeight: '600' }}>{k.name}</Text>
        <Text style={{ flex: 1, color: f.leise, fontSize: 13 }}>{anzahl === 1 ? '1 Messung' : `${anzahl} Messungen`}</Text>
        <Text style={[zahlen, { color: f.text, fontSize: 17, fontWeight: '600' }]}>{dauerText(60 * faktor)}</Text>
      </View>
      <View style={{ height: 26, borderRadius: 9, borderCurve: 'continuous', overflow: 'hidden', flexDirection: 'row', backgroundColor: f.feld }}>
        <View style={{ width: anteil(Math.min(1, faktor)), backgroundColor: k.farbe }} />
        {faktor > 1 && <View style={{ width: anteil(faktor - 1), backgroundColor: k.farbe, opacity: 0.5 }} />}
      </View>
    </View>
  );
}
