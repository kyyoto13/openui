import type { ReactNode } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { useFarben } from '@/lib/gestaltung';

import { Glas } from './glas';

export function Blatt({ children, onZu }: { children: ReactNode; onZu: () => void }) {
  const f = useFarben();
  return (
    <View style={{ flex: 1, justifyContent: 'flex-end', padding: 8 }}>
      <Pressable aria-label="Schließen" onPress={onZu} style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(8,12,26,.3)' }} />
      <Glas style={{ borderRadius: 36, maxHeight: '94%', overflow: 'hidden' }}>
        <ScrollView keyboardShouldPersistTaps="handled" style={{ backgroundColor: `${f.flaeche}B8` }} contentContainerStyle={{ padding: 22, gap: 22 }}>
          {children}
        </ScrollView>
      </Glas>
    </View>
  );
}
