import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useAuthStore } from '../stores/useAuthStore';
import { useChatStore } from '../stores/useChatStore';
import { useAlertStore } from '../stores/useAlertStore';
import VoidBackground from '../components/VoidBackground';
import TerminalHeader from '../components/TerminalHeader';
import UserAvatar from '../components/UserAvatar';
import NeonInput from '../components/NeonInput';
import NeonButton from '../components/NeonButton';
import { Colors, Fonts, Shadows } from '../theme';
import api from '../services/api';

interface Props { navigation: any }

const ProfileScreen: React.FC<Props> = ({ navigation }) => {
  const { user, setUser, signOut } = useAuthStore();
  const { reset } = useChatStore();
  const { showAlert } = useAlertStore();

  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await api.put('/users/update', { displayName, bio, phone });
      setUser(res.data.user);
      setEditing(false);
      showAlert('SUCCESS', 'PROFILE UPDATED');
    } catch {
      showAlert('ERROR', 'FAILED TO UPDATE PROFILE');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) { showAlert('PERMISSION DENIED', 'Storage access is required.'); return; }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });
    if (result.canceled) return;

    const uri = result.assets[0].uri;
    const formData = new FormData();
    formData.append('file', { uri, type: 'image/jpeg', name: 'avatar.jpg' } as any);

    try {
      const res = await api.post('/users/uploadAvatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (user) setUser({ ...user, avatarUrl: res.data.avatarUrl });
      showAlert('SUCCESS', 'AVATAR UPDATED');
    } catch {
      showAlert('ERROR', 'AVATAR UPLOAD FAILED');
    }
  };

  const handleSignOut = () => {
    showAlert('Log out', 'Are you sure you want to sign out?', [
      {
        text: 'CONFIRM',
        onPress: async () => {
          await signOut();
          reset();
        },
      },
      { text: 'CANCEL', style: 'cancel' },
    ]);
  };

  return (
    <VoidBackground showGrid showCRT>
      <TerminalHeader title="USER PROFILE" subtitle={`// NODE: ${user?.username?.toUpperCase()}`} />

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Avatar + Name card */}
        <View style={styles.card}>
          <TouchableOpacity onPress={handleAvatarUpload} style={styles.avatarWrap}>
            <UserAvatar
              displayName={user?.displayName ?? '?'}
              avatarUrl={user?.avatarUrl}
              size={80}
              isOwn
            />
            <View style={styles.avatarOverlay}>
              <Text style={styles.avatarOverlayText}>UPLOAD</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.nameBlock}>
            <Text style={styles.displayName}>{user?.displayName?.toUpperCase()}</Text>
            <Text style={styles.username}>{`@${user?.username}`}</Text>
            <Text style={styles.email}>{user?.email}</Text>
          </View>
        </View>

        {/* Stats bar */}
        <View style={styles.statsBar}>
          <View style={styles.stat}>
            <Text style={styles.statVal}>ACT</Text>
            <Text style={styles.statLabel}>STATUS</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statVal}>v2.0</Text>
            <Text style={styles.statLabel}>CLIENT</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statVal}>JWT</Text>
            <Text style={styles.statLabel}>AUTH</Text>
          </View>
        </View>

        {/* Edit / info fields */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{'// PROFILE DATA'}</Text>
          {editing ? (
            <>
              <NeonInput label="DISPLAY NAME" value={displayName} onChangeText={setDisplayName} />
              <NeonInput label="BIO" value={bio} onChangeText={setBio} multiline />
              <NeonInput label="PHONE" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
              <View style={styles.btnRow}>
                <NeonButton label="SAVE" onPress={handleSave} color="cyan" small disabled={saving} />
                <NeonButton label="CANCEL" onPress={() => setEditing(false)} color="orange" small />
              </View>
            </>
          ) : (
            <>
              <InfoRow label="DISPLAY_NAME" value={user?.displayName} />
              <InfoRow label="BIO" value={user?.bio || '– no bio –'} />
              <InfoRow label="PHONE" value={user?.phone || '– not set –'} />
              <View style={styles.btnRow}>
                <NeonButton label="EDIT" onPress={() => setEditing(true)} color="magenta" small />
              </View>
            </>
          )}
        </View>

        {/* Sign out */}
        <View style={styles.section}>
          <NeonButton label="LOG OUT" onPress={handleSignOut} color="orange" />
        </View>

        {/* Footer */}
        <Text style={styles.footer}>
          {'> I-COOL SECURE MESSAGING SYSTEM\n> BUILD 2026.03 | ALL RIGHTS RESERVED'}
        </Text>
      </ScrollView>
    </VoidBackground>
  );
};

const InfoRow = ({ label, value }: { label: string; value?: string }) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>{`${label}:`}</Text>
    <Text style={styles.infoValue}>{value ?? '–'}</Text>
  </View>
);

const styles = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 60, gap: 20 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderWidth: 1,
    borderColor: Colors.magenta,
    padding: 16,
    ...Shadows.magenta,
    backgroundColor: 'rgba(26,0,26,0.8)',
  },
  avatarWrap: { position: 'relative' },
  avatarOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 6,
    backgroundColor: 'rgba(255,0,255,0.6)',
    paddingVertical: 2,
    alignItems: 'center',
  },
  avatarOverlayText: { fontFamily: Fonts.shareTech, fontSize: 8, color: Colors.white, letterSpacing: 1 },
  nameBlock: { flex: 1 },
  displayName: {
    fontFamily: Fonts.orbitronBold,
    fontSize: 18,
    color: Colors.magenta,
    letterSpacing: 2,
    ...Shadows.magenta,
  },
  username: { fontFamily: Fonts.shareTech, fontSize: 13, color: Colors.orange, marginTop: 4 },
  email: { fontFamily: Fonts.shareTech, fontSize: 11, color: Colors.gray, marginTop: 2 },
  statsBar: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: Colors.dimCyan,
    backgroundColor: 'rgba(0,20,30,0.8)',
  },
  stat: { flex: 1, alignItems: 'center', paddingVertical: 12 },
  statVal: { fontFamily: Fonts.orbitronBold, fontSize: 14, color: Colors.cyan, ...Shadows.cyan },
  statLabel: { fontFamily: Fonts.shareTech, fontSize: 9, color: Colors.gray, letterSpacing: 1.5, marginTop: 4 },
  statDivider: { width: 1, backgroundColor: Colors.dimCyan },
  section: { gap: 12 },
  sectionTitle: { fontFamily: Fonts.shareTech, fontSize: 11, color: Colors.orange, letterSpacing: 2, marginBottom: 4 },
  infoRow: {
    flexDirection: 'row',
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,255,255,0.08)',
    paddingVertical: 8,
  },
  infoLabel: { fontFamily: Fonts.shareTech, fontSize: 11, color: Colors.cyan, letterSpacing: 1, minWidth: 120 },
  infoValue: { fontFamily: Fonts.shareTech, fontSize: 13, color: Colors.white, flex: 1 },
  btnRow: { flexDirection: 'row', gap: 12, justifyContent: 'center', marginTop: 8 },
  footer: {
    fontFamily: Fonts.shareTech,
    fontSize: 10,
    color: Colors.gray,
    letterSpacing: 0.5,
    lineHeight: 18,
    opacity: 0.5,
    marginTop: 8,
  },
});

export default ProfileScreen;
