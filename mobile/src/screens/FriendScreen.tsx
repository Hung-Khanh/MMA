import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import { useFriendStore } from '../stores/useFriendStore';
import { useChatStore } from '../stores/useChatStore';
import { useAuthStore } from '../stores/useAuthStore';
import { useAlertStore } from '../stores/useAlertStore';
import VoidBackground from '../components/VoidBackground';
import TerminalHeader from '../components/TerminalHeader';
import UserAvatar from '../components/UserAvatar';
import NeonButton from '../components/NeonButton';
import NeonInput from '../components/NeonInput';
import { Colors, Fonts, Shadows } from '../theme';

interface Props { navigation: any }

const FriendScreen: React.FC<Props> = ({ navigation }) => {
  const {
    friends, receivedList, sentList,
    getFriends, getAllFriendRequests,
    acceptRequest, declineRequest, unfriend,
    searchByUsername, addFriend,
  } = useFriendStore();
  const { createConversation } = useChatStore();
  const { user } = useAuthStore();
  const { showAlert } = useAlertStore();

  const [tab, setTab] = useState<'list' | 'requests' | 'add'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState<any>(null);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    getFriends();
    getAllFriendRequests();
  }, []);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const result = await searchByUsername(searchQuery.trim());
      setSearchResult(result);
    } finally {
      setSearching(false);
    }
  };

  const handleAddFriend = async () => {
    if (!searchResult) return;
    const msg = await addFriend(searchResult._id);
    showAlert('RESULT', msg);
    setSearchResult(null);
    setSearchQuery('');
  };

  const handleMessageFriend = async (friend: any) => {
    await createConversation('direct', '', [friend._id]);
    navigation.navigate('Chats');
  };

  const TabBtn = ({ id, label }: { id: string; label: string }) => (
    <TouchableOpacity
      onPress={() => setTab(id as any)}
      style={[styles.tabBtn, tab === id && styles.tabActive]}>
      <Text style={[styles.tabText, tab === id && styles.tabTextActive]}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <VoidBackground showGrid={false} showCRT>
      <TerminalHeader title="NETWORK NODES" subtitle="// FRIEND MANAGEMENT CONSOLE" />

      {/* Tab bar */}
      <View style={styles.tabs}>
        <TabBtn id="list" label="FRIENDS" />
        <TabBtn id="requests" label={`REQUESTS${receivedList.length > 0 ? ` (${receivedList.length})` : ''}`} />
        <TabBtn id="add" label="SEARCH" />
      </View>

      {/* FRIENDS LIST */}
      {tab === 'list' && (
        <FlatList
          data={friends}
          keyExtractor={(f) => f._id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.empty}>{'> NO CONNECTIONS FOUND'}</Text>}
          renderItem={({ item }) => {
            const nickname = user ? item.nicknames?.[user._id] : null;
            const displayName = nickname ?? item.displayName;
            
            return (
              <View style={styles.friendRow}>
                <UserAvatar displayName={displayName} avatarUrl={item.avatarUrl} size={38} />
                <View style={styles.friendInfo}>
                  <Text style={styles.friendName}>{displayName.toUpperCase()}</Text>
                  <Text style={styles.friendUsername}>{`@${item.username}`}</Text>
                </View>
                <View style={styles.friendActions}>
                <TouchableOpacity onPress={() => handleMessageFriend(item)} style={styles.actionBtn}>
                  <Text style={styles.actionText}>MSG</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => showAlert('UNFRIEND', `Remove ${item.displayName}?`, [
                    { text: 'YES', onPress: () => unfriend(item._id) },
                    { text: 'NO', style: 'cancel' },
                  ])}
                  style={[styles.actionBtn, { borderColor: Colors.error }]}>
                  <Text style={[styles.actionText, { color: Colors.error }]}>DEL</Text>
                </TouchableOpacity>
              </View>
            </View>
            );
          }}
        />
      )}

      {/* FRIEND REQUESTS */}
      {tab === 'requests' && (
        <FlatList
          data={receivedList}
          keyExtractor={(r) => r._id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.empty}>{'> NO PENDING REQUESTS'}</Text>}
          renderItem={({ item }) => (
            <View style={styles.friendRow}>
              <UserAvatar displayName={item.from?.displayName ?? '?'} avatarUrl={item.from?.avatarUrl} size={38} />
              <View style={styles.friendInfo}>
                <Text style={styles.friendName}>{item.from?.displayName?.toUpperCase()}</Text>
                <Text style={styles.friendUsername}>{`@${item.from?.username}`}</Text>
                {item.message ? <Text style={styles.reqMessage}>{`"${item.message}"`}</Text> : null}
              </View>
              <View style={styles.friendActions}>
                <TouchableOpacity onPress={() => acceptRequest(item._id)} style={[styles.actionBtn, { borderColor: Colors.success ?? '#00FF88' }]}>
                  <Text style={[styles.actionText, { color: Colors.success ?? '#00FF88' }]}>ACC</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => declineRequest(item._id)} style={[styles.actionBtn, { borderColor: Colors.error }]}>
                  <Text style={[styles.actionText, { color: Colors.error }]}>DEC</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}

      {/* SEARCH / ADD */}
      {tab === 'add' && (
        <View style={styles.addTab}>
          <Text style={styles.addTitle}>{'> SEARCH USERS BY USERNAME'}</Text>
          <NeonInput
            label="USERNAME"
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCapitalize="none"
            placeholder="username"
            onSubmitEditing={handleSearch}
          />
          <View style={{ alignItems: 'center', marginTop: 8 }}>
            <NeonButton label="SCAN" onPress={handleSearch} color="cyan" small disabled={searching} />
          </View>

          {searchResult && (
            <View style={styles.searchResult}>
              <Text style={styles.resultTitle}>{'// FOUND:'}</Text>
              <View style={styles.friendRow}>
                <UserAvatar displayName={searchResult.displayName} avatarUrl={searchResult.avatarUrl} size={40} />
                <View style={styles.friendInfo}>
                  <Text style={styles.friendName}>{searchResult.displayName.toUpperCase()}</Text>
                  <Text style={styles.friendUsername}>{`@${searchResult.username}`}</Text>
                </View>
                <NeonButton label="ADD" onPress={handleAddFriend} color="magenta" small />
              </View>
            </View>
          )}

          {searching && <Text style={styles.empty}>{'> SCANNING NETWORK...'}</Text>}
          {!searching && searchQuery && !searchResult && (
            <Text style={[styles.empty, { color: Colors.error }]}>{'> NODE NOT FOUND'}</Text>
          )}
        </View>
      )}
    </VoidBackground>
  );
};

