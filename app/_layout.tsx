import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useAppStore } from '../src/store/useAppStore';

export default function RootLayout() {
  const hydrate = useAppStore((s) => s.hydrate);
  useEffect(() => { void hydrate(); }, [hydrate]);
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#0B1020' } }} />
    </>
  );
}
