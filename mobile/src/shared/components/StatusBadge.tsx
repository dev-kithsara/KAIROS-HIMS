// src/shared/components/StatusBadge.tsx
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
    IncidentStatusType,
    RADIUS,
    SEVERITY_COLORS,
    SeverityLevel,
    SPACING,
    STATUS_COLORS,
    TYPOGRAPHY,
} from '@/shared/theme';

export function StatusBadge({ status }: { status: IncidentStatusType }) {
    const palette = STATUS_COLORS[status];
    return (
        <View style={[styles.pill, { backgroundColor: palette.bg }]}>
            <Text style={[styles.text, { color: palette.text }]}>
                {status.replace(/_/g, ' ')}
            </Text>
        </View>
    );
}

export function SeverityBadge({ severity }: { severity: SeverityLevel }) {
    const palette = SEVERITY_COLORS[severity];
    return (
        <View style={[styles.pill, { backgroundColor: palette.bg }]}>
            <View style={[styles.dot, { backgroundColor: palette.main }]} />
            <Text style={[styles.text, { color: palette.text }]}>{severity}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    pill: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        gap: 5,
        paddingHorizontal: SPACING.sm + 2,
        paddingVertical: 4,
        borderRadius: RADIUS.pill,
    },
    dot: {
        width: 7,
        height: 7,
        borderRadius: 4,
    },
    text: {
        ...TYPOGRAPHY.micro,
    },
});