const styles = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: Colors.dimCyan,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: Colors.dimCyan,
  },
  tabActive: {
    backgroundColor: 'rgba(0,255,255,0.08)',
    borderBottomWidth: 2,
    borderBottomColor: Colors.cyan,
  },
  tabText: {
    fontFamily: Fonts.shareTech,
    fontSize: 11,
    color: Colors.gray,
    letterSpacing: 1,
  },
  tabTextActive: {
    color: Colors.cyan,
    ...Shadows.cyan,
  },
  list: { padding: 12, gap: 8 },
  empty: {
    fontFamily: Fonts.shareTech,
    color: Colors.gray,
    fontSize: 13,
    textAlign: 'center',
    padding: 20,
    letterSpacing: 1,
  },
  friendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: Colors.dimCyan,
    padding: 10,
    marginBottom: 6,
  },
  friendInfo: { flex: 1 },
  friendName: {
    fontFamily: Fonts.orbitron,
    fontSize: 12,
    color: Colors.white,
    letterSpacing: 1,
  },
  friendUsername: {
    fontFamily: Fonts.shareTech,
    fontSize: 11,
    color: Colors.gray,
    marginTop: 2,
  },
  reqMessage: {
    fontFamily: Fonts.shareTech,
    fontSize: 11,
    color: Colors.orange,
    marginTop: 4,
    fontStyle: 'italic',
  },
  friendActions: { flexDirection: 'row', gap: 6 },
  actionBtn: {
    borderWidth: 1,
    borderColor: Colors.cyan,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  actionText: {
    fontFamily: Fonts.shareTech,
    fontSize: 10,
    color: Colors.cyan,
    letterSpacing: 1,
  },
  addTab: { padding: 20, gap: 12 },
  addTitle: {
    fontFamily: Fonts.shareTech,
    color: Colors.orange,
    fontSize: 12,
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  searchResult: {
    marginTop: 16,
    borderWidth: 1,
    borderColor: Colors.cyan,
    padding: 12,
    ...Shadows.cyan,
  },
  resultTitle: {
    fontFamily: Fonts.shareTech,
    color: Colors.cyan,
    fontSize: 11,
    letterSpacing: 1,
    marginBottom: 10,
  },
});

export default FriendScreen;
