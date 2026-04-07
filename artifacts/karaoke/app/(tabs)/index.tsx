import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useCallback, useDeferredValue, useMemo, useRef, useState } from "react";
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
import { SearchBar } from "@/components/SearchBar";
import { SongCard } from "@/components/SongCard";
import { TypeFilterBar } from "@/components/TypeFilterBar";
import { ALL_SONGS, SONG_TYPES, type Song } from "@/constants/songs-data";
import { useSearchHistory } from "@/context/SearchHistoryContext";
import { useColors } from "@/hooks/useColors";

// Heights used for pre-computing scroll offsets
const SONG_ITEM_HEIGHT = 90;  // card + marginVertical
const HEADER_ITEM_HEIGHT = 38; // section header + marginVertical

type ListItem =
  | { kind: "header"; letter: string }
  | { kind: "song"; song: Song };

export default function SearchScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { history, addToHistory } = useSearchHistory();
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [activeTypes, setActiveTypes] = useState<Set<string>>(new Set());
  const [activeLetter, setActiveLetter] = useState<string>("");
  const flatListRef = useRef<FlatList<ListItem>>(null);

  const isStale = deferredQuery !== query;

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
    if (deferredQuery.trim().length > 0) {
      const q = deferredQuery.toLowerCase().trim();
      songs = songs.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.artist.toLowerCase().includes(q)
      );
      songs = [...songs].sort((a, b) => {
        const aTitleMatch = a.title.toLowerCase().startsWith(q);
        const bTitleMatch = b.title.toLowerCase().startsWith(q);
        if (aTitleMatch && !bTitleMatch) return -1;
        if (!aTitleMatch && bTitleMatch) return 1;
        const aMidi = a.type === "MIDI" ? 0 : 1;
        const bMidi = b.type === "MIDI" ? 0 : 1;
        return aMidi - bMidi;
      });
    } else {
      songs = [...songs].sort((a, b) =>
        a.title.localeCompare(b.title, undefined, { sensitivity: "base" })
      );
    }
    return songs;
  }, [deferredQuery, activeTypes]);

  const listItems = useMemo((): ListItem[] => {
    if (deferredQuery.trim().length > 0) {
      return filteredSongs.map((song) => ({ kind: "song", song }));
    }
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
  }, [filteredSongs, deferredQuery]);

  const availableLetters = useMemo(() => {
    const letters = new Set<string>();
    filteredSongs.forEach((s) => {
      const first = s.title[0]?.toUpperCase() ?? "#";
      letters.add(/[A-Z]/.test(first) ? first : "#");
    });
    return letters;
  }, [filteredSongs]);

  // Pre-compute scroll offsets for each letter header using accurate heights
  const letterOffsets = useMemo(() => {
    const map: Record<string, number> = {};
    let offset = 0;
    for (const item of listItems) {
      if (item.kind === "header") {
        map[item.letter] = offset;
        offset += HEADER_ITEM_HEIGHT;
      } else {
        offset += SONG_ITEM_HEIGHT;
      }
    }
    return map;
  }, [listItems]);

  // getItemLayout for FlatList performance — must match the heights above
  const getItemLayout = useCallback(
    (_: ArrayLike<ListItem> | null | undefined, index: number) => {
      let offset = 0;
      for (let i = 0; i < index; i++) {
        const it = listItems[i];
        offset += it?.kind === "header" ? HEADER_ITEM_HEIGHT : SONG_ITEM_HEIGHT;
      }
      const item = listItems[index];
      const length = item?.kind === "header" ? HEADER_ITEM_HEIGHT : SONG_ITEM_HEIGHT;
      return { length, offset, index };
    },
    [listItems]
  );

  const toggleType = useCallback((type: string) => {
    Haptics.selectionAsync();
    setActiveTypes((prev) => {
      const next = new Set(prev);
      if (next.has(type)) next.delete(type);
      else next.add(type);
      return next;
    });
  }, []);

  const handleSearch = useCallback(() => {
    if (query.trim()) addToHistory(query.trim());
  }, [query, addToHistory]);

  // Build sorted letter+offset pairs for binary search during scroll
  const sortedLetterOffsets = useMemo(() => {
    return Object.entries(letterOffsets).sort((a, b) => a[1] - b[1]);
  }, [letterOffsets]);

  const handleScroll = useCallback(
    (event: { nativeEvent: { contentOffset: { y: number } } }) => {
      if (deferredQuery.trim().length > 0) return; // no headers in search mode
      const y = event.nativeEvent.contentOffset.y;
      // Find the last letter whose offset is <= current scroll position
      let current = "";
      for (const [letter, offset] of sortedLetterOffsets) {
        if (offset <= y + 10) {
          current = letter;
        } else {
          break;
        }
      }
      if (current && current !== activeLetter) {
        setActiveLetter(current);
      }
    },
    [sortedLetterOffsets, deferredQuery, activeLetter]
  );

  const handleLetterSelect = useCallback(
    (letter: string) => {
      Haptics.selectionAsync();
      setActiveLetter(letter);
      const offset = letterOffsets[letter];
      if (offset !== undefined) {
        flatListRef.current?.scrollToOffset({ offset, animated: true });
      }
    },
    [letterOffsets]
  );

  const showBrowse = deferredQuery.trim().length === 0;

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
    appTitle: {
      fontSize: 26,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
      flex: 1,
    },
    countText: {
      fontSize: 12,
      fontFamily: "Inter_500Medium",
      color: colors.mutedForeground,
      backgroundColor: colors.muted,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 20,
    },
    filterRow: {
      paddingVertical: 10,
    },
    listHeader: {
      height: HEADER_ITEM_HEIGHT,
      paddingHorizontal: 16,
      paddingVertical: 6,
      backgroundColor: colors.muted,
      marginHorizontal: 16,
      marginVertical: 2,
      borderRadius: 8,
      justifyContent: "center",
    },
    listHeaderText: {
      fontSize: 13,
      fontFamily: "Inter_700Bold",
      color: colors.mutedForeground,
      letterSpacing: 1,
    },
    emptyContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingTop: 80,
      gap: 12,
    },
    emptyText: {
      fontSize: 16,
      fontFamily: "Inter_500Medium",
      color: colors.mutedForeground,
    },
    emptySubText: {
      fontSize: 13,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      opacity: 0.7,
    },
    historyContainer: {
      paddingHorizontal: 16,
      paddingTop: 8,
    },
    historyTitle: {
      fontSize: 12,
      fontFamily: "Inter_600SemiBold",
      color: colors.mutedForeground,
      letterSpacing: 0.8,
      marginBottom: 8,
    },
    historyChip: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.muted,
      borderRadius: 20,
      paddingHorizontal: 10,
      paddingVertical: 6,
      marginRight: 6,
      marginBottom: 6,
      gap: 4,
    },
    historyChipText: {
      fontSize: 13,
      fontFamily: "Inter_400Regular",
      color: colors.foreground,
    },
    historyWrap: {
      flexDirection: "row",
      flexWrap: "wrap",
    },
    resultCount: {
      paddingHorizontal: 16,
      paddingVertical: 6,
    },
    resultCountText: {
      fontSize: 12,
      fontFamily: "Inter_500Medium",
      color: colors.mutedForeground,
    },
    loadingOverlay: {
      opacity: isStale ? 0.4 : 1,
    },
    listContent: {
      paddingBottom: Platform.OS === "web" ? 34 + 84 : insets.bottom + 84,
      paddingTop: 4,
    },
    songWrapper: {
      height: SONG_ITEM_HEIGHT,
      justifyContent: "center",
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
      return (
        <View style={styles.songWrapper}>
          <SongCard
            song={item.song}
            query={deferredQuery.trim() ? deferredQuery : undefined}
          />
        </View>
      );
    },
    [deferredQuery, styles]
  );

  const keyExtractor = useCallback(
    (item: ListItem, idx: number) =>
      item.kind === "header" ? `h-${item.letter}` : `s-${item.song.num}-${idx}`,
    []
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.appTitle}>KaraokeFinder</Text>
          <Text style={styles.countText}>
            {filteredSongs.length.toLocaleString()} songs
          </Text>
        </View>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          onSubmit={handleSearch}
        />
      </View>

      <View style={styles.filterRow}>
        <TypeFilterBar
          activeTypes={activeTypes}
          onToggle={toggleType}
          counts={typeCounts}
        />
      </View>

      {query.trim().length === 0 && history.length > 0 && (
        <View style={styles.historyContainer}>
          <Text style={styles.historyTitle}>RECENT SEARCHES</Text>
          <View style={styles.historyWrap}>
            {history.map((h) => (
              <TouchableOpacity
                key={h}
                style={styles.historyChip}
                onPress={() => setQuery(h)}
              >
                <Ionicons
                  name="time-outline"
                  size={12}
                  color={colors.mutedForeground}
                />
                <Text style={styles.historyChipText}>{h}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {query.trim().length > 0 && (
        <View style={styles.resultCount}>
          <Text style={styles.resultCountText}>
            {filteredSongs.length > 0
              ? `${filteredSongs.length.toLocaleString()} result${filteredSongs.length !== 1 ? "s" : ""}`
              : "No results"}
            {isStale && " · Searching..."}
          </Text>
        </View>
      )}

      <View style={[{ flex: 1 }, styles.loadingOverlay]}>
        <FlatList
          ref={flatListRef}
          data={listItems}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          contentContainerStyle={styles.listContent}
          scrollEnabled={listItems.length > 0}
          showsVerticalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={32}
          removeClippedSubviews={Platform.OS !== "web"}
          maxToRenderPerBatch={30}
          windowSize={10}
          initialNumToRender={25}
          getItemLayout={getItemLayout}
          onScrollToIndexFailed={() => {}}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons
                name="musical-notes"
                size={48}
                color={colors.border}
              />
              <Text style={styles.emptyText}>
                {query.trim() ? "No songs found" : "No songs match your filters"}
              </Text>
              <Text style={styles.emptySubText}>
                Try a different search or clear filters
              </Text>
            </View>
          }
        />
        {showBrowse && availableLetters.size > 0 && (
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
