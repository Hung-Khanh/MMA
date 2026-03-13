import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, Animated } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { Colors, Fonts, Shadows } from '../theme';
import type { Conversation } from '../stores/useChatStore';
import { useAuthStore } from '../stores/useAuthStore';
import { useSocketStore } from '../stores/useSocketStore';
import { useChatStore } from '../stores/useChatStore';
import { useFriendStore } from '../stores/useFriendStore';
import { useAlertStore } from '../stores/useAlertStore';
import FriendProfileModal from './FriendProfileModal';

interface ConversationItemProps {
  conversation: Conversation;
  onPress: () => void;
}

/** Terminal "file entry" style conversation row */
const ConversationItem: React.FC<ConversationItemProps> = ({ conversation, onPress }) => {
  const { user } = useAuthStore();
  const { onlineUsers } = useSocketStore();
  const { deleteConversation } = useChatStore();
  const { showAlert } = useAlertStore();
  const [showProfile, setShowProfile] = React.useState(false);

  const isDirect = conversation.type === 'direct';
  const unread = user ? (conversation.unreadCounts?.[user._id] ?? 0) : 0;

  let displayName = '';
  let isOnline = false;

  if (isDirect) {
    const other = conversation.participants.find((p) => p._id !== user?._id);
    const friend = useFriendStore.getState().friends.find((f) => f._id === other?._id);
    displayName = (user && friend?.nicknames?.[user._id]) ?? other?.displayName ?? 'UNKNOWN';
    isOnline = other ? onlineUsers.includes(other._id) : false;
  } else {
    displayName = conversation.group?.name ?? 'GROUP';
  }

  const typeTag = isDirect ? 'DIRECT' : 'GROUP ';
  const lastMsg = conversation.lastMessage?.content ?? '– no messages –';
  const time = conversation.lastMessageAt
    ? new Date(conversation.lastMessageAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    : '';

  const handleLongPress = () => {
    if (!isDirect) return;
    showAlert(
      'CONVERSATION OPTIONS',
      `Options for ${displayName.toUpperCase()}`,
      [
        { text: 'VIEW PROFILE', onPress: () => setShowProfile(true) },
        { text: 'CANCEL', style: 'cancel' }
      ]
    );
  };

  const renderRightActions = (progress: Animated.AnimatedInterpolation<number>, dragX: Animated.AnimatedInterpolation<number>) => {
    const scale = dragX.interpolate({
      inputRange: [-100, 0],
      outputRange: [1, 0],
      extrapolate: 'clamp',
    });
    
    return (
      <TouchableOpacity 
        style={styles.deleteAction} 
        onPress={() => {
          showAlert('DELETE CHANNEL', `Delete connection with ${displayName}?`, [
            { text: 'Delete', onPress: () => deleteConversation(conversation._id) },
            { text: 'CANCEL', style: 'cancel' }
          ]);
        }}  
      >
        <Animated.Text style={[styles.deleteActionText, { transform: [{ scale }] }]}>
          DEL
        </Animated.Text>
      </TouchableOpacity>
    );
  };

  return (
    <Swipeable renderRightActions={renderRightActions} overshootRight={false}>
      <TouchableOpacity onPress={onPress} onLongPress={isDirect ? handleLongPress : undefined} activeOpacity={0.7} style={{ backgroundColor: 'rgba(9,0,20,0.95)' }}>
        <View style={[styles.container, unread > 0 && styles.unreadHighlight]}>
          {/* File indicator */}
          <Text style={styles.arrow}>{unread > 0 ? '►' : '▷'}</Text>

          {/* Type tag */}
          <Text style={[styles.typeTag, !isDirect && styles.groupTag]}>{`[${typeTag}]`}</Text>

          {/* Main content */}
          <View style={styles.content}>
            <View style={styles.row}>
              <Text style={[styles.name, unread > 0 && styles.nameUnread]} numberOfLines={1}>
                {displayName.toUpperCase()}
              </Text>
              {isOnline && <View style={styles.onlineDot} />}
              <Text style={styles.time}>{time}</Text>
            </View>
            <Text style={styles.preview} numberOfLines={1}>
              {`  ${lastMsg}`}
            </Text>
          </View>

          {/* Unread badge */}
          {unread > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{unread > 99 ? '99+' : unread}</Text>
            </View>
          )}
        </View>
        <View style={styles.divider} />
        
        {/* Friend Profile Modal */}
        {isDirect && (
          <FriendProfileModal 
            visible={showProfile} 
            onClose={() => setShowProfile(false)} 
            userId={conversation.participants.find((p) => p._id !== user?._id)?._id ?? null} 
          />
        )}
      </TouchableOpacity>
    </Swipeable>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 8,
  },
  unreadHighlight: {
    backgroundColor: 'rgba(255,0,255,0.05)',
  },
  arrow: {
    fontFamily: Fonts.shareTech,
    fontSize: 14,
    color: Colors.magenta,
    width: 14,
  },
  typeTag: {
    fontFamily: Fonts.shareTech,
    fontSize: 10,
    color: Colors.cyan,
    letterSpacing: 0.5,
    minWidth: 70,
  },
  groupTag: {
    color: Colors.orange,
  },
  content: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  name: {
    fontFamily: Fonts.orbitron,
    fontSize: 12,
    color: Colors.white,
    letterSpacing: 1,
    flex: 1,
  },
  nameUnread: {
    color: Colors.cyan,
    ...Shadows.cyan,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.success ?? '#00FF88',
    shadowColor: '#00FF88',
    shadowRadius: 4,
    shadowOpacity: 0.8,
    elevation: 4,
  },
  time: {
    fontFamily: Fonts.shareTech,
    fontSize: 10,
    color: Colors.gray,
  },
  preview: {
    fontFamily: Fonts.shareTech,
    fontSize: 12,
    color: Colors.gray,
    marginTop: 2,
  },
  badge: {
    backgroundColor: Colors.magenta,
    minWidth: 22,
    height: 22,
    borderRadius: 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    ...Shadows.magenta,
  },
  badgeText: {
    fontFamily: Fonts.shareTech,
    fontSize: 10,
    color: Colors.void,
    fontWeight: 'bold',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(0,255,255,0.08)',
    marginHorizontal: 14,
  },
  deleteAction: {
    backgroundColor: Colors.error,
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
    height: '100%',
  },
  deleteActionText: {
    color: '#fff',
    fontFamily: Fonts.orbitronBold,
    fontSize: 14,
  },
});

export default ConversationItem;
