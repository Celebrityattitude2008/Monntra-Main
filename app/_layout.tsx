import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import * as SplashScreen from 'expo-splash-screen';
import { AuthProvider } from '@/context/AuthContext';
import { TransactionProvider } from '@/context/TransactionContext';
import { Toast } from '@/components/Toast';
import { createContext, useContext } from 'react';

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

interface ToastContextType {
  showToast: (msg: string) => void;
}
export const ToastContext = createContext<ToastContextType>({ showToast: () => {} });
export function useToast() { return useContext(ToastContext); }

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });
  const [toast, setToast] = useState({ msg: '', visible: false });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  function showToast(msg: string) {
    setToast({ msg, visible: true });
    setTimeout(() => setToast((t) => ({ ...t, visible: false })), 3000);
  }

  if (!fontsLoaded && !fontError) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <KeyboardProvider>
            <AuthProvider>
              <TransactionProvider>
                <ToastContext.Provider value={{ showToast }}>
                  <StatusBar style="light" />
                  <Stack screenOptions={{ headerShown: false }}>
                    <Stack.Screen name="index" />
                    <Stack.Screen name="onboarding" />
                    <Stack.Screen name="login" />
                    <Stack.Screen name="register" />
                    <Stack.Screen name="(tabs)" />
                    <Stack.Screen
                      name="settings"
                      options={{
                        headerShown: true,
                        headerTitle: 'Settings',
                        headerStyle: { backgroundColor: '#060d1c' },
                        headerTintColor: '#ffffff',
                        headerShadowVisible: false,
                        presentation: 'card',
                      }}
                    />
                    <Stack.Screen
                      name="privacy"
                      options={{
                        headerShown: true,
                        headerTitle: 'Privacy & Security',
                        headerStyle: { backgroundColor: '#060d1c' },
                        headerTintColor: '#ffffff',
                        headerShadowVisible: false,
                        presentation: 'card',
                      }}
                    />
                  </Stack>
                  <Toast message={toast.msg} visible={toast.visible} />
                </ToastContext.Provider>
              </TransactionProvider>
            </AuthProvider>
          </KeyboardProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
