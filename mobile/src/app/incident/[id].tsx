// src/app/incident/[id].tsx
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { COLORS, SPACING, TYPOGRAPHY } from '@/shared/theme';

export default function IncidentDetailPlaceholder() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <View style={styles.header}>
                <Pressable onPress={() => router.back()} style={styles.backBtn}>
                    <ArrowLeft color={COLORS.white} size={22} />
                </Pressable>
                <Text style={styles.headerTitle}>Incident #{id}</Text>
            </View>
            <View style={styles.body}>
                <Text style={styles.title}>Report Details & Revision View</Text>
                <Text style={styles.subtitle}>
                    Full incident timeline, manager rationale, and one-tap resubmission will be built in
                    Part 6.
                </Text>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: COLORS.navy },
    header: {
        backgroundColor: COLORS.navy,
        padding: SPACING.lg,
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
    },
    backBtn: { padding: 4 },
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