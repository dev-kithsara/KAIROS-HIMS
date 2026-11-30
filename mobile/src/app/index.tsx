// src/app/index.tsx
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ShieldCheck } from 'lucide-react-native';
import {
    COLORS,
    RADIUS,
    SEVERITY_COLORS,
    SPACING,
    STATUS_COLORS,
    TYPOGRAPHY,
} from '@/shared/theme';

export default function ThemeSmokeTestScreen() {
    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <View style={styles.header}>
                <View style={styles.headerRow}>
                    <ShieldCheck color={COLORS.white} size={24} />
                    <View>
                        <Text style={styles.brandTag}>KAIROS HIMS • MOBILE</Text>
                        <Text style={styles.headerTitle}>Design System Ready</Text>
                    </View>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Part 1 — Environment Check</Text>
                    <Text style={styles.bodyText}>
                        Expo Router, TypeScript path aliases (@/*), Lucide icons, and KAIROS Brand Tokens are
                        working cleanly on Expo Go.
                    </Text>
                </View>

                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Severity Badges</Text>
                    <View style={styles.badgeRow}>
                        {(Object.keys(SEVERITY_COLORS) as Array<keyof typeof SEVERITY_COLORS>).map((sev) => (
                            <View
                                key={sev}
                                style={[styles.badge, { backgroundColor: SEVERITY_COLORS[sev].bg }]}
                            >
                                <View style={[styles.dot, { backgroundColor: SEVERITY_COLORS[sev].main }]} />
                                <Text style={[styles.badgeText, { color: SEVERITY_COLORS[sev].text }]}>{sev}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Status Badges</Text>
                    <View style={styles.badgeRow}>
                        {(['OPEN', 'ACCEPTED', 'REVISION_REQUIRED', 'REJECTED', 'CLOSED'] as const).map(
                            (status) => (
                                <View
                                    key={status}
                                    style={[styles.badge, { backgroundColor: STATUS_COLORS[status].bg }]}
                                >
                                    <Text style={[styles.badgeText, { color: STATUS_COLORS[status].text }]}>
                                        {status.replace('_', ' ')}
                                    </Text>
                                </View>
                            )
                        )}
                    </View>
                </View>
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
    headerRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
    brandTag: { ...TYPOGRAPHY.micro, color: COLORS.sky, letterSpacing: 1 },
    headerTitle: { ...TYPOGRAPHY.h1, color: COLORS.white, marginTop: 2 },
    content: {
        flexGrow: 1,
        backgroundColor: COLORS.background,
        padding: SPACING.lg,
        gap: SPACING.md,
    },
    card: {
        backgroundColor: COLORS.card,
        borderRadius: RADIUS.lg,
        padding: SPACING.lg,
        borderWidth: 1,
        borderColor: COLORS.border,
        gap: SPACING.sm,
    },
    sectionTitle: { ...TYPOGRAPHY.h3, color: COLORS.textPrimary },
    bodyText: { ...TYPOGRAPHY.body, color: COLORS.textBody },
    badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginTop: SPACING.xs },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: SPACING.md,
        paddingVertical: 6,
        borderRadius: RADIUS.pill,
    },
    dot: { width: 8, height: 8, borderRadius: 4 },
    badgeText: { ...TYPOGRAPHY.micro },
});