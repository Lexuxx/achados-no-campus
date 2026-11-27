import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ItemsProvider } from '@/contexts/items-context';
import { colors } from '@/theme/colors';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ItemsProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.canvas },
          }}
        >
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="novo" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          <Stack.Screen name="item/[id]" options={{ animation: 'slide_from_right' }} />
        </Stack>
      </ItemsProvider>
    </SafeAreaProvider>
  );
}
