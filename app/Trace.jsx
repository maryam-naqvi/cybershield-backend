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
  bg: "#080C18",
  surface: "#0D1221",
  card: "#111827",
  border: "#1E3A5F",
  accent: "#00D4FF",
  accentDim: "#003D5C",
  green: "#00FF88",
  red: "#FF3B5C",
  yellow: "#FFB800",
  purple: "#A855F7",
  textPrimary: "#E8F4FD",
  textSecondary: "#6B8CAE",
  textMuted: "#3A5068",
};

const AGENT_STEPS = [
  {
    agentId: 0,
    agentName: "Agent 0 — Triage Orchestrator",
    icon: "A0",
    color: COLORS.purple,
    delay: 500,
    logs: [
      { t: 600, text: "Input received. Parsing payload..." },
      { t: 1200, text: "Detected: Text message with embedded URL" },
      { t: 1800, text: "Routing to OSINT Extractor..." },
    ],
    status: "ROUTED",
  },
  {
    agentId: 1,
    agentName: "Agent 1 — OSINT Extractor",
    icon: "A1",
    color: COLORS.accent,
    delay: 2800,
    logs: [
      { t: 3000, text: "Running entity extraction..." },
      { t: 3600, text: "Phone identified: +92-312-1234567" },
      { t: 4200, text: "URL identified: bisp-help-pk.xyz" },
      { t: 4800, text: 'Keyword match: "BISP subsidy"' },
      { t: 5400, text: "Transferring to Threat Analyst..." },
    ],
    status: "EXTRACTED",
  },
  {
    agentId: 2,
    agentName: "Agent 2 — Threat Analyst",
    icon: "A2",
    color: COLORS.yellow,
    delay: 6000,
    logs: [
      { t: 6200, text: "Cross-referencing scam database..." },
      { t: 6900, text: "Phone found in 3 complaint clusters" },
      { t: 7600, text: "URL shares infrastructure with 2 flagged domains" },
      { t: 8300, text: "Pattern match: March 2025 BISP campaign" },
      { t: 9000, text: "Severity Score: 87/100 — HIGH RISK" },
    ],
    status: "ANALYZED",
    severity: 87,
  },
  {
    agentId: 3,
    agentName: "Agent 3 — Active Defender",
    icon: "A3",
    color: COLORS.green,
    delay: 9500,
    logs: [
      { t: 9700, text: "Threat narrative received..." },
      { t: 10400, text: "Initiating network blackhole via Jazz" },
      { t: 11100, text: "Requesting account freeze via SBP" },
      { t: 11800, text: "Submitting domain takedown to PKNIC" },
      { t: 12500, text: "All countermeasures dispatched successfully." },
    ],
    status: "DEFENDED",
  },
];

function useTimer() {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => setElapsed((e) => e + 100), 100);
    return () => clearInterval(interval);
  }, []);
  return elapsed;
}

