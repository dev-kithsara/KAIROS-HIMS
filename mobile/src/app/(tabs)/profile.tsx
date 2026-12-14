// src/app/(tabs)/profile.tsx
import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BadgeCheck, Building2, LogOut, Mail, Server } from 'lucide-react-native';
import { KairosButton, KairosCard } from '@/shared/components';
import { useAuthStore } from '@/features/auth';
import { API_BASE_URL } from '@/shared/api/config';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/shared/theme';

function getInitials(name?: string): string {
    if (!name) return 'KS';
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

export default function ProfileScreen() {
    const { user, logout } = useAuthStore();

    const handleLogoutPress = () => {
        Alert.alert(
            'Sign Out',
            'Are you sure you want to sign out of KAIROS Mobile?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Sign Out',
                    style: 'destructive',
                    onPress: () => {
                        void logout();
                    },
                },
            ]
        );
    };

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Profile & Account</Text>
            </View>

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                {/* Identity Card */}
                <KairosCard style={styles.identityCard}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{getInitials(user?.name)}</Text>
                    </View>
                    <View style={styles.identityInfo}>
                        <Text style={styles.userName}>{user?.name ?? 'Hospital Staff'}</Text>
                        <View style={styles.rolePill}>
                            <BadgeCheck size={13} color={COLORS.success} />
                            <Text style={styles.rolePillText}>{user?.role ?? 'STAFF'}</Text>
                        </View>
                    </View>
                </KairosCard>

                {/* Account Metadata */}
                <KairosCard style={styles.detailsCard}>
                    <Text style={styles.sectionHeading}>Staff Details</Text>

                    <View style={styles.infoRow}>
                        <Mail size={16} color={COLORS.textMuted} />
                        <View style={styles.infoTextWrap}>
                            <Text style={styles.infoLabel}>Email Address</Text>
                            <Text style={styles.infoValue}>{user?.email ?? '—'}</Text>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.infoRow}>
                        <Building2 size={16} color={COLORS.textMuted} />
                        <View style={styles.infoTextWrap}>
                            <Text style={styles.infoLabel}>Department ID</Text>
                            <Text style={styles.infoValue}>Department #{user?.departmentId ?? '—'}</Text>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.infoRow}>
                        <Server size={16} color={COLORS.textMuted} />
                        <View style={styles.infoTextWrap}>
                            <Text style={styles.infoLabel}>Connected Backend</Text>
                            <Text style={styles.infoValue} numberOfLines={1}>
                                {API_BASE_URL}
                            </Text>
                        </View>
                    </View>
                </KairosCard>

                <KairosButton
                    label="Sign Out"
                    variant="danger"
                    onPress={handleLogoutPress}
                    leftIcon={<LogOut size={18} color={COLORS.white} />}
                />

                <Text style={styles.versionText}>KAIROS HIMS Mobile • v1.0.0</Text>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: COLORS.navy },
    header: {
        backgroundColor: COLORS.navy,
        paddingHorizontal: SPACING.lg,
        paddingVertical: SPACING.lg,
    },
    headerTitle: { ...TYPOGRAPHY.h2, color: COLORS.white },
    scroll: { flex: 1, backgroundColor: COLORS.background },
    content: { padding: SPACING.lg, gap: SPACING.md },
    identityCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
    },
    avatar: {
        width: 56,
        height: 56,
        borderRadius: RADIUS.pill,
        backgroundColor: COLORS.navy,
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarText: { ...TYPOGRAPHY.h2, color: COLORS.white },
    identityInfo: { flex: 1, gap: 6 },
    userName: { ...TYPOGRAPHY.h3, color: COLORS.textPrimary },
    rolePill: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        gap: 5,
        backgroundColor: COLORS.successSoft,
        paddingHorizontal: SPACING.sm + 2,
        paddingVertical: 3,
        borderRadius: RADIUS.pill,
    },
    rolePillText: { ...TYPOGRAPHY.micro, color: '#065F46' },
    detailsCard: { gap: SPACING.md },
    sectionHeading: { ...TYPOGRAPHY.h3, color: COLORS.textPrimary },
    infoRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
    infoTextWrap: { flex: 1, gap: 2 },
    infoLabel: { ...TYPOGRAPHY.micro, color: COLORS.textMuted },
    infoValue: { ...TYPOGRAPHY.bodyBold, color: COLORS.textPrimary },
    divider: { height: 1, backgroundColor: COLORS.border },
    versionText: {
        ...TYPOGRAPHY.caption,
        color: COLORS.textFaint,
        textAlign: 'center',
        marginTop: SPACING.sm,
    },
});