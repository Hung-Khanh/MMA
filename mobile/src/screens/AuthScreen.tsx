import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useAuthStore } from '../stores/useAuthStore';
import { useAlertStore } from '../stores/useAlertStore';
import { useOverlayStore } from '../stores/useOverlayStore';
import VoidBackground from '../components/VoidBackground';
import NeonInput from '../components/NeonInput';
import NeonButton from '../components/NeonButton';
import { Colors, Fonts, Shadows } from '../theme';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
} from 'react-native-reanimated';

type Mode = 'login' | 'register';

const AuthScreen: React.FC = () => {
  const { signIn, signUp, loading } = useAuthStore();
  const { showAlert } = useAlertStore();
  const { showOverlay, hideOverlay } = useOverlayStore();
  const [mode, setMode] = useState<Mode>('login');

  // Login fields
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  // Register extra fields
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  const [error, setError] = useState('');

  // Title glitch animation
  const glitch = useSharedValue(0);
  React.useEffect(() => {
    glitch.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 80 }),
        withTiming(0, { duration: 80 }),
        withTiming(0, { duration: 2000 }),
      ),
      -1,
      false,
    );
  }, []);

  const glitchStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: glitch.value * 4 }],
    opacity: glitch.value > 0.5 ? 0.6 : 1,
  }));

  const handleSubmit = async () => {
    setError('');
    const actionText = mode === 'login' ? 'AUTHENTICATING...' : 'REGISTERING NODE...';
    
    try {
      if (mode === 'login') {
        if (!username || !password) {
          setError('USERNAME AND PASSWORD REQUIRED');
          return;
        }
        showOverlay(actionText);
        await signIn(username.trim(), password);
        hideOverlay();
      } else {
        if (!username || !password || !email || !firstName || !lastName) {
          setError('ALL FIELDS REQUIRED');
          return;
        }
        showOverlay(actionText);
        await signUp(username.trim(), password, email.trim(), firstName.trim(), lastName.trim());
        hideOverlay();
        // Give a slight delay before showing success so the overlay can fade
        setTimeout(() => {
          showAlert('REGISTRATION SUCCESS', 'You may now sign in.', [
            { text: 'OK', onPress: () => setMode('login') },
          ]);
        }, 300);
      }
    } catch (e: any) {
      hideOverlay();
      setError(e?.response?.data?.message ?? 'SYSTEM ERROR. RETRY.');
    }
  };

  return (
    <VoidBackground showGrid showCRT>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled">

          {/* ASCII logo / header */}
          <View style={styles.header}>
            <Text style={styles.ascii}>
              {'╔══════════════════════╗\n'}
              {'║   I-COOL TERMINAL    ║\n'}
              {'╚══════════════════════╝'}
            </Text>
            <Animated.Text style={[styles.title, glitchStyle]}>
              I-COOL
            </Animated.Text>
            <Text style={styles.tagline}>
              {mode === 'login' ? '// AUTHENTICATE TO CONTINUE' : '// REGISTER NEW USER'}
            </Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <NeonInput
              label="USERNAME"
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              placeholder="enter_username"
            />
            <NeonInput
              label="PASSWORD"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholder="••••••••"
            />
            {mode === 'register' && (
              <>
                <NeonInput
                  label="EMAIL"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  placeholder="user@domain.com"
                />
                <NeonInput
                  label="FIRST NAME"
                  value={firstName}
                  onChangeText={setFirstName}
                  placeholder="first_name"
                />
                <NeonInput
                  label="LAST NAME"
                  value={lastName}
                  onChangeText={setLastName}
                  placeholder="last_name"
                />
              </>
            )}

            {error ? <Text style={styles.error}>{`[ERR] ${error}`}</Text> : null}

            <View style={styles.buttonRow}>
              <NeonButton
                label={mode === 'login' ? 'AUTHENTICATE' : 'REGISTER'}
                onPress={handleSubmit}
                color="magenta"
                disabled={loading}
              />
            </View>

            {/* Mode toggle */}
            <TouchableOpacity onPress={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
              <Text style={styles.toggle}>
                {mode === 'login'
                  ? '> No account? REGISTER NOW_'
                  : '> Already registered? SIGN IN_'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <Text style={styles.footer}>
            {'> SYS: I-COOL SECURE CHANNEL v2.0\n> ENCRYPTION: AES-256 | JWT\n> STATUS: OPERATIONAL'}
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </VoidBackground>
  );
};

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    paddingTop: 60,
  },
  header: {
    alignItems: 'center',
    marginBottom: 36,
  },
  ascii: {
    fontFamily: Fonts.shareTech,
    fontSize: 10,
    color: Colors.cyan,
    textAlign: 'center',
    letterSpacing: 0.5,
    marginBottom: 12,
    ...Shadows.cyan,
  },
  title: {
    fontFamily: Fonts.orbitronBold,
    fontSize: 42,
    color: Colors.magenta,
    letterSpacing: 10,
    ...Shadows.magenta,
  },
  tagline: {
    fontFamily: Fonts.shareTech,
    fontSize: 12,
    color: Colors.orange,
    letterSpacing: 2,
    marginTop: 8,
  },
  form: {
    gap: 20,
    marginBottom: 36,
  },
  buttonRow: {
    alignItems: 'center',
    marginTop: 8,
  },
  error: {
    fontFamily: Fonts.shareTech,
    fontSize: 12,
    color: Colors.error,
    letterSpacing: 1,
    textAlign: 'center',
  },
  toggle: {
    fontFamily: Fonts.shareTech,
    fontSize: 12,
    color: Colors.cyan,
    textAlign: 'center',
    textDecorationLine: 'underline',
    letterSpacing: 0.5,
  },
  footer: {
    fontFamily: Fonts.shareTech,
    fontSize: 10,
    color: Colors.gray,
    letterSpacing: 0.5,
    lineHeight: 18,
    opacity: 0.6,
  },
});

export default AuthScreen;
