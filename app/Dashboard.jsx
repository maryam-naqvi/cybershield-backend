import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const COLORS = {
  bg: "#0A0E1A",
  surface: "#111827",
  card: "#1A2235",
  border: "#1E3A5F",
  accent: "#00D4FF",
  accentDim: "#003D5C",
  green: "#00FF88",
  red: "#FF3B5C",
  yellow: "#FFB800",
  textPrimary: "#E8F4FD",
  textSecondary: "#6B8CAE",
  textMuted: "#3A5068",
};

const ACTIONS = [
  {
    id: "number",
    label: "PH",
    title: "Phone Number",
    value: "+92-312-1234567",
    network: "Jazz Network",
    before: { label: "ACTIVE", color: COLORS.green },
    after: { label: "BLACKHOLED", color: COLORS.red },
    apiResponse: {
      status: "BLACKHOLED",
      network: "Jazz",
      confirmation_id: "PKT-BLK-00234",
    },
    delay: 400,
  },
  {
    id: "account",
    label: "EP",
    title: "Easypaisa Account",
    value: "03XX-XXXXXXX",
    network: "SBP Fraud Desk",
    before: { label: "OPEN", color: COLORS.green },
    after: { label: "FROZEN", color: COLORS.yellow },
    apiResponse: {
      account_status: "FROZEN",
      freeze_duration: "72_hours_pending_review",
    },
    delay: 900,
  },
  {
    id: "domain",
    label: "WB",
    title: "Phishing Domain",
    value: "bisp-help-pk.xyz",
    network: "PKNIC",
    before: { label: "LIVE", color: COLORS.green },
    after: { label: "TAKEDOWN PENDING", color: COLORS.red },
    apiResponse: {
      ticket_id: "PKNIC-TKD-00891",
      status: "UNDER_REVIEW",
    },
    delay: 1400,
  },
];

const STATS = [
  { label: "Reports Processed Today", value: 128, symbol: "#" },
  { label: "Numbers Blocked", value: 47, symbol: "X" },
  { label: "Domains Flagged", value: 12, symbol: "!" },
  { label: "Accounts Frozen", value: 19, symbol: "F" },
];

function ActionCard({ action, revealed }) {
  const [flipped, setFlipped] = useState(false);
  const flipProgress = useRef(new Animated.Value(0)).current;
  const triggered = useRef(false);

  useEffect(() => {
    if (revealed && !triggered.current) {
      triggered.current = true;
      setTimeout(() => {
        Animated.timing(flipProgress, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }).start(() => setFlipped(true));
      }, action.delay);
    }
  }, [revealed]);

  const afterOpacity = flipProgress.interpolate({
    inputRange: [0, 0.4, 1],
    outputRange: [0, 0, 1],
  });
  const beforeOpacity = flipProgress.interpolate({
    inputRange: [0, 0.4, 1],
    outputRange: [1, 0, 0],
  });

  return (
    <View style={styles.actionCard}>
      <View style={styles.actionHeader}>
        <View style={styles.actionIconBox}>
          <Text style={styles.actionIconText}>{action.label}</Text>
        </View>
        <View style={styles.actionInfo}>
          <Text style={styles.actionTitle}>{action.title}</Text>
          <Text style={styles.actionValue}>{action.value}</Text>
          <Text style={styles.actionNetwork}>{action.network}</Text>
        </View>
      </View>

      {/* Before → After */}
      <View style={styles.stateRow}>
        {/* Before */}
        <View style={styles.stateBox}>
          <Text style={styles.stateBoxLabel}>BEFORE</Text>
          <View
            style={[
              styles.statePill,
              {
                borderColor: COLORS.green,
                backgroundColor: COLORS.green + "15",
              },
            ]}
          >
            <Text style={[styles.statePillText, { color: COLORS.green }]}>
              {action.before.label}
            </Text>
          </View>
        </View>

        <Text style={styles.stateArrow}>→</Text>

        {/* After (animated) */}
        <View style={styles.stateBox}>
          <Text style={styles.stateBoxLabel}>AFTER</Text>
          {/* Pending placeholder */}
          <Animated.View
            style={[
              styles.statePill,
              {
                borderColor: COLORS.textMuted,
                backgroundColor: COLORS.surface,
                opacity: beforeOpacity,
              },
              StyleSheet.absoluteFill,
              { position: "relative" },
            ]}
          >
            <Text style={[styles.statePillText, { color: COLORS.textMuted }]}>
              PENDING...
            </Text>
          </Animated.View>
          {/* Final state */}
          <Animated.View
            style={[
              styles.statePill,
              {
                borderColor: action.after.color,
                backgroundColor: action.after.color + "22",
                opacity: afterOpacity,
              },
              { position: "absolute", top: 18, left: 0, right: 0 },
            ]}
          >
            <Text style={[styles.statePillText, { color: action.after.color }]}>
              {action.after.label}
            </Text>
          </Animated.View>
        </View>
      </View>

      {/* API Response */}
      {flipped && (
        <View style={styles.apiResponse}>
          <Text style={styles.apiResponseLabel}>Mock API Response:</Text>
          <Text style={styles.apiResponseText}>
            {JSON.stringify(action.apiResponse, null, 2)}
          </Text>
        </View>
      )}
    </View>
  );
}

