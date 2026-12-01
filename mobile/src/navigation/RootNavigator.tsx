import React from 'react';
import { View } from 'react-native';
import {
  LinkingOptions,
  NavigationContainer,
  getStateFromPath as defaultGetStateFromPath,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { PulseLoader } from '../components/motion';
import { useAuth } from '../context/AuthContext';
import type {
  AppStackParamList,
  AuthStackParamList,
  MainTabParamList,
} from './types';
import { colors } from '../theme';

import { WelcomeScreen } from '../screens/WelcomeScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { ExploreScreen } from '../screens/ExploreScreen';
import { PortfolioScreen } from '../screens/PortfolioScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { PropertyDetailScreen } from '../screens/PropertyDetailScreen';
import { ListPropertyScreen } from '../screens/ListPropertyScreen';
import { PaymentResultScreen } from '../screens/PaymentResultScreen';
import { SellHoldingScreen } from '../screens/SellHoldingScreen';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const AppStack = createNativeStackNavigator<AppStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function AuthNavigator() {
  return (
    <AuthStack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'fade_from_bottom',
        contentStyle: { backgroundColor: colors.cream },
      }}
    >
      <AuthStack.Screen name="Welcome" component={WelcomeScreen} />
      <AuthStack.Screen
        name="Login"
        component={LoginScreen}
        options={{
          headerShown: true,
          title: 'Log in',
          headerTintColor: colors.forest,
          headerStyle: { backgroundColor: colors.cream },
          animation: 'slide_from_right',
        }}
      />
      <AuthStack.Screen
        name="Register"
        component={RegisterScreen}
        options={{
          headerShown: true,
          title: 'Sign up',
          headerTintColor: colors.forest,
          headerStyle: { backgroundColor: colors.cream },
          animation: 'slide_from_right',
        }}
      />
    </AuthStack.Navigator>
  );
}

function TabIcon({
  name,
  color,
  size,
}: {
  name: keyof typeof Ionicons.glyphMap;
  color: string;
  size: number;
}) {
  return <Ionicons name={name} size={size} color={color} />;
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        animation: 'shift',
        tabBarActiveTintColor: colors.forest,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.cream,
          borderTopColor: colors.border,
          height: 64,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        tabBarIcon: ({ color, size }) => {
          const map: Record<
            keyof MainTabParamList,
            keyof typeof Ionicons.glyphMap
          > = {
            Home: 'home-outline',
            Explore: 'search-outline',
            Portfolio: 'pie-chart-outline',
            Profile: 'person-outline',
          };
          return <TabIcon name={map[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Explore" component={ExploreScreen} />
      <Tab.Screen name="Portfolio" component={PortfolioScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function AppNavigator() {
  return (
    <AppStack.Navigator
      screenOptions={{
        headerTintColor: colors.forest,
        headerStyle: { backgroundColor: colors.cream },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.cream },
        animation: 'slide_from_right',
        animationDuration: 320,
      }}
    >
      <AppStack.Screen
        name="MainTabs"
        component={MainTabs}
        options={{ headerShown: false }}
      />
      <AppStack.Screen
        name="PropertyDetail"
        component={PropertyDetailScreen}
        options={{ title: 'Property' }}
      />
      <AppStack.Screen
        name="ListProperty"
        component={ListPropertyScreen}
        options={{ title: 'Request listing' }}
      />
      <AppStack.Screen
        name="PaymentResult"
        component={PaymentResultScreen}
        options={{ title: 'Payment', headerBackVisible: false }}
      />
      <AppStack.Screen
        name="SellHolding"
        component={SellHoldingScreen}
        options={{ title: 'Sell holding' }}
      />
    </AppStack.Navigator>
  );
}

const linking: LinkingOptions<AppStackParamList> = {
  prefixes: [Linking.createURL('/'), 'propertystock://'],
  config: {
    screens: {
      PaymentResult: 'payment-return',
      MainTabs: {
        screens: {
          Home: 'home',
          Explore: 'explore',
          Portfolio: 'portfolio',
          Profile: 'profile',
        },
      },
      PropertyDetail: 'property/:propertyId',
      ListProperty: 'list-property',
      SellHolding: 'sell/:investmentId',
    },
  },
  getStateFromPath(path, options) {
    // Cashfree returns: payment-return?order_id=...
    if (path.includes('payment-return')) {
      const parsed = Linking.parse(
        path.startsWith('propertystock:') ? path : `propertystock://${path}`,
      );
      const orderId =
        (parsed.queryParams?.order_id as string | undefined) ||
        (parsed.queryParams?.orderId as string | undefined);
      return {
        routes: [
          { name: 'MainTabs' },
          {
            name: 'PaymentResult',
            params: {
              status: 'pending',
              orderId,
              autoVerify: Boolean(orderId),
              message: orderId
                ? 'Returned from payment. Verifying…'
                : 'No order id found in return URL.',
            },
          },
        ],
      };
    }
    return defaultGetStateFromPath(path, options);
  },
};

export function RootNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.cream }}>
        <PulseLoader label="Loading PropertyStock…" />
      </View>
    );
  }

  return (
    <NavigationContainer linking={user ? linking : undefined}>
      {user ? <AppNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}
