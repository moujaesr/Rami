import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { useAuth } from '../context/AuthContext';
import LoginScreen from '../screens/LoginScreen';
import DatabaseListScreen from '../screens/DatabaseListScreen';
import AssetListScreen from '../screens/AssetListScreen';
import AssetVerifyScreen from '../screens/AssetVerifyScreen';
import ExportScreen from '../screens/ExportScreen';

export type RootStackParamList = {
  Login: undefined;
  DatabaseList: undefined;
  AssetList: { databaseId: number; databaseName: string };
  AssetVerify: { assetId: number; databaseId: number };
  Export: { databaseId: number; databaseName: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#1E88E5" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <>
            <Stack.Screen name="DatabaseList" component={DatabaseListScreen} />
            <Stack.Screen name="AssetList" component={AssetListScreen} />
            <Stack.Screen name="AssetVerify" component={AssetVerifyScreen} />
            <Stack.Screen name="Export" component={ExportScreen} />
          </>
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0D0D1A',
  },
});
