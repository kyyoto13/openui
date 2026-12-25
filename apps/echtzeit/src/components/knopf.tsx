import { Pressable, Text } from 'react-native';

import { useFarben } from '@/lib/gestaltung';

type Props = { titel: string; onPress: () => void; art?: 'voll' | 'leise' | 'warnung'; gesperrt?: boolean };

export function Knopf({ titel, onPress, art = 'voll', gesperrt }: Props) {
  const f = useFarben();
  const farbe = art === 'voll' ? f.aufAkzent : art === 'warnung' ? f.warnung : f.akzent;
  return (
    <Pressable accessibilityRole="button" disabled={gesperrt} onPress={onPress}
      style={({ pressed }) => ({
        minHeight: art === 'voll' ? 52 : 44, paddingHorizontal: 20, borderRadius: 26, alignItems: 'center', justifyContent: 'center',
        backgroundColor: art === 'voll' ? f.akzent : 'transparent', opacity: gesperrt ? 0.4 : pressed ? 0.7 : 1,
      })}>
      <Text style={{ color: farbe, fontSize: 17, fontWeight: '600' }}>{titel}</Text>
    </Pressable>
  );
}
