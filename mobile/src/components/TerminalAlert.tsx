import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Pressable } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSequence, 
  withTiming, 
  withDelay,
  Easing
} from 'react-native-reanimated';
import { useAlertStore } from '../stores/useAlertStore';
import { Colors, Fonts, Shadows } from '../theme';

const TerminalAlert = () => {
  const { visible, title, message, buttons, hideAlert } = useAlertStore();

  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      // Flicker effect like CRT turning on
      opacity.value = withSequence(
        withTiming(0.8, { duration: 50 }),
        withTiming(0.2, { duration: 50 }),
        withTiming(0.9, { duration: 50 }),
        withTiming(0.4, { duration: 50 }),
        withTiming(1, { duration: 150 })
      );
    } else {
      opacity.value = 0;
    }
  }, [visible]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
    };
  });

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={hideAlert}>
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={hideAlert} />
        
        <Animated.View style={[styles.container, animatedStyle]}>
          {/* Header (Window Chrome) */}
          <View style={styles.header}>
            <View style={styles.windowControls}>
              <View style={[styles.dot, { backgroundColor: Colors.magenta }]} />
              <View style={[styles.dot, { backgroundColor: Colors.cyan }]} />
              <View style={[styles.dot, { backgroundColor: Colors.orange }]} />
            </View>
            <Text style={styles.headerText}>SYSTEM_ALERT</Text>
          </View>

          {/* Content */}
          <View style={styles.content}>
            <Text style={styles.title}>{title.toUpperCase()}</Text>
            <Text style={styles.message}>{message}</Text>
          </View>

          {/* Actions */}
          <View style={styles.actionRow}>
            {buttons.map((btn, index) => {
              const isCancel = btn.style === 'cancel';
              
              if (isCancel) {
                return (
                  <TouchableOpacity
                    key={index}
                    activeOpacity={0.7}
                    onPress={() => { btn.onPress?.(); hideAlert(); }}
                    style={styles.btnCancel}
                  >
                    <Text style={styles.btnCancelText}>[{btn.text}]</Text>
                  </TouchableOpacity>
                );
              }

              // Default Proceed button
              return (
                <View key={index} style={styles.btnProceedWrapper}>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => { btn.onPress?.(); hideAlert(); }}
                    style={styles.btnProceed}
                  >
                    <Text style={styles.btnProceedText}>[{btn.text}]</Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  container: {
    width: '100%',
    backgroundColor: 'rgba(9, 0, 20, 0.95)',
    borderWidth: 2,
    borderColor: Colors.cyan,
    borderRadius: 0,
    ...Shadows.cyan,
  },
  header: {
    backgroundColor: 'rgba(0, 255, 255, 0.1)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 255, 255, 0.2)',
  },
  windowControls: {
    flexDirection: 'row',
    gap: 6,
    marginRight: 12,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  headerText: {
    fontFamily: Fonts.shareTech,
    fontSize: 10,
    color: Colors.cyan,
    letterSpacing: 1,
    opacity: 0.8,
  },
  content: {
    padding: 24,
    alignItems: 'center',
  },
  title: {
    fontFamily: Fonts.orbitronBold,
    fontSize: 18,
    color: Colors.cyan,
    textAlign: 'center',
    letterSpacing: 2,
    marginBottom: 16,
    ...Shadows.cyan,
  },
  message: {
    fontFamily: Fonts.shareTech,
    fontSize: 14,
    color: '#E0E0E0', 
    textAlign: 'center',
    lineHeight: 22,
    letterSpacing: 0.5,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingBottom: 24,
    gap: 16,
  },
  btnCancel: {
    borderWidth: 1,
    borderColor: Colors.cyan,
    paddingVertical: 10,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnCancelText: {
    fontFamily: Fonts.orbitronBold,
    fontSize: 12,
    color: Colors.white,
    letterSpacing: 1,
  },
  btnProceedWrapper: {
    // The wrapper provides the skew, while the touchable handles the tap
    transform: [{ skewX: '-12deg' }],
  },
  btnProceed: {
    backgroundColor: Colors.magenta,
    paddingVertical: 10,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
    // ...Shadows.magenta
  },
  btnProceedText: {
    fontFamily: Fonts.orbitronBold,
    fontSize: 12,
    color: Colors.white,
    letterSpacing: 1,
  },
});

export default TerminalAlert;
