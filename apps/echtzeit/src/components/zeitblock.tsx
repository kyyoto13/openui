import { Pressable, Text, View } from 'react-native';

import { tippen } from '@/lib/haptik';
import { kategorie, useFarben, zahlen } from '@/lib/gestaltung';
import { uhrzeit, type Block } from '@/lib/modell';
import { aktionen } from '@/lib/zustand';

import { GlasKnopf } from './glas';
import { SYMBOLE, Zeichen } from './zeichen';

type Props = { block: Block; laeuft: boolean; angefangen: boolean; onOeffnen: () => void };

/**
 * Die Höhe entspricht der realistischen Dauer. Der obere, kräftige Teil ist
 * deine Schätzung, der hellere darunter die Zeit, die erfahrungsgemäß dazukommt.
 */
export function Zeitblock({ block, laeuft, angefangen, onOeffnen }: Props) {
  const f = useFarben();
  const { aufgabe: a, dauer, start } = block;
  const k = kategorie(a.kategorie);
  const mehr = dauer - a.schaetzung;
  const kopf = Math.max(80, Math.min(170, a.schaetzung * 1.5));
  const schweif = mehr > 0 ? Math.max(30, Math.min(120, mehr * 1.5)) : 0;
  return (
    <View style={{ flexDirection: 'row', gap: 12 }}>
      <Text style={[zahlen, { width: 46, paddingTop: 13, color: f.leise, fontSize: 15, fontWeight: '600' }]}>{uhrzeit(start)}</Text>
      <View style={{ flex: 1 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${a.titel}, geschätzt ${a.schaetzung}, realistisch ${dauer} Minuten. Bearbeiten`}
          onPress={onOeffnen}
          style={({ pressed }) => ({ borderRadius: 20, borderCurve: 'continuous', overflow: 'hidden', opacity: pressed ? 0.85 : 1 })}>
          <View style={{ height: kopf, backgroundColor: k.farbe, padding: 14, paddingRight: 70, gap: 3 }}>
            <Text numberOfLines={2} style={{ color: '#FFF', fontSize: 17, lineHeight: 21, fontWeight: '600' }}>{a.titel}</Text>
            <Text style={{ color: '#FFF', fontSize: 14 }}>
              {laeuft ? 'Läuft gerade' : angefangen ? 'Pausiert' : `${a.schaetzung} Min. geschätzt`}
            </Text>
          </View>
          {schweif > 0 && (
            <View style={{ height: schweif, backgroundColor: f.flaeche }}>
              <View style={{ position: 'absolute', inset: 0, backgroundColor: k.farbe, opacity: 0.26 }} />
              <Text style={{ paddingHorizontal: 14, paddingTop: 6, color: f.text, fontSize: 14, fontWeight: '500' }}>
                {mehr} Min. kommen bei dir dazu
              </Text>
            </View>
          )}
        </Pressable>
        <View style={{ position: 'absolute', top: 14, right: 14 }}>
          <GlasKnopf
            label={laeuft ? `${a.titel} pausieren` : `${a.titel} starten`}
            onPress={() => { tippen(); if (laeuft) aktionen.pausieren(); else aktionen.starten(a.id); }}>
            <Zeichen name={laeuft ? SYMBOLE.pause : SYMBOLE.start} farbe={f.text} groesse={22} />
          </GlasKnopf>
        </View>
      </View>
    </View>
  );
}
