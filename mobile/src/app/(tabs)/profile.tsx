// src/app/(tabs)/profile.tsx
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING, TYPOGRAPHY } from '@/shared/theme';

export default function ProfilePlaceholder() {
    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Profile & Settings</Text>
            </View>
            <View style={styles.body}>
                <Text style={styles.title}>Coming in Part 3</Text>
                <Text style={styles.subtitle}>
                    Authenticated staff details, Biometric Unlock toggle, and Logout control.
                </Text>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: COLORS.navy },
    header: { backgroundColor: COLORS.navy, padding: SPACING.lg },
    headerTitle: { ...TYPOGRAPHY.h2, color: COLORS.white },
    body: {
        flex: 1,
        backgroundColor: COLORS.background,
        padding: SPACING.xl,
        justifyContent: 'center',
        alignItems: 'center',
        gap: SPACING.sm,
    },
    title: { ...TYPOGRAPHY.h2, color: COLORS.textPrimary },
    subtitle: { ...TYPOGRAPHY.body, color: COLORS.textMuted, textAlign: 'center' },
});