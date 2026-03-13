import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Pressable, ScrollView, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Colors, Fonts, Shadows } from '../theme';
import UserAvatar from './UserAvatar';
import NeonButton from './NeonButton';
import NeonInput from './NeonInput';
import DirectoryAccessModal from './DirectoryAccessModal';
import { Conversation, useChatStore } from '../stores/useChatStore';
import { useAuthStore } from '../stores/useAuthStore';
import { useAlertStore } from '../stores/useAlertStore';
import { useFriendStore } from '../stores/useFriendStore';
import { useOverlayStore } from '../stores/useOverlayStore';
import api from '../services/api';

interface GroupProfileModalProps {
  visible: boolean;
  onClose: () => void;
  conversation: Conversation | null;
}

const GroupProfileModal: React.FC<GroupProfileModalProps> = ({ visible, onClose, conversation }) => {
  const { updateGroupInfo, leaveGroup, addMembers } = useChatStore();
  const { friends } = useFriendStore();
  const { user } = useAuthStore();
  const { showAlert } = useAlertStore();
  const { showOverlay, hideOverlay } = useOverlayStore();

  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [addMemberModalOpen, setAddMemberModalOpen] = useState(false);

  if (!visible || !conversation || conversation.type !== 'group' || !conversation.group) return null;

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      showAlert('PERMISSION DENIED', 'Sorry, we need camera roll permissions to make this work!');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled && result.assets[0]) {
      uploadAvatar(result.assets[0].uri);
    }
  };

  const uploadAvatar = async (uri: string) => {
    setUploading(true);
    try {
      const filename = uri.split('/').pop() || 'avatar.jpg';
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : `image`;

      const formData = new FormData();
      formData.append('file', {
        uri: Platform.OS === 'android' ? uri : uri.replace('file://', ''),
        name: filename,
        type,
      } as any);

      await api.put(`/conversations/${conversation._id}/group/avatar`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      // The socket will update the store, so no need to manually call updateGroupInfo here
    } catch (e) {
      console.error('Failed to upload group avatar', e);
      showAlert('ERROR', 'Failed to upload group image');
    } finally {
      setUploading(false);
    }
  };

  const handleAddMembers = async (selectedIds: string[], _groupName: string) => {
    if (selectedIds.length === 0) return;
    setAddMemberModalOpen(false);
    showOverlay('ADDING MEMBERS...');
    try {
      await addMembers(conversation._id, selectedIds);
      hideOverlay();
    } catch (e) {
      hideOverlay();
      showAlert('ERROR', 'Failed to add members');
    }
  };

  const handleLeaveGroup = async () => {
    try {
      await leaveGroup(conversation._id);
      onClose();
    } catch (e) {
      showAlert('ERROR', 'Failed to leave group');
    }
  };

  const isParticipant = conversation.participants.some(p => {
    const pId = (p as any).userId?._id || (p as any)._id;
    return pId === user?._id;
  });

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.content}>
          <Text style={styles.title}>{'> GROUP_NODE_INSPECTION'}</Text>
          
          <ScrollView contentContainerStyle={styles.profileData}>
            {/* Header section with Avatar */}
            <View style={styles.header}>
              <TouchableOpacity onPress={handlePickImage} disabled={!isParticipant || uploading}>
                <UserAvatar 
                  displayName={conversation.group.name} 
                  avatarUrl={conversation.group.avatarUrl} 
                  size={90} 
                />
                {uploading ? (
                  <View style={styles.uploadingBadge}><Text style={styles.uploadingText}>UPLOADING...</Text></View>
                ) : (
                  <View style={styles.editBadge}><Text style={styles.editText}>EDIT</Text></View>
                )}
              </TouchableOpacity>

              {!editingName ? (
                <View style={styles.nameRow}>
                  <Text style={styles.displayName}>{conversation.group.name}</Text>
                  {isParticipant && (
                    <TouchableOpacity onPress={() => { setNameInput(conversation.group!.name); setEditingName(true); }} style={styles.editBtn}>
                      <Text style={styles.editBtnText}>[EDIT]</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ) : (
                <View style={styles.editNameBlock}>
                  <NeonInput 
                    label="GROUP NAME"
                    placeholder="new group name..." 
                    value={nameInput} 
                    onChangeText={setNameInput}
                  />
                  <View style={styles.editNameActions}>
                    <NeonButton 
                      label="SAVE" 
                      color="cyan" 
                      small 
                      onPress={async () => {
                        await updateGroupInfo(conversation._id, { name: nameInput });
                        setEditingName(false);
                      }} 
                    />
                    <NeonButton 
                      label="CANCEL" 
                      color="orange" 
                      small 
                      onPress={() => setEditingName(false)} 
                    />
                  </View>
                </View>
              )}
            </View>

            {/* Members Section */}
            <View style={styles.dataBlock}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>{`// MEMBERS (${conversation.participants.length})`}</Text>
                {isParticipant && (
                  <TouchableOpacity onPress={() => setAddMemberModalOpen(true)} style={styles.addMemberBtn}>
                    <Text style={styles.addMemberBtnText}>[ADD_MEMBER]</Text>
                  </TouchableOpacity>
                )}
              </View>
              {conversation.participants.map((p, idx) => {
                // p can either be padded as userId._id or _id depending on the backend response format over time
                const participant = (p as any).userId || p; 
                const displayName = participant.displayName || p.displayName;
                const _id = participant._id || (p as any)._id;
                
                return (
                  <View key={_id || idx} style={styles.memberRow}>
                    <UserAvatar displayName={displayName} avatarUrl={participant.avatarUrl || p.avatarUrl} size={30} />
                    <Text style={styles.memberName}>{displayName}{_id === user?._id ? ' (YOU)' : ''}</Text>
                  </View>
                );
              })}
            </View>

          </ScrollView>

          <View style={styles.footer}>
            {isParticipant && (
              <NeonButton label="LEAVE GROUP" color="orange" onPress={handleLeaveGroup} small />
            )}
            <NeonButton label="CLOSE" color="magenta" onPress={onClose} small />
          </View>
        </View>
      </View>

      {/* Directory Access Modal for Adding Members */}
      <DirectoryAccessModal
        visible={addMemberModalOpen}
        onClose={() => setAddMemberModalOpen(false)}
        onSubmit={handleAddMembers}
        friends={friends.filter((f) => !conversation.participants.some(
          (p) => {
             const pId = (p as any).userId?._id || (p as any)._id;
             return pId === f._id;
          }
        ))}
        currentUserId={user?._id}
        title="ADD MEMBER"
        submitLabel="ADD MEMBER"
        showGroupNameInput={false}
      />
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'flex-end',
  },
  content: {
    backgroundColor: 'rgba(9,0,20,0.98)',
    borderTopWidth: 2,
    borderTopColor: Colors.magenta,
    padding: 24,
    paddingBottom: 40,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '90%',
    ...Shadows.magenta,
  },
  title: {
    fontFamily: Fonts.shareTech,
    color: Colors.magenta,
    fontSize: 14,
    letterSpacing: 2,
    marginBottom: 24,
    textAlign: 'center',
  },
  profileData: {
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
    width: '100%',
  },
  uploadingBadge: {
    position: 'absolute',
    bottom: -10,
    backgroundColor: Colors.void,
    borderWidth: 1,
    borderColor: Colors.magenta,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'center',
  },
  uploadingText: {
    fontFamily: Fonts.shareTech,
    color: Colors.magenta,
    fontSize: 10,
  },
  editBadge: {
    position: 'absolute',
    bottom: -10,
    backgroundColor: Colors.void,
    borderWidth: 1,
    borderColor: Colors.cyan,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'center',
  },
  editText: {
    fontFamily: Fonts.shareTech,
    color: Colors.cyan,
    fontSize: 10,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    gap: 10,
  },
  displayName: {
    fontFamily: Fonts.orbitronBold,
    color: Colors.white,
    fontSize: 22,
    letterSpacing: 1,
  },
  editBtn: {
    padding: 4,
  },
  editBtnText: {
    fontFamily: Fonts.shareTech,
    color: Colors.cyan,
    fontSize: 12,
  },
  editNameBlock: {
    width: '100%',
    marginTop: 20,
    alignItems: 'stretch',
  },
  editNameActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
    justifyContent: 'center',
  },
  dataBlock: {
    width: '100%',
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,0,255,0.2)',
    backgroundColor: 'rgba(255,0,255,0.03)',
    marginBottom: 24,
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTitle: {
    fontFamily: Fonts.shareTech,
    color: Colors.magenta,
    fontSize: 12,
  },
  addMemberBtn: {
    padding: 2,
  },
  addMemberBtnText: {
    fontFamily: Fonts.shareTech,
    color: Colors.cyan,
    fontSize: 11,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  memberName: {
    fontFamily: Fonts.shareTech,
    color: Colors.white,
    fontSize: 14,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    paddingTop: 10,
  },
});

export default GroupProfileModal;
