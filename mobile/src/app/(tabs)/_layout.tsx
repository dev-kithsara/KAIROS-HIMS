// src/app/(tabs)/_layout.tsx
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bell, FileText, Home, Plus, User } from 'lucide-react-native';
import { COLORS, RADIUS } from '@/shared/theme';

export default function TabsLayout() {
    const insets = useSafeAreaInsets();

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: COLORS.navy,
                tabBarInactiveTintColor: COLORS.textMuted,
                tabBarLabelStyle: {
                    fontSize: 11,
                    fontWeight: '600',
                    marginTop: 2,
                },
                tabBarStyle: {
                    backgroundColor: COLORS.card,
                    borderTopColor: COLORS.border,
                    borderTopWidth: 1,
                    height: 60 + insets.bottom,
                    paddingTop: 6,
                    paddingBottom: Math.max(insets.bottom, 8),
                },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Home',
                    tabBarIcon: ({ color, size }) => <Home color={color} size={size - 2} />,
                }}
            />
            <Tabs.Screen
                name="report"
                options={{
                    title: 'Report',
                    tabBarIcon: ({ focused }) => (
                        <View
                            style={[
                                styles.reportIconWrap,
                                { backgroundColor: focused ? COLORS.royal : COLORS.navy },
                            ]}
                        >
                            <Plus color={COLORS.white} size={20} strokeWidth={2.6} />
                        </View>
                    ),
                }}
            />
            <Tabs.Screen
                name="reports"
                options={{
                    title: 'My Reports',
                    tabBarIcon: ({ color, size }) => (
                        <FileText color={color} size={size - 2} />
                    ),
                }}
            />
            <Tabs.Screen
                name="notifications"
                options={{
                    title: 'Alerts',
                    tabBarBadge: 3,
                    tabBarBadgeStyle: {
                        backgroundColor: COLORS.danger,
                        color: COLORS.white,
                        fontSize: 10,
                        fontWeight: '700',
                    },
                    tabBarIcon: ({ color, size }) => <Bell color={color} size={size - 2} />,
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    title: 'Profile',
                    tabBarIcon: ({ color, size }) => <User color={color} size={size - 2} />,
                }}
            />
        </Tabs>
    );
}

const styles = StyleSheet.create({
    reportIconWrap: {
        width: 34,
        height: 34,
        borderRadius: RADIUS.pill,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: -6,
    },
});