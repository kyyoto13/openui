import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Platform, useColorScheme } from 'react-native';

export const unstable_settings = { anchor: '(tabs)' };

export default function Wurzel() {
  return (
    <ThemeProvider value={useColorScheme() === 'dark' ? DarkTheme : DefaultTheme}>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" options={{ title: 'Echtzeit' }} />
        <Stack.Screen
          name="aufgabe"
          options={{
            title: 'Aufgabe',
            presentation: Platform.OS === 'web' ? 'transparentModal' : 'formSheet',
            animation: Platform.OS === 'web' ? 'none' : undefined,
            sheetAllowedDetents: [0.75, 1],
            sheetGrabberVisible: true,
            contentStyle: { backgroundColor: 'transparent' },
          }}
        />
      </Stack>
    </ThemeProvider>
  );
}
