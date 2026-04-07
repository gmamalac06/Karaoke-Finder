import { Ionicons } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SearchBar } from "@/components/SearchBar";
import { SongCard } from "@/components/SongCard";
import { ALL_SONGS, type Song } from "@/constants/songs-data";
import { useFavorites } from "@/context/FavoritesContext";
import { useColors } from "@/hooks/useColors";

export default function FavoritesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { favorites } = useFavorites();
  const [query, setQuery] = useState("");

  const favoriteSongs = useMemo(() => {
    const songs = ALL_SONGS.filter((s) => favorites.has(s.num));
    if (!query.trim()) return songs;
    const q = query.toLowerCase().trim();
    return songs.filter(
      (s) =>
        s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q)
    );
  }, [favorites, query]);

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
    titleRow: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 12,
    },
    title: {
      fontSize: 26,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
      flex: 1,
    },
    badge: {
      backgroundColor: "#ef444420",
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 20,
    },
    badgeText: {
      fontSize: 12,
      fontFamily: "Inter_600SemiBold",
      color: "#ef4444",
    },
    emptyContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingTop: 80,
      gap: 12,
    },
    emptyTitle: {
      fontSize: 18,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
    },
    emptyText: {
      fontSize: 14,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      textAlign: "center",
      paddingHorizontal: 32,
    },
    listContent: {
      paddingBottom: Platform.OS === "web" ? 34 + 84 : insets.bottom + 84,
      paddingTop: 4,
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>Favorites</Text>
          {favorites.size > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{favorites.size}</Text>
            </View>
          )}
        </View>
        {favorites.size > 0 && (
          <SearchBar
            value={query}
            onChangeText={setQuery}
            placeholder="Search favorites..."
          />
        )}
      </View>

      {favorites.size === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="heart-outline" size={56} color={colors.border} />
          <Text style={styles.emptyTitle}>No favorites yet</Text>
          <Text style={styles.emptyText}>
            Tap the heart icon on any song to save it here for quick access
          </Text>
        </View>
      ) : (
        <FlatList
          data={favoriteSongs}
          renderItem={({ item }) => (
            <SongCard song={item} query={query.trim() ? query : undefined} />
          )}
          keyExtractor={(item) => `fav-${item.num}`}
          contentContainerStyle={styles.listContent}
          scrollEnabled={favoriteSongs.length > 0}
          showsVerticalScrollIndicator={false}
          maxToRenderPerBatch={20}
          initialNumToRender={20}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="search" size={40} color={colors.border} />
              <Text style={styles.emptyText}>
                No favorites match "{query}"
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}
