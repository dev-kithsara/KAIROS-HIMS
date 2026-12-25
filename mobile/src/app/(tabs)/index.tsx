// src/app/(tabs)/index.tsx
import React from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  AlertTriangle,
  ChevronRight,
  Clock,
  CloudUpload,
  FileEdit,
  Plus,
  RefreshCw,
  Wifi,
  WifiOff,
} from "lucide-react-native";
import { useAuthStore } from "@/features/auth";
import { useOfflineStore } from "@/features/offline-sync";
import {
  KairosCard,
  OfflineBanner,
  SeverityBadge,
  StatusBadge,
} from "@/shared/components";
import {
  COLORS,
  IncidentStatusType,
  RADIUS,
  SeverityLevel,
  SPACING,
  TYPOGRAPHY,
} from "@/shared/theme";

// Recent preview — replaced with live GET /api/incidents/my in Part 6
const RECENT_PREVIEW: Array<{
  id: number;
  refId: string;
  title: string;
  category: string;
  time: string;
  status: IncidentStatusType;
  severity: SeverityLevel;
}> = [
  {
    id: 43,
    refId: "INC-2026-0043",
    title: "Wet Floor Near ICU Handwash Bay",
    category: "Facilities & Infrastructure",
    time: "Today, 11:15",
    status: "OPEN",
    severity: "MEDIUM",
  },
  {
    id: 39,
    refId: "INC-2026-0039",
    title: "Patient Transfer Handover Omission",
    category: "Communication & Handover",
    time: "Yesterday",
    status: "ACCEPTED",
    severity: "HIGH",
  },
];

