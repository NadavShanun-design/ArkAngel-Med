import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { g } from '@/theme/style-variables';
import Hamburger from '@/components/Hamburger';

type TopBarProps = {
  title?: string;
  showHamburger?: boolean;
};

export const TopBar: React.FC<TopBarProps> = ({ title, showHamburger = false }) => {
  return (
    <View
      style={{
        height: 56,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <Text style={[g.titleXSmall, { color: g.neutral700 }]}>{title}</Text>
      {showHamburger ? (
        <Hamburger />
      ) : (
        <View style={{ width: 24 }} />
      )}
    </View>
  );
};

export default TopBar;


