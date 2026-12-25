import type { SymbolViewProps } from 'expo-symbols';
import { Platform, useColorScheme } from 'react-native';

import type { KategorieId } from './modell';

export type SymbolName = SymbolViewProps['name'];

const hell = { grund: '#E9EDF4', flaeche: '#FFFFFF', feld: '#DDE3ED', schiene: '#AEB8CA', text: '#121826', leise: '#525C70', akzent: '#3346D3', warnung: '#A8321F' };
const dunkel: typeof hell = { grund: '#0C1120', flaeche: '#192136', feld: '#26304A', schiene: '#46527A', text: '#F2F5FC', leise: '#A5B0C8', akzent: '#A3B0FF', warnung: '#FF9E8A' };

export function useFarben() {
  const istDunkel = useColorScheme() === 'dark';
  return { ...(istDunkel ? dunkel : hell), aufAkzent: istDunkel ? '#121826' : '#FFFFFF' };
}

/** SF Pro Rounded für Uhrzeiten, sonst die Systemschrift */
export const zahlen = {
  fontFamily: Platform.select({ ios: 'ui-rounded', web: 'ui-rounded, "SF Pro Rounded", "Nunito", system-ui, sans-serif' }),
  fontVariant: ['tabular-nums' as const],
};

export const KATEGORIEN: { id: KategorieId; name: string; farbe: string; symbol: SymbolName }[] = [
  { id: 'arbeit', name: 'Arbeit', farbe: '#3B4FE0', symbol: { ios: 'laptopcomputer', android: 'laptop_mac', web: 'laptop_mac' } },
  { id: 'haushalt', name: 'Haushalt', farbe: '#0B7A70', symbol: { ios: 'house.fill', android: 'home', web: 'home' } },
  { id: 'erledigung', name: 'Erledigung', farbe: '#B8336A', symbol: { ios: 'cart.fill', android: 'shopping_cart', web: 'shopping_cart' } },
  { id: 'wege', name: 'Wege', farbe: '#A84A08', symbol: { ios: 'figure.walk', android: 'directions_walk', web: 'directions_walk' } },
  { id: 'lernen', name: 'Lernen', farbe: '#7443C9', symbol: { ios: 'book.fill', android: 'menu_book', web: 'menu_book' } },
];
export const kategorie = (id: KategorieId) => KATEGORIEN.find((k) => k.id === id)!;
