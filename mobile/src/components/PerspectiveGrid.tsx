import React from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../theme';

/** Perspective grid anchored at bottom — creates 3D depth illusion */
const PerspectiveGrid: React.FC = () => {
  const { width } = useWindowDimensions();
  const HEIGHT = 220;
  const H_LINES = 10;
  const V_LINES = 14;

  return (
    <View style={[styles.container, { width }]} pointerEvents="none">
      {/* Horizontal lines with perspective scaling */}
      {Array.from({ length: H_LINES }).map((_, i) => {
        const t = (i + 1) / H_LINES;
        const y = Math.pow(t, 1.8) * HEIGHT;
        const opacity = 0.1 + t * 0.5;
        return (
          <View
            key={`h-${i}`}
            style={[styles.hLine, { top: y, opacity }]}
          />
        );
      })}
      {/* Vertical lines fanning out */}
      {Array.from({ length: V_LINES }).map((_, i) => {
        const t = i / (V_LINES - 1);
        const xBottom = t * width;
        const xTop = width * 0.3 + t * width * 0.4;
        const angle = Math.atan2(xBottom - xTop, HEIGHT) * (180 / Math.PI);
        return (
          <View
            key={`v-${i}`}
            style={[
              styles.vLine,
              {
                left: xTop,
                height: HEIGHT * 1.3,
                transform: [{ rotate: `${angle}deg` }],
                opacity: 0.2,
              },
            ]}
          />
        );
      })}
      {/* Gradient fade at top */}
      <LinearGradient
        colors={[Colors.void, 'transparent']}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 220,
    position: 'absolute',
    bottom: 0,
    overflow: 'hidden',
  },
  hLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: Colors.cyan,
  },
  vLine: {
    position: 'absolute',
    width: 1,
    top: 0,
    backgroundColor: Colors.magenta,
    transformOrigin: 'top center',
  },
});

export default PerspectiveGrid;
