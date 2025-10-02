import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { useHabitStore } from '../store/useHabitStore';

export default function RootLayout() {
  const { loadHabits, loadBadHabits, loadExpenses } = useHabitStore();

  useEffect(() => {
    loadHabits();
    loadBadHabits();
    loadExpenses();
  }, []);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}