function AgentCard({ step, elapsed, isActive, isDone }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;
  const triggered = useRef(false);

  useEffect(() => {
    if (elapsed >= step.delay && !triggered.current) {
      triggered.current = true;
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }),
      ]).start();
    }
  }, [elapsed]);

  const visibleLogs = step.logs.filter((l) => elapsed >= l.t);

  if (elapsed < step.delay) return null;

  return (
    <Animated.View
      style={[
        styles.agentCard,
        {
          borderColor: step.color,
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }],
        },
        isActive && styles.agentCardActive,
      ]}
    >
      <View style={styles.agentHeader}>
        <View
          style={[styles.agentIconBox, { backgroundColor: step.color + "22" }]}
        >
          <Text style={[styles.agentIconText, { color: step.color }]}>
            {step.icon}
          </Text>
        </View>
        <Text style={[styles.agentName, { color: step.color }]}>
          {step.agentName}
        </Text>
        {isDone ? (
          <View
            style={[
              styles.badge,
              {
                backgroundColor: step.color + "22",
                borderColor: step.color,
              },
            ]}
          >
            <Text style={[styles.badgeText, { color: step.color }]}>
              {step.status}
            </Text>
          </View>
        ) : isActive ? (
          <View
            style={[
              styles.badge,
              {
                backgroundColor: "#FF380022",
                borderColor: COLORS.red,
              },
            ]}
          >
            <Text style={[styles.badgeText, { color: COLORS.red }]}>
              RUNNING
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.logBox}>
        {visibleLogs.map((log, i) => (
          <View key={i} style={styles.logRow}>
            <Text style={styles.logDot}>›</Text>
            <Text style={styles.logText}>{log.text}</Text>
          </View>
        ))}
        {isActive && visibleLogs.length < step.logs.length && (
          <View style={styles.logRow}>
            <Text style={[styles.logDot, { color: step.color }]}>▋</Text>
            <Text style={[styles.logText, { color: step.color }]}>
              Processing...
            </Text>
          </View>
        )}
      </View>

      {step.severity && isDone && (
        <View style={styles.severityBox}>
          <View style={styles.severityRow}>
            <Text style={styles.severityLabel}>Threat Level</Text>
            <Text style={[styles.severityValue, { color: COLORS.red }]}>
              {step.severity}/100
            </Text>
          </View>
          <View style={styles.severityBar}>
            <View
              style={[styles.severityFill, { width: `${step.severity}%` }]}
            />
          </View>
          <Text style={styles.severityTag}>HIGH RISK</Text>
        </View>
      )}
    </Animated.View>
  );
}

