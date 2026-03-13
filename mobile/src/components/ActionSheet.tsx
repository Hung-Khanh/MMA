import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Pressable, Platform } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming, 
  withSpring,
  Easing
} from 'react-native-reanimated';
import { Colors, Fonts, Shadows } from '../theme';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';

export interface ActionItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  onPress: () => void;
  color?: string; // e.g. 'cyan', 'magenta', 'orange', 'error'
}

interface ActionSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  items: ActionItem[];
  children?: React.ReactNode;
}

const ActionSheet: React.FC<ActionSheetProps> = ({ visible, onClose, title = 'ACTIONS', items, children }) => {
  const translateY = useSharedValue(500);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      opacity.value = withTiming(1, { duration: 150 });
      translateY.value = withSpring(0, {
        damping: 15,
        stiffness: 150,
      });
    } else {
      opacity.value = withTiming(0, { duration: 150 });
      translateY.value = withTiming(500, { duration: 250, easing: Easing.inOut(Easing.ease) });
    }
  }, [visible]);

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { skewX: '-5deg' }
    ],
  }));

  // Workaround for modal animation state out of sync
  const [internalVisible, setInternalVisible] = React.useState(visible);
  useEffect(() => {
    if (visible) setInternalVisible(true);
    else {
      const timer = setTimeout(() => setInternalVisible(false), 300); // Wait for exit animation
      return () => clearTimeout(timer);
    }
  }, [visible]);

  if (!internalVisible) return null;

  return (
    <Modal visible={internalVisible} transparent animationType="none" onRequestClose={onClose}>
      <Animated.View style={[styles.overlay, overlayStyle]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>

      <View style={styles.sheetContainer} pointerEvents="box-none">
        <Animated.View style={[styles.sheet, sheetStyle]}>
          <BlurView intensity={80} tint="dark" style={StyleSheet.absoluteFill} />
          
          <LinearGradient
            colors={[Colors.orange, Colors.magenta]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.laserLine}
          />

          <View style={styles.content}>
            {title && (
              <Text style={styles.title}>{`> ${title}`}</Text>
            )}

            {children}

            <View style={styles.itemsWrapper}>
              {items.map((item, index) => (
                <ActionRow key={item.id} item={item} onClose={onClose} isLast={index === items.length - 1} />
              ))}
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const ActionRow = ({ item, onClose, isLast }: { item: ActionItem; onClose: () => void; isLast: boolean }) => {
  const rowUnskew = useSharedValue(0);

  const handlePressIn = () => {
    rowUnskew.value = withTiming(5, { duration: 80 }); // Counter scale the -5deg parent
  };

  const handlePressOut = () => {
    rowUnskew.value = withTiming(0, { duration: 120 });
  };

  const rowStyle = useAnimatedStyle(() => ({
    transform: [{ skewX: `${rowUnskew.value}deg` }],
    backgroundColor: rowUnskew.value > 0 ? 'rgba(0, 255, 255, 0.15)' : 'transparent',
  }));

  const textColor = item.color === 'error' ? Colors.error : (item.color ? (Colors as any)[item.color] : Colors.cyan);

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={() => {
        handlePressOut();
        setTimeout(() => {
          item.onPress();
        }, 150); // Small delay to show the press animation before closing
      }}
    >
      <Animated.View style={[styles.actionRow, !isLast && styles.borderBottom, rowStyle]}>
        {item.icon && (
          <View style={styles.iconDiamondWrapper}>
            <View style={[styles.iconDiamond, { borderColor: textColor }]} />
            <View style={styles.iconInner}>
              {item.icon}
            </View>
          </View>
        )}
        <Text style={[styles.actionLabel, { color: textColor }]}>{item.label}</Text>
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  sheetContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 16,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
  },
  sheet: {
    backgroundColor: 'rgba(26, 16, 60, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(255,0,255,0.3)',
    borderRadius: 0,
    overflow: 'hidden',
  },
  laserLine: {
    height: 3,
    width: '100%',
  },
  content: {
    padding: 20,
  },
  title: {
    fontFamily: Fonts.shareTech,
    fontSize: 12,
    color: Colors.gray,
    letterSpacing: 2,
    marginBottom: 16,
    opacity: 0.8,
  },
  itemsWrapper: {
    gap: 4,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 8,
  },
  borderBottom: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,255,255,0.1)',
  },
  iconDiamondWrapper: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  iconDiamond: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderWidth: 1,
    transform: [{ rotate: '45deg' }],
  },
  iconInner: {
    // Allows the SVG icon to remain upright while the diamond is rotated
  },
  actionLabel: {
    fontFamily: Fonts.orbitronBold,
    fontSize: 14,
    letterSpacing: 1,
    ...Shadows.cyan,
  },
});

export default ActionSheet;
