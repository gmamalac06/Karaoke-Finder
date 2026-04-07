import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { getTypeColor, getTypeIcon, SONG_TYPES } from "@/constants/songs-data";
import { useColors } from "@/hooks/useColors";

interface Props {
  activeTypes: Set<string>;
  onToggle: (type: string) => void;
  counts: Record<string, number>;
}

const TYPE_LABELS: Record<string, string> = {
  MIDI: "MIDI",
  MP3: "MP3",
  MTV: "MTV",
  Video: "Video",
  Movie: "Movie",
};

export function TypeFilterBar({ activeTypes, onToggle, counts }: Props) {
  const colors = useColors();

  const styles = StyleSheet.create({
    scroll: {
      paddingHorizontal: 12,
    },
    btn: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 30,
      marginHorizontal: 4,
      borderWidth: 1.5,
      gap: 5,
    },
    label: {
      fontSize: 12,
      fontFamily: "Inter_600SemiBold",
      letterSpacing: 0.3,
    },
    count: {
      fontSize: 10,
      fontFamily: "Inter_500Medium",
      opacity: 0.7,
    },
  });

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scroll}
    >
      {SONG_TYPES.map((type) => {
        const active = activeTypes.has(type);
        const tc = getTypeColor(type, colors as unknown as Record<string, string>);
        const icon = getTypeIcon(type) as keyof typeof Ionicons.glyphMap;
        const count = counts[type] || 0;
        return (
          <TouchableOpacity
            key={type}
            style={[
              styles.btn,
              {
                backgroundColor: active ? tc + "20" : colors.card,
                borderColor: active ? tc : colors.border,
              },
            ]}
            onPress={() => onToggle(type)}
            testID={`filter-${type}`}
          >
            <Ionicons name={icon} size={13} color={active ? tc : colors.mutedForeground} />
            <Text style={[styles.label, { color: active ? tc : colors.mutedForeground }]}>
              {TYPE_LABELS[type]}
            </Text>
            {count > 0 && (
              <Text style={[styles.count, { color: active ? tc : colors.mutedForeground }]}>
                {count > 9999 ? "9999+" : count}
              </Text>
            )}
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}
