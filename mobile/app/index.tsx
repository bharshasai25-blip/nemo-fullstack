import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useSession } from '../src/store/SessionProvider';
import { api } from '../src/services/api';
import { colors } from '../src/theme/colors';
type Destination = '/welcome' | '/onboarding' | '/(tabs)' | null;
export default function IndexRoute() {
  const { session, loading } = useSession(); const [destination, setDestination] = useState<Destination>(null);
  useEffect(() => {
    let active = true;
    if (!loading) {
      if (!session) setDestination('/welcome');
      else api.profile().then(profile => { if (active) setDestination(profile?.onboarding_completed ? '/(tabs)' : '/onboarding'); }).catch(() => { if (active) setDestination('/(tabs)'); });
    }
    return () => { active = false; };
  }, [loading, session]);
  if (destination) return <Redirect href={destination}/>;
  return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}><ActivityIndicator color={colors.primary} size="large"/></View>;
}
