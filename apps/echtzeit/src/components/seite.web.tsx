import type { ReactNode } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useFarben } from '@/lib/gestaltung';

import { GlasKnopf } from './glas';
import { SYMBOLE, Zeichen } from './zeichen';

type Props = { titel: string; onNeu?: () => void; children: ReactNode };

export function Seite({ titel, onNeu, children }: Props) {
  const f = useFarben();
  const { top } = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: f.grund }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: top + 20, paddingBottom: 190, gap: 24 }}>
        <Text role="heading" style={{ color: f.text, fontSize: 34, lineHeight: 44, fontWeight: '700', letterSpacing: -0.4 }}>{titel}</Text>
        {children}
      </ScrollView>
      {onNeu && (
        <View style={{ position: 'absolute', top: top + 20, right: 20 }}>
          <GlasKnopf label="Neue Aufgabe" onPress={onNeu}>
            <Zeichen name={SYMBOLE.plus} farbe={f.text} groesse={24} />
          </GlasKnopf>
        </View>
      )}
    </View>
  );
}
