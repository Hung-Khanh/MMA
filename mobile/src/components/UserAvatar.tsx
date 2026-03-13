import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { Colors, Fonts, Shadows } from '../theme';

interface UserAvatarProps {
  displayName: string;
  avatarUrl?: string | null;
  size?: number;
  isOwn?: boolean;
  online?: boolean;
}

const UserAvatar: React.FC<UserAvatarProps> = ({
  displayName,
  avatarUrl,
  size = 40,
  isOwn = false,
  online = false,
}) => {
  const initial = displayName?.[0]?.toUpperCase() ?? '?';
  const borderColor = isOwn ? Colors.magenta : Colors.cyan;
  const glowShadow = isOwn ? Shadows.magenta : Shadows.cyan;

  return (
    <View style={[styles.wrapper, { width: size + 6, height: size + 6 }]}>
      <View
        style={[
          styles.ring,
          { width: size + 4, height: size + 4, borderColor, ...glowShadow },
        ]}>
        {avatarUrl ? (
          <Image
            source={{ uri: avatarUrl }}
            style={[styles.image, { width: size, height: size }]}
          />
        ) : (
          <View
            style={[
              styles.placeholder,
              { width: size, height: size, backgroundColor: isOwn ? Colors.dimMagenta : Colors.dimCyan },
            ]}>
            <Text style={[styles.initial, { fontSize: size * 0.4 }]}>{initial}</Text>
          </View>
        )}
      </View>
      {online && <View style={styles.onlinePip} />}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
  },
  ring: {
    borderWidth: 1.5,
    borderRadius: 0,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    borderRadius: 0,
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: {
    fontFamily: Fonts.orbitronBold,
    color: Colors.white,
    letterSpacing: 1,
  },
  onlinePip: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 10,
    height: 10,
    backgroundColor: '#00FF88',
    borderRadius: 0,
    borderWidth: 1.5,
    borderColor: Colors.void,
    shadowColor: '#00FF88',
    shadowRadius: 4,
    shadowOpacity: 0.9,
    elevation: 6,
  },
});

export default UserAvatar;
