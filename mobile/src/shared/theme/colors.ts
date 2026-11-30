// src/shared/theme/colors.ts
// Synced 1:1 with KAIROS Web Design System (frontend/src/index.css)

export const COLORS = {
    // Brand Navy & Blue Family
    navy: '#1E2B5E',
    navyDark: '#16204A',
    navyLight: '#192651',
    cobalt: '#1B367A',
    royal: '#2952C4',
    trueBlue: '#5485E0',
    sky: '#6E99E8',

    // Surfaces & Backgrounds
    background: '#EDEEF3',
    card: '#FFFFFF',
    surface: '#F7F8FA',
    surfaceAlt: '#F1F3F8',

    // Borders
    border: '#D8DCE8',
    borderDark: '#C0CBE0',

    // Text
    textPrimary: '#1A2447',
    textBody: '#3B4565',
    textMuted: '#6B7494',
    textFaint: '#9BA4BC',
    white: '#FFFFFF',

    // Semantic / Alerts
    danger: '#EF4444',
    dangerSoft: '#FEE2E2',
    warning: '#F59E0B',
    warningSoft: '#FEF3C7',
    warningText: '#92400E',
    success: '#10B981',
    successSoft: '#DCFCE7',
    infoSoft: '#EFF6FF',
} as const;

export const SEVERITY_COLORS = {
    LOW: { main: '#22C55E', bg: '#DCFCE7', text: '#166534' },
    MEDIUM: { main: '#EAB308', bg: '#FEF9C3', text: '#854D0E' },
    HIGH: { main: '#F97316', bg: '#FFEDD5', text: '#9A3412' },
    CRITICAL: { main: '#EF4444', bg: '#FEE2E2', text: '#991B1B' },
} as const;

export const STATUS_COLORS = {
    OPEN: { main: '#5485E0', bg: '#EFF6FF', text: '#1E40AF' },
    ACCEPTED: { main: '#10B981', bg: '#D1FAE5', text: '#065F46' },
    REVISION_REQUIRED: { main: '#F59E0B', bg: '#FEF3C7', text: '#92400E' },
    REJECTED: { main: '#EF4444', bg: '#FEE2E2', text: '#991B1B' },
    INVESTIGATING: { main: '#8B5CF6', bg: '#EDE9FE', text: '#5B21B6' },
    PENDING_ACTION: { main: '#F59E0B', bg: '#FEF3C7', text: '#92400E' },
    UNDER_REVIEW: { main: '#0EA5E9', bg: '#E0F2FE', text: '#075985' },
    CLOSED: { main: '#22C55E', bg: '#DCFCE7', text: '#166534' },
} as const;

export type SeverityLevel = keyof typeof SEVERITY_COLORS;
export type IncidentStatusType = keyof typeof STATUS_COLORS;