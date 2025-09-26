import React from 'react';
import { Stack } from 'expo-router';

export default function AppLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="settings" />
      <Stack.Screen name="profile" />
      <Stack.Screen name="connections" />
      <Stack.Screen name="visit-recorder" />
      <Stack.Screen name="visit-summary" />
    </Stack>
  );
}