function formatDraftTime(iso?: string): string {
  if (!iso) return "Saved locally";
  const diffMin = Math.max(
    0,
    Math.floor((Date.now() - new Date(iso).getTime()) / 60000),
  );
  if (diffMin < 1) return "Saved just now";
  if (diffMin < 60) return `Saved ${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  return `Saved ${diffHr}h ago`;
}

export default function HomeScreen() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const { isOffline, isSyncing, draft, queue, syncQueue } = useOfflineStore();

  const hasDraft = Boolean(
    draft &&
    (draft.title.trim() || draft.description.trim() || draft.location.trim()),
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {/* Compact Brand Header */}
      <View style={styles.header}>
        <View style={styles.headerTextWrap}>
          <Text style={styles.brandLabel}>KAIROS CLINICAL SAFETY</Text>
          <Text style={styles.greeting}>
            Hi, {user?.name ?? "Staff Member"}
          </Text>
          <Text style={styles.subGreeting}>
            {user?.role ?? "STAFF"} • {user?.email ?? "KAIROS Clinical Portal"}
          </Text>
        </View>

        <View
          style={[
            styles.syncPill,
            isOffline ? styles.syncPillOffline : styles.syncPillOnline,
          ]}
        >
          {isSyncing ? (
            <ActivityIndicator size="small" color={COLORS.white} />
          ) : isOffline ? (
            <WifiOff size={13} color={COLORS.white} />
          ) : (
            <Wifi size={13} color="#A7F3D0" />
          )}
          <Text
            style={[
              styles.syncPillText,
              { color: isOffline || isSyncing ? COLORS.white : "#A7F3D0" },
            ]}
          >
            {isSyncing ? "Syncing" : isOffline ? "Offline" : "Online"}
          </Text>
        </View>
      </View>

      {/* Real-Time Hospital Wi-Fi Offline Banner */}
      <OfflineBanner isOffline={isOffline} pendingCount={queue.length} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. Primary Hero CTA — Action-First */}
        <Pressable
          onPress={() => router.push("/(tabs)/report")}
          style={({ pressed }) => [
            styles.heroCard,
            pressed && { opacity: 0.92 },
          ]}
        >
          <View style={styles.heroTopRow}>
            <View style={styles.heroBadge}>
              <Clock size={12} color={COLORS.white} />
              <Text style={styles.heroBadgeText}>Fast 2–3 Min Report</Text>
            </View>
            <View style={styles.heroPlusCircle}>
              <Plus size={24} color={COLORS.navy} strokeWidth={2.8} />
            </View>
          </View>
          <Text style={styles.heroTitle}>Report New Incident</Text>
          <Text style={styles.heroSubtitle}>
            Log clinical safety events and attach photo evidence immediately —
            works offline in low-signal wards.
          </Text>
        </Pressable>

        {/* 2. Real Pending Offline Submission Queue Card */}
        {queue.length > 0 ? (
          <KairosCard accentColor={COLORS.royal} style={styles.queueCard}>
            <View style={styles.draftLeft}>
              <View style={styles.draftIconBox}>
                <CloudUpload size={18} color={COLORS.royal} />
              </View>
              <View style={styles.draftInfo}>
                <Text style={styles.draftMeta}>
                  OFFLINE QUEUE • {queue.length} PENDING
                </Text>
                <Text style={styles.cardTitle} numberOfLines={1}>
                  {queue[0]?.title}
                </Text>
                <Text style={styles.cardMuted}>
                  {isOffline
                    ? "Waiting for hospital Wi-Fi to auto-upload"
                    : isSyncing
                      ? "Uploading queued reports now..."
                      : "Ready to sync with KAIROS server"}
                </Text>
              </View>
            </View>
            {!isOffline ? (
              <Pressable
                disabled={isSyncing}
                onPress={() => {
                  if (user?.id) void syncQueue(user.id);
                }}
                style={styles.syncNowPill}
              >
                <RefreshCw size={13} color={COLORS.white} />
                <Text style={styles.resumePillText}>Sync</Text>
              </Pressable>
            ) : null}
          </KairosCard>
        ) : null}

        {/* 3. Real Auto-Saved SQLite Draft Card */}
        {hasDraft && draft ? (
          <KairosCard
            onPress={() => router.push("/(tabs)/report")}
            style={styles.draftCard}
          >
            <View style={styles.draftLeft}>
              <View style={styles.draftIconBox}>
                <FileEdit size={18} color={COLORS.royal} />
              </View>
              <View style={styles.draftInfo}>
                <Text style={styles.draftMeta}>
                  LOCAL DRAFT • {formatDraftTime(draft.updatedAt).toUpperCase()}
                </Text>
                <Text style={styles.cardTitle} numberOfLines={1}>
                  {draft.title.trim() || "Untitled Incident Draft"}
                </Text>
              </View>
            </View>
            <View style={styles.resumePill}>
              <Text style={styles.resumePillText}>Resume</Text>
            </View>
          </KairosCard>
        ) : null}

        {/* 4. Action Required Alert (Wired to live revision data in Part 6) */}
        <KairosCard
          accentColor={COLORS.warning}
          onPress={() => router.push("/incident/42")}
          style={styles.revisionCard}
        >
          <View style={styles.cardHeaderRow}>
            <View style={styles.revisionTagRow}>
              <AlertTriangle size={14} color={COLORS.warningText} />
              <Text style={styles.revisionTag}>
                ACTION REQUIRED • 1 REVISION
              </Text>
            </View>
            <Text style={styles.refCode}>INC-2026-0042</Text>
          </View>
          <Text style={styles.cardTitle}>
            High-Alert IV Infusion Rate Discrepancy
          </Text>
          <Text style={styles.cardMuted} numberOfLines={2}>
            Manager: "Please specify exact infusion rate and confirm patient
            vitals..."
          </Text>
          <View style={styles.inlineCtaRow}>
            <Text style={styles.inlineCtaText}>Fix & Resubmit</Text>
            <ChevronRight size={15} color={COLORS.royal} />
          </View>
        </KairosCard>

        {/* 5. Compact Recent Activity */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Submissions</Text>
          <Pressable onPress={() => router.push("/(tabs)/reports")}>
            <Text style={styles.viewAllLink}>View All</Text>
          </Pressable>
        </View>

        {RECENT_PREVIEW.map((item) => (
          <KairosCard
            key={item.id}
            onPress={() => router.push(`/incident/${item.id}`)}
            style={styles.recentCard}
          >
            <View style={styles.cardHeaderRow}>
              <Text style={styles.refCode}>{item.refId}</Text>
              <StatusBadge status={item.status} />
            </View>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <View style={styles.recentFooter}>
              <Text style={styles.cardMuted}>
                {item.category} • {item.time}
              </Text>
              <SeverityBadge severity={item.severity} />
            </View>
          </KairosCard>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.navy },
  header: {
    backgroundColor: COLORS.navy,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.md,
  },
  headerTextWrap: { flex: 1 },
  brandLabel: { ...TYPOGRAPHY.micro, color: COLORS.sky, letterSpacing: 0.8 },
  greeting: { ...TYPOGRAPHY.h2, color: COLORS.white, marginTop: 2 },
  subGreeting: { ...TYPOGRAPHY.caption, color: "#CBD5E1", marginTop: 2 },
  syncPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  syncPillOnline: { backgroundColor: "rgba(16, 185, 129, 0.2)" },
  syncPillOffline: { backgroundColor: COLORS.warning },
  syncPillText: { ...TYPOGRAPHY.micro },
  scroll: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: SPACING.xxl },
  heroCard: {
    backgroundColor: COLORS.navy,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    gap: SPACING.sm,
    shadowColor: COLORS.navyDark,
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  heroTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heroBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.16)",
    paddingHorizontal: SPACING.md,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  heroBadgeText: { ...TYPOGRAPHY.micro, color: COLORS.white },
  heroPlusCircle: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
  },
  heroTitle: { ...TYPOGRAPHY.h1, color: COLORS.white, marginTop: SPACING.xs },
  heroSubtitle: { ...TYPOGRAPHY.caption, color: "#DCE6FA", lineHeight: 18 },
  queueCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.md,
  },
  syncNowPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.royal,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
  },
  revisionCard: { gap: 6, borderColor: "#FCD34D" },
  cardHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.sm,
  },
  revisionTagRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  revisionTag: { ...TYPOGRAPHY.micro, color: COLORS.warningText },
  refCode: { ...TYPOGRAPHY.micro, color: COLORS.textMuted },
  cardTitle: { ...TYPOGRAPHY.h3, color: COLORS.textPrimary },
  cardMuted: { ...TYPOGRAPHY.caption, color: COLORS.textMuted },
  inlineCtaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  inlineCtaText: {
    ...TYPOGRAPHY.caption,
    fontWeight: "700",
    color: COLORS.royal,
  },
  draftCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.md,
  },
  draftLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
    flex: 1,
  },
  draftIconBox: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.infoSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  draftInfo: { flex: 1, gap: 2 },
  draftMeta: { ...TYPOGRAPHY.micro, color: COLORS.textMuted },
  resumePill: {
    backgroundColor: COLORS.royal,
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: RADIUS.sm,
  },
  resumePillText: { ...TYPOGRAPHY.micro, color: COLORS.white },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: SPACING.xs,
    paddingHorizontal: 2,
  },
  sectionTitle: { ...TYPOGRAPHY.h3, color: COLORS.textPrimary },
  viewAllLink: {
    ...TYPOGRAPHY.caption,
    fontWeight: "700",
    color: COLORS.royal,
  },
  recentCard: { gap: SPACING.sm },
  recentFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.sm,
  },
});
