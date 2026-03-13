import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Text,
  ActivityIndicator,
  Alert,
  LayoutAnimation,
  UIManager,
  Vibration,
} from 'react-native';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}
import { useChatStore } from '../stores/useChatStore';
import { useAuthStore } from '../stores/useAuthStore';
import { useFriendStore } from '../stores/useFriendStore';
import VoidBackground from '../components/VoidBackground';
import TerminalHeader from '../components/TerminalHeader';
import ChatBubble from '../components/ChatBubble';
import TypingIndicator from '../components/TypingIndicator';
import FriendProfileModal from '../components/FriendProfileModal';
import GroupProfileModal from '../components/GroupProfileModal';
import { Colors, Fonts, Shadows } from '../theme';
import type { Message } from '../stores/useChatStore';

interface Props {
  navigation: any;
  route: any;
}

const ChatScreen: React.FC<Props> = ({ navigation, route }) => {
  const { conversationId } = route.params;
  const {
    conversations,
    messages,
    fetchMessages,
    sendDirectMessage,
    sendGroupMessage,
    messageLoading,
    setActiveConversation,
    markAsSeen,
    recallMessage,
    deleteMessage,
  } = useChatStore();
  const { user } = useAuthStore();
  const { friends } = useFriendStore();

  const [text, setText] = useState('');
  const [showProfileCard, setShowProfileCard] = useState(false);
  const [showGroupCard, setShowGroupCard] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [cursorIndex, setCursorIndex] = useState(0);
  const [isFocused, setIsFocused] = useState(false);
  const [glitchColor, setGlitchColor] = useState<string | null>(null);
  const flatRef = useRef<FlatList>(null);

  const EMOJI_CATEGORIES = [
    { title: 'DEFAULT', data: ['😀','😂','🥺','😎','😭','😍','😡','🤔','👍','👎','🙏','❤️','🔥','✨','💀','💩'] },
    { title: 'VAPORWAVE', data: ['🚀','💻','👾','⚡','🤖','🕹️','💾','📼','💣','😱','👽','🕹','🌌','🔮','💊','🍷'] },
  ];

  const conversation = conversations.find((c) => c._id === conversationId);
  const isDirect = conversation?.type === 'direct';
  const msgData = messages[conversationId];
  const items: Message[] = msgData?.items ?? [];

  const otherUser = isDirect
    ? conversation?.participants.find((p) => p._id !== user?._id)
    : null;

  const friend = friends.find((f) => f._id === otherUser?._id);
  const displayTitle = isDirect
    ? (user && friend?.nicknames?.[user._id]) ?? otherUser?.displayName ?? 'USER'
    : conversation?.group?.name ?? 'GROUP';

  useEffect(() => {
    setActiveConversation(conversationId);
    fetchMessages(conversationId);
    markAsSeen();
    return () => setActiveConversation(null);
  }, [conversationId]);

  useEffect(() => {
    if (items.length > 0) {
      flatRef.current?.scrollToEnd({ animated: true });
    }
  }, [items.length]);

  const send = async () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setText('');
    setCursorIndex(0);
    if (isDirect && otherUser) {
      await sendDirectMessage(otherUser._id, trimmed);
    } else {
      await sendGroupMessage(conversationId, trimmed);
    }
    flatRef.current?.scrollToEnd({ animated: true });
  };

  const getSenderName = (msg: Message): string => {
    const p = conversation?.participants.find((p) => p._id === msg.senderId);
    return p?.displayName ?? 'UNKNOWN';
  };

  const toggleEmoji = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setShowEmoji(!showEmoji);
  };

  const handleEmojiSelect = (emoji: string) => {
    Vibration.vibrate(10);
    // Insert emoji at cursor position
    const start = text.substring(0, cursorIndex);
    const end = text.substring(cursorIndex);
    setText(start + emoji + end);
    // Update cursor index
    setCursorIndex(cursorIndex + emoji.length);
    
    // Glitch effect on input border
    setGlitchColor(Colors.cyan);
    setTimeout(() => setGlitchColor(null), 150);
  };

  return (
    <VoidBackground showGrid={false} showCRT>
      <TouchableOpacity 
        activeOpacity={0.7} 
        onPress={() => {
          if (isDirect) setShowProfileCard(true);
          else setShowGroupCard(true);
        }}
      >
        <TerminalHeader
          title={displayTitle}
          subtitle={isDirect ? '> DIRECT CHANNEL' : `> GROUP: ${conversation?.participants.length} MEMBERS`}
          onBack={() => navigation.goBack()}
          rightAction={
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Text style={styles.back}>{'< BACK'}</Text>
            </TouchableOpacity>
          }
        />
      </TouchableOpacity>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}>

        {/* Messages */}
        {messageLoading && items.length === 0 ? (
          <View style={styles.center}>
            <ActivityIndicator color={Colors.cyan} />
            <Text style={styles.loadingText}>{'> LOADING MESSAGES...'}</Text>
          </View>
        ) : (
          <FlatList
            ref={flatRef}
            data={items}
            keyExtractor={(m) => m._id}
            renderItem={({ item }) => (
              <ChatBubble
                message={item}
                senderName={item.isOwn ? undefined : getSenderName(item)}
              />
            )}
            contentContainerStyle={styles.listContent}
            onContentSizeChange={() => flatRef.current?.scrollToEnd({ animated: false })}
            ListHeaderComponent={
              msgData?.hasMore ? (
                <TouchableOpacity onPress={() => fetchMessages(conversationId)}>
                  <Text style={styles.loadMore}>{'> LOAD OLDER MESSAGES...'}</Text>
                </TouchableOpacity>
              ) : null
            }
          />
        )}

        {/* Typing indicator (placeholder) */}
        <TypingIndicator username="" />

        {/* Glitchy Emoji Picker */}
        {showEmoji && (
          <View style={styles.emojiPickerContainer}>
            <View style={styles.scanlines} pointerEvents="none" />
            <FlatList
              data={EMOJI_CATEGORIES}
              keyExtractor={c => c.title}
              renderItem={({ item: category }) => (
                <View style={styles.emojiCategory}>
                  <Text style={styles.emojiCategoryTitle}>{`[ ${category.title} ]`}</Text>
                  <FlatList
                    data={category.data}
                    numColumns={8}
                    keyExtractor={(e, i) => i.toString()}
                    renderItem={({ item }) => (
                      <TouchableOpacity 
                        onPress={() => handleEmojiSelect(item)}
                        style={styles.emojiBtnGrid}
                      >
                        <Text style={styles.emojiGridText}>{item}</Text>
                      </TouchableOpacity>
                    )}
                    scrollEnabled={false}
                  />
                </View>
              )}
            />
          </View>
        )}

        {/* Glitchy Input Bar */}
        <View style={[
          styles.inputContainer,
          { borderBottomColor: glitchColor || (isFocused || text.length > 0 ? Colors.cyan : Colors.magenta) },
          (isFocused || text.length > 0) && !glitchColor ? Shadows.cyan : (glitchColor ? Shadows.cyan : {})
        ]}>
          {/* Diamond Emoji Trigger */}
          <TouchableOpacity onPress={toggleEmoji} style={styles.diamondWrapper} activeOpacity={0.7}>
            <View style={[styles.diamondBorder, showEmoji && { borderColor: Colors.cyan }]} />
            <Text style={[styles.diamondIcon, showEmoji && { color: Colors.cyan }]}>☺</Text>
          </TouchableOpacity>

          <Text style={[styles.prompt, glitchColor && { color: Colors.cyan }]}>{'>'}</Text>
          
          <TextInput
            style={styles.textInput}
            value={text}
            onChangeText={setText}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onSelectionChange={(e) => setCursorIndex(e.nativeEvent.selection.start)}
            placeholder="type message..."
            placeholderTextColor={Colors.gray}
            multiline
            cursorColor={Colors.magenta}
            selectionColor="rgba(255, 0, 255, 0.4)"
            maxLength={1000}
          />
          
          <TouchableOpacity onPress={send} style={styles.sendBtn}>
            <Text style={styles.sendText}>SEND▶</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* Friend Profile Modal */}
      <FriendProfileModal 
        visible={showProfileCard} 
        onClose={() => setShowProfileCard(false)} 
        userId={otherUser?._id ?? null} 
      />

      {/* Group Profile Modal */}
      <GroupProfileModal
        visible={showGroupCard}
        onClose={() => setShowGroupCard(false)}
        conversation={conversation ?? null}
      />
    </VoidBackground>
  );
};

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { fontFamily: Fonts.shareTech, color: Colors.cyan, fontSize: 13, marginTop: 10, letterSpacing: 1 },
  listContent: { paddingTop: 12, paddingBottom: 8 },
  loadMore: {
    fontFamily: Fonts.shareTech,
    fontSize: 11,
    color: Colors.orange,
    textAlign: 'center',
    padding: 10,
    letterSpacing: 1,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderTopWidth: 1.5,
    borderTopColor: Colors.magenta,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(9,0,20,0.97)',
    ...Shadows.magenta,
    gap: 8,
  },
  prompt: {
    fontFamily: Fonts.shareTech,
    fontSize: 18,
    color: Colors.magenta,
    paddingBottom: 6,
  },
  textInput: {
    flex: 1,
    fontFamily: Fonts.shareTech,
    fontSize: 14,
    color: Colors.white,
    maxHeight: 100,
    paddingVertical: 4,
    includeFontPadding: false,
  },
  sendBtn: {
    borderWidth: 1,
    borderColor: Colors.cyan,
    paddingHorizontal: 12,
    paddingVertical: 8,
    ...Shadows.cyan,
  },
  sendText: {
    fontFamily: Fonts.shareTech,
    fontSize: 12,
    color: Colors.cyan,
    letterSpacing: 1,
  },
  back: {
    fontFamily: Fonts.shareTech,
    fontSize: 12,
    color: Colors.orange,
    letterSpacing: 1,
  },
  emojiPickerContainer: {
    height: 250,
    backgroundColor: 'rgba(9,0,20,0.95)',
    borderTopWidth: 1,
    borderTopColor: Colors.magenta,
  },
  scanlines: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  emojiCategory: {
    padding: 12,
  },
  emojiCategoryTitle: {
    fontFamily: Fonts.orbitronBold,
    color: '#FF9900',
    fontSize: 12,
    marginBottom: 8,
    letterSpacing: 1,
  },
  emojiBtnGrid: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  emojiGridText: {
    fontSize: 22,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderBottomWidth: 2,
    paddingHorizontal: 8,
    paddingVertical: 8,
    backgroundColor: 'rgba(9,0,20,0.97)',
    gap: 8,
  },
  diamondWrapper: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  diamondBorder: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderWidth: 1,
    borderColor: Colors.magenta,
    transform: [{ rotate: '45deg' }],
  },
  diamondIcon: {
    fontSize: 14,
    color: Colors.magenta,
    fontWeight: '300',
  },
});

export default ChatScreen;
