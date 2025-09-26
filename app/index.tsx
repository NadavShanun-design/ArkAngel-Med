import React, { useEffect } from 'react';
import { Redirect } from 'expo-router';
import { Platform } from 'react-native';

export default function Index() {
  useEffect(() => {
    try {
      // eslint-disable-next-line no-console
      console.log('[diag] Landing screen mounted', {
        platform: Platform.OS,
        time: new Date().toISOString(),
      });
    } catch {}
  }, []);
  return <Redirect href="/(app)/(tabs)/home" />;
}


