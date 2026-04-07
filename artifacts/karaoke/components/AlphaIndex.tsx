import React from "react";
import {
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

export function AlphaIndex({ activeLetter, onSelect, available }: Props) {
  const colors = useColors();

  const styles = StyleSheet.create({
    container: {
      position: "absolute",
      right: 2,
      top: 0,
      bottom: 0,
      justifyContent: "center",
      alignItems: "center",
      zIndex: 10,
    },
    letter: {
      width: 18,
      height: 18,
      alignItems: "center",
      justifyContent: "center",
    },
    letterText: {
      fontSize: 10,
      fontFamily: "Inter_700Bold",
      letterSpacing: 0,
    },
  });

  return (
    <View style={styles.container} pointerEvents="box-none">
      {ALPHABET.map((l) => {
        const has = available.has(l);
        const active = activeLetter === l;
        return (
          <TouchableOpacity
            key={l}
            style={styles.letter}
            onPress={() => has && onSelect(l)}
            disabled={!has}
            testID={`alpha-${l}`}
          >
            <Text
              style={[
                styles.letterText,
                {
                  color: active
                    ? colors.primary
                    : has
                    ? colors.mutedForeground
                    : colors.border,
                },
              ]}
            >
              {l}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
