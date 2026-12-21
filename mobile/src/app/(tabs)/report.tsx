// src/app/(tabs)/report.tsx
import React, { useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker, {
    DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { Clock, RefreshCw, RotateCcw, Send } from 'lucide-react-native';
import { useAuthStore } from '@/features/auth';
import { EvidenceFile, EvidencePicker } from '@/features/evidence';
import {
    IncidentReportFormValues,
    SeveritySelector,
    incidentReportSchema,
    submitIncidentReport,
    useStaffConfig,
} from '@/features/incident-report';
import { extractApiErrorMessage } from '@/shared/api/client';
import { KairosButton, KairosCard, SelectModal } from '@/shared/components';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/shared/theme';

function formatOccurrence(date: Date): string {
    return date.toLocaleString([], {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export default function ReportIncidentScreen() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const user = useAuthStore((state) => state.user);

    const {
        data: config,
        isLoading: configLoading,
        isError: configError,
        refetch: refetchConfig,
    } = useStaffConfig();

    const [occurredAt, setOccurredAt] = useState<Date>(() => new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [evidenceFiles, setEvidenceFiles] = useState<EvidenceFile[]>([]);

    const {
        control,
        handleSubmit,
        watch,
        setValue,
        reset,
        formState: { errors },
    } = useForm<IncidentReportFormValues>({
        resolver: zodResolver(incidentReportSchema),
        defaultValues: {
            title: '',
            location: '',
            departmentId: user?.departmentId ? String(user.departmentId) : '',
            category: '',
            subcategory: '',
            customSubcategory: '',
            severity: 'MEDIUM',
            description: '',
        },
    });

    // Pre-fill staff's department once auth user or config loads
    useEffect(() => {
        if (user?.departmentId) {
            setValue('departmentId', String(user.departmentId));
        }
    }, [user?.departmentId, setValue]);

    const selectedCategory = watch('category');
    const selectedSubcategory = watch('subcategory');
    const descriptionValue = watch('description');

    const departmentOptions = useMemo(
        () =>
            (config?.departments ?? []).map((dept) => ({
                label: dept.name,
                value: String(dept.id),
            })),
        [config?.departments]
    );

    const categoryOptions = useMemo(
        () =>
            Object.keys(config?.categories ?? {}).map((cat) => ({
                label: cat,
                value: cat,
            })),
        [config?.categories]
    );

    const subcategoryOptions = useMemo(() => {
        if (!selectedCategory || !config?.categories?.[selectedCategory]) return [];
        return config.categories[selectedCategory].map((sub) => ({
            label: sub,
            value: sub,
        }));
    }, [config?.categories, selectedCategory]);

    const isOtherSubcategory =
        Boolean(config?.otherOptionLabel) &&
        selectedSubcategory === config?.otherOptionLabel;

    const submitMutation = useMutation({
        mutationFn: submitIncidentReport,
        onSuccess: async (res) => {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            await queryClient.invalidateQueries({ queryKey: ['my-incidents'] });

            const year = new Date().getFullYear();
            const refId = `INC-${year}-${String(res.incident.id).padStart(4, '0')}`;

            reset({
                title: '',
                location: '',
                departmentId: user?.departmentId ? String(user.departmentId) : '',
                category: '',
                subcategory: '',
                customSubcategory: '',
                severity: 'MEDIUM',
                description: '',
            });
            setOccurredAt(new Date());
            setEvidenceFiles([]);

            Alert.alert(
                'Incident Submitted',
                `Your report (${refId}) has been delivered to the Department Manager.`,
                [
                    { text: 'Report Another', style: 'cancel' },
                    { text: 'Go to Home', onPress: () => router.replace('/(tabs)') },
                ]
            );
        },
        onError: (err) => {
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            Alert.alert(
                'Submission Failed',
                extractApiErrorMessage(err, 'Could not submit incident report.')
            );
        },
    });

    const onFormSubmit = (values: IncidentReportFormValues) => {
        const finalSub =
            isOtherSubcategory && values.customSubcategory?.trim()
                ? values.customSubcategory.trim()
                : values.subcategory;

        if (isOtherSubcategory && !values.customSubcategory?.trim()) {
            Alert.alert('Specify Detail', 'Please enter a short specification for "Other / Not Listed".');
            return;
        }

        submitMutation.mutate({
            title: values.title.trim(),
            description: values.description.trim(),
            severity: values.severity,
            category: `${values.category} - ${finalSub}`,
            location: values.location.trim(),
            departmentId: Number(values.departmentId),
            occurredAt: occurredAt.toISOString(),
            files: evidenceFiles,
        });
    };

    const applyTimeOffset = (minutesAgo: number) => {
        setOccurredAt(new Date(Date.now() - minutesAgo * 60 * 1000));
        setShowDatePicker(false);
    };

    const handleDateChange = (_event: DateTimePickerEvent, selected?: Date) => {
        if (Platform.OS === 'android') setShowDatePicker(false);
        if (selected) setOccurredAt(selected);
    };

    const handleClearForm = () => {
        Alert.alert('Reset Form', 'Clear all entered incident details?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Clear',
                style: 'destructive',
                onPress: () => {
                    reset({
                        title: '',
                        location: '',
                        departmentId: user?.departmentId ? String(user.departmentId) : '',
                        category: '',
                        subcategory: '',
                        customSubcategory: '',
                        severity: 'MEDIUM',
                        description: '',
                    });
                    setOccurredAt(new Date());
                    setEvidenceFiles([]);
                },
            },
        ]);
    };

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            {/* Compact Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>Report Incident</Text>
                    <Text style={styles.headerSub}>Target completion: 2–3 minutes</Text>
                </View>
                <Pressable onPress={handleClearForm} style={styles.resetBtn}>
                    <RotateCcw size={15} color={COLORS.white} />
                    <Text style={styles.resetBtnText}>Clear</Text>
                </Pressable>
            </View>

            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView
                    style={styles.scroll}
                    contentContainerStyle={styles.content}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    {/* Config Loading / Retry Banner */}
                    {configLoading ? (
                        <KairosCard style={styles.centerRow}>
                            <ActivityIndicator size="small" color={COLORS.royal} />
                            <Text style={styles.mutedText}>Loading hospital departments & categories...</Text>
                        </KairosCard>
                    ) : configError ? (
                        <KairosCard accentColor={COLORS.danger} style={styles.errorBanner}>
                            <Text style={styles.errorBannerText}>
                                Could not load hospital reporting config. Check Wi-Fi and retry.
                            </Text>
                            <Pressable onPress={() => void refetchConfig()} style={styles.retryPill}>
                                <RefreshCw size={13} color={COLORS.white} />
                                <Text style={styles.retryText}>Retry</Text>
                            </Pressable>
                        </KairosCard>
                    ) : null}

                    {/* 1. Fast Defaults: Occurrence Time & Department */}
                    <KairosCard style={styles.card}>
                        <View style={styles.timeHeaderRow}>
                            <View style={styles.timeTitleWrap}>
                                <Clock size={15} color={COLORS.royal} />
                                <Text style={styles.fieldLabel}>Occurred At</Text>
                            </View>
                            <Text style={styles.timeValue}>{formatOccurrence(occurredAt)}</Text>
                        </View>

                        <View style={styles.chipRow}>
                            {[
                                { label: 'Just now', mins: 0 },
                                { label: '15m ago', mins: 15 },
                                { label: '30m ago', mins: 30 },
                            ].map((preset) => (
                                <Pressable
                                    key={preset.label}
                                    onPress={() => applyTimeOffset(preset.mins)}
                                    style={styles.timeChip}
                                >
                                    <Text style={styles.timeChipText}>{preset.label}</Text>
                                </Pressable>
                            ))}
                            <Pressable
                                onPress={() => setShowDatePicker((prev) => !prev)}
                                style={[styles.timeChip, styles.customChip]}
                            >
                                <Text style={[styles.timeChipText, { color: COLORS.royal }]}>
                                    {showDatePicker ? 'Done' : 'Custom'}
                                </Text>
                            </Pressable>
                        </View>

                        {showDatePicker ? (
                            <DateTimePicker
                                value={occurredAt}
                                mode="datetime"
                                maximumDate={new Date()}
                                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                onChange={handleDateChange}
                            />
                        ) : null}

                        <Controller
                            control={control}
                            name="departmentId"
                            render={({ field: { value, onChange } }) => (
                                <SelectModal
                                    label="Hospital Department *"
                                    placeholder="Select department"
                                    options={departmentOptions}
                                    selectedValue={value}
                                    onSelect={onChange}
                                    error={errors.departmentId?.message}
                                />
                            )}
                        />
                    </KairosCard>

                    {/* 2. Title & Location */}
                    <KairosCard style={styles.card}>
                        <View style={styles.fieldGroup}>
                            <Text style={styles.fieldLabel}>Incident Title *</Text>
                            <Controller
                                control={control}
                                name="title"
                                render={({ field: { value, onChange, onBlur } }) => (
                                    <TextInput
                                        style={[styles.input, errors.title && styles.inputError]}
                                        value={value}
                                        onChangeText={onChange}
                                        onBlur={onBlur}
                                        placeholder="e.g., IV Infusion Pump Rate Discrepancy"
                                        placeholderTextColor={COLORS.textFaint}
                                        returnKeyType="next"
                                    />
                                )}
                            />
                            {errors.title ? (
                                <Text style={styles.errorText}>{errors.title.message}</Text>
                            ) : null}
                        </View>

                        <View style={styles.fieldGroup}>
                            <Text style={styles.fieldLabel}>Exact Location *</Text>
                            <Controller
                                control={control}
                                name="location"
                                render={({ field: { value, onChange, onBlur } }) => (
                                    <TextInput
                                        style={[styles.input, errors.location && styles.inputError]}
                                        value={value}
                                        onChangeText={onChange}
                                        onBlur={onBlur}
                                        placeholder="e.g., ICU Bay 1 - Bed 03"
                                        placeholderTextColor={COLORS.textFaint}
                                        returnKeyType="next"
                                    />
                                )}
                            />
                            {errors.location ? (
                                <Text style={styles.errorText}>{errors.location.message}</Text>
                            ) : null}
                        </View>
                    </KairosCard>

                    {/* 3. Dynamic Dependent Dropdowns (Category -> Sub-category) */}
                    <KairosCard style={styles.card}>
                        <Controller
                            control={control}
                            name="category"
                            render={({ field: { value, onChange } }) => (
                                <SelectModal
                                    label="Incident Category *"
                                    placeholder="Select clinical category"
                                    options={categoryOptions}
                                    selectedValue={value}
                                    onSelect={(nextCat) => {
                                        onChange(nextCat);
                                        setValue('subcategory', '');
                                        setValue('customSubcategory', '');
                                    }}
                                    error={errors.category?.message}
                                />
                            )}
                        />

                        <Controller
                            control={control}
                            name="subcategory"
                            render={({ field: { value, onChange } }) => (
                                <SelectModal
                                    label="Sub-category *"
                                    placeholder={
                                        selectedCategory
                                            ? 'Select sub-category'
                                            : 'Select a category first'
                                    }
                                    options={subcategoryOptions}
                                    selectedValue={value}
                                    onSelect={onChange}
                                    disabled={!selectedCategory}
                                    error={errors.subcategory?.message}
                                />
                            )}
                        />

                        {isOtherSubcategory ? (
                            <View style={styles.fieldGroup}>
                                <Text style={styles.fieldLabel}>Specify Unlisted Type *</Text>
                                <Controller
                                    control={control}
                                    name="customSubcategory"
                                    render={({ field: { value, onChange } }) => (
                                        <TextInput
                                            style={styles.input}
                                            value={value}
                                            onChangeText={onChange}
                                            placeholder="Brief classification detail..."
                                            placeholderTextColor={COLORS.textFaint}
                                        />
                                    )}
                                />
                            </View>
                        ) : null}
                    </KairosCard>

                    {/* 4. Tactile Severity Selector */}
                    <KairosCard style={styles.card}>
                        <Controller
                            control={control}
                            name="severity"
                            render={({ field: { value, onChange } }) => (
                                <SeveritySelector value={value} onChange={onChange} />
                            )}
                        />
                    </KairosCard>

                    {/* 5. Clinical Description */}
                    <KairosCard style={styles.card}>
                        <View style={styles.descHeader}>
                            <Text style={styles.fieldLabel}>What Happened? *</Text>
                            <Text style={styles.charCount}>
                                {descriptionValue?.length ?? 0} chars
                            </Text>
                        </View>
                        <Controller
                            control={control}
                            name="description"
                            render={({ field: { value, onChange, onBlur } }) => (
                                <TextInput
                                    style={[
                                        styles.textArea,
                                        errors.description && styles.inputError,
                                    ]}
                                    value={value}
                                    onChangeText={onChange}
                                    onBlur={onBlur}
                                    placeholder="Describe what happened, immediate action taken, and any patient/staff impact..."
                                    placeholderTextColor={COLORS.textFaint}
                                    multiline
                                    numberOfLines={4}
                                    textAlignVertical="top"
                                />
                            )}
                        />
                        {errors.description ? (
                            <Text style={styles.errorText}>{errors.description.message}</Text>
                        ) : null}
                    </KairosCard>

                    {/* 6. Evidence Collection (Camera / Gallery / PDF) */}
                    <KairosCard style={styles.card}>
                        <EvidencePicker files={evidenceFiles} onChange={setEvidenceFiles} />
                    </KairosCard>

                    {/* Submit CTA */}
                    <KairosButton
                        label="Submit Incident Report"
                        onPress={handleSubmit(onFormSubmit)}
                        loading={submitMutation.isPending}
                        leftIcon={<Send size={17} color={COLORS.white} />}
                        style={styles.submitBtn}
                    />
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: COLORS.navy },
    flex: { flex: 1 },
    header: {
        backgroundColor: COLORS.navy,
        paddingHorizontal: SPACING.lg,
        paddingVertical: SPACING.md,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    headerTitle: { ...TYPOGRAPHY.h2, color: COLORS.white },
    headerSub: { ...TYPOGRAPHY.caption, color: COLORS.sky, marginTop: 2 },
    resetBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        paddingHorizontal: SPACING.md,
        paddingVertical: 7,
        borderRadius: RADIUS.pill,
        backgroundColor: 'rgba(255,255,255,0.14)',
    },
    resetBtnText: { ...TYPOGRAPHY.micro, color: COLORS.white },
    scroll: { flex: 1, backgroundColor: COLORS.background },
    content: {
        padding: SPACING.lg,
        gap: SPACING.md,
        paddingBottom: SPACING.xxl + 12,
    },
    card: { gap: SPACING.md },
    centerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
    },
    mutedText: { ...TYPOGRAPHY.caption, color: COLORS.textMuted },
    errorBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: SPACING.sm,
    },
    errorBannerText: { ...TYPOGRAPHY.caption, color: COLORS.danger, flex: 1 },
    retryPill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        backgroundColor: COLORS.danger,
        paddingHorizontal: SPACING.md,
        paddingVertical: 6,
        borderRadius: RADIUS.pill,
    },
    retryText: { ...TYPOGRAPHY.micro, color: COLORS.white },
    timeHeaderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    timeTitleWrap: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    timeValue: { ...TYPOGRAPHY.caption, fontWeight: '700', color: COLORS.navy },
    chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
    timeChip: {
        paddingHorizontal: SPACING.md,
        paddingVertical: 7,
        borderRadius: RADIUS.pill,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    customChip: {
        borderColor: COLORS.royal,
        backgroundColor: COLORS.infoSoft,
    },
    timeChipText: { ...TYPOGRAPHY.micro, color: COLORS.textPrimary },
    fieldGroup: { gap: 6 },
    fieldLabel: { ...TYPOGRAPHY.caption, fontWeight: '700', color: COLORS.textPrimary },
    input: {
        minHeight: 48,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.md,
        paddingHorizontal: SPACING.md,
        ...TYPOGRAPHY.body,
        color: COLORS.textPrimary,
    },
    textArea: {
        minHeight: 110,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.md,
        padding: SPACING.md,
        ...TYPOGRAPHY.body,
        color: COLORS.textPrimary,
    },
    inputError: { borderColor: COLORS.danger },
    errorText: { ...TYPOGRAPHY.micro, color: COLORS.danger },
    descHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    charCount: { ...TYPOGRAPHY.micro, color: COLORS.textMuted },
    submitBtn: { marginTop: SPACING.xs },
});