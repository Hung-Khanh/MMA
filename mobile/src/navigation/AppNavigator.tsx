import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { Colors, Fonts, Shadows } from '../theme';

import ConversationListScreen from '../screens/ConversationListScreen';
import ChatScreen from '../screens/ChatScreen';
import FriendScreen from '../screens/FriendScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Custom tab bar icon
const TabIcon = ({ label, focused, color }: { label: string; focused: boolean; color: string }) => (
  <View style={[styles.tabIcon, focused && { borderColor: color }]}>
    <Text style={[styles.tabLabel, { color }]}>{label}</Text>
  </View>
);

// Vaporwave bottom tab bar
function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarLabel: () => null,
        tabBarIcon: ({ focused, color }) => {
          const labels: Record<string, string> = {
            Chats: 'MSGS',
            Friends: 'NODE',
            Profile: 'USER',
          };
          return <TabIcon label={labels[route.name] ?? route.name} focused={focused} color={color} />;
        },
        tabBarActiveTintColor: Colors.cyan,
        tabBarInactiveTintColor: Colors.gray,
      })}>
      <Tab.Screen name="Chats" component={ConversationListScreen} />
      <Tab.Screen name="Friends" component={FriendScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

// Root stack — Chat screen sits on top of tabs
export function AppNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'none', // instant digital transitions
      }}>
      <Stack.Screen name="Main" component={AppTabs} />
      <Stack.Screen name="Chat" component={ChatScreen} />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: 'rgba(9,0,20,0.98)',
    borderTopWidth: 1.5,
    borderTopColor: Colors.magenta,
    paddingVertical: 6,
    height: 58,
    ...Shadows.magenta,
  },
  tabIcon: {
    borderWidth: 1,
    borderColor: 'transparent',
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  tabLabel: {
    fontFamily: Fonts.shareTech,
    fontSize: 11,
    letterSpacing: 2,
  },
});
