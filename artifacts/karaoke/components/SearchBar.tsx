import { Ionicons } from "@expo/vector-icons";
import React, { useRef } from "react";
import {
  Animated,
  Platform,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useColors } from "@/hooks/useColors";

interface Props {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit?: () => void;
  placeholder?: string;
  autoFocus?: boolean;
}

export function SearchBar({
  value,
  onChangeText,
  onSubmit,
  placeholder = "Search songs, artists...",
  autoFocus = false,
}: Props) {
  const colors = useColors();
  const inputRef = useRef<TextInput>(null);
  const clearAnim = useRef(new Animated.Value(value ? 1 : 0)).current;

  const handleChange = (text: string) => {
    onChangeText(text);
    Animated.timing(clearAnim, {
      toValue: text.length > 0 ? 1 : 0,
      duration: 150,
      useNativeDriver: true,
    }).start();
  };

  const handleClear = () => {
    onChangeText("");
    Animated.timing(clearAnim, {
      toValue: 0,
      duration: 150,
      useNativeDriver: true,
    }).start();
    inputRef.current?.focus();
  };

  const styles = StyleSheet.create({
    container: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      borderWidth: 1.5,
      borderColor: value ? colors.primary + "80" : colors.border,
      paddingHorizontal: 12,
      paddingVertical: Platform.OS === "ios" ? 10 : 6,
      gap: 8,
    },
    input: {
      flex: 1,
      fontSize: 15,
      fontFamily: "Inter_400Regular",
      color: colors.foreground,
      padding: 0,
    },
    clearBtn: {
      opacity: 0.8,
    },
  });

  return (
    <View style={styles.container}>
      <Ionicons name="search" size={18} color={colors.mutedForeground} />
      <TextInput
        ref={inputRef}
        style={styles.input}
        value={value}
        onChangeText={handleChange}
        placeholder={placeholder}
        placeholderTextColor={colors.mutedForeground}
        returnKeyType="search"
        onSubmitEditing={onSubmit}
        autoFocus={autoFocus}
        autoCorrect={false}
        autoCapitalize="none"
        clearButtonMode="never"
        testID="search-input"
      />
      {value ? (
        <Animated.View style={{ opacity: clearAnim }}>
          <TouchableOpacity onPress={handleClear} style={styles.clearBtn} testID="clear-search">
            <Ionicons
              name="close-circle"
              size={18}
              color={colors.mutedForeground}
            />
          </TouchableOpacity>
        </Animated.View>
      ) : null}
    </View>
  );
}
