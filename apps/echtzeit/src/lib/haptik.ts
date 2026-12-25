import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

export function tippen() {
  if (Platform.OS === 'ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}
