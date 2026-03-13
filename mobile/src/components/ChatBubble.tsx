import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, withSequence } from 'react-native-reanimated';
import { Colors, Fonts, Shadows } from '../theme';
import type { Message } from '../stores/useChatStore';
import { useChatStore } from '../stores/useChatStore';
import { useAlertStore } from '../stores/useAlertStore';
import ActionSheet, { ActionItem } from './ActionSheet';

interface ChatBubbleProps {
  message: Message;
  senderName?: string;
}

/** Sharp-edged IRC-style chat bubble with neon border */
const ChatBubble: React.FC<ChatBubbleProps> = ({ message, senderName }) => {
  const { deleteMessage, recallMessage, reactToMessage } = useChatStore();
  const { showAlert } = useAlertStore();
  const [showOptions, setShowOptions] = React.useState(false);
  const isOwn = message.isOwn;
  const glow = useSharedValue(0.7);

  // Pulse glow for brand-new messages
  React.useEffect(() => {
    glow.value = withSequence(
      withRepeat(withTiming(1, { duration: 350 }), 3, true),
      withTiming(0, { duration: 300 }),
    );
  }, [message._id]);

  const glowStyle = useAnimatedStyle(() => ({
    shadowOpacity: glow.value,
  }));

  const time = new Date(message.createdAt).toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <Animated.View style={[
      styles.wrapper,
      isOwn ? styles.wrapperOwn : styles.wrapperOther,
    ]}>
      <View style={[styles.bubbleRow, isOwn ? { flexDirection: 'row-reverse' } : { flexDirection: 'row' }]}>
        <TouchableOpacity onPress={() => setShowOptions(true)} activeOpacity={0.85} style={{ flexShrink: 1 }}>
        <Animated.View style={[
          styles.bubble,
          isOwn ? styles.ownBubble : styles.otherBubble,
          isOwn ? Shadows.magenta : Shadows.cyan,
          glowStyle,
        ]}>
          {/* IRC username header */}
          {!isOwn && senderName && (
            <Text style={styles.username}>{`<${senderName}>`}</Text>
          )}
          {isOwn && (
            <Text style={[styles.username, styles.ownUsername]}>{`<YOU>`}</Text>
          )}

          {/* Message content */}
          <Text style={[styles.content, isOwn ? styles.ownContent : styles.otherContent]}>
            {message.content}
          </Text>

          {/* Timestamp */}
          <Text style={styles.time}>{time}</Text>

          {/* Reactions */}
          {message.reactions && message.reactions.length > 0 && (
            <View style={[styles.reactionsRow, isOwn ? { alignSelf: 'flex-end' } : { alignSelf: 'flex-start' }]}>
              {Object.entries(
                message.reactions.reduce((acc, r) => {
                  acc[r.emoji] = (acc[r.emoji] || 0) + 1;
                  return acc;
                }, {} as Record<string, number>)
              ).map(([emoji, count]) => (
                <View key={emoji} style={styles.reactionBadge}>
                  <Text style={styles.reactionText}>{emoji} {count}</Text>
                </View>
              ))}
            </View>
          )}

        </Animated.View>
        </TouchableOpacity>

        {/* 3-dots "hover" button */}
        <TouchableOpacity onPress={() => setShowOptions(true)} style={styles.threeDotsBtn}>
          <Text style={styles.threeDotsText}>⋮</Text>
        </TouchableOpacity>
      </View>

      {/* Options Action Sheet */}
      <ActionSheet 
        visible={showOptions} 
        onClose={() => setShowOptions(false)} 
        title="MESSAGE ACTIONS"
        items={[
          {
            id: 'delete',
            label: 'DELETE FOR ME',
            color: 'orange',
            onPress: () => {
              setTimeout(() => {
                showAlert('DELETE MESSAGE', 'Remove this message from your device?', [
                  { text: 'DELETE', onPress: () => deleteMessage(message._id, message.conversationId) },
                  { text: 'CANCEL', style: 'cancel' }
                ]);
              }, 100);
            }
          },
          ...(isOwn ? [{
            id: 'recall',
            label: 'RECALL (EVERYONE)',
            color: 'magenta',
            onPress: () => {
              setTimeout(() => {
                showAlert('RECALL MESSAGE', 'Remove this message for everyone permanently?', [
                  { text: 'RECALL', onPress: () => recallMessage(message._id, message.conversationId) },
                  { text: 'CANCEL', style: 'cancel' }
                ]);
              }, 100);
            }
          }] : [])
        ]}
      >
        <View style={styles.reactionRowModal}>
          {['❤️', '👍', '😢', '😭'].map((emoji) => (
            <TouchableOpacity 
              key={emoji} 
              style={styles.emojiBtn}
              onPress={() => {
                reactToMessage(message._id, message.conversationId, emoji);
                setShowOptions(false);
              }}
            >
              <Text style={styles.emojiText}>{emoji}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ActionSheet>

    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginVertical: 4,
    marginHorizontal: 8,
    maxWidth: '90%',
  },
  bubbleRow: {
    alignItems: 'center',
    gap: 8,
  },
  wrapperOwn: {
    alignSelf: 'flex-end',
  },
  wrapperOther: {
    alignSelf: 'flex-start',
  },
  bubble: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(9,0,20,0.9)',
    borderRadius: 0,
  },
  ownBubble: {
    borderColor: Colors.magenta,
    borderLeftWidth: 3,
  },
  otherBubble: {
    borderColor: Colors.cyan,
    borderRightWidth: 3,
  },
  username: {
    fontFamily: Fonts.shareTech,
    fontSize: 11,
    color: Colors.orange,
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  ownUsername: {
    color: Colors.magenta,
    textAlign: 'right',
  },
  content: {
    fontFamily: Fonts.shareTech,
    fontSize: 14,
    lineHeight: 20,
  },
  ownContent: {
    color: '#FFD0FF',
    textAlign: 'right',
  },
  otherContent: {
    color: '#D0FFFF',
  },
  time: {
    fontFamily: Fonts.shareTech,
    fontSize: 10,
    color: Colors.gray,
    marginTop: 4,
    textAlign: 'right',
    letterSpacing: 0.5,
  },
  reactionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 8,
  },
  reactionBadge: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  reactionText: {
    fontSize: 10,
    color: '#fff',
  },
  reactionRowModal: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,255,255,0.2)',
  },
  emojiBtn: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  emojiText: {
    fontSize: 24,
  },
  threeDotsBtn: {
    padding: 8,
    opacity: 0.5,
  },
  threeDotsText: {
    color: Colors.cyan,
    fontSize: 20,
    fontWeight: 'bold',
  },
});

export default ChatBubble;
