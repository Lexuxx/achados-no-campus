import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

import { colors } from '@/theme/colors';

export default function TabLayout() {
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
          paddingTop: 7,
          paddingBottom: 5,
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
