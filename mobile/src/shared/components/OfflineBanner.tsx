// src/shared/components/OfflineBanner.tsx
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { WifiOff } from 'lucide-react-native';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/shared/theme';

interface OfflineBannerProps {
    isOffline: boolean;
    pendingCount?: number;
}

export function OfflineBanner({
                                  isOffline,
                                  pendingCount = 0,
                              }: OfflineBannerProps) {
    if (!isOffline) return null;

    return (
        <View style={styles.container}>
            <View style={styles.leftRow}>
                <WifiOff size={15} color={COLORS.warningText} />
                <Text style={styles.message} numberOfLines={1}>
                    Offline Mode — Data will sync automatically
                </Text>
            </View>
            {pendingCount > 0 && (
                <View style={styles.countPill}>
                    <Text style={styles.countText}>{pendingCount} queued</Text>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: COLORS.warningSoft,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.warning,
        paddingHorizontal: SPACING.lg,
        paddingVertical: SPACING.sm + 2,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: SPACING.sm,
    },
    leftRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
        flex: 1,
    },
    message: {
        ...TYPOGRAPHY.caption,
        fontWeight: '600',
        color: COLORS.warningText,
        flex: 1,
    },
    countPill: {
        backgroundColor: COLORS.warning,
        paddingHorizontal: SPACING.sm,
        paddingVertical: 2,
        borderRadius: RADIUS.pill,
    },
    countText: {
        ...TYPOGRAPHY.micro,
        color: COLORS.white,
    },
});