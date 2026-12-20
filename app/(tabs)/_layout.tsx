import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../src/lib/theme';

const icons = {
  index: 'grid-outline',
  roadmap: 'map-outline',
  daily: 'calendar-outline',
  projects: 'construct-outline',
  progress: 'stats-chart-outline'
} as const;

export default function TabLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: colors.text,
      tabBarInactiveTintColor: colors.muted,
      tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border, height: 68, paddingBottom: 8, paddingTop: 6 },
      tabBarLabelStyle: { fontSize: 11, fontWeight: '700' }
    }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: ({ color, size }) => <Ionicons name={icons.index} color={color} size={size} /> }} />
      <Tabs.Screen name="roadmap" options={{ title: 'Roadmap', tabBarIcon: ({ color, size }) => <Ionicons name={icons.roadmap} color={color} size={size} /> }} />
      <Tabs.Screen name="daily" options={{ title: 'Today', tabBarIcon: ({ color, size }) => <Ionicons name={icons.daily} color={color} size={size} /> }} />
      <Tabs.Screen name="projects" options={{ title: 'Projects', tabBarIcon: ({ color, size }) => <Ionicons name={icons.projects} color={color} size={size} /> }} />
      <Tabs.Screen name="progress" options={{ title: 'Progress', tabBarIcon: ({ color, size }) => <Ionicons name={icons.progress} color={color} size={size} /> }} />
    </Tabs>
  );
}
