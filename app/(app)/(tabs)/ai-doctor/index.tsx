import React from 'react';
import { View } from 'react-native';
import { g } from '@/theme/style-variables';
import TopBar from '@/components/TopBar';
import ChatShell from '@/components/ChatShell';

export default function AiDoctorTab() {
  return (
    <View style={{ flex: 1, backgroundColor: g.neutral150 }}>
      <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
        <TopBar title="AI Doctor" />
      </View>
      <ChatShell />
    </View>
  );
}


