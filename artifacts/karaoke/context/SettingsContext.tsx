import AsyncStorage from "@react-native-async-storage/async-storage";
import { Appearance } from "react-native";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "@karaoke_settings";

export type ThemeMode = "system" | "light" | "dark";
export type AccentColor = "purple" | "blue" | "rose" | "green" | "orange";

interface Settings {
  themeMode: ThemeMode;
  accentColor: AccentColor;
}

const DEFAULT_SETTINGS: Settings = {
  themeMode: "system",
  accentColor: "purple",
};

interface SettingsContextValue {
  settings: Settings;
  updateSettings: (partial: Partial<Settings>) => void;
}

const SettingsContext = createContext<SettingsContextValue>({
  settings: DEFAULT_SETTINGS,
  updateSettings: () => {},
});

function applyTheme(mode: ThemeMode) {
  if (mode === "system") {
    Appearance.setColorScheme(null);
  } else {
    Appearance.setColorScheme(mode);
  }
}

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((val) => {
      if (val) {
        const saved = { ...DEFAULT_SETTINGS, ...JSON.parse(val) };
        setSettings(saved);
        applyTheme(saved.themeMode);
      }
    });
  }, []);

  const updateSettings = useCallback((partial: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      if (partial.themeMode !== undefined) {
        applyTheme(partial.themeMode);
      }
      return next;
    });
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
