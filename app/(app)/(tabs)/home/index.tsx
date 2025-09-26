import React from 'react';
import { ScrollView, View, Text, Pressable } from 'react-native';
import { g } from '@/theme/style-variables';
import TopBar from '@/components/TopBar';
import Card from '@/components/Card';
import MaskedGradient from '@/components/MaskedGradient';
import { Ionicons } from '@expo/vector-icons';

const Section: React.FC<{ title: string; onPress?: () => void }> = ({ title, onPress }) => (
  <Card>
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Text style={[g.titleXSmall, { color: g.neutral700 }]}>{title}</Text>
      <Pressable onPress={onPress} hitSlop={8}>
        <Ionicons name="chevron-forward" size={18} color={g.neutral500} />
      </Pressable>
    </View>
    <View style={{ height: 8 }} />
    <View>
      <Text style={[g.bodyMedium, { color: g.neutral600 }]}>—</Text>
    </View>
  </Card>
);

export default function HomeScreen() {
  return (
    <View style={{ flex: 1, backgroundColor: g.neutral150 }}>
      <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
        <TopBar title="Home" showHamburger />
      </View>
      <MaskedGradient>
        <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
          <Text style={[g.titleLarge, { color: g.neutral700 }]}>My Cardiovascular Health</Text>
          <Section title="Vitals" />
          <Section title="Medications" />
          <Section title="Allergies" />
          <Section title="Care Plan" />
        </ScrollView>
      </MaskedGradient>
    </View>
  );
}


