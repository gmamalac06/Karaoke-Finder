import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
  useColorScheme,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSearchHistory } from "@/context/SearchHistoryContext";
import { useSettings, type ThemeMode } from "@/context/SettingsContext";
import { useColors } from "@/hooks/useColors";

const ABOUT_TEXT =
  "This was made for Inggan's friends that is not able to find any song list when singing on the beach 🏖️";

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { settings, updateSettings } = useSettings();
  const { clearHistory } = useSearchHistory();
  const colorScheme = useColorScheme();

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      paddingTop: Platform.OS === "web" ? 67 : insets.top + 8,
      paddingHorizontal: 16,
      paddingBottom: 12,
      backgroundColor: colors.background,
    },
    title: {
      fontSize: 26,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
    },
    section: {
      marginTop: 24,
      paddingHorizontal: 16,
    },
    sectionTitle: {
      fontSize: 11,
      fontFamily: "Inter_600SemiBold",
      color: colors.mutedForeground,
      letterSpacing: 1,
      marginBottom: 8,
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 16,
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    rowLast: {
      borderBottomWidth: 0,
    },
    rowIcon: {
      width: 32,
      height: 32,
      borderRadius: 8,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 12,
    },
    rowLabel: {
      flex: 1,
      fontSize: 15,
      fontFamily: "Inter_500Medium",
      color: colors.foreground,
    },
    rowValue: {
      fontSize: 14,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
    },
    themeOptions: {
      flexDirection: "row",
      gap: 8,
      paddingTop: 8,
    },
    themeBtn: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: 10,
      alignItems: "center",
      borderWidth: 1.5,
    },
    themeBtnText: {
      fontSize: 13,
      fontFamily: "Inter_600SemiBold",
    },
    aboutCard: {
      backgroundColor: colors.primary + "15",
      borderRadius: colors.radius,
      borderWidth: 1,
      borderColor: colors.primary + "30",
      padding: 16,
      gap: 8,
    },
    aboutTitle: {
      fontSize: 14,
      fontFamily: "Inter_700Bold",
      color: colors.primary,
    },
    aboutText: {
      fontSize: 14,
      fontFamily: "Inter_400Regular",
      color: colors.foreground,
      lineHeight: 20,
    },
    clearBtn: {
      backgroundColor: "#ef444415",
      borderRadius: colors.radius,
      borderWidth: 1,
      borderColor: "#ef444430",
      padding: 14,
      alignItems: "center",
    },
    clearBtnText: {
      fontSize: 14,
      fontFamily: "Inter_600SemiBold",
      color: "#ef4444",
    },
    scrollContent: {
      paddingBottom: Platform.OS === "web" ? 34 + 84 : insets.bottom + 84,
    },
  });

  const themeOptions: { value: ThemeMode; label: string }[] = [
    { value: "system", label: "System" },
    { value: "light", label: "Light" },
    { value: "dark", label: "Dark" },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Theme */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>APPEARANCE</Text>
          <View style={styles.themeOptions}>
            {themeOptions.map((opt) => {
              const active = settings.themeMode === opt.value;
              return (
                <TouchableOpacity
                  key={opt.value}
                  style={[
                    styles.themeBtn,
                    {
                      backgroundColor: active
                        ? colors.primary + "20"
                        : colors.card,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => updateSettings({ themeMode: opt.value })}
                  testID={`theme-${opt.value}`}
                >
                  <Text
                    style={[
                      styles.themeBtnText,
                      {
                        color: active ? colors.primary : colors.mutedForeground,
                      },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Data */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>DATA</Text>
          <View style={styles.card}>
            <View style={[styles.row, styles.rowLast]}>
              <View
                style={[
                  styles.rowIcon,
                  { backgroundColor: "#ef444415" },
                ]}
              >
                <Ionicons name="time" size={16} color="#ef4444" />
              </View>
              <Text style={styles.rowLabel}>Clear search history</Text>
              <TouchableOpacity
                onPress={clearHistory}
                style={[
                  styles.themeBtn,
                  {
                    flex: 0,
                    paddingHorizontal: 12,
                    borderColor: "#ef444440",
                    backgroundColor: "#ef444415",
                  },
                ]}
                testID="clear-history"
              >
                <Text
                  style={[styles.themeBtnText, { color: "#ef4444" }]}
                >
                  Clear
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>INFO</Text>
          <View style={styles.card}>
            <View style={[styles.row]}>
              <View
                style={[styles.rowIcon, { backgroundColor: colors.primary + "15" }]}
              >
                <Ionicons name="musical-notes" size={16} color={colors.primary} />
              </View>
              <Text style={styles.rowLabel}>Song database</Text>
              <Text style={styles.rowValue}>30,251 songs</Text>
            </View>
            <View style={[styles.row]}>
              <View
                style={[styles.rowIcon, { backgroundColor: colors.mp3 + "15" }]}
              >
                <Ionicons name="wifi-outline" size={16} color={colors.mp3} />
              </View>
              <Text style={styles.rowLabel}>Works offline</Text>
              <Ionicons name="checkmark-circle" size={18} color={colors.video} />
            </View>
            <View style={[styles.row, styles.rowLast]}>
              <View
                style={[styles.rowIcon, { backgroundColor: colors.mtv + "15" }]}
              >
                <Ionicons name="code-slash-outline" size={16} color={colors.mtv} />
              </View>
              <Text style={styles.rowLabel}>Version</Text>
              <Text style={styles.rowValue}>1.0.0</Text>
            </View>
          </View>
        </View>

        {/* About */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ABOUT</Text>
          <View style={styles.aboutCard}>
            <Text style={styles.aboutTitle}>About KaraokeFinder</Text>
            <Text style={styles.aboutText}>{ABOUT_TEXT}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
