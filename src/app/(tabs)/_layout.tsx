import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/theme/colors';

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const bottomInset = insets.bottom + 6;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.navy,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.paper,
          borderTopColor: colors.line,
          borderTopWidth: 1,
          elevation: 0,
          shadowOpacity: 0,
          height: 60 + bottomInset,
          paddingTop: 6,
          paddingBottom: bottomInset,
        },
        tabBarLabelStyle: { fontSize: 10, fontWeight: '700', marginTop: 1 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Mural',
          tabBarIcon: ({ focused, size }) => (
            <MaterialCommunityIcons name="view-dashboard-outline" size={size} color={focused ? colors.navy : colors.muted} />
          ),
        }}
      />
      <Tabs.Screen
        name="meus-avisos"
        options={{
          title: 'Meus avisos',
          tabBarIcon: ({ focused, size }) => (
            <MaterialCommunityIcons name="clipboard-list-outline" size={size} color={focused ? colors.navy : colors.muted} />
          ),
        }}
      />
    </Tabs>
  );
}
