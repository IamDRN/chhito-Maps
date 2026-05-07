import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

import { HomeMapScreen } from './src/screens/HomeMapScreen';
import { AddShortcutScreen } from './src/screens/AddShortcutScreen';
import { AdminReviewScreen } from './src/screens/AdminReviewScreen';
import { PilotFeedbackScreen } from './src/screens/PilotFeedbackScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { LocalShortcutProvider } from './src/context/LocalShortcutContext';
import { colors } from './src/theme/colors';
import type { MainTabParamList, RootStackParamList } from './src/navigation/types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.green700,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '700' },
        tabBarStyle: {
          borderTopColor: colors.border,
          height: 64,
          paddingBottom: 10,
          paddingTop: 8,
        },
      }}
    >
      <Tab.Screen
        name="HomeMap"
        component={HomeMapScreen}
        options={{
          title: 'Map',
          tabBarIcon: ({ color }) => <TabIcon color={color} label="M" />,
        }}
      />
      <Tab.Screen
        name="AdminReview"
        component={AdminReviewScreen}
        options={{
          title: 'Admin',
          tabBarIcon: ({ color }) => <TabIcon color={color} label="A" />,
        }}
      />
      <Tab.Screen
        name="PilotFeedback"
        component={PilotFeedbackScreen}
        options={{
          title: 'Feedback',
          tabBarIcon: ({ color }) => <TabIcon color={color} label="F" />,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <TabIcon color={color} label="P" />,
        }}
      />
    </Tab.Navigator>
  );
}

function TabIcon({ color, label }: { color: string; label: string }) {
  return (
    <View style={[styles.tabIcon, { borderColor: color }]}>
      <Text style={[styles.tabIconText, { color }]}>{label}</Text>
    </View>
  );
}

export default function App() {
  return (
    <LocalShortcutProvider>
      <NavigationContainer>
        <StatusBar style="dark" />
        <Stack.Navigator>
          <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
          <Stack.Screen
            name="AddShortcut"
            component={AddShortcutScreen}
            options={{
              title: 'Add Shortcut',
              headerTintColor: colors.text,
              headerShadowVisible: false,
              headerStyle: { backgroundColor: colors.background },
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </LocalShortcutProvider>
  );
}

const styles = StyleSheet.create({
  tabIcon: {
    alignItems: 'center',
    borderRadius: 6,
    borderWidth: 1,
    height: 22,
    justifyContent: 'center',
    width: 22,
  },
  tabIconText: {
    fontSize: 11,
    fontWeight: '900',
  },
});
