import React from 'react';
import { PreferencesProvider } from './src/context/Preferences';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import { MarketplaceProvider } from './src/context/MarketplaceContext';
import { AppNavigator } from './src/navigation/AppNavigator';

function App() {
  return (
    <SafeAreaProvider>
      <PreferencesProvider>
        <AuthProvider>
          <MarketplaceProvider>
            <AppNavigator />
          </MarketplaceProvider>
        </AuthProvider>
      </PreferencesProvider>
    </SafeAreaProvider>
  );
}

export default App;
