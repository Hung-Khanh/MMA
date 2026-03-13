import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Fonts, Shadows } from '../theme';

interface TerminalHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightAction?: React.ReactNode;
}

/** Terminal window chrome with 3-dot traffic lights + Orbitron title */
const TerminalHeader: React.FC<TerminalHeaderProps> = ({
  title,
  subtitle,
  onBack,
  rightAction,
}) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top + 6 }]}>
      {/* Title bar */}
      <View style={styles.titleBar}>
        {/* 3-dot chrome */}
        <View style={styles.dots}>
          <View style={[styles.dot, styles.dotMagenta]} />
          <View style={[styles.dot, styles.dotCyan]} />
          <View style={[styles.dot, styles.dotOrange]} />
        </View>

        {/* Title/subtitle */}
        <View style={styles.titleGroup}>
          <Text style={styles.title} numberOfLines={1}>
            {title.toUpperCase()}
          </Text>
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>

        {/* Right action */}
        <View style={styles.right}>{rightAction}</View>
      </View>

      {/* Separator line */}
      <View style={styles.separator} />

      {/* Prompt line */}
      <Text style={styles.prompt} numberOfLines={1}>
        {`root@icool:~$ ${title.toLowerCase()}`}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(9,0,20,0.97)',
    borderBottomWidth: 1.5,
    borderBottomColor: Colors.cyan,
    ...Shadows.cyan,
    paddingBottom: 8,
    paddingHorizontal: 14,
  },
  titleBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 4,
  },
  dots: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  dotMagenta: {
    backgroundColor: Colors.magenta,
    shadowColor: Colors.magenta,
    shadowRadius: 6,
    shadowOpacity: 0.9,
    elevation: 4,
  },
  dotCyan: {
    backgroundColor: Colors.cyan,
    shadowColor: Colors.cyan,
    shadowRadius: 6,
    shadowOpacity: 0.9,
    elevation: 4,
  },
  dotOrange: {
    backgroundColor: Colors.orange,
    shadowColor: Colors.orange,
    shadowRadius: 6,
    shadowOpacity: 0.9,
    elevation: 4,
  },
  titleGroup: {
    flex: 1,
  },
  title: {
    fontFamily: Fonts.orbitronBold,
    fontSize: 14,
    color: Colors.cyan,
    letterSpacing: 3,
    ...Shadows.cyan,
  },
  subtitle: {
    fontFamily: Fonts.shareTech,
    fontSize: 11,
    color: Colors.gray,
    letterSpacing: 1,
    marginTop: 2,
  },
  right: {
    alignItems: 'flex-end',
  },
  separator: {
    height: 1,
    backgroundColor: Colors.dimCyan,
    marginVertical: 6,
  },
  prompt: {
    fontFamily: Fonts.shareTech,
    fontSize: 11,
    color: Colors.gray,
    letterSpacing: 0.5,
  },
});

export default TerminalHeader;
