import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SessionProvider } from '../src/store/SessionProvider';
export default function RootLayout() {
  return <SafeAreaProvider><SessionProvider><StatusBar style="dark"/><Stack screenOptions={{ headerShown: false, animation: 'fade' }}/></SessionProvider></SafeAreaProvider>;
}
