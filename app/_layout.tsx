import { Pressable, Text } from 'react-native';
import { router, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { getRoadmapById } from '../src/data';
import { colors } from '../src/lib/theme';
import { useAppStore } from '../src/store/useAppStore';

export default function RootLayout() {
  const hydrate = useAppStore((s) => s.hydrate);
  const activeRoadmapId = useAppStore((s) => s.activeRoadmapId);
  const selectedRoadmapId = useAppStore((s) => s.selectedRoadmapId);
  const activeRoadmap = getRoadmapById(activeRoadmapId);
  useEffect(() => { void hydrate(); }, [hydrate]);
  const switchPath = () => {
    useAppStore.getState().showPathSelector();
    router.replace('/(tabs)');
  };
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{
        headerShown: true,
        headerTitle: selectedRoadmapId ? activeRoadmap.title : 'Choose your path',
        headerTitleStyle: { color: colors.text, fontWeight: '800', fontSize: 14 },
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        headerRight: () => selectedRoadmapId ? <Pressable onPress={switchPath} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, padding: 8 }}><Ionicons name="swap-horizontal-outline" size={16} color={colors.cyan} /><Text style={{ color: colors.cyan, fontSize: 12, fontWeight: '800' }}>Switch Path</Text></Pressable> : null,
        contentStyle: { backgroundColor: colors.bg }
      }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}
