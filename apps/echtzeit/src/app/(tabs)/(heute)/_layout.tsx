import { Stack } from 'expo-router';
import { Platform } from 'react-native';

export default function Ebene() {
  return <Stack screenOptions={{ headerShown: Platform.OS !== 'web' }} />;
}
