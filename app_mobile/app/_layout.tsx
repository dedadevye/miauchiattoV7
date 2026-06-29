import {
  Lato_400Regular,
  Lato_700Bold,
} from '@expo-google-fonts/lato';
import {
  PlayfairDisplay_400Regular,
  PlayfairDisplay_700Bold,
} from '@expo-google-fonts/playfair-display';
import { ThemeProvider as NavigationThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import 'react-native-reanimated';

import { SplashIntro } from '@/components';
import { buildNavigationTheme } from '@/constants/navigation-theme';
import { AppProviders } from '@/contexts/AppProviders';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { isLoading: authLoading } = useAuth();
  const { isReady: themeReady, mode, isDark } = useTheme();
  const [showSplash, setShowSplash] = useState(true);

  const navigationTheme = useMemo(() => buildNavigationTheme(mode), [mode]);

  useEffect(() => {
    if (!authLoading && themeReady) {
      SplashScreen.hideAsync();
    }
  }, [authLoading, themeReady]);

  if (authLoading || !themeReady) {
    return null;
  }

  if (showSplash) {
    return <SplashIntro onFinish={() => setShowSplash(false)} />;
  }

  return (
    <>
      <NavigationThemeProvider value={navigationTheme}>
        <Stack
          screenOptions={{
            headerShown: false,
            animation: 'fade',
            contentStyle: { backgroundColor: navigationTheme.colors.background },
          }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="cardapio" />
          <Stack.Screen name="adocao" />
          <Stack.Screen name="contato" />
          <Stack.Screen name="login" />
          <Stack.Screen name="gato/[id]" />
          <Stack.Screen name="cadastro-produto" />
          <Stack.Screen name="cadastro-gato" />
        </Stack>
      </NavigationThemeProvider>
      <StatusBar style={isDark ? 'light' : 'dark'} />
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    PlayfairDisplay_400Regular,
    PlayfairDisplay_700Bold,
    Lato_400Regular,
    Lato_700Bold,
  });

  useEffect(() => {
    if (fontError) {
      throw fontError;
    }
  }, [fontError]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <AppProviders>
      <RootNavigator />
    </AppProviders>
  );
}
