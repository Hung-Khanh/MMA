import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar, View, Text, StyleSheet } from 'react-native';
import * as Font from 'expo-font';
import { Orbitron_400Regular, Orbitron_700Bold } from '@expo-google-fonts/orbitron';
import { ShareTechMono_400Regular } from '@expo-google-fonts/share-tech-mono';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import './global.css';

import { useAuthStore } from './src/stores/useAuthStore';
import { useSocketStore } from './src/stores/useSocketStore';
import { useChatStore } from './src/stores/useChatStore';
import AuthScreen from './src/screens/AuthScreen';
import { AppNavigator } from './src/navigation/AppNavigator';
import { Colors, Fonts } from './src/theme';
import TerminalAlert from './src/components/TerminalAlert';
import HolographicOverlay from './src/components/HolographicOverlay';

const RootStack = createNativeStackNavigator();

export default function App() {
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const { accessToken, user, refresh } = useAuthStore();
  const { connectSocket, disconnectSocket } = useSocketStore();
  const { fetchConversations } = useChatStore();

  // Load custom fonts
  useEffect(() => {
    Font.loadAsync({
      Orbitron_400Regular,
      Orbitron_700Bold,
      ShareTechMono_400Regular,
    }).then(() => setFontsLoaded(true));
  }, []);

  // Attempt token refresh on mount
  useEffect(() => {
    if (!accessToken) {
      refresh().catch(() => {}); // silent fail — user will see auth screen
    }
  }, []);

  // Connect/disconnect socket when auth changes
  useEffect(() => {
    if (accessToken && user) {
      connectSocket();
      fetchConversations();
    }
    return () => {
      if (!accessToken) disconnectSocket();
    };
  }, [accessToken, user]);

  if (!fontsLoaded) {
    return (
      <View style={styles.splash}>
        <Text style={styles.splashText}>{'// INITIALIZING...'}</Text>
        <Text style={styles.splashSub}>LOADING FONTS</Text>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar barStyle="light-content" backgroundColor={Colors.void} />
        <NavigationContainer
          theme={{
            dark: true,
            colors: {
              primary: Colors.cyan,
              background: Colors.void,
              card: Colors.void,
              text: '#FFFFFF',
              border: Colors.dimCyan,
              notification: Colors.magenta,
            },
            fonts: {
              regular: { fontFamily: Fonts.shareTech, fontWeight: '400' },
              medium: { fontFamily: Fonts.orbitron, fontWeight: '500' },
              bold: { fontFamily: Fonts.orbitronBold, fontWeight: '700' },
              heavy: { fontFamily: Fonts.orbitronBold, fontWeight: '900' },
            },
          }}>
          <RootStack.Navigator screenOptions={{ headerShown: false, animation: 'none' }}>
            {accessToken && user ? (
              <RootStack.Screen name="App" component={AppNavigator} />
            ) : (
              <RootStack.Screen name="Auth" component={AuthScreen} />
            )}
          </RootStack.Navigator>
        </NavigationContainer>
        <TerminalAlert />
        <HolographicOverlay />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: Colors.void,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  splashText: {
    fontFamily: 'monospace',
    fontSize: 20,
    color: Colors.cyan,
    letterSpacing: 4,
  },
  splashSub: {
    fontFamily: 'monospace',
    fontSize: 11,
    color: Colors.gray,
    letterSpacing: 2,
  },
});
