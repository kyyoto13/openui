import { SymbolView } from 'expo-symbols';

import type { SymbolName } from '@/lib/gestaltung';

export const SYMBOLE = {
  plus: { ios: 'plus', android: 'add', web: 'add' },
  minus: { ios: 'minus', android: 'remove', web: 'remove' },
  start: { ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' },
  pause: { ios: 'pause.fill', android: 'pause', web: 'pause' },
  haken: { ios: 'checkmark', android: 'check', web: 'check' },
  zu: { ios: 'xmark', android: 'close', web: 'close' },
  hoch: { ios: 'arrow.up', android: 'arrow_upward', web: 'arrow_upward' },
  runter: { ios: 'arrow.down', android: 'arrow_downward', web: 'arrow_downward' },
  heute: { ios: 'calendar.day.timeline.left', android: 'view_timeline', web: 'view_timeline' },
  muster: { ios: 'chart.bar.xaxis', android: 'bar_chart', web: 'bar_chart' },
} satisfies Record<string, SymbolName>;

export function Zeichen({ name, farbe, groesse = 20 }: { name: SymbolName; farbe: string; groesse?: number }) {
  return <SymbolView name={name} tintColor={farbe} size={groesse} />;
}
