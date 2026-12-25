import { usePathname } from 'expo-router';
import { TabList, Tabs, TabSlot, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import type { ComponentProps } from 'react';
import { Pressable, Text, View } from 'react-native';

import { useFarben, type SymbolName } from '@/lib/gestaltung';
import { useZustand } from '@/lib/zustand';

import { Glas } from './glas';
import { Laufleiste } from './laufleiste';
import { SYMBOLE, Zeichen } from './zeichen';

export default function AppTabs() {
  const { laeuft } = useZustand();
  const inMuster = usePathname().startsWith('/muster');
  return (
    <Tabs style={{ flex: 1 }}>
      <TabSlot style={{ flex: 1 }} />
      {/* Meldet die Routen an. Muss direkt unter Tabs liegen, die sichtbaren Knöpfe folgen unten. */}
      <TabList style={{ display: 'none' }}>
        <TabTrigger name="heute" href="/" />
        <TabTrigger name="muster" href="/muster" />
      </TabList>
      <View style={{ position: 'absolute', bottom: 22, left: 20, right: 20, alignItems: 'center', gap: 10, pointerEvents: 'box-none' }}>
        {laeuft && (
          <Glas style={{ width: '100%', height: 52, borderRadius: 26 }}>
            <Laufleiste />
          </Glas>
        )}
        <Glas style={{ borderRadius: 32, padding: 4 }}>
          <View role="tablist" style={{ flexDirection: 'row' }}>
            <TabTrigger name="heute" asChild>
              <TabKnopf titel="Heute" symbol={SYMBOLE.heute} aktiv={!inMuster} />
            </TabTrigger>
            <TabTrigger name="muster" asChild>
              <TabKnopf titel="Muster" symbol={SYMBOLE.muster} aktiv={inMuster} />
            </TabTrigger>
          </View>
        </Glas>
      </View>
    </Tabs>
  );
}

type TabKnopfProps = Omit<TabTriggerSlotProps, 'ref'> &
  Pick<ComponentProps<typeof Pressable>, 'ref'> & { titel: string; symbol: SymbolName; aktiv: boolean };

function TabKnopf({ titel, symbol, aktiv, isFocused: _, ...props }: TabKnopfProps) {
  const f = useFarben();
  const farbe = aktiv ? f.akzent : f.text;
  return (
    <Pressable {...props} accessibilityRole="tab" aria-selected={aktiv}
      style={{ width: 104, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center', gap: 2, backgroundColor: aktiv ? `${f.akzent}24` : 'transparent' }}>
      <Zeichen name={symbol} farbe={farbe} groesse={24} />
      <Text style={{ color: farbe, fontSize: 11, fontWeight: '600' }}>{titel}</Text>
    </Pressable>
  );
}
