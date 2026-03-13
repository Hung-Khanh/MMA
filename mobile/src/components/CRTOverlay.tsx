import React from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import { Colors } from '../theme';

/** Full-screen CRT scanline overlay */
const CRTOverlay: React.FC = () => {
  const { width, height } = useWindowDimensions();
  const lines = Math.ceil(height / 4);

  return (
    <View style={[StyleSheet.absoluteFillObject, styles.container]} pointerEvents="none">
      {Array.from({ length: lines }).map((_, i) => (
        <View key={i} style={styles.line} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    zIndex: 999,
    overflow: 'hidden',
  },
  line: {
    width: '100%',
    height: 2,
    marginBottom: 2,
    backgroundColor: 'rgba(0, 255, 255, 0.025)',
  },
});

export default CRTOverlay;
