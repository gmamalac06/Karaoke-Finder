import { useColorScheme } from "react-native";
import colors from "@/constants/colors";
import { useSettings } from "@/context/SettingsContext";

export function useColors() {
  const systemScheme = useColorScheme();
  const { settings } = useSettings();

  let scheme: "light" | "dark";
  if (settings.themeMode === "system") {
    scheme = systemScheme === "dark" ? "dark" : "light";
  } else {
    scheme = settings.themeMode;
  }

  const palette =
    scheme === "dark" && "dark" in colors
      ? (colors as Record<string, typeof colors.light>).dark
      : colors.light;

  return { ...palette, radius: colors.radius };
}
