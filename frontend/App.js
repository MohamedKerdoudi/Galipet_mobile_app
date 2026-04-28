import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { UserProvider, useUser } from './src/components/UserContext';
import WelcomeScreen from './src/screens/WelcomeScreen';
import LoginScreen from './src/screens/LoginScreen';
import SignupScreen from './src/screens/SignupScreen';
import HomeScreen from './src/screens/HomeScreen';
import MapScreen_NEW from './src/screens/MapScreen_NEW';
import BookingsScreen_NEW from './src/screens/BookingsScreen_NEW';
import ChatScreen_NEW from './src/screens/ChatScreen_NEW';
import ProfileScreen_NEW from './src/screens/ProfileScreen_NEW';
import MarketplaceScreen_NEW from './src/screens/MarketplaceScreen_NEW';
import NotificationsScreen_NEW from './src/screens/NotificationsScreen_NEW';
import ServicesScreen_NEW from './src/screens/ServicesScreen_NEW';
import BookingCreateScreen_NEW from './src/screens/BookingCreateScreen_NEW';
import ScheduleScreen_NEW from './src/screens/ScheduleScreen_NEW';
import SubscriptionScreen_NEW from './src/screens/SubscriptionScreen_NEW';
import HistoryScreen from './src/screens/HistoryScreen';
import MapScreenWithHistory from './src/screens/MapScreenWithHistory';
import InterventionDetailsScreen from './src/screens/InterventionDetailsScreen';

const Stack = createNativeStackNavigator();

function RootNavigator() {
  const { token, isLoading } = useUser();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff7f1' }}>
        <ActivityIndicator size="large" color="#e96f40" />
      </View>
    );
  }

  const initialRouteName = token ? 'Home' : 'Welcome';

  return (
    <Stack.Navigator initialRouteName={initialRouteName}>
      <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Signup" component={SignupScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Map" component={MapScreen_NEW} options={{ headerShown: false }} />
      <Stack.Screen name="MapScreenWithHistory" component={MapScreenWithHistory} options={{ headerShown: false }} />
      <Stack.Screen name="InterventionDetails" component={InterventionDetailsScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Bookings" component={BookingsScreen_NEW} options={{ headerShown: false }} />
      <Stack.Screen name="BookingCreate" component={BookingCreateScreen_NEW} options={{ headerShown: false }} />
      <Stack.Screen name="Chat" component={ChatScreen_NEW} options={{ headerShown: false }} />
      <Stack.Screen name="Schedule" component={ScheduleScreen_NEW} options={{ headerShown: false }} />
      <Stack.Screen name="Subscription" component={SubscriptionScreen_NEW} options={{ headerShown: false }} />
      <Stack.Screen name="Profile" component={ProfileScreen_NEW} options={{ headerShown: false }} />
      <Stack.Screen name="Marketplace" component={MarketplaceScreen_NEW} options={{ headerShown: false }} />
      <Stack.Screen name="Notifications" component={NotificationsScreen_NEW} options={{ headerShown: false }} />
      <Stack.Screen name="Services" component={ServicesScreen_NEW} options={{ headerShown: false }} />
      <Stack.Screen name="History" component={HistoryScreen} options={{ headerShown: false }} />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <UserProvider>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </UserProvider>
  );
}
