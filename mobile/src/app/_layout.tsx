// src/app/_layout.tsx
import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Stack, useRootNavigationState, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAuthStore } from '@/features/auth';
import { COLORS } from '@/shared/theme';

export default function RootLayout() {
    const { user, token, isHydrated, hydrate } = useAuthStore();
    const segments = useSegments();
    const router = useRouter();
    const rootNavigationState = useRootNavigationState();

    // 1. Load saved JWT session from Expo SecureStore on startup
    useEffect(() => {
        void hydrate();
    }, [hydrate]);

    // 2. Route Guard: Redirect based on auth state once navigator is mounted
    useEffect(() => {
        if (!isHydrated || !rootNavigationState?.key) return;

        const inAuthGroup = segments[0] === '(auth)';
        const isAuthenticated = Boolean(user && token);

        if (!isAuthenticated && !inAuthGroup) {
            router.replace('/(auth)/login');
        } else if (isAuthenticated && inAuthGroup) {
            router.replace('/(tabs)');
        }
    }, [isHydrated, rootNavigationState?.key, user, token, segments, router]);

    if (!isHydrated) {
        return (
            <View style={styles.splash}>
                <StatusBar style="light" />
                <ActivityIndicator size="large" color={COLORS.white} />
            </View>
        );
    }

    return (
        <SafeAreaProvider>
            <StatusBar style="light" />
            <Stack
                screenOptions={{
                    headerShown: false,
                    contentStyle: { backgroundColor: COLORS.background },
                }}
            >
                <Stack.Screen name="(auth)" />
                <Stack.Screen name="(tabs)" />
                <Stack.Screen
                    name="incident/[id]"
                    options={{
                        animation: 'slide_from_right',
                    }}
                />
            </Stack>
        </SafeAreaProvider>
    );
}

const styles = StyleSheet.create({
    splash: {
        flex: 1,
        backgroundColor: COLORS.navy,
        alignItems: 'center',
        justifyContent: 'center',
    },
});