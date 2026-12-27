import { Pressable, Text } from 'react-native';
import { router, Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getRoadmapById } from '../../src/data';
import { colors } from '../../src/lib/theme';
import { useAppStore } from '../../src/store/useAppStore';

const icons = {
  index: 'grid-outline',
  roadmap: 'map-outline',
  daily: 'calendar-outline',
  projects: 'construct-outline',
  progress: 'stats-chart-outline'
} as const;

export default function TabLayout() {
  const activeRoadmapId = useAppStore((state) => state.activeRoadmapId);
  const selectedRoadmapId = useAppStore((state) => state.selectedRoadmapId);
  const activeRoadmap = getRoadmapById(activeRoadmapId);
  const switchPath = () => {
    useAppStore.getState().showPathSelector();
    router.replace('/(tabs)');
  };

  return (
    <Tabs screenOptions={{
      headerShown: true,
      headerTitle: selectedRoadmapId ? activeRoadmap.title : 'Choose your path',
      headerTitleStyle: { color: colors.text, fontWeight: '800', fontSize: 14 },
      headerStyle: { backgroundColor: colors.bg },
      headerTintColor: colors.text,
      headerShadowVisible: false,
      headerRight: () => selectedRoadmapId ? (
        <Pressable onPress={switchPath} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, padding: 8 }}>
          <Ionicons name="swap-horizontal-outline" size={16} color={colors.cyan} />
          <Text style={{ color: colors.cyan, fontSize: 12, fontWeight: '800' }}>Switch Path</Text>
        </Pressable>
      ) : null,
      tabBarActiveTintColor: colors.text,
      tabBarInactiveTintColor: colors.muted,
      tabBarStyle: selectedRoadmapId
        ? { backgroundColor: colors.surface, borderTopColor: colors.border, height: 68, paddingBottom: 8, paddingTop: 6 }
        : { display: 'none' },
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
