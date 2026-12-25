import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Platform, Pressable, useColorScheme, View, type StyleProp, type ViewStyle } from 'react-native';

import { useFarben } from '@/lib/gestaltung';

const echtesGlas = Platform.OS === 'ios' && isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

function useWenigerTransparenz() {
  const [an, setAn] = useState(false);
  useEffect(() => {
    if (Platform.OS !== 'ios') return;
    AccessibilityInfo.isReduceTransparencyEnabled().then(setAn);
    const abo = AccessibilityInfo.addEventListener('reduceTransparencyChanged', setAn);
    return () => abo.remove();
  }, []);
  return an;
}

type GlasProps = { children: ReactNode; style?: StyleProp<ViewStyle>; tint?: string; interaktiv?: boolean };

/**
 * Liquid Glass des Systems ab iOS 26. Im Browser ein angenäherter Glaseffekt,
 * bei „Transparenz reduzieren“, älterem iOS und Android eine deckende Fläche.
 */
export function Glas({ children, style, tint, interaktiv }: GlasProps) {
  const f = useFarben();
  const dunkel = useColorScheme() === 'dark';
  const deckend = useWenigerTransparenz();

  if (echtesGlas && !deckend) {
    return (
      <GlassView style={style} tintColor={tint} isInteractive={interaktiv}>
        {children}
      </GlassView>
    );
  }
  if (Platform.OS === 'web') {
    const web = {
      backgroundColor: tint ? `${tint}D9` : dunkel ? 'rgba(38,48,74,.5)' : 'rgba(255,255,255,.5)',
      backdropFilter: 'blur(14px) saturate(1.9)',
      WebkitBackdropFilter: 'blur(14px) saturate(1.9)',
      boxShadow: dunkel
        ? 'inset 1px 1px 1px rgba(255,255,255,.35), inset -1px -1px 1px rgba(255,255,255,.14), 0 8px 26px rgba(0,0,0,.35)'
        : 'inset 1.5px 1.5px 1px rgba(255,255,255,.95), inset -1px -1px 1px rgba(255,255,255,.7), 0 8px 26px rgba(20,30,60,.16)',
    } as ViewStyle;
    return <View style={[style, web]}>{children}</View>;
  }
  return <View style={[style, { backgroundColor: tint ?? f.flaeche }]}>{children}</View>;
}

type KnopfProps = {
  children: ReactNode;
  onPress: () => void;
  label: string;
  tint?: string;
  groesse?: number;
  style?: StyleProp<ViewStyle>;
};

/** Runder oder kapselförmiger Glasknopf, mindestens 44 Punkt hoch */
export function GlasKnopf({ children, onPress, label, tint, groesse = 44, style }: KnopfProps) {
  return (
    <Glas interaktiv tint={tint} style={[{ borderRadius: groesse / 2 }, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onPress}
        style={({ pressed }) => ({
          minWidth: groesse, height: groesse, borderRadius: groesse / 2,
          flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center',
          opacity: pressed && !echtesGlas ? 0.6 : 1,
        })}>
        {children}
      </Pressable>
    </Glas>
  );
}
