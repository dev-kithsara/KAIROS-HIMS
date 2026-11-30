// src/shared/theme/tokens.ts

export const SPACING = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
} as const;

export const RADIUS = {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    pill: 999,
} as const;

export const TYPOGRAPHY = {
    h1: { fontSize: 22, fontWeight: '700' as const, lineHeight: 28 },
    h2: { fontSize: 18, fontWeight: '700' as const, lineHeight: 24 },
    h3: { fontSize: 15, fontWeight: '700' as const, lineHeight: 20 },
    body: { fontSize: 14, fontWeight: '400' as const, lineHeight: 20 },
    bodyBold: { fontSize: 14, fontWeight: '600' as const, lineHeight: 20 },
    caption: { fontSize: 12, fontWeight: '500' as const, lineHeight: 16 },
    micro: { fontSize: 11, fontWeight: '700' as const, lineHeight: 14 },
} as const;