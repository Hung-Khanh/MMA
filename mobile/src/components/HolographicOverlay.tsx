import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Modal, Dimensions } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withRepeat, 
  withTiming, 
  withSequence,
  Easing
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { useOverlayStore } from '../stores/useOverlayStore';
import { Colors, Fonts, Shadows } from '../theme';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const HolographicOverlay = () => {
  const { visible, text, isSuccess } = useOverlayStore();
  const opacity = useSharedValue(0);
  const pulseScale = useSharedValue(1);
  const scannerY = useSharedValue(0);

  // Visibility fading
  useEffect(() => {
    if (visible) {
      opacity.value = withTiming(1, { duration: 300 });
      // Start pulse effect
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.05, { duration: 600, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 600, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
      // Start CRT scanner line
      scannerY.value = withRepeat(
        withTiming(SCREEN_HEIGHT, { duration: 3000, easing: Easing.linear }),
        -1,
        false
      );
    } else {
      opacity.value = withTiming(0, { duration: 200 });
    }
  }, [visible]);

  // Terminal cursor blinking effect
  const [cursorVisible, setCursorVisible] = useState(true);
  useEffect(() => {
    if (!visible) return;
    const interval = setInterval(() => {
      setCursorVisible(v => !v);
    }, 500);
    return () => clearInterval(interval);
  }, [visible]);

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  const scannerStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: scannerY.value }],
  }));

  // Workaround for fade out
  const [internalVisible, setInternalVisible] = useState(visible);
  useEffect(() => {
    if (visible) setInternalVisible(true);
    else {
      const timer = setTimeout(() => setInternalVisible(false), 250);
      return () => clearTimeout(timer);
    }
  }, [visible]);

  if (!internalVisible) return null;

  return (
    <Modal visible={internalVisible} transparent animationType="none">
      <Animated.View style={[styles.container, overlayStyle]}>
        
        {/* Deep blur backdrop */}
        <BlurView intensity={70} tint="dark" style={StyleSheet.absoluteFillObject} />

        {/* Purple/Magenta Gradient Tint */}
        <View style={[StyleSheet.absoluteFillObject, { backgroundColor: 'rgba(50, 0, 80, 0.4)' }]} pointerEvents="none" />

        {/* Global Scanlines via repeating pattern trick or pure opacity overlay */}
        <View style={styles.scanlines} pointerEvents="none" />

        {/* Moving Scanner Line */}
        <Animated.View style={[styles.scannerLine, scannerStyle]} pointerEvents="none" />

        {/* Main Content */}
        <Animated.View style={[styles.contentBlock, pulseStyle]}>
          <View style={styles.iconContainer}>
            {isSuccess ? (
              <Text style={styles.successIcon}>✓</Text>
            ) : (
              <View style={styles.spinnerCore} />
            )}
            <View style={[styles.ring, isSuccess && { borderColor: Colors.success ?? '#00FF88' }]} />
            <View style={[styles.ringOuter, isSuccess && { borderColor: Colors.success ?? '#00FF88' }]} />
          </View>
          
          <Text style={styles.statusText}>
            {text}
            <Text style={{ opacity: cursorVisible ? 1 : 0 }}>_</Text>
          </Text>
        </Animated.View>

      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  scanlines: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.1)',
    // In React Native without SVGs, true scanlines are tricky without an image.
    // We rely on the CRT mode and dark tint to sell the aesthetic.
  },
  scannerLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: 'rgba(255, 0, 255, 0.4)',
    shadowColor: Colors.magenta,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 5,
  },
  contentBlock: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },
  iconContainer: {
    width: 100,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  spinnerCore: {
    width: 20,
    height: 20,
    backgroundColor: Colors.cyan,
    transform: [{ rotate: '45deg' }],
    ...Shadows.cyan,
  },
  successIcon: {
    fontFamily: Fonts.shareTech,
    fontSize: 40,
    color: '#00FF88', // Neo green for success
    textShadowColor: '#00FF88',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  ring: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: Colors.magenta,
    borderStyle: 'dashed',
    ...Shadows.magenta,
  },
  ringOuter: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 1,
    borderColor: Colors.cyan,
    opacity: 0.5,
  },
  statusText: {
    fontFamily: Fonts.shareTech,
    fontSize: 16,
    color: Colors.white,
    letterSpacing: 2,
    textAlign: 'center',
    ...Shadows.cyan,
  },
});

export default HolographicOverlay;
