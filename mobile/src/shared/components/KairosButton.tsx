// src/shared/components/KairosButton.tsx
import React from 'react';
import {
    ActivityIndicator,
    Pressable,
    StyleProp,
    StyleSheet,
    Text,
    ViewStyle,
} from 'react-native';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/shared/theme';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'warning' | 'danger';

interface KairosButtonProps {
    label: string;
    onPress: () => void;
    variant?: ButtonVariant;
    loading?: boolean;
    disabled?: boolean;
    leftIcon?: React.ReactNode;
    style?: StyleProp<ViewStyle>;
}

const VARIANT_STYLES: Record<
    ButtonVariant,
    { bg: string; text: string; border?: string }
> = {
    primary: { bg: COLORS.navy, text: COLORS.white },
    secondary: { bg: COLORS.royal, text: COLORS.white },
    outline: { bg: COLORS.card, text: COLORS.navy, border: COLORS.borderDark },
    warning: { bg: COLORS.warning, text: COLORS.white },
    danger: { bg: COLORS.danger, text: COLORS.white },
};

export function KairosButton({
                                 label,
                                 onPress,
                                 variant = 'primary',
                                 loading = false,
                                 disabled = false,
                                 leftIcon,
                                 style,
                             }: KairosButtonProps) {
    const palette = VARIANT_STYLES[variant];
    const isDisabled = disabled || loading;

    return (
        <Pressable
            onPress={onPress}
            disabled={isDisabled}
            style={({ pressed }) => [
                styles.base,
                {
                    backgroundColor: palette.bg,
                    borderColor: palette.border ?? 'transparent',
                    borderWidth: palette.border ? 1 : 0,
                    opacity: isDisabled ? 0.55 : pressed ? 0.85 : 1,
                },
                style,
            ]}
        >
            {loading ? (
                <ActivityIndicator color={palette.text} size="small" />
            ) : (
                <>
                    {leftIcon}
                    <Text style={[styles.label, { color: palette.text }]}>{label}</Text>
                </>
            )}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    base: {
        minHeight: 48,
        borderRadius: RADIUS.md,
        paddingHorizontal: SPACING.lg,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: SPACING.sm,
    },
    label: {
        ...TYPOGRAPHY.bodyBold,
    },
});