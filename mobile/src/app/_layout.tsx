// src/app/_layout.tsx
import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Stack, useRootNavigationState, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from '@/features/auth';
import { queryClient } from '@/shared/api/queryClient';
import { COLORS } from '@/shared/theme';

export default function RootLayout() {
    const { user, token, isHydrated, hydrate } = useAuthStore();
    const segments = useSegments();
    const router = useRouter();
    const rootNavigationState = useRootNavigationState();

    useEffect(() => {
        void hydrate();
    }, [hydrate]);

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
        <QueryClientProvider client={queryClient}>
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
        </QueryClientProvider>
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