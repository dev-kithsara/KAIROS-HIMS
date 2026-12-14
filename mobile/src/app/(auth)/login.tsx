// src/app/(auth)/login.tsx
import React, { useState } from 'react';
import {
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
import { AlertCircle, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react-native';
import { KairosButton, KairosCard } from '@/shared/components';
import { useAuthStore } from '@/features/auth';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/shared/theme';

export default function LoginScreen() {
    const { login, isLoading, error, clearError } = useAuthStore();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [validationError, setValidationError] = useState<string | null>(null);

    const handleSubmit = async () => {
        setValidationError(null);
        clearError();

        const trimmedEmail = email.trim();
        if (!trimmedEmail || !trimmedEmail.includes('@')) {
            setValidationError('Please enter a valid hospital email address.');
            return;
        }
        if (password.length < 6) {
            setValidationError('Please enter your password (at least 6 characters).');
            return;
        }

        await login(trimmedEmail, password);
    };

    const displayError = validationError || error;

    return (
        <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    {/* Brand Top Hero */}
                    <View style={styles.brandSection}>
                        <View style={styles.logoBadge}>
                            <ShieldCheck size={34} color={COLORS.white} />
                        </View>
                        <Text style={styles.brandTag}>KAIROS HIMS</Text>
                        <Text style={styles.title}>Clinical Incident Reporting</Text>
                        <Text style={styles.subtitle}>
                            Sign in with your hospital staff account to submit and track safety incidents.
                        </Text>
                    </View>

                    {/* Login Form Card */}
                    <KairosCard style={styles.formCard}>
                        <Text style={styles.cardHeading}>Staff Sign In</Text>

                        {displayError ? (
                            <View style={styles.errorBox}>
                                <AlertCircle size={18} color={COLORS.danger} style={styles.errorIcon} />
                                <Text style={styles.errorText}>{displayError}</Text>
                            </View>
                        ) : null}

                        {/* Email Field */}
                        <View style={styles.fieldGroup}>
                            <Text style={styles.label}>Hospital Email</Text>
                            <View style={styles.inputRow}>
                                <Mail size={18} color={COLORS.textMuted} />
                                <TextInput
                                    style={styles.input}
                                    value={email}
                                    onChangeText={(val) => {
                                        setEmail(val);
                                        if (displayError) {
                                            setValidationError(null);
                                            clearError();
                                        }
                                    }}
                                    placeholder="icu.staff1@hospital.com"
                                    placeholderTextColor={COLORS.textFaint}
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    keyboardType="email-address"
                                    textContentType="emailAddress"
                                    returnKeyType="next"
                                />
                            </View>
                        </View>

                        {/* Password Field */}
                        <View style={styles.fieldGroup}>
                            <Text style={styles.label}>Password</Text>
                            <View style={styles.inputRow}>
                                <Lock size={18} color={COLORS.textMuted} />
                                <TextInput
                                    style={styles.input}
                                    value={password}
                                    onChangeText={(val) => {
                                        setPassword(val);
                                        if (displayError) {
                                            setValidationError(null);
                                            clearError();
                                        }
                                    }}
                                    placeholder="Enter your password"
                                    placeholderTextColor={COLORS.textFaint}
                                    secureTextEntry={!showPassword}
                                    autoCapitalize="none"
                                    textContentType="password"
                                    returnKeyType="done"
                                    onSubmitEditing={handleSubmit}
                                />
                                <Pressable
                                    onPress={() => setShowPassword((prev) => !prev)}
                                    hitSlop={10}
                                >
                                    {showPassword ? (
                                        <EyeOff size={18} color={COLORS.textMuted} />
                                    ) : (
                                        <Eye size={18} color={COLORS.textMuted} />
                                    )}
                                </Pressable>
                            </View>
                        </View>

                        <KairosButton
                            label="Sign In"
                            onPress={handleSubmit}
                            loading={isLoading}
                            style={styles.submitBtn}
                        />
                    </KairosCard>

                    <Text style={styles.footerNote}>
                        Managers, Investigators, and Action Owners should use the KAIROS Web Portal.
                    </Text>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.navy,
    },
    flex: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: SPACING.xl,
        gap: SPACING.xl,
    },
    brandSection: {
        alignItems: 'center',
        gap: SPACING.xs,
    },
    logoBadge: {
        width: 64,
        height: 64,
        borderRadius: RADIUS.lg,
        backgroundColor: 'rgba(255,255,255,0.14)',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: SPACING.xs,
    },
    brandTag: {
        ...TYPOGRAPHY.micro,
        color: COLORS.sky,
        letterSpacing: 1.4,
    },
    title: {
        ...TYPOGRAPHY.h1,
        color: COLORS.white,
        textAlign: 'center',
    },
    subtitle: {
        ...TYPOGRAPHY.caption,
        color: '#CBD5E1',
        textAlign: 'center',
        maxWidth: 300,
        lineHeight: 18,
    },
    formCard: {
        gap: SPACING.lg,
        padding: SPACING.xl,
    },
    cardHeading: {
        ...TYPOGRAPHY.h2,
        color: COLORS.textPrimary,
    },
    errorBox: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: SPACING.sm,
        backgroundColor: COLORS.dangerSoft,
        borderWidth: 1,
        borderColor: '#FCA5A5',
        borderRadius: RADIUS.md,
        padding: SPACING.md,
    },
    errorIcon: {
        marginTop: 1,
    },
    errorText: {
        ...TYPOGRAPHY.caption,
        color: '#991B1B',
        flex: 1,
        lineHeight: 18,
    },
    fieldGroup: {
        gap: 6,
    },
    label: {
        ...TYPOGRAPHY.caption,
        fontWeight: '700',
        color: COLORS.textPrimary,
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
        minHeight: 48,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.md,
        paddingHorizontal: SPACING.md,
    },
    input: {
        flex: 1,
        ...TYPOGRAPHY.body,
        color: COLORS.textPrimary,
    },
    submitBtn: {
        marginTop: SPACING.xs,
    },
    footerNote: {
        ...TYPOGRAPHY.caption,
        color: '#94A3B8',
        textAlign: 'center',
        paddingHorizontal: SPACING.md,
    },
});