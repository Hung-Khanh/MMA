import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { Colors, Fonts } from '../theme';

interface TypingIndicatorProps {
  username?: string;
}

const TypingIndicator: React.FC<TypingIndicatorProps> = ({ username = 'user' }) => {
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.value = withRepeat(withTiming(0, { duration: 600 }), -1, true);
  }, []);

  const cursorStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <View style={styles.container}>
      <Text style={styles.text}>{`SYSTEM: ${username.toUpperCase()} IS TYPING`}</Text>
      <Animated.Text style={[styles.cursor, cursorStyle]}>_</Animated.Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  text: {
    fontFamily: Fonts.shareTech,
    fontSize: 11,
    color: Colors.orange,
    letterSpacing: 1.5,
  },
  cursor: {
    fontFamily: Fonts.shareTech,
    fontSize: 13,
    color: Colors.orange,
    marginLeft: 2,
  },
});

export default TypingIndicator;
