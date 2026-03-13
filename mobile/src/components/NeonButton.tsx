import React, { useRef } from 'react';
import { TouchableOpacity, Text, StyleSheet, Animated, ViewStyle, TextStyle } from 'react-native';
import { Colors, Fonts, Shadows } from '../theme';

interface NeonButtonProps {
  label: string;
  onPress: () => void;
  color?: 'magenta' | 'cyan' | 'orange';
  style?: ViewStyle;
  textStyle?: TextStyle;
  disabled?: boolean;
  small?: boolean;
}

/** Skewed neon button with glow, un-skews on press */
const NeonButton: React.FC<NeonButtonProps> = ({
  label,
  onPress,
  color = 'magenta',
  style,
  textStyle,
  disabled = false,
  small = false,
}) => {
  const skew = useRef(new Animated.Value(-12)).current;

  const colorMap = {
    magenta: { border: Colors.magenta, glow: Shadows.magenta, pressed: Colors.dimMagenta },
    cyan: { border: Colors.cyan, glow: Shadows.cyan, pressed: Colors.dimCyan },
    orange: { border: Colors.orange, glow: Shadows.orange, pressed: '#804D00' },
  };

  const { border, glow, pressed } = colorMap[color];

  const handlePressIn = () => {
    Animated.timing(skew, { toValue: 0, duration: 80, useNativeDriver: false }).start();
  };

  const handlePressOut = () => {
    Animated.timing(skew, { toValue: -12, duration: 120, useNativeDriver: false }).start();
  };

  return (
    <Animated.View
      style={{
        transform: [{ skewX: skew.interpolate({ inputRange: [-12, 0], outputRange: ['-12deg', '0deg'] }) }],
      }}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        style={[
          styles.button,
          small ? styles.small : styles.normal,
          { borderColor: border, ...glow },
          disabled && styles.disabled,
          style,
        ]}
        activeOpacity={0.8}>
        <Text style={[styles.label, small ? styles.labelSmall : styles.labelNormal, { color: border }, textStyle]}>
          {`[ ${label} ]`}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  button: {
    borderWidth: 1,
    backgroundColor: 'rgba(0,0,20,0.8)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  normal: {
    paddingVertical: 14,
    paddingHorizontal: 28,
  },
  small: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  label: {
    fontFamily: Fonts.orbitronBold,
    letterSpacing: 2,
  },
  labelNormal: {
    fontSize: 13,
  },
  labelSmall: {
    fontSize: 11,
  },
  disabled: {
    opacity: 0.4,
  },
});

export default NeonButton;
