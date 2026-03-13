import React, { useState, useMemo, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Modal, 
  TouchableOpacity, 
  FlatList, 
  TextInput,
  Vibration,
  Pressable
} from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming, 
  withSpring,
  interpolateColor
} from 'react-native-reanimated';
import { Colors, Fonts, Shadows } from '../theme';
import VoidBackground from './VoidBackground';
import UserAvatar from './UserAvatar';

import { Friend as StoreFriend } from '../stores/useFriendStore';

export type Friend = StoreFriend & {
  isOnline?: boolean;
};

interface DirectoryAccessModalProps {
  visible: boolean;
  onClose: () => void;
  friends: Friend[];
  onSubmit: (selectedIds: string[], groupName: string) => void;
  currentUserId?: string;
  title?: string;
  submitLabel?: string;
  abortLabel?: string;
  searchPrefixLabel?: string;
  showGroupNameInput?: boolean;
}

const MemberItem = React.memo(({ 
  item, 
  isSelected, 
  onToggle, 
  displayName 
}: { 
  item: Friend; 
  isSelected: boolean; 
  onToggle: (id: string) => void;
  displayName: string;
}) => {
  const handlePress = useCallback(() => {
    Vibration.vibrate(10);
    onToggle(item._id);
  }, [item._id, onToggle]);

  return (
    <TouchableOpacity 
      style={[styles.memberRow, isSelected && styles.memberRowSelected]} 
      onPress={handlePress}
      activeOpacity={0.7}
    >
      <View style={styles.avatarSquare}>
        <UserAvatar 
          avatarUrl={item.avatarUrl} 
          displayName={displayName} 
          size={40} 
        />
      </View>

      <View style={styles.memberInfo}>
        <Text style={[styles.memberName, isSelected && { color: Colors.magenta }]}>
          {displayName.toUpperCase()}
        </Text>
      </View>

      {/* Cyber Checkbox */}
      <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
        {isSelected && <View style={styles.checkboxInner} />}
      </View>
    </TouchableOpacity>
  );
});

const PreviewAvatar = ({ item, displayName }: { item: Friend; displayName: string }) => {
  const scale = useSharedValue(0.5);
  const opacity = useSharedValue(0);

  React.useEffect(() => {
    scale.value = withSpring(1, { damping: 12, stiffness: 200 });
    opacity.value = withTiming(1, { duration: 200 });
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.previewAvatarWrapper, animatedStyle]}>
      <View style={styles.previewAvatarBorder}>
        <UserAvatar 
          avatarUrl={item.avatarUrl} 
          displayName={displayName} 
          size={36} 
        />
      </View>
    </Animated.View>
  );
};

