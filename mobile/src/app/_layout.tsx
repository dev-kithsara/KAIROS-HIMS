// src/app/_layout.tsx
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { COLORS } from '@/shared/theme';

export default function RootLayout() {
    return (
        <SafeAreaProvider>
            <StatusBar style="light" backgroundColor={COLORS.navyDark} />
            <Stack
                screenOptions={{
                    headerShown: false,
                    contentStyle: { backgroundColor: COLORS.background },
                }}
            >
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