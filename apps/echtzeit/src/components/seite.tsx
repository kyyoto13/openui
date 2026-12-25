import { Stack } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView } from 'react-native';

import { useFarben } from '@/lib/gestaltung';

type Props = { titel: string; onNeu?: () => void; children: ReactNode };

/** Native Seite: großer Titel und Glas-Symbolleiste kommen vom System. */
export function Seite({ titel, onNeu, children }: Props) {
  const f = useFarben();
  return (
    <>
      <ScrollView
        style={{ flex: 1, backgroundColor: f.grund }}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ padding: 20, paddingTop: 8, paddingBottom: 40, gap: 24 }}>
        {children}
      </ScrollView>
      <Stack.Screen.Title large>{titel}</Stack.Screen.Title>
      {onNeu && (
        <Stack.Toolbar placement="right">
          <Stack.Toolbar.Button icon="plus" accessibilityLabel="Neue Aufgabe" onPress={onNeu} />
        </Stack.Toolbar>
      )}
    </>
  );
}