const DirectoryAccessModal: React.FC<DirectoryAccessModalProps> = ({ 
  visible, 
  onClose, 
  friends, 
  onSubmit,
  currentUserId,
  title = 'DIRECTORY ACCESS',
  submitLabel = 'GRANT ACCESS',
  abortLabel = '< ABORT',
  searchPrefixLabel = 'DIRECTORY_SEARCH: >',
  showGroupNameInput = true
}) => {
  const [search, setSearch] = useState('');
  const [groupName, setGroupName] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isHoverConfirm, setIsHoverConfirm] = useState(false);

  const filteredFriends = useMemo(() => {
    if (!search.trim()) return friends;
    return friends.filter(f => 
      f.displayName.toLowerCase().includes(search.toLowerCase()) ||
      (currentUserId && f.nicknames?.[currentUserId]?.toLowerCase().includes(search.toLowerCase()))
    );
  }, [friends, search, currentUserId]);

  const toggleMember = useCallback((id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  }, []);

  const selectedFriends = useMemo(() => {
    return selectedIds.map(id => friends.find(f => f._id === id)).filter(Boolean) as Friend[];
  }, [selectedIds, friends]);

  const handleConfirm = () => {
    if (selectedIds.length === 0) return;
    onSubmit(selectedIds, groupName);
    setSelectedIds([]);
    setSearch('');
    setGroupName('');
  };

  const confirmBgColor = isHoverConfirm ? Colors.cyan : Colors.magenta;
  const confirmTextColor = isHoverConfirm ? Colors.void : Colors.white;

  if (!visible) return null;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <VoidBackground showGrid showCRT>
        
        {/* Header Region */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeBtnText}>{abortLabel}</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{title}</Text>
        </View>

        {/* Group Name Setup */}
        {showGroupNameInput && (
          <View style={styles.nameInputContainer}>
            <Text style={styles.searchPrefix}>GROUP_ID: {'>'}</Text>
            <TextInput
              style={styles.searchInput}
              value={groupName}
              onChangeText={setGroupName}
              placeholder="assign_node_name..."
              placeholderTextColor={Colors.gray}
              selectionColor={Colors.magenta}
            />
          </View>
        )}

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Text style={styles.searchPrefix}>{searchPrefixLabel}</Text>
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="Enter name..."
            placeholderTextColor={Colors.gray}
            selectionColor={Colors.cyan}
          />
        </View>

        {/* Member List */}
        <FlatList
          data={filteredFriends}
          keyExtractor={item => item._id}
          contentContainerStyle={styles.listContent}
          initialNumToRender={15}
          maxToRenderPerBatch={10}
          windowSize={5}
          renderItem={({ item }) => {
            const displayName = (currentUserId && item.nicknames?.[currentUserId]) || item.displayName;
            return (
              <MemberItem 
                item={item} 
                displayName={displayName}
                isSelected={selectedIds.includes(item._id)} 
                onToggle={toggleMember} 
              />
            );
          }}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>404_USER_NOT_FOUND:</Text>
              <Text style={styles.emptyTextVoid}>THE_VOID_HAS_CONSUMED_THIS_ENTITY</Text>
            </View>
          }
        />

        {/* Bottom Preview & Action Bar */}
        <View style={styles.bottomBar}>
          {selectedFriends.length > 0 && (
            <View style={styles.previewContainer}>
              <Text style={styles.previewLabel}>SELECTED_ENTITIES: {selectedFriends.length}</Text>
              <FlatList
                horizontal
                data={selectedFriends}
                keyExtractor={item => item._id}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.previewListContent}
                renderItem={({ item, index }) => {
                  const displayName = (currentUserId && item.nicknames?.[currentUserId]) || item.displayName;
                  // Negative margin to overlap avatars
                  const isFirst = index === 0;
                  return (
                    <View style={!isFirst && { marginLeft: -12 }}>
                      <PreviewAvatar item={item} displayName={displayName} />
                    </View>
                  );
                }}
              />
            </View>
          )}

          <Pressable 
            onPressIn={() => setIsHoverConfirm(true)}
            onPressOut={() => setIsHoverConfirm(false)}
            onPress={() => {
              Vibration.vibrate(20);
              handleConfirm();
            }}
            disabled={selectedIds.length === 0}
            style={[
              styles.confirmBtn, 
              { backgroundColor: selectedIds.length > 0 ? confirmBgColor : 'rgba(255, 0, 255, 0.2)' }
            ]}
          >
            <Text style={[
              styles.confirmBtnText, 
              { color: selectedIds.length > 0 ? confirmTextColor : Colors.gray }
            ]}>
              {submitLabel}
            </Text>
          </Pressable>
        </View>

      </VoidBackground>
    </Modal>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 255, 255, 0.2)',
    backgroundColor: 'rgba(9, 0, 20, 0.9)',
  },
  closeBtn: {
    paddingRight: 15,
  },
  closeBtnText: {
    fontFamily: Fonts.shareTech,
    color: Colors.orange,
    fontSize: 14,
  },
  headerTitle: {
    fontFamily: Fonts.orbitronBold,
    color: Colors.white,
    fontSize: 18,
    ...Shadows.cyan,
  },
  nameInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 16,
    paddingBottom: 8,
    borderBottomWidth: 2,
    borderBottomColor: Colors.magenta,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
    paddingBottom: 8,
    borderBottomWidth: 2,
    borderBottomColor: Colors.cyan,
  },
  searchPrefix: {
    fontFamily: Fonts.shareTech,
    color: Colors.cyan,
    fontSize: 14,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontFamily: Fonts.shareTech,
    color: Colors.white,
    fontSize: 14,
    includeFontPadding: false,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
    paddingTop: 8,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    marginBottom: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  memberRowSelected: {
    backgroundColor: 'rgba(255, 0, 255, 0.05)',
    borderColor: 'rgba(255, 0, 255, 0.3)',
  },
  avatarSquare: {
    borderWidth: 2,
    borderColor: Colors.magenta,
    borderRadius: 0,
    overflow: 'hidden',
    ...Shadows.magenta,
  },
  memberInfo: {
    flex: 1,
    marginLeft: 12,
  },
  memberName: {
    fontFamily: Fonts.shareTech,
    color: '#E0E0E0',
    fontSize: 16,
    marginBottom: 4,
  },
  memberStatus: {
    fontFamily: Fonts.shareTech,
    fontSize: 10,
    letterSpacing: 1,
  },
  statusActive: {
    color: Colors.cyan,
  },
  statusNull: {
    color: Colors.gray,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: Colors.cyan,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxSelected: {
    borderColor: Colors.magenta,
    ...Shadows.magenta,
  },
  checkboxInner: {
    width: 14,
    height: 14,
    backgroundColor: Colors.magenta,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 50,
  },
  emptyText: {
    fontFamily: Fonts.orbitronBold,
    color: Colors.error,
    fontSize: 16,
    marginBottom: 8,
  },
  emptyTextVoid: {
    fontFamily: Fonts.shareTech,
    color: Colors.gray,
    fontSize: 12,
  },
  bottomBar: {
    backgroundColor: 'rgba(9, 0, 20, 0.95)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 255, 255, 0.3)',
    ...Shadows.cyan,
  },
  previewContainer: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  previewLabel: {
    fontFamily: Fonts.shareTech,
    color: Colors.magenta,
    fontSize: 10,
    marginBottom: 8,
    letterSpacing: 1,
  },
  previewListContent: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  previewAvatarWrapper: {
    // scale up logic
  },
  previewAvatarBorder: {
    borderWidth: 2,
    borderColor: Colors.white,
    borderRadius: 0,
    overflow: 'hidden',
    backgroundColor: Colors.void,
    ...Shadows.cyan,
  },
  confirmBtn: {
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBtnText: {
    fontFamily: Fonts.orbitronBold,
    fontSize: 16,
    letterSpacing: 2,
  },
});

export default DirectoryAccessModal;
