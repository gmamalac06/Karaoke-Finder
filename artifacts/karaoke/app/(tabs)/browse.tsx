import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AlphaIndex } from "@/components/AlphaIndex";
import { SongCard } from "@/components/SongCard";
import { TypeFilterBar } from "@/components/TypeFilterBar";
import { ALL_SONGS, SONG_TYPES, type Song } from "@/constants/songs-data";
import { useColors } from "@/hooks/useColors";

type ListItem =
  | { kind: "header"; letter: string }
  | { kind: "song"; song: Song };

const ALPHABET = "#ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export default function BrowseScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [activeTypes, setActiveTypes] = useState<Set<string>>(new Set());
  const [activeLetter, setActiveLetter] = useState("#");
  const flatListRef = useRef<FlatList<ListItem>>(null);

  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    SONG_TYPES.forEach((t) => {
      counts[t] = ALL_SONGS.filter((s) => s.type === t).length;
    });
    return counts;
  }, []);

  const filteredSongs = useMemo(() => {
    let songs = ALL_SONGS;
    if (activeTypes.size > 0) {
      songs = songs.filter((s) => activeTypes.has(s.type));
    }
    return [...songs].sort((a, b) =>
      a.title.localeCompare(b.title, undefined, { sensitivity: "base" })
    );
  }, [activeTypes]);

  const listItems = useMemo((): ListItem[] => {
    const items: ListItem[] = [];
    let lastLetter = "";
    for (const song of filteredSongs) {
      const first = song.title[0]?.toUpperCase() ?? "#";
      const letter = /[A-Z]/.test(first) ? first : "#";
      if (letter !== lastLetter) {
        items.push({ kind: "header", letter });
        lastLetter = letter;
      }
      items.push({ kind: "song", song });
    }
    return items;
  }, [filteredSongs]);

  const availableLetters = useMemo(() => {
    const letters = new Set<string>();
    filteredSongs.forEach((s) => {
      const first = s.title[0]?.toUpperCase() ?? "#";
      letters.add(/[A-Z]/.test(first) ? first : "#");
    });
    return letters;
  }, [filteredSongs]);

  const letterPositions = useMemo(() => {
    const map: Record<string, number> = {};
    listItems.forEach((item, i) => {
      if (item.kind === "header") map[item.letter] = i;
    });
    return map;
  }, [listItems]);

  const toggleType = useCallback((type: string) => {
    Haptics.selectionAsync();
    setActiveTypes((prev) => {
      const next = new Set(prev);
      if (next.has(type)) next.delete(type);
      else next.add(type);
      return next;
    });
  }, []);

  const handleLetterSelect = useCallback(
    (letter: string) => {
      Haptics.selectionAsync();
      setActiveLetter(letter);
      const idx = letterPositions[letter];
      if (idx !== undefined) {
        flatListRef.current?.scrollToIndex({ index: idx, animated: true });
      }
    },
    [letterPositions]
  );

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      paddingTop: Platform.OS === "web" ? 67 : insets.top + 8,
      paddingHorizontal: 16,
      paddingBottom: 4,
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
    countBadge: {
      backgroundColor: colors.muted,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 20,
    },
    countText: {
      fontSize: 12,
      fontFamily: "Inter_500Medium",
      color: colors.mutedForeground,
    },
    filterRow: {
      paddingVertical: 10,
    },
    listHeader: {
      paddingHorizontal: 16,
      paddingVertical: 6,
      backgroundColor: colors.muted,
      marginHorizontal: 16,
      marginVertical: 2,
      borderRadius: 8,
    },
    listHeaderText: {
      fontSize: 13,
      fontFamily: "Inter_700Bold",
      color: colors.mutedForeground,
      letterSpacing: 1,
    },
    listContent: {
      paddingBottom: Platform.OS === "web" ? 34 + 84 : insets.bottom + 84,
      paddingTop: 4,
    },
  });

  const renderItem = useCallback(
    ({ item }: { item: ListItem }) => {
      if (item.kind === "header") {
        return (
          <View style={styles.listHeader}>
            <Text style={styles.listHeaderText}>{item.letter}</Text>
          </View>
        );
      }
      return <SongCard song={item.song} />;
    },
    [styles]
  );

  const keyExtractor = useCallback(
    (item: ListItem, idx: number) =>
      item.kind === "header" ? `h-${item.letter}` : `s-${item.song.num}-${idx}`,
    []
  );

  const getItemLayout = useCallback(
    (_: ArrayLike<ListItem> | null | undefined, index: number) => ({
      length: 82,
      offset: 82 * index,
      index,
    }),
    []
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>Browse A–Z</Text>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>
              {filteredSongs.length.toLocaleString()} songs
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.filterRow}>
        <TypeFilterBar
          activeTypes={activeTypes}
          onToggle={toggleType}
          counts={typeCounts}
        />
      </View>

      <View style={{ flex: 1 }}>
        <FlatList
          ref={flatListRef}
          data={listItems}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          contentContainerStyle={styles.listContent}
          scrollEnabled={listItems.length > 0}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={Platform.OS !== "web"}
          maxToRenderPerBatch={30}
          windowSize={10}
          initialNumToRender={25}
          getItemLayout={getItemLayout}
          onScrollToIndexFailed={() => {}}
        />
        {availableLetters.size > 0 && (
          <AlphaIndex
            activeLetter={activeLetter}
            onSelect={handleLetterSelect}
            available={availableLetters}
          />
        )}
      </View>
    </View>
  );
}
