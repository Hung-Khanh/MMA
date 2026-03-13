import React, { useState, useRef } from 'react';
import {
  TextInput,
  View,
  Text,
  StyleSheet,
  TextInputProps,
  Animated,
} from 'react-native';
import { Colors, Fonts, Shadows } from '../theme';

interface NeonInputProps extends TextInputProps {
  label?: string;
  error?: string;
}

/** Border-bottom-only input: Magenta normally, glows Cyan on focus */
const NeonInput: React.FC<NeonInputProps> = ({ label, error, style, ...props }) => {
  const [focused, setFocused] = useState(false);
  const glowAnim = useRef(new Animated.Value(0)).current;

  const onFocus = () => {
    setFocused(true);
    Animated.timing(glowAnim, { toValue: 1, duration: 200, useNativeDriver: false }).start();
  };

  const onBlur = () => {
    setFocused(false);
    Animated.timing(glowAnim, { toValue: 0, duration: 200, useNativeDriver: false }).start();
  };

  const borderColor = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [Colors.magenta, Colors.cyan],
  });

  return (
    <View style={[styles.wrapper, style]}>
      {label && (
        <Text style={[styles.label, focused && styles.labelFocused]}>
          {`> ${label}_`}
        </Text>
      )}
      <Animated.View
        style={[
          styles.inputContainer,
          { borderBottomColor: borderColor },
          focused && { ...Shadows.cyan },
        ]}>
        <TextInput
          {...props}
          onFocus={onFocus}
          onBlur={onBlur}
          placeholderTextColor={Colors.gray}
          style={[styles.input, props.secureTextEntry && styles.monopass]}
        />
        <Text style={[styles.cursor, focused && styles.cursorVisible]}>█</Text>
      </Animated.View>
      {error && <Text style={styles.error}>{`[ERR] ${error}`}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 4,
  },
  label: {
    fontFamily: Fonts.shareTech,
    fontSize: 11,
    color: Colors.gray,
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  labelFocused: {
    color: Colors.cyan,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1.5,
    borderBottomColor: Colors.magenta,
    paddingBottom: 4,
  },
  input: {
    flex: 1,
    fontFamily: Fonts.shareTech,
    fontSize: 15,
    color: Colors.white,
    paddingVertical: 8,
    paddingHorizontal: 0,
    backgroundColor: 'transparent',
  },
  monopass: {
    letterSpacing: 4,
  },
  cursor: {
    fontFamily: Fonts.shareTech,
    color: 'transparent',
    fontSize: 14,
    marginLeft: 2,
  },
  cursorVisible: {
    color: Colors.cyan,
  },
  error: {
    fontFamily: Fonts.shareTech,
    fontSize: 11,
    color: Colors.error,
    marginTop: 4,
    letterSpacing: 1,
  },
});

export default NeonInput;
