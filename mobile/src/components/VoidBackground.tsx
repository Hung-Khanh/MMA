import React from 'react';
import { View, ViewProps, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../theme';
import CRTOverlay from './CRTOverlay';
import PerspectiveGrid from './PerspectiveGrid';

interface VoidBackgroundProps extends ViewProps {
  children?: React.ReactNode;
  showGrid?: boolean;
  showCRT?: boolean;
}

/** Full-screen Vaporwave background wrapper */
const VoidBackground: React.FC<VoidBackgroundProps> = ({
  children,
  showGrid = true,
  showCRT = true,
  style,
  ...props
}) => {
  return (
    <View style={[styles.container, style]} {...props}>
      {/* Deep void background */}
      <LinearGradient
        colors={[Colors.void, '#0D0028', Colors.void]}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />

      {/* Accent gradient orbs */}
      <View style={styles.orb1} />
      <View style={styles.orb2} />

      {/* Perspective Grid at bottom */}
      {showGrid && <PerspectiveGrid />}

      {/* CRT scanlines */}
      {showCRT && <CRTOverlay />}

      {/* Content */}
      <View style={styles.content}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.void,
  },
  orb1: {
    position: 'absolute',
    top: -80,
    right: -80,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: 'rgba(255,0,255,0.04)',
  },
  orb2: {
    position: 'absolute',
    top: 200,
    left: -100,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(0,255,255,0.03)',
  },
  content: {
    flex: 1,
    zIndex: 10,
  },
});

export default VoidBackground;
