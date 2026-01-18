import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { AuthProvider, useAuth } from './context/AuthContext';

// Screens
import HomeScreen from './(tabs)/index';
import LoginScreen from './screens/auth/LoginScreen';
import OTPScreen from './screens/auth/OTPScreen';

// Icons (simple emoji for now)
const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Auth Stack
function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="OTPScreen" component={OTPScreen} />
    </Stack.Navigator>
  );
}

// Main Tab Navigator
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#FFD700',
        tabBarInactiveTintColor: '#999',
        tabBarStyle: {
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
      }}
    >
      <Tab.Screen
        name="Bosh sahifa"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color }) => <View><span style={{ fontSize: 24 }}>🏠</span></View>,
        }}
      />
      <Tab.Screen
        name="Taxi"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color }) => <View><span style={{ fontSize: 24 }}>🚖</span></View>,
        }}
      />
      <Tab.Screen
        name="Bozor"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color }) => <View><span style={{ fontSize: 24 }}>🛍️</span></View>,
        }}
      />
      <Tab.Screen
        name="DTM"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color }) => <View><span style={{ fontSize: 24 }}>📚</span></View>,
        }}
      />
      <Tab.Screen
        name="Profil"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ color }) => <View><span style={{ fontSize: 24 }}>👤</span></View>,
        }}
      />
    </Tab.Navigator>
  );
}

// Root Navigator
function RootNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#FFD700" />
      </View>
    );
  }

  return user ? <MainTabs /> : <AuthStack />;
}

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}