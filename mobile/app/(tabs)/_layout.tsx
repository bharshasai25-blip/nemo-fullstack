import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../src/theme/colors';
const icons: Record<string, keyof typeof Ionicons.glyphMap> = { index: 'home-outline', activity: 'receipt-outline', budget: 'wallet-outline', nemo: 'chatbubble-ellipses-outline', profile: 'person-outline' };
export default function TabsLayout() {
  return <Tabs screenOptions={({ route }) => ({ headerShown: false, tabBarActiveTintColor: colors.primary, tabBarInactiveTintColor: colors.textTertiary, tabBarLabelStyle: { fontSize: 10, fontWeight: '700', marginBottom: 4 }, tabBarIcon: ({ color, size }) => <Ionicons name={icons[route.name] || 'ellipse-outline'} size={size} color={color}/>, tabBarStyle: { height: 66, paddingTop: 7, backgroundColor: colors.white, borderTopColor: colors.border, elevation: 12 } })}>
    <Tabs.Screen name="index" options={{ title: 'Home' }}/><Tabs.Screen name="activity" options={{ title: 'Activity' }}/><Tabs.Screen name="budget" options={{ title: 'Plan' }}/><Tabs.Screen name="nemo" options={{ title: 'Nemo' }}/><Tabs.Screen name="profile" options={{ title: 'Profile' }}/>
  </Tabs>;
}
