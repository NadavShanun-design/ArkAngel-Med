import React, { useState } from 'react';
import { View, Text, Switch, Pressable, Alert } from 'react-native';
import { g } from '@/theme/style-variables';
import TopBar from '@/components/TopBar';
import { useVisitStore } from '@/state/useVisitStore';

export default function SettingsIndex() {
  const [autoSum, setAutoSum] = useState(true);
  const [share, setShare] = useState(false);
  const [wearables, setWearables] = useState(true);
  const [ehr, setEhr] = useState(false);
  const { purgeAll, log } = useVisitStore();

  return (
    <View style={{ flex: 1, backgroundColor: g.neutral150 }}>
      <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
        <TopBar title="Settings" />
      </View>
      <View style={{ padding: 16, gap: 14 }}>
        <Row label="Auto-summarize visits" value={autoSum} onChange={setAutoSum} />
        <Row label="Share with PCP" value={share} onChange={setShare} />
        <Row label="Use wearables" value={wearables} onChange={setWearables} />
        <Row label="Use EHR" value={ehr} onChange={setEhr} />
        <Pressable
          onPress={() => {
            Alert.alert('Delete all data', 'This will remove all local data.', [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                  await purgeAll();
                  log('All data deleted');
                },
              },
            ]);
          }}
          style={{ backgroundColor: '#fee2e2', padding: 12, borderRadius: 10, alignItems: 'center' }}
        >
          <Text style={[g.labelMedium, { color: g.severityRed }]}>Delete all data</Text>
        </Pressable>
      </View>
    </View>
  );
}

const Row: React.FC<{ label: string; value: boolean; onChange: (v: boolean) => void }> = ({ label, value, onChange }) => (
  <View style={{ backgroundColor: g.white, padding: 16, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', ...g.cardShadow }}>
    <Text style={[g.bodyMedium, { color: g.neutral700 }]}>{label}</Text>
    <Switch value={value} onValueChange={onChange} />
  </View>
);


