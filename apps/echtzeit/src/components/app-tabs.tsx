import { NativeTabs } from 'expo-router/native-tabs';

import { useFarben } from '@/lib/gestaltung';
import { useZustand } from '@/lib/zustand';

import { Laufleiste } from './laufleiste';

export default function AppTabs() {
  const f = useFarben();
  const { laeuft } = useZustand();
  return (
    // Keine eigene Hintergrundfarbe: So behält die Leiste das Glas des Systems.
    <NativeTabs tintColor={f.akzent} minimizeBehavior="onScrollDown">
      {laeuft && (
        <NativeTabs.BottomAccessory>
          <Laufleiste />
        </NativeTabs.BottomAccessory>
      )}
      <NativeTabs.Trigger name="(heute)">
        <NativeTabs.Trigger.Icon sf="calendar.day.timeline.left" md="view_timeline" />
        <NativeTabs.Trigger.Label>Heute</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="muster">
        <NativeTabs.Trigger.Icon sf="chart.bar.xaxis" md="bar_chart" />
        <NativeTabs.Trigger.Label>Muster</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
