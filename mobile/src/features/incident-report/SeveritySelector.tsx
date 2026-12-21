// src/features/incident-report/SeveritySelector.tsx
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import {
    COLORS,
    RADIUS,
    SEVERITY_COLORS,
    SeverityLevel,
    SPACING,
    TYPOGRAPHY,
} from '@/shared/theme';

const SEVERITY_OPTIONS: Array<{ key: SeverityLevel; subtitle: string }> = [
    { key: 'LOW', subtitle: 'Minor / Near-miss' },
    { key: 'MEDIUM', subtitle: 'Moderate impact' },
    { key: 'HIGH', subtitle: 'Serious harm risk' },
    { key: 'CRITICAL', subtitle: 'Immediate threat' },
];

interface SeveritySelectorProps {
    value: SeverityLevel;
    onChange: (value: SeverityLevel) => void;
}

export function SeveritySelector({ value, onChange }: SeveritySelectorProps) {
    const handleSelect = (level: SeverityLevel) => {
        void Haptics.impactAsync(
            level === 'CRITICAL' || level === 'HIGH'
                ? Haptics.ImpactFeedbackStyle.Medium
                : Haptics.ImpactFeedbackStyle.Light
        );
        onChange(level);
    };

    return (
        <View style={styles.wrapper}>
            <Text style={styles.label}>Severity Level *</Text>
            <View style={styles.grid}>
                {SEVERITY_OPTIONS.map((item) => {
                    const palette = SEVERITY_COLORS[item.key];
                    const isSelected = value === item.key;

                    return (
                        <Pressable
                            key={item.key}
                            onPress={() => handleSelect(item.key)}
                            style={[
                                styles.tile,
                                {
                                    borderColor: isSelected ? palette.main : COLORS.border,
                                    backgroundColor: isSelected ? palette.bg : COLORS.card,
                                },
                            ]}
                        >
                            <View style={styles.tileTop}>
                                <View style={[styles.dot, { backgroundColor: palette.main }]} />
                                <Text
                                    style={[
                                        styles.tileTitle,
                                        { color: isSelected ? palette.text : COLORS.textPrimary },
                                    ]}
                                >
                                    {item.key}
                                </Text>
                            </View>
                            <Text style={styles.tileSub}>{item.subtitle}</Text>
                        </Pressable>
                    );
                })}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: { gap: 6 },
    label: { ...TYPOGRAPHY.caption, fontWeight: '700', color: COLORS.textPrimary },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: SPACING.sm,
    },
    tile: {
        width: '48.5%',
        minHeight: 62,
        borderWidth: 2,
        borderRadius: RADIUS.md,
        padding: SPACING.md,
        justifyContent: 'center',
        gap: 3,
    },
    tileTop: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    dot: { width: 9, height: 9, borderRadius: 5 },
    tileTitle: { ...TYPOGRAPHY.bodyBold },
    tileSub: { ...TYPOGRAPHY.micro, color: COLORS.textMuted, fontWeight: '500' },
});