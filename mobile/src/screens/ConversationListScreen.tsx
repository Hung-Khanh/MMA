import React, { useEffect, useState } from 'react';
import {
  View,
  FlatList,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Alert,
} from 'react-native';
import { useChatStore } from '../stores/useChatStore';
import { useFriendStore } from '../stores/useFriendStore';
import { useAuthStore } from '../stores/useAuthStore';
import { useAlertStore } from '../stores/useAlertStore';
import VoidBackground from '../components/VoidBackground';
import TerminalHeader from '../components/TerminalHeader';
import ConversationItem from '../components/ConversationItem';
import DirectoryAccessModal from '../components/DirectoryAccessModal';
import { useOverlayStore } from '../stores/useOverlayStore';
import { Colors, Fonts, Shadows } from '../theme';

interface Props {
  navigation: any;
}

const ConversationListScreen: React.FC<Props> = ({ navigation }) => {
  const { conversations, fetchConversations, convoLoading, setActiveConversation } = useChatStore();
  const { friends, getFriends } = useFriendStore();
  const { user } = useAuthStore();
  const { showAlert } = useAlertStore();
  const { showOverlay, hideOverlay } = useOverlayStore();

  const [newGroupOpen, setNewGroupOpen] = useState(false);
  const { createConversation } = useChatStore();

  const [isGroupExpanded, setIsGroupExpanded] = useState(true);
  const [isDirectExpanded, setIsDirectExpanded] = useState(true);

  useEffect(() => {
    fetchConversations();
    getFriends();
  }, []);

  const handlePress = (convoId: string) => {
    setActiveConversation(convoId);
    navigation.navigate('Chat', { conversationId: convoId });
  };

  const handleCreateGroup = async (selectedIds: string[], groupName: string) => {
    if (!groupName.trim()) { showAlert('ERROR', 'Group name required.'); return; }
    if (selectedIds.length < 1) { showAlert('ERROR', 'Select at least 1 member.'); return; }
    
    setNewGroupOpen(false);
    showOverlay('CREATING GROUP NODE...');
    
    try {
      await createConversation('group', groupName.trim(), selectedIds);
      hideOverlay();
    } catch (e) {
      hideOverlay();
      showAlert('ERROR', 'Failed to create group');
    }
  };

  const handleNewDirect = () => navigation.navigate('Friends');

  const groupChannels = conversations.filter(c => c.type === 'group');
  const directChannels = conversations.filter(c => c.type === 'direct');

  return (
    <VoidBackground showGrid={false} showCRT>
      <TerminalHeader
        title="MSG DIRECTORY"
        subtitle={`${conversations.length} ACTIVE CHANNELS`}
        rightAction={
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TouchableOpacity onPress={handleNewDirect} style={styles.iconBtn}>
              <Text style={styles.iconBtnText}>+DM</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setNewGroupOpen(true)} style={[styles.iconBtn, { borderColor: Colors.orange }]}>
              <Text style={[styles.iconBtnText, { color: Colors.orange }]}>+GRP</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* Directory header */}
      <View style={styles.dirHeader}>
        <Text style={styles.dirLabel}>{'TYPE     NAME                       LAST_MSG   TIME'}</Text>
        <View style={styles.dirDivider} />
      </View>

      {convoLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={Colors.cyan} size="large" />
          <Text style={styles.loadingText}>{'> LOADING CHANNELS...'}</Text>
        </View>
      ) : conversations.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>{'> NO CHANNELS FOUND\n> START A CONVERSATION'}</Text>
        </View>
      ) : (
        <FlatList
          data={[
            { type: 'header', title: 'GROUP CHANNELS', id: 'header-group', count: groupChannels.length, isExpanded: isGroupExpanded, onToggle: () => setIsGroupExpanded(!isGroupExpanded) },
            ...(isGroupExpanded ? groupChannels : []),
            { type: 'header', title: 'DIRECT CHANNELS', id: 'header-direct', count: directChannels.length, isExpanded: isDirectExpanded, onToggle: () => setIsDirectExpanded(!isDirectExpanded) },
            ...(isDirectExpanded ? directChannels : []),
          ]}
          keyExtractor={(item) => (item as any)._id || (item as any).id}
          renderItem={({ item }) => {
            if (item.type === 'header') {
              const headerItem = item as any;
              return (
                <TouchableOpacity style={styles.groupHeader} onPress={headerItem.onToggle}>
                  <Text style={styles.groupHeaderText}>{`${headerItem.isExpanded ? 'v' : '>'} ${headerItem.title} (${headerItem.count})`}</Text>
                </TouchableOpacity>
              );
            }
            return (
              <ConversationItem conversation={item as any} onPress={() => handlePress((item as any)._id)} />
            );
          }}
          contentContainerStyle={{ paddingBottom: 80 }}
        />
      )}

      {/* Directory Access Modal for New Group */}
      <DirectoryAccessModal
        visible={newGroupOpen}
        onClose={() => setNewGroupOpen(false)}
        onSubmit={handleCreateGroup}
        friends={friends}
        currentUserId={user?._id}
      />
    </VoidBackground>
  );
};

const styles = StyleSheet.create({
  dirHeader: {
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  dirLabel: {
    fontFamily: Fonts.shareTech,
    fontSize: 9,
    color: Colors.gray,
    letterSpacing: 0.3,
  },
  dirDivider: {
    height: 1,
    backgroundColor: Colors.dimCyan,
    marginTop: 4,
  },
  groupHeader: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: 'rgba(255, 0, 255, 0.05)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 0, 255, 0.2)',
    marginBottom: 8,
  },
  groupHeaderText: {
    fontFamily: Fonts.shareTech,
    fontSize: 12,
    color: Colors.magenta,
    letterSpacing: 1.5,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontFamily: Fonts.shareTech,
    color: Colors.cyan,
    fontSize: 13,
    marginTop: 12,
    letterSpacing: 1,
  },
  emptyText: {
    fontFamily: Fonts.shareTech,
    color: Colors.gray,
    fontSize: 13,
    letterSpacing: 1,
    textAlign: 'center',
    lineHeight: 22,
  },
  iconBtn: {
    borderWidth: 1,
    borderColor: Colors.cyan,
    paddingHorizontal: 8,
    paddingVertical: 4,
    ...Shadows.subtle,
  },
  iconBtnText: {
    fontFamily: Fonts.shareTech,
    fontSize: 11,
    color: Colors.cyan,
    letterSpacing: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalBox: {
    backgroundColor: Colors.surfaceSolid,
    borderWidth: 1,
    borderColor: Colors.magenta,
    padding: 24,
    width: '100%',
    maxHeight: '80%',
    ...Shadows.magenta,
  },
  modalTitle: {
    fontFamily: Fonts.orbitron,
    fontSize: 14,
    color: Colors.magenta,
    letterSpacing: 2,
    marginBottom: 20,
  },
  modalSub: {
    fontFamily: Fonts.shareTech,
    fontSize: 11,
    color: Colors.orange,
    letterSpacing: 1.5,
    marginTop: 16,
    marginBottom: 8,
  },
  friendRow: {
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  friendSelected: {
    backgroundColor: 'rgba(0,255,255,0.05)',
  },
  friendName: {
    fontFamily: Fonts.shareTech,
    fontSize: 13,
    color: Colors.white,
  },
});

export default ConversationListScreen;
