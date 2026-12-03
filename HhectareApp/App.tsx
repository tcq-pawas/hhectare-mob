import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import { MarketplaceProvider } from './src/context/MarketplaceContext';
import { AppNavigator } from './src/navigation/AppNavigator';

function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <MarketplaceProvider>
          <StatusBar barStyle="dark-content" />
          <AppNavigator />
        </MarketplaceProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

export default App;
