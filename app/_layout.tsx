import Head from 'expo-router/head';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { AppProvider, useApp } from '@/context/AppContext';

function RootStack() {
  const { t } = useApp();
  return (
    <>
      <Head>
        <title>Amador</title>
      </Head>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerTitleStyle: { fontWeight: '700' },
          headerBackTitle: t.cancel,
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="product/[id]" options={{ title: t.productDetail }} />
        <Stack.Screen name="product/new" options={{ title: t.addProduct }} />
        <Stack.Screen
          name="admin"
          options={{ title: t.login, presentation: 'modal' }}
        />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <AppProvider>
      <RootStack />
    </AppProvider>
  );
}
