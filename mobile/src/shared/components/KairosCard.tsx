// src/shared/components/KairosCard.tsx
import React from 'react';
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { COLORS, RADIUS, SPACING } from '@/shared/theme';

interface KairosCardProps {
    children: React.ReactNode;
    accentColor?: string;
    onPress?: () => void;
    style?: StyleProp<ViewStyle>;
}

export function KairosCard({
                               children,
                               accentColor,
                               onPress,
                               style,
                           }: KairosCardProps) {
    const accentStyle: ViewStyle | undefined = accentColor
        ? { borderLeftWidth: 4, borderLeftColor: accentColor }
        : undefined;

    if (onPress) {
        return (
            <Pressable
                onPress={onPress}
                style={({ pressed }) => [
                    styles.card,
                    accentStyle,
                    pressed && styles.pressed,
                    style,
                ]}
            >
                {children}
            </Pressable>
        );
    }

    return <View style={[styles.card, accentStyle, style]}>{children}</View>;
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: COLORS.card,
        borderRadius: RADIUS.lg,
        padding: SPACING.lg,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    pressed: {
        opacity: 0.9,
        backgroundColor: COLORS.surface,
    },
});