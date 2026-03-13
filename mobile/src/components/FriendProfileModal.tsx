import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Pressable, ActivityIndicator } from 'react-native';
import { Colors, Fonts, Shadows } from '../theme';
import UserAvatar from './UserAvatar';
import NeonButton from './NeonButton';
import NeonInput from './NeonInput';
import api from '../services/api';
import { useFriendStore } from '../stores/useFriendStore';

interface FriendProfileModalProps {
  visible: boolean;
  onClose: () => void;
  userId: string | null;
}

const FriendProfileModal: React.FC<FriendProfileModalProps> = ({ visible, onClose, userId }) => {
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const { friends, setNickname } = useFriendStore();
  
  const isFriend = friends.find(f => f._id === userId);
  const [editingNickname, setEditingNickname] = useState(false);
  const [nicknameInput, setNicknameInput] = useState('');

  useEffect(() => {
    if (visible && userId) {
      fetchProfile();
    } else {
      setProfile(null);
    }
  }, [visible, userId]);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/users/${userId}`);
      if (res.data && res.data.user) {
        setProfile(res.data.user);
        if (isFriend?.nicknames) {
          // Find if there is a nickname for this user
          // Actually, useFriendStore's friends array stores the nickname directly in the nicknames object map
          // Since the user is viewing their friend, they are the one who set the nickname
          // The backend returns the string if set.
        }
      }
    } catch (e) {
      console.error('Failed to fetch profile', e);
    } finally {
      setLoading(false);
    }
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.content}>
          <Text style={[styles.title, { textTransform: 'uppercase' }]}>{profile ? `> ${profile.displayName}` : '> NODE_INSPECTION'}</Text>
          
          {loading || !profile ? (
            <ActivityIndicator color={Colors.cyan} style={{ marginVertical: 30 }} />
          ) : (
            <View style={styles.profileData}>
              {/* Header section */}
              <View style={styles.header}>
                <UserAvatar 
                  displayName={profile.displayName} 
                  avatarUrl={profile.avatarUrl} 
                  size={80} 
                />
                <Text style={styles.displayName}>
                  {isFriend?.nicknames ? (Object.values(isFriend.nicknames)[0] || profile.displayName) : profile.displayName}
                </Text>
                <Text style={styles.username}>@{profile.username}</Text>
              </View>

              {/* Data section */}
              <View style={styles.dataBlock}>
                <View style={styles.dataRow}>
                  <Text style={styles.dataLabel}>Name:</Text>
                  <Text style={[styles.dataValue, { textTransform: 'uppercase' }]}>{profile.displayName}</Text>
                </View>
                {profile.createdAt && (
                  <View style={styles.dataRow}>
                    <Text style={styles.dataLabel}>Initiated:</Text>
                    <Text style={styles.dataValue}>
                      {new Date(profile.createdAt).toLocaleDateString()}
                    </Text>
                  </View>
                )}
                {profile.friends !== undefined && (
                  <View style={styles.dataRow}>
                    <Text style={styles.dataLabel}>CONNECTIONS:</Text>
                    <Text style={styles.dataValue}>{profile.friends?.length || 0}</Text>
                  </View>
                )}
                {profile.mutualFriendsCount !== undefined && (
                  <View style={styles.dataRow}>
                    <Text style={styles.dataLabel}>MUTUAL:</Text>
                    <Text style={styles.dataValue}>{profile.mutualFriendsCount}</Text>
                  </View>
                )}
              </View>

              {/* NICKNAME SECTION */}
              {isFriend && (
                <View style={styles.nicknameSection}>
                  {!editingNickname ? (
                    <NeonButton 
                      label="SET NICKNAME" 
                      color="cyan" 
                      small 
                      onPress={() => {
                        setNicknameInput(Object.values(isFriend.nicknames || {})[0] || '');
                        setEditingNickname(true);
                      }} 
                    />
                  ) : (
                    <View style={styles.editNicknameRow}>
                      <NeonInput 
                        label="NICKNAME"
                        placeholder="new nickname..." 
                        value={nicknameInput} 
                        onChangeText={setNicknameInput}
                      />
                      <View style={{ flexDirection: 'row', gap: 10, marginTop: 16, justifyContent: 'center' }}>
                        <NeonButton 
                          label="SAVE" 
                          color="cyan" 
                          small 
                          onPress={async () => {
                            if (userId) {
                              await setNickname(userId, nicknameInput);
                              setEditingNickname(false);
                            }
                          }} 
                        />
                        <NeonButton 
                          label="CANCEL" 
                          color="orange" 
                          small 
                          onPress={() => setEditingNickname(false)} 
                        />
                      </View>
                    </View>
                  )}
                </View>
              )}
            </View>
          )}

          <View style={styles.footer}>
            <NeonButton label="CLOSE" color="magenta" onPress={onClose} small />
          </View>
        </View>
      </View>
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
    borderTopColor: Colors.cyan,
    padding: 24,
    paddingBottom: 40,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    ...Shadows.cyan,
  },
  title: {
    fontFamily: Fonts.shareTech,
    color: Colors.cyan,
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
  },
  displayName: {
    fontFamily: Fonts.orbitronBold,
    color: Colors.white,
    fontSize: 22,
    marginTop: 12,
    letterSpacing: 1,
  },
  username: {
    fontFamily: Fonts.shareTech,
    color: Colors.orange,
    fontSize: 14,
    marginTop: 4,
  },
  dataBlock: {
    width: '100%',
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(0,255,255,0.2)',
    backgroundColor: 'rgba(0,255,255,0.03)',
    marginBottom: 24,
    gap: 12,
  },
  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dataLabel: {
    fontFamily: Fonts.shareTech,
    color: Colors.gray,
    fontSize: 12,
  },
  dataValue: {
    fontFamily: Fonts.shareTech,
    color: Colors.cyan,
    fontSize: 12,
  },
  nicknameSection: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 20,
  },
  editNicknameRow: {
    width: '100%',
    alignItems: 'stretch',
  },
  footer: {
    alignItems: 'center',
  },
});

export default FriendProfileModal;