export default function DashboardScreen() {
  const router = useRouter();
  const [revealed, setRevealed] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const fadeIn = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeIn, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
    setTimeout(() => setRevealed(true), 600);
    setTimeout(() => setShowStats(true), 2400);
  }, []);

  const handleNewReport = () => {
    router.push("/");
  };

  return (
    <Animated.View style={[styles.root, { opacity: fadeIn }]}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />

      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Command Dashboard</Text>
          <Text style={styles.headerSub}>
            Case PK-2026-001 — Threat Neutralized
          </Text>
        </View>
        <View style={styles.neutralizedBadge}>
          <Text style={styles.neutralizedText}>NEUTRALIZED</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Threat Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Threat Summary</Text>
          <View style={styles.summaryRow}>
            {[
              {
                value: "87",
                label: "Severity Score",
                color: COLORS.accent,
              },
              {
                value: "HIGH",
                label: "Risk Level",
                color: COLORS.red,
              },
              {
                value: "3",
                label: "Actions Taken",
                color: COLORS.accent,
              },
            ].map((item, i) => (
              <React.Fragment key={i}>
                {i > 0 && <View style={styles.summaryDivider} />}
                <View style={styles.summaryItem}>
                  <Text
                    style={[styles.summaryItemValue, { color: item.color }]}
                  >
                    {item.value}
                  </Text>
                  <Text style={styles.summaryItemLabel}>{item.label}</Text>
                </View>
              </React.Fragment>
            ))}
          </View>
          <View style={styles.narrativeBox}>
            <Text style={styles.narrativeLabel}>Threat Narrative</Text>
            <Text style={styles.narrativeText}>
              This number appeared in 3 complaint clusters over 14 days. The URL
              shares infrastructure with 2 previously flagged domains. Pattern
              matches the March 2025 fake BISP campaign.
            </Text>
          </View>
        </View>

        <Text style={styles.sectionLabel}>COUNTERMEASURE RESULTS</Text>

        {ACTIONS.map((action) => (
          <ActionCard key={action.id} action={action} revealed={revealed} />
        ))}

        {showStats && (
          <>
            <Text style={styles.sectionLabel}>LIVE COUNTERS</Text>
            <View style={styles.statsGrid}>
              {STATS.map((stat, i) => (
                <View key={i} style={styles.statCard}>
                  <View style={styles.statIconBox}>
                    <Text style={styles.statIconText}>{stat.symbol}</Text>
                  </View>
                  <Text style={styles.statValue}>{stat.value}</Text>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                </View>
              ))}
            </View>
          </>
        )}

        <View style={styles.productionNote}>
          <Text style={styles.productionNoteTitle}>Production Readiness</Text>
          <Text style={styles.productionNoteText}>
            In production, these actions would call Jazz's Network Management
            API and SBP's fraud endpoint. The request/response structure is
            replicated exactly — only credentials are simulated.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.backBtn}
          onPress={handleNewReport}
          activeOpacity={0.75}
        >
          <Text style={styles.backBtnText}>Submit a New Report</Text>
        </TouchableOpacity>

        <View style={{ height: 30 }} />
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 54,
    paddingBottom: 16,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    color: COLORS.accent,
    fontSize: 17,
    fontWeight: "800",
  },
  headerSub: { color: COLORS.textMuted, fontSize: 11, marginTop: 2 },
  neutralizedBadge: {
    backgroundColor: "#0D2010",
    borderWidth: 1,
    borderColor: COLORS.green,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  neutralizedText: {
    color: COLORS.green,
    fontSize: 10,
    fontWeight: "800",
  },
  scroll: { flex: 1 },
  scrollContent: { padding: 16 },
  summaryCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 16,
  },
  summaryTitle: {
    color: COLORS.red,
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  summaryItem: { flex: 1, alignItems: "center" },
  summaryItemValue: { fontSize: 22, fontWeight: "900" },
  summaryItemLabel: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
  summaryDivider: {
    width: 1,
    height: 36,
    backgroundColor: COLORS.border,
  },
  narrativeBox: {
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    padding: 12,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.yellow,
  },
  narrativeLabel: {
    color: COLORS.yellow,
    fontSize: 10,
    fontWeight: "700",
    marginBottom: 4,
  },
  narrativeText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  sectionLabel: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginBottom: 10,
    marginTop: 4,
  },
  actionCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 12,
  },
  actionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 12,
  },
  actionIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  actionIconText: {
    color: COLORS.accent,
    fontSize: 13,
    fontWeight: "800",
  },
  actionInfo: { flex: 1 },
  actionTitle: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: "700",
  },
  actionValue: {
    color: COLORS.accent,
    fontSize: 13,
    fontFamily: "monospace",
    marginTop: 2,
  },
  actionNetwork: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 1,
  },
  stateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
    minHeight: 70,
  },
  stateBox: { flex: 1, alignItems: "center", minHeight: 56 },
  stateBoxLabel: {
    color: COLORS.textMuted,
    fontSize: 10,
    fontWeight: "700",
    marginBottom: 6,
  },
  stateArrow: {
    color: COLORS.textMuted,
    fontSize: 18,
    paddingTop: 20,
  },
  statePill: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    gap: 4,
    width: "100%",
    justifyContent: "center",
  },
  statePillText: { fontSize: 11, fontWeight: "800" },
  apiResponse: {
    backgroundColor: "#080C14",
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  apiResponseLabel: {
    color: COLORS.textMuted,
    fontSize: 10,
    marginBottom: 4,
  },
  apiResponseText: {
    color: COLORS.green,
    fontSize: 11,
    fontFamily: "monospace",
    lineHeight: 16,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: COLORS.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    alignItems: "center",
  },
  statIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.accentDim,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 6,
  },
  statIconText: {
    color: COLORS.accent,
    fontSize: 14,
    fontWeight: "900",
  },
  statValue: {
    color: COLORS.accent,
    fontSize: 26,
    fontWeight: "900",
  },
  statLabel: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 2,
    textAlign: "center",
  },
  productionNote: {
    backgroundColor: "#0A1020",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.accentDim,
    padding: 14,
    marginBottom: 16,
  },
  productionNoteTitle: {
    color: COLORS.accent,
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 6,
  },
  productionNoteText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  backBtn: {
    backgroundColor: COLORS.accent,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    elevation: 6,
  },
  backBtnText: {
    color: COLORS.bg,
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
});
