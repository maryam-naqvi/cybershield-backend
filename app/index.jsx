import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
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

const SAMPLE_SCAM =
  "BISP Alert: Your PKR 25,000 subsidy has been approved. Claim now:\nbisp-help-pk.xyz/claim\nContact: 0312-1234567";

function detectInputType(text) {
  const trimmed = text.trim();
  if (!trimmed) return null;
  const urlPattern = /^(https?:\/\/|www\.)|(\.[a-z]{2,}(\/|$))/i;
  return urlPattern.test(trimmed) ? "URL" : "TEXT";
}

export default function IntakeScreen() {
  const router = useRouter();
  const [inputText, setInputText] = useState("");

  const inputType = detectInputType(inputText);

  const loadSample = () => setInputText(SAMPLE_SCAM);

  const handleSubmit = () => {
    if (!inputText.trim()) {
      Alert.alert(
        "Empty Input",
        "Please enter scam text or a suspicious URL to analyze.",
        [{ text: "OK" }],
      );
      return;
    }
    router.push("./Trace");
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.shieldIcon}>
            <Ionicons name="shield-checkmark" size={24} color={COLORS.accent} />
          </View>
          <View>
            <Text style={styles.headerTitle}>CyberShield</Text>
            <Text style={styles.headerSub}>Pakistan Anti-Scam AI</Text>
          </View>
        </View>
        <View style={styles.liveChip}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>LIVE</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Alert Banner */}
        <View style={styles.alertBanner}>
          <Ionicons name="warning" size={20} color={COLORS.yellow} />
          <Text style={styles.alertText}>
            Submit a report — the AI will analyze it immediately
          </Text>
        </View>

        {/* Single Input Card */}
        <View style={styles.inputCard}>
          <View style={styles.inputLabelRow}>
            <Text style={styles.inputLabel}>
              Paste scam text or a suspicious URL:
            </Text>
            {inputType && (
              <View
                style={[
                  styles.detectedBadge,
                  {
                    borderColor:
                      inputType === "URL" ? COLORS.accent : COLORS.green,
                    backgroundColor:
                      inputType === "URL"
                        ? COLORS.accent + "18"
                        : COLORS.green + "18",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.detectedBadgeText,
                    {
                      color: inputType === "URL" ? COLORS.accent : COLORS.green,
                    },
                  ]}
                >
                  {inputType === "URL" ? "URL Detected" : "Text Detected"}
                </Text>
              </View>
            )}
          </View>

          <TextInput
            style={styles.textInput}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Paste a scam message or suspicious link here..."
            placeholderTextColor={COLORS.textMuted}
            multiline
            numberOfLines={6}
            textAlignVertical="top"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <TouchableOpacity
            style={styles.sampleBtn}
            onPress={loadSample}
            activeOpacity={0.75}
          >
            <Text style={styles.sampleBtnText}>Load Sample Scam (Demo)</Text>
          </TouchableOpacity>
        </View>

        {/* Chat Preview */}
        {inputText.trim().length > 0 && (
          <View style={styles.chatPreview}>
            <Text style={styles.chatPreviewLabel}>
              Preview — WhatsApp style:
            </Text>
            <View style={styles.chatBubble}>
              <Text style={styles.chatBubbleSender}>Unknown Number</Text>
              <Text style={styles.chatBubbleText}>{inputText}</Text>
              <Text style={styles.chatBubbleTime}>
                {new Date().toLocaleTimeString("en-PK", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </Text>
            </View>
          </View>
        )}

        {/* Info Cards */}
        <View style={styles.infoRow}>
          {[
            { icon: "search", label: "OSINT\nExtraction" },
            { icon: "analytics", label: "Threat\nAnalysis" },
            { icon: "shield-checkmark", label: "Active\nDefense" },
          ].map((item, i) => (
            <View key={i} style={styles.infoCard}>
              <Ionicons
                name={item.icon}
                size={24}
                color={COLORS.accent}
                style={{ marginBottom: 6 }}
              />
              <Text style={styles.infoLabel}>{item.label}</Text>
            </View>
          ))}
        </View>

        {/* Submit */}
        <TouchableOpacity
          style={[
            styles.analyzeBtn,
            !inputText.trim() && styles.analyzeBtnDisabled,
          ]}
          onPress={handleSubmit}
          activeOpacity={0.85}
        >
          <Text style={styles.analyzeBtnText}>Analyze Threat</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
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
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  shieldIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.accentDim,
    justifyContent: "center",
    alignItems: "center",
  },
  shieldSymbol: { fontSize: 20, color: COLORS.accent },
  headerTitle: {
    color: COLORS.accent,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: 1,
  },
  headerSub: { color: COLORS.textSecondary, fontSize: 11, marginTop: 1 },
  liveChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0D2010",
    borderColor: COLORS.green,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 5,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.green,
  },
  liveText: { color: COLORS.green, fontSize: 11, fontWeight: "700" },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 40 },
  alertBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1A1200",
    borderWidth: 1,
    borderColor: COLORS.yellow,
    borderRadius: 10,
    padding: 12,
    marginTop: 16,
    gap: 8,
  },
  alertIcon: { fontSize: 18, color: COLORS.yellow },
  alertText: { color: COLORS.yellow, fontSize: 13, flex: 1 },
  inputCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  inputLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  inputLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
    flex: 1,
  },
  detectedBadge: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginLeft: 8,
  },
  detectedBadgeText: {
    fontSize: 10,
    fontWeight: "700",
  },
  textInput: {
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    padding: 12,
    color: COLORS.textPrimary,
    fontSize: 14,
    minHeight: 130,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sampleBtn: {
    marginTop: 10,
    alignSelf: "flex-start",
    backgroundColor: "#1A1200",
    borderWidth: 1,
    borderColor: COLORS.yellow,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  sampleBtnText: { color: COLORS.yellow, fontSize: 12, fontWeight: "600" },
  chatPreview: { marginTop: 14 },
  chatPreviewLabel: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginBottom: 6,
  },
  chatBubble: {
    backgroundColor: "#1A2D1A",
    borderRadius: 14,
    borderTopLeftRadius: 2,
    padding: 12,
    borderWidth: 1,
    borderColor: "#2A4A2A",
    maxWidth: "85%",
  },
  chatBubbleSender: {
    color: COLORS.green,
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 4,
  },
  chatBubbleText: { color: COLORS.textPrimary, fontSize: 14, lineHeight: 20 },
  chatBubbleTime: {
    color: COLORS.textMuted,
    fontSize: 10,
    marginTop: 6,
    textAlign: "right",
  },
  infoRow: { flexDirection: "row", gap: 8, marginTop: 16 },
  infoCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    alignItems: "center",
  },
  infoLabel: {
    color: COLORS.textSecondary,
    fontSize: 11,
    textAlign: "center",
    lineHeight: 16,
  },
  analyzeBtn: {
    backgroundColor: COLORS.accent,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 20,
    elevation: 8,
  },
  analyzeBtnDisabled: {
    backgroundColor: COLORS.accentDim,
    elevation: 0,
  },
  analyzeBtnText: {
    color: COLORS.bg,
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
});