export default function TraceScreen() {
  const router = useRouter();
  const elapsed = useTimer();
  const scrollRef = useRef(null);
  const pipelineDone = elapsed >= 13000;

  const currentAgent = AGENT_STEPS.findIndex(
    (s, i) =>
      elapsed >= s.delay &&
      (i === AGENT_STEPS.length - 1 || elapsed < AGENT_STEPS[i + 1].delay),
  );

  useEffect(() => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 200);
  }, [elapsed]);

  const handleViewDashboard = () => {
    router.push("./Dashboard");
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />

      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Agent Trace Panel</Text>
          <Text style={styles.caseId}>CASE ID: PK-2026-001</Text>
        </View>
        <View
          style={[
            styles.pipelineStatus,
            pipelineDone && styles.pipelineStatusDone,
          ]}
        >
          <View
            style={[
              styles.pulseDot,
              pipelineDone && { backgroundColor: COLORS.green },
            ]}
          />
          <Text
            style={[
              styles.pipelineStatusText,
              pipelineDone && { color: COLORS.green },
            ]}
          >
            {pipelineDone ? "COMPLETE" : "ACTIVE"}
          </Text>
        </View>
      </View>

      {/* Pipeline Flow Bar */}
      <View style={styles.flowBar}>
        {AGENT_STEPS.map((s, i) => (
          <React.Fragment key={i}>
            <View
              style={[
                styles.flowNode,
                elapsed >= s.delay && {
                  backgroundColor: s.color + "33",
                  borderColor: s.color,
                },
              ]}
            >
              <Text
                style={[
                  styles.flowNodeLabel,
                  elapsed >= s.delay && { color: s.color },
                ]}
              >
                A{s.agentId}
              </Text>
            </View>
            {i < AGENT_STEPS.length - 1 && (
              <Text
                style={[
                  styles.flowArrow,
                  elapsed >= AGENT_STEPS[i + 1].delay && {
                    color: AGENT_STEPS[i + 1].color,
                  },
                ]}
              >
                →
              </Text>
            )}
          </React.Fragment>
        ))}
      </View>

      {/* Active / Done Banner */}
      {!pipelineDone && currentAgent >= 0 && (
        <View style={styles.activeAgentBanner}>
          <Text style={styles.activeAgentLabel}>NOW EXECUTING: </Text>
          <Text
            style={[
              styles.activeAgentName,
              { color: AGENT_STEPS[currentAgent].color },
            ]}
          >
            {AGENT_STEPS[currentAgent].agentName}
          </Text>
        </View>
      )}
      {pipelineDone && (
        <View style={styles.successBanner}>
          <Text style={styles.successText}>
            Threat Neutralized — Pipeline Complete
          </Text>
        </View>
      )}

      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
      >
        {AGENT_STEPS.map((step, i) => {
          const nextStep = AGENT_STEPS[i + 1];
          const isDone = nextStep ? elapsed >= nextStep.delay : pipelineDone;
          return (
            <AgentCard
              key={i}
              step={step}
              elapsed={elapsed}
              isActive={currentAgent === i}
              isDone={isDone}
            />
          );
        })}
        <View style={{ height: 20 }} />
      </ScrollView>

      {pipelineDone && (
        <View style={styles.bottomBar}>
          <TouchableOpacity
            style={styles.dashboardBtn}
            onPress={handleViewDashboard}
            activeOpacity={0.85}
          >
            <Text style={styles.dashboardBtnText}>View Command Dashboard</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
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
    paddingBottom: 14,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    color: COLORS.accent,
    fontSize: 17,
    fontWeight: "800",
  },
  caseId: { color: COLORS.textMuted, fontSize: 11, marginTop: 2 },
  pipelineStatus: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.red,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 5,
  },
  pipelineStatusDone: { borderColor: COLORS.green },
  pulseDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.red,
  },
  pipelineStatusText: {
    color: COLORS.red,
    fontWeight: "700",
    fontSize: 11,
  },
  flowBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 6,
  },
  flowNode: {
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.textMuted,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: COLORS.card,
  },
  flowNodeLabel: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: "700",
  },
  flowArrow: {
    color: COLORS.textMuted,
    fontSize: 16,
    fontWeight: "700",
  },
  activeAgentBanner: {
    backgroundColor: "#0A0020",
    borderBottomWidth: 1,
    borderColor: COLORS.purple,
    paddingHorizontal: 20,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  activeAgentLabel: { color: COLORS.textMuted, fontSize: 11 },
  activeAgentName: { fontSize: 13, fontWeight: "700" },
  successBanner: {
    backgroundColor: "#0A1F0A",
    borderBottomWidth: 1,
    borderColor: COLORS.green,
    paddingHorizontal: 20,
    paddingVertical: 10,
    alignItems: "center",
  },
  successText: {
    color: COLORS.green,
    fontWeight: "700",
    fontSize: 13,
  },
  scroll: { flex: 1 },
  scrollContent: { padding: 16 },
  agentCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 12,
  },
  agentCardActive: {
    elevation: 6,
  },
  agentHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  agentIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  agentIconText: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  agentName: { flex: 1, fontSize: 13, fontWeight: "700" },
  badge: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: { fontSize: 10, fontWeight: "800" },
  logBox: {
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    padding: 10,
    gap: 4,
  },
  logRow: {
    flexDirection: "row",
    gap: 6,
    alignItems: "flex-start",
  },
  logDot: {
    color: COLORS.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  logText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 20,
    flex: 1,
  },
  severityBox: { marginTop: 12 },
  severityRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  severityLabel: { color: COLORS.textSecondary, fontSize: 12 },
  severityValue: { fontSize: 13, fontWeight: "800" },
  severityBar: {
    height: 6,
    backgroundColor: COLORS.surface,
    borderRadius: 3,
    overflow: "hidden",
    marginBottom: 6,
  },
  severityFill: {
    height: 6,
    backgroundColor: COLORS.red,
    borderRadius: 3,
  },
  severityTag: {
    color: COLORS.red,
    fontSize: 12,
    fontWeight: "700",
  },
  bottomBar: {
    padding: 16,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  dashboardBtn: {
    backgroundColor: COLORS.green,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },
  dashboardBtnText: {
    color: COLORS.bg,
    fontSize: 15,
    fontWeight: "800",
  },
});
