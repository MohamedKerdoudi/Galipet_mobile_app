/**
 * Exemple d'intégration de la carte géographique dans la navigation
 * Fichier: frontend/src/navigation/MapNavigationExample.js
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MapScreenWithHistory from '../screens/MapScreenWithHistory';
import InterventionDetailsScreen from '../screens/InterventionDetailsScreen';

const Stack = createNativeStackNavigator();

/**
 * Exemple 1: Navigation Stack dédiée pour la carte et historique
 */
export function MapNavigationStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animationEnabled: true,
        gestureEnabled: true
      }}
    >
      <Stack.Screen
        name="MapScreenWithHistory"
        component={MapScreenWithHistory}
        options={{
          cardStyle: { backgroundColor: '#fff7f1' }
        }}
      />
      
      <Stack.Screen
        name="InterventionDetails"
        component={InterventionDetailsScreen}
        options={{
          animationEnabled: true,
          presentation: 'containedModal'
        }}
      />
    </Stack.Navigator>
  );
}

/**
 * Exemple 2: Intégration dans AppNavigator principal
 * 
 * IMPORTANT: Remplacez le contenu de votre AppNavigator ou BottomTabNavigator
 * avec cet exemple
 */
export function AppNavigatorWithMap() {
  const { BottomTabNavigator } = require('./BottomTabNavigator');
  
  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
    >
      {/* Stack principal avec tabs */}
      <Stack.Screen
        name="MainTabs"
        component={BottomTabNavigator}
      />
      
      {/* Stack pour la carte (modal) */}
      <Stack.Screen
        name="MapScreenWithHistory"
        component={MapScreenWithHistory}
        options={{
          animationEnabled: true,
          presentation: 'modal'
        }}
      />
      
      {/* Détails d'intervention */}
      <Stack.Screen
        name="InterventionDetails"
        component={InterventionDetailsScreen}
        options={{
          animationEnabled: true,
          presentation: 'containedModal'
        }}
      />
    </Stack.Navigator>
  );
}

export default MapNavigationStack;

/**
 * ==================== USAGE EXEMPLES ====================
 */

/**
 * Exemple: Navigation vers la carte depuis un autre screen
 * 
 * // Dans un composant avec accès à navigation
 * const handleViewMap = () => {
 *   navigation.navigate('MapScreenWithHistory');
 * };
 */

/**
 * Exemple: Navigation vers les détails d'une intervention
 * 
 * // Dans un composant ou callback
 * const handleSelectIntervention = (bookingId) => {
 *   navigation.navigate('InterventionDetails', {
 *     bookingId: bookingId
 *   });
 * };
 */

/**
 * Exemple: Intégration dans HistoryScreen
 * 
 * import { TouchableOpacity, View, Text } from 'react-native';
 * 
 * export default function HistoryScreen({ navigation }) {
 *   const handleViewOnMap = () => {
 *     navigation.navigate('MapScreenWithHistory');
 *   };
 * 
 *   return (
 *     <View>
 *       <TouchableOpacity onPress={handleViewOnMap}>
 *         <Text>📍 Voir sur la carte</Text>
 *       </TouchableOpacity>
 *     </View>
 *   );
 * }
 */

/**
 * Exemple: Intégration dans un tab bottom navigation
 * 
 * import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
 * import MapScreenWithHistory from '../screens/MapScreenWithHistory';
 * 
 * const Tab = createBottomTabNavigator();
 * 
 * export function BottomTabNavigator() {
 *   return (
 *     <Tab.Navigator>
 *       <Tab.Screen
 *         name="Home"
 *         component={HomeScreen}
 *         options={{
 *           tabBarLabel: 'Accueil',
 *           tabBarIcon: ({ color }) => <Icon name="home" color={color} />
 *         }}
 *       />
 *       
 *       <Tab.Screen
 *         name="MapHistoryTab"
 *         component={MapNavigationStack}
 *         options={{
 *           tabBarLabel: 'Historique',
 *           tabBarIcon: ({ color }) => <Icon name="map" color={color} />,
 *           headerShown: false
 *         }}
 *       />
 *       
 *       <Tab.Screen
 *         name="Profile"
 *         component={ProfileScreen}
 *         options={{
 *           tabBarLabel: 'Profil',
 *           tabBarIcon: ({ color }) => <Icon name="user" color={color} />
 *         }}
 *       />
 *     </Tab.Navigator>
 *   );
 * }
 */
