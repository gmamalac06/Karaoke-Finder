import React, { useEffect, useRef } from "react";
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useColors } from "@/hooks/useColors";

const ALPHABET = "#ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

interface Props {
  activeLetter: string;
  onSelect: (letter: string) => void;
  available: Set<string>;
}

function AlphaLetter({
  letter,
  active,
  has,
  onSelect,
  colors,
}: {
  letter: string;
  active: boolean;
  has: boolean;
  onSelect: (l: string) => void;
  colors: ReturnType<typeof useColors>;
}) {
  const glowAnim = useRef(new Animated.Value(active ? 1 : 0)).current;
  const scaleAnim = useRef(new Animated.Value(active ? 1.15 : 1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(glowAnim, {
        toValue: active ? 1 : 0,
        useNativeDriver: false,
        speed: 20,
        bounciness: 6,
      }),
      Animated.spring(scaleAnim, {
        toValue: active ? 1.2 : 1,
        useNativeDriver: true,
        speed: 20,
        bounciness: 6,
      }),
    ]).start();
  }, [active]);

  const bgColor = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["transparent", colors.primary],
  });

  const textColor = active
    ? "#ffffff"
    : has
    ? colors.mutedForeground
    : colors.border;

  return (
    <TouchableOpacity
      onPress={() => has && onSelect(letter)}
      disabled={!has}
      testID={`alpha-${letter}`}
      style={styles.touch}
    >
      <Animated.View
        style={[
          styles.bubble,
          {
            backgroundColor: bgColor,
            transform: [{ scale: scaleAnim }],
            shadowColor: active ? colors.primary : "transparent",
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: active ? 0.8 : 0,
            shadowRadius: active ? 6 : 0,
            elevation: active ? 4 : 0,
          },
        ]}
      >
        <Text
          style={[
            styles.letterText,
            { color: textColor, fontFamily: active ? "Inter_700Bold" : "Inter_500Medium" },
          ]}
        >
          {letter}
        </Text>
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    right: 1,
    top: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  touch: {
    width: 22,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  bubble: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  letterText: {
    fontSize: 10,
    letterSpacing: 0,
  },
});

export function AlphaIndex({ activeLetter, onSelect, available }: Props) {
  const colors = useColors();

  return (
    <View style={styles.container} pointerEvents="box-none">
      {ALPHABET.map((l) => (
        <AlphaLetter
          key={l}
          letter={l}
          active={activeLetter === l}
          has={available.has(l)}
          onSelect={onSelect}
          colors={colors}
        />
      ))}
    </View>
  );
}
