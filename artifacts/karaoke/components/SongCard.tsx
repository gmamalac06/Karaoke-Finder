import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useCallback } from "react";
import {
  Animated,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useFavorites } from "@/context/FavoritesContext";
import { useColors } from "@/hooks/useColors";
import { getTypeColor, getTypeIcon, type Song } from "@/constants/songs-data";

interface Props {
  song: Song;
  query?: string;
  onPress?: (song: Song) => void;
}

function HighlightText({
  text,
  query,
  style,
  colors,
}: {
  text: string;
  query?: string;
  style?: object;
  colors: ReturnType<typeof useColors>;
}) {
  if (!query || query.length < 1) {
    return <Text style={style}>{text}</Text>;
  }
  const lower = text.toLowerCase();
  const lowerQ = query.toLowerCase();
  const idx = lower.indexOf(lowerQ);
  if (idx === -1) return <Text style={style}>{text}</Text>;

  return (
    <Text style={style}>
      {text.slice(0, idx)}
      <Text style={{ color: colors.accent, fontFamily: "Inter_700Bold" }}>
        {text.slice(idx, idx + query.length)}
      </Text>
      {text.slice(idx + query.length)}
    </Text>
  );
}

export function SongCard({ song, query, onPress }: Props) {
  const colors = useColors();
  const { isFavorite, toggleFavorite } = useFavorites();
  const fav = isFavorite(song.num);
  const typeColor = getTypeColor(song.type, colors as unknown as Record<string, string>);
  const typeIcon = getTypeIcon(song.type) as keyof typeof Ionicons.glyphMap;

  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  const handleFav = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleFavorite(song.num);
  }, [song.num, toggleFavorite]);

  const handlePress = useCallback(() => {
    if (!onPress) return;
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.97,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 80,
        useNativeDriver: true,
      }),
    ]).start();
    onPress(song);
  }, [onPress, song, scaleAnim]);

  const styles = StyleSheet.create({
    container: {
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      marginHorizontal: 16,
      marginVertical: 4,
      padding: 14,
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 3,
      elevation: 1,
    },
    numBadge: {
      width: 52,
      height: 52,
      borderRadius: colors.radius - 2,
      backgroundColor: typeColor + "18",
      alignItems: "center",
      justifyContent: "center",
      marginRight: 12,
    },
    numText: {
      fontSize: 12,
      fontFamily: "Inter_700Bold",
      color: typeColor,
      marginTop: 2,
    },
    info: {
      flex: 1,
    },
    title: {
      fontSize: 15,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
      marginBottom: 2,
    },
    artist: {
      fontSize: 13,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
    },
    typePill: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 20,
      backgroundColor: typeColor + "20",
      marginRight: 8,
    },
    typeText: {
      fontSize: 10,
      fontFamily: "Inter_600SemiBold",
      color: typeColor,
      letterSpacing: 0.5,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 4,
    },
    favBtn: {
      padding: 6,
    },
  });

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={styles.container}
        onPress={handlePress}
        activeOpacity={0.8}
        testID={`song-${song.num}`}
      >
        <View style={styles.numBadge}>
          <Ionicons name={typeIcon} size={18} color={typeColor} />
          <Text style={styles.numText}>{song.num}</Text>
        </View>
        <View style={styles.info}>
          <HighlightText
            text={song.title}
            query={query}
            style={styles.title}
            colors={colors}
          />
          <HighlightText
            text={song.artist || "Unknown Artist"}
            query={query}
            style={styles.artist}
            colors={colors}
          />
          <View style={styles.row}>
            <View style={styles.typePill}>
              <Text style={styles.typeText}>{song.type}</Text>
            </View>
            {song.category ? (
              <View
                style={[
                  styles.typePill,
                  { backgroundColor: colors.muted },
                ]}
              >
                <Text
                  style={[styles.typeText, { color: colors.mutedForeground }]}
                >
                  {song.category}
                </Text>
              </View>
            ) : null}
          </View>
        </View>
        <TouchableOpacity style={styles.favBtn} onPress={handleFav} testID={`fav-${song.num}`}>
          <Ionicons
            name={fav ? "heart" : "heart-outline"}
            size={22}
            color={fav ? "#ef4444" : colors.mutedForeground}
          />
        </TouchableOpacity>
      </TouchableOpacity>
    </Animated.View>
  );
}
