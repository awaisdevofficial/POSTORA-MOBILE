import React, { useEffect, useRef } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, ActivityIndicator, StyleSheet, Animated } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from '@expo-google-fonts/manrope/useFonts';
import { Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold } from '@expo-google-fonts/manrope';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { AdminProvider, useAdmin } from './src/context/AdminContext';
import PostoraIcon from './src/components/PostoraIcon';
import { colors, fonts } from './src/theme';

import LandingScreen from './src/screens/LandingScreen';
import UserLoginScreen from './src/screens/UserLoginScreen';
import SignupScreen from './src/screens/SignupScreen';
import AdminLoginScreen from './src/screens/AdminLoginScreen';
import ForgotPasswordScreen from './src/screens/ForgotPasswordScreen';
import ResetPasswordScreen from './src/screens/ResetPasswordScreen';
import PricingScreen from './src/screens/PricingScreen';
import TermsScreen from './src/screens/TermsScreen';
import PrivacyScreen from './src/screens/PrivacyScreen';
import RefundScreen from './src/screens/RefundScreen';

import UserDashboardScreen from './src/screens/UserDashboardScreen';
import UserInvoicesScreen from './src/screens/UserInvoicesScreen';
import InvoiceHtmlScreen from './src/screens/InvoiceHtmlScreen';
import UserSettingsScreen from './src/screens/UserSettingsScreen';
import PostsActivityScreen from './src/screens/PostsActivityScreen';
import CommentsActivityScreen from './src/screens/CommentsActivityScreen';
import AutomationScreen from './src/screens/AutomationScreen';
import SetPasswordScreen from './src/screens/SetPasswordScreen';
import ChangePasswordScreen from './src/screens/ChangePasswordScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import PendingScreen from './src/screens/PendingScreen';
import BannedScreen from './src/screens/BannedScreen';
import ExpiredScreen from './src/screens/ExpiredScreen';

import AdminDashboardScreen from './src/screens/AdminDashboardScreen';
import AdminUsersScreen from './src/screens/AdminUsersScreen';
import AdminInvoicesScreen from './src/screens/AdminInvoicesScreen';
import AdminLogsScreen from './src/screens/AdminLogsScreen';
import AdminFeatureFlagsScreen from './src/screens/AdminFeatureFlagsScreen';

const Stack = createNativeStackNavigator();
const UserTabs = createBottomTabNavigator();
const AdminTabs = createBottomTabNavigator();

const tabScreenOptions = {
  tabBarActiveTintColor: colors.primary,
  tabBarInactiveTintColor: colors.textSecondary,
  tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
  headerStyle: { backgroundColor: colors.background },
  headerTitleStyle: { color: colors.textPrimary, fontFamily: fonts.semiBold, fontSize: 18 },
};

function UserTabNavigator() {
  return (
    <UserTabs.Navigator screenOptions={tabScreenOptions}>
      <UserTabs.Screen name="Home" component={UserDashboardScreen} options={{ title: 'Home' }} />
      <UserTabs.Screen name="Posts" component={PostsActivityScreen} options={{ title: 'Posts' }} />
      <UserTabs.Screen name="Comments" component={CommentsActivityScreen} options={{ title: 'Comments' }} />
      <UserTabs.Screen name="Automation" component={AutomationScreen} options={{ title: 'Automation' }} />
      <UserTabs.Screen name="Invoices" component={UserInvoicesScreen} options={{ title: 'Invoices' }} />
      <UserTabs.Screen name="Settings" component={UserSettingsScreen} options={{ title: 'Settings' }} />
    </UserTabs.Navigator>
  );
}

function AdminTabNavigator() {
  return (
    <AdminTabs.Navigator screenOptions={tabScreenOptions}>
      <AdminTabs.Screen name="Dashboard" component={AdminDashboardScreen} />
      <AdminTabs.Screen name="Users" component={AdminUsersScreen} />
      <AdminTabs.Screen name="Invoices" component={AdminInvoicesScreen} />
      <AdminTabs.Screen name="Logs" component={AdminLogsScreen} />
      <AdminTabs.Screen name="Flags" component={AdminFeatureFlagsScreen} />
    </AdminTabs.Navigator>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Landing">
      <Stack.Screen name="Landing">
        {({ navigation }) => (
          <LandingScreen
            onUserLogin={() => navigation.navigate('UserLogin')}
            onSignup={() => navigation.navigate('Signup')}
            onAdminLogin={() => navigation.navigate('AdminLogin')}
            onPricing={() => navigation.navigate('Pricing')}
            onTerms={() => navigation.navigate('Terms')}
            onPrivacy={() => navigation.navigate('Privacy')}
            onRefund={() => navigation.navigate('Refund')}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="Signup">
        {({ navigation }) => <SignupScreen onBack={() => navigation.goBack()} />}
      </Stack.Screen>
      <Stack.Screen name="UserLogin">
        {({ navigation }) => (
          <UserLoginScreen
            onBack={() => navigation.goBack()}
            onForgotPassword={() => navigation.navigate('ForgotPassword')}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="AdminLogin">
        {({ navigation }) => <AdminLoginScreen onBack={() => navigation.goBack()} />}
      </Stack.Screen>
      <Stack.Screen name="ForgotPassword">
        {({ navigation }) => <ForgotPasswordScreen onBack={() => navigation.goBack()} />}
      </Stack.Screen>
      <Stack.Screen name="ResetPassword">
        {({ navigation }) => <ResetPasswordScreen onBack={() => navigation.goBack()} />}
      </Stack.Screen>
      <Stack.Screen name="Pricing">
        {({ navigation }) => <PricingScreen onBack={() => navigation.goBack()} />}
      </Stack.Screen>
      <Stack.Screen name="Terms">
        {({ navigation }) => <TermsScreen onBack={() => navigation.goBack()} />}
      </Stack.Screen>
      <Stack.Screen name="Privacy">
        {({ navigation }) => <PrivacyScreen onBack={() => navigation.goBack()} />}
      </Stack.Screen>
      <Stack.Screen name="Refund">
        {({ navigation }) => <RefundScreen onBack={() => navigation.goBack()} />}
      </Stack.Screen>
    </Stack.Navigator>
  );
}

function UserStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="UserTabs" component={UserTabNavigator} />
      <Stack.Screen name="SetPassword">
        {({ navigation }) => <SetPasswordScreen onBack={() => navigation.goBack()} />}
      </Stack.Screen>
      <Stack.Screen name="ChangePassword">
        {({ navigation }) => <ChangePasswordScreen onBack={() => navigation.goBack()} />}
      </Stack.Screen>
      <Stack.Screen name="InvoiceHtml" component={InvoiceHtmlScreen} />
      <Stack.Screen name="Onboarding">
        {({ navigation }) => <OnboardingScreen onBack={() => navigation.goBack()} />}
      </Stack.Screen>
      <Stack.Screen name="Pending">
        {({ navigation }) => <PendingScreen onBack={() => navigation.goBack()} />}
      </Stack.Screen>
      <Stack.Screen name="Banned">
        {({ navigation }) => <BannedScreen onBack={() => navigation.goBack()} />}
      </Stack.Screen>
      <Stack.Screen name="Expired">
        {({ navigation }) => <ExpiredScreen onBack={() => navigation.goBack()} />}
      </Stack.Screen>
    </Stack.Navigator>
  );
}

function LoadingScreen() {
  const pulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.85, duration: 600, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 600, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <View style={styles.loading}>
      <PostoraIcon size={72} style={styles.loadingLogo} />
      <Animated.View style={[styles.loadingBox, { opacity: pulse }]}>
        <ActivityIndicator size="large" color={colors.white} />
      </Animated.View>
      <Text style={styles.loadingText}>Loading…</Text>
    </View>
  );
}

function RootWithStack() {
  const { token, isLoading: authLoading } = useAuth();
  const { admin, isLoading: adminLoading } = useAdmin();

  if (authLoading || adminLoading) {
    return <LoadingScreen />;
  }

  if (token) return <UserStack />;
  if (admin) return <AdminTabNavigator />;

  return <AuthStack />;
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  loadingLogo: { marginBottom: 24, alignSelf: 'center' },
  loadingBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
  },
});

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
  });

  // Show app when fonts are loaded, or when font loading failed (use system font), or after 4s timeout
  const [fontTimeout, setFontTimeout] = React.useState(false);
  React.useEffect(() => {
    const t = setTimeout(() => setFontTimeout(true), 4000);
    return () => clearTimeout(t);
  }, []);

  const ready = fontsLoaded || fontError || fontTimeout;
  if (!ready) {
    return (
      <SafeAreaProvider>
        <View style={[styles.loading, { backgroundColor: colors.background, flex: 1 }]}>
          <Animated.View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={colors.white} />
          </Animated.View>
          <Text style={styles.loadingText}>Loading…</Text>
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <AdminProvider>
          <NavigationContainer>
            <RootWithStack />
          </NavigationContainer>
        </AdminProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
