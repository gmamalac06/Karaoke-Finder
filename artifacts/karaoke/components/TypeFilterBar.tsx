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

  return (
    <View style={{ overflow: "visible" }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        bounces={true}
        contentContainerStyle={{
          paddingLeft: 12,
          paddingRight: 32,
          gap: 8,
          flexDirection: "row",
          alignItems: "center",
        }}
      >
        {SONG_TYPES.map((type) => {
          const active = activeTypes.has(type);
          const tc = getTypeColor(type, colors as unknown as Record<string, string>);
          const icon = getTypeIcon(type) as keyof typeof Ionicons.glyphMap;
          const count = counts[type] || 0;
          return (
            <TouchableOpacity
              key={type}
              style={{
                flexDirection: "row",
                alignItems: "center",
                paddingHorizontal: 12,
                paddingVertical: 7,
                borderRadius: 30,
                borderWidth: 1.5,
                gap: 5,
                backgroundColor: active ? tc + "20" : colors.card,
                borderColor: active ? tc : colors.border,
              }}
              onPress={() => onToggle(type)}
              testID={`filter-${type}`}
            >
              <Ionicons
                name={icon}
                size={13}
                color={active ? tc : colors.mutedForeground}
              />
              <Text
                style={{
                  fontSize: 12,
                  fontFamily: "Inter_600SemiBold",
                  letterSpacing: 0.3,
                  color: active ? tc : colors.mutedForeground,
                }}
              >
                {TYPE_LABELS[type]}
              </Text>
              {count > 0 && (
                <Text
                  style={{
                    fontSize: 10,
                    fontFamily: "Inter_500Medium",
                    opacity: 0.7,
                    color: active ? tc : colors.mutedForeground,
                  }}
                >
                  {count > 9999 ? "9999+" : count}
                </Text>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}
