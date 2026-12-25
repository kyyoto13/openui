import type { ReactNode } from 'react';
import { ScrollView } from 'react-native';

/** Inhalt des nativen Sheets. Das Glas des Sheets liefert iOS. */
export function Blatt({ children }: { children: ReactNode; onZu: () => void }) {
  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingTop: 28, gap: 22 }}>
      {children}
    </ScrollView>
  );
}
