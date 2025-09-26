import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import { g } from '@/theme/style-variables';

type Props = {
  bars?: number;
  height?: number;
};

export const Waveform: React.FC<Props> = ({ bars = 24, height = 32 }) => {
  const anims = useRef(Array.from({ length: bars }, () => new Animated.Value(0))).current;

  useEffect(() => {
    const loops = anims.map((v, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(v, {
            toValue: 1,
            duration: 600 + (i % 4) * 100,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(v, {
            toValue: 0,
            duration: 600 + (i % 4) * 120,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
      ),
    );
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, [anims]);

  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 3, height }}>
      {anims.map((v, idx) => (
        <Animated.View
          key={idx}
          style={{
            width: 3,
            borderRadius: 2,
            backgroundColor: g.primaryBlue,
            transform: [
              {
                scaleY: v.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }),
              },
            ],
            height: '100%',
          }}
        />
      ))}
    </View>
  );
};

export default Waveform;


