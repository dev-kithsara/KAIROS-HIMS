// src/shared/components/SelectModal.tsx
import React, { useState } from 'react';
import {
    FlatList,
    Modal,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Check, ChevronDown, X } from 'lucide-react-native';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/shared/theme';

export interface SelectOption {
    label: string;
    value: string;
}

interface SelectModalProps {
    label: string;
    placeholder: string;
    options: SelectOption[];
    selectedValue: string;
    onSelect: (value: string) => void;
    disabled?: boolean;
    error?: string;
}

export function SelectModal({
                                label,
                                placeholder,
                                options,
                                selectedValue,
                                onSelect,
                                disabled = false,
                                error,
                            }: SelectModalProps) {
    const [visible, setVisible] = useState(false);

    const selectedOption = options.find((opt) => opt.value === selectedValue);

    return (
        <View style={styles.wrapper}>
            <Text style={styles.label}>{label}</Text>

            <Pressable
                disabled={disabled}
                onPress={() => setVisible(true)}
                style={[
                    styles.trigger,
                    disabled && styles.triggerDisabled,
                    error ? styles.triggerError : null,
                ]}
            >
                <Text
                    style={[
                        styles.triggerText,
                        !selectedOption && styles.placeholderText,
                    ]}
                    numberOfLines={1}
                >
                    {selectedOption ? selectedOption.label : placeholder}
                </Text>
                <ChevronDown size={18} color={COLORS.textMuted} />
            </Pressable>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <Modal
                visible={visible}
                animationType="slide"
                transparent
                onRequestClose={() => setVisible(false)}
            >
                <View style={styles.backdrop}>
                    <Pressable style={styles.backdropTap} onPress={() => setVisible(false)} />
                    <SafeAreaView style={styles.sheet} edges={['bottom']}>
                        <View style={styles.sheetHeader}>
                            <Text style={styles.sheetTitle}>{label}</Text>
                            <Pressable onPress={() => setVisible(false)} hitSlop={10}>
                                <X size={20} color={COLORS.white} />
                            </Pressable>
                        </View>

                        <FlatList
                            data={options}
                            keyExtractor={(item) => item.value}
                            contentContainerStyle={styles.listContent}
                            ItemSeparatorComponent={() => <View style={styles.separator} />}
                            renderItem={({ item }) => {
                                const isSelected = item.value === selectedValue;
                                return (
                                    <Pressable
                                        onPress={() => {
                                            onSelect(item.value);
                                            setVisible(false);
                                        }}
                                        style={[
                                            styles.optionRow,
                                            isSelected && styles.optionRowSelected,
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.optionText,
                                                isSelected && styles.optionTextSelected,
                                            ]}
                                        >
                                            {item.label}
                                        </Text>
                                        {isSelected ? <Check size={18} color={COLORS.royal} /> : null}
                                    </Pressable>
                                );
                            }}
                            ListEmptyComponent={
                                <Text style={styles.emptyText}>No options available.</Text>
                            }
                        />
                    </SafeAreaView>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: { gap: 6 },
    label: { ...TYPOGRAPHY.caption, fontWeight: '700', color: COLORS.textPrimary },
    trigger: {
        minHeight: 48,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.md,
        paddingHorizontal: SPACING.md,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: SPACING.sm,
    },
    triggerDisabled: { opacity: 0.5 },
    triggerError: { borderColor: COLORS.danger },
    triggerText: { ...TYPOGRAPHY.bodyBold, color: COLORS.textPrimary, flex: 1 },
    placeholderText: { fontWeight: '400', color: COLORS.textFaint },
    errorText: { ...TYPOGRAPHY.micro, color: COLORS.danger },
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(22, 32, 74, 0.55)',
        justifyContent: 'flex-end',
    },
    backdropTap: { flex: 1 },
    sheet: {
        backgroundColor: COLORS.card,
        borderTopLeftRadius: RADIUS.xl,
        borderTopRightRadius: RADIUS.xl,
        maxHeight: '72%',
        overflow: 'hidden',
    },
    sheetHeader: {
        backgroundColor: COLORS.navyDark,
        paddingHorizontal: SPACING.lg,
        paddingVertical: SPACING.lg,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    sheetTitle: { ...TYPOGRAPHY.h3, color: COLORS.white },
    listContent: { paddingVertical: SPACING.sm },
    separator: { height: 1, backgroundColor: COLORS.border, marginHorizontal: SPACING.lg },
    optionRow: {
        minHeight: 50,
        paddingHorizontal: SPACING.lg,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: SPACING.md,
    },
    optionRowSelected: { backgroundColor: COLORS.infoSoft },
    optionText: { ...TYPOGRAPHY.body, color: COLORS.textPrimary, flex: 1 },
    optionTextSelected: { fontWeight: '700', color: COLORS.navy },
    emptyText: {
        ...TYPOGRAPHY.body,
        color: COLORS.textMuted,
        textAlign: 'center',
        padding: SPACING.xl,
    },
});