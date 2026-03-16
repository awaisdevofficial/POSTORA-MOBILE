import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { AdminProvider, useAdmin } from './src/context/AdminContext';
import RoleScreen from './src/screens/RoleScreen';
import UserLoginScreen from './src/screens/UserLoginScreen';
import AdminLoginScreen from './src/screens/AdminLoginScreen';
import UserDashboardScreen from './src/screens/UserDashboardScreen';
import UserInvoicesScreen from './src/screens/UserInvoicesScreen';
import UserSettingsScreen from './src/screens/UserSettingsScreen';
import AdminDashboardScreen from './src/screens/AdminDashboardScreen';
import AdminUsersScreen from './src/screens/AdminUsersScreen';
import AdminInvoicesScreen from './src/screens/AdminInvoicesScreen';
import AdminLogsScreen from './src/screens/AdminLogsScreen';
import AdminFeatureFlagsScreen from './src/screens/AdminFeatureFlagsScreen';

const Stack = createNativeStackNavigator();
const UserTabs = createBottomTabNavigator();
const AdminTabs = createBottomTabNavigator();

function UserTabNavigator() {
  return (
    <UserTabs.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#6366F1',
        tabBarInactiveTintColor: '#6B7098',
        headerStyle: { backgroundColor: '#F6F8FC' },
        headerTitleStyle: { color: '#10153E', fontWeight: '600' },
      }}
    >
      <UserTabs.Screen name="Dashboard" component={UserDashboardScreen} />
      <UserTabs.Screen name="Invoices" component={UserInvoicesScreen} />
      <UserTabs.Screen name="Settings" component={UserSettingsScreen} />
    </UserTabs.Navigator>
  );
}

function AdminTabNavigator() {
  return (
    <AdminTabs.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#6366F1',
        tabBarInactiveTintColor: '#6B7098',
        headerStyle: { backgroundColor: '#F6F8FC' },
        headerTitleStyle: { color: '#10153E', fontWeight: '600' },
      }}
    >
      <AdminTabs.Screen name="Dashboard" component={AdminDashboardScreen} />
      <AdminTabs.Screen name="Users" component={AdminUsersScreen} />
      <AdminTabs.Screen name="Invoices" component={AdminInvoicesScreen} />
      <AdminTabs.Screen name="Logs" component={AdminLogsScreen} />
      <AdminTabs.Screen name="Flags" component={AdminFeatureFlagsScreen} />
    </AdminTabs.Navigator>
  );
}

function RootWithStack() {
  const { token, isLoading: authLoading } = useAuth();
  const { admin, isLoading: adminLoading } = useAdmin();

  if (authLoading || adminLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#6366F1" />
        <Text style={styles.loadingText}>Loading…</Text>
      </View>
    );
  }

  if (token) return <UserTabNavigator />;
  if (admin) return <AdminTabNavigator />;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Role">
      <Stack.Screen name="Role">
        {({ navigation }) => (
          <RoleScreen
            onUser={() => navigation.navigate('UserLogin')}
            onAdmin={() => navigation.navigate('AdminLogin')}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="UserLogin">
        {({ navigation }) => <UserLoginScreen onBack={() => navigation.goBack()} />}
      </Stack.Screen>
      <Stack.Screen name="AdminLogin">
        {({ navigation }) => <AdminLoginScreen onBack={() => navigation.goBack()} />}
      </Stack.Screen>
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F6F8FC' },
  loadingText: { marginTop: 12, fontSize: 16, color: '#6B7098' },
});

export default function App() {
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
