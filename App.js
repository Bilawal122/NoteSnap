import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import HomeScreen from './screens/HomeScreen';
import AIScreen from './screens/AIScreen';
import StudyScreen from './screens/StudyScreen';
import FlashcardScreen from './screens/FlashcardScreen';
import ProfileScreen from './screens/ProfileScreen';
import UploadModal from './components/UploadModal';
import { COLORS, GRADIENTS } from './constants/theme';
import { FlashcardsProvider } from './contexts/FlashcardsContext';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Dummy screen for the center button (not used directly)
function PlaceholderScreen() {
  return <View />;
}

// Study Stack Navigator
function StudyStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="StudyMain" component={StudyScreen} />
      <Stack.Screen name="Flashcard" component={FlashcardScreen} />
    </Stack.Navigator>
  );
}

// Custom tab bar button component
function CustomTabBarButton({ children, onPress }) {
  return (
    <TouchableOpacity
      style={styles.addButtonContainer}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={GRADIENTS.primary}
        style={styles.addButton}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {children}
      </LinearGradient>
    </TouchableOpacity>
  );
}

export default function App() {
  const [uploadModalVisible, setUploadModalVisible] = useState(false);

  return (
    <FlashcardsProvider>
      <NavigationContainer>
      <StatusBar style="light" />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarStyle: styles.tabBar,
          tabBarActiveTintColor: COLORS.primary,
          tabBarInactiveTintColor: COLORS.textSecondary,
          tabBarShowLabel: true,
          tabBarLabelStyle: styles.tabBarLabel,
          tabBarIcon: ({ focused, color, size }) => {
            let iconName;

            if (route.name === 'Home') {
              iconName = focused ? 'home' : 'home-outline';
            } else if (route.name === 'AI') {
              iconName = focused ? 'sparkles' : 'sparkles-outline';
            } else if (route.name === 'Add') {
              iconName = 'add';
            } else if (route.name === 'Study') {
              iconName = focused ? 'book' : 'book-outline';
            } else if (route.name === 'Profile') {
              iconName = focused ? 'person' : 'person-outline';
            }

            // Special styling for center button
            if (route.name === 'Add') {
              return <Ionicons name={iconName} size={28} color={COLORS.text} />;
            }

            return <Ionicons name={iconName} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen 
          name="Home" 
          component={HomeScreen}
          options={{
            tabBarLabel: 'Home',
          }}
        />
        <Tab.Screen 
          name="AI" 
          component={AIScreen}
          options={{
            tabBarLabel: 'AI',
          }}
        />
        <Tab.Screen
          name="Add"
          component={PlaceholderScreen}
          options={{
            tabBarLabel: '',
            tabBarButton: (props) => (
              <CustomTabBarButton
                {...props}
                onPress={() => setUploadModalVisible(true)}
              />
            ),
          }}
        />
        <Tab.Screen 
          name="Study" 
          component={StudyStack}
          options={{
            tabBarLabel: 'Study',
          }}
        />
        <Tab.Screen 
          name="Profile" 
          component={ProfileScreen}
          options={{
            tabBarLabel: 'Profile',
          }}
        />
      </Tab.Navigator>

      <UploadModal
        visible={uploadModalVisible}
        onClose={() => setUploadModalVisible(false)}
      />
      </NavigationContainer>
    </FlashcardsProvider>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: COLORS.cardBackground,
    borderTopWidth: 1,
    borderTopColor: COLORS.primary + '20',
    height: 85,
    paddingBottom: 8,
    paddingTop: 8,
  },
  tabBarLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  addButtonContainer: {
    top: -20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },
});
