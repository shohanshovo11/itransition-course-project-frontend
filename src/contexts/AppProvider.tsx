import { ReactNode, useState, useEffect } from "react";
import { AppContext, AppContextType, Theme, Language } from "./AppContext";

const languages: Language[] = [
  { code: "en", name: "English" },
  { code: "es", name: "Español" },
];

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      const saved = localStorage.getItem("theme");
      if (saved) {
        // Try to parse as JSON first
        const parsed = JSON.parse(saved);
        // If it's an object with mode property, use it
        if (typeof parsed === "object" && parsed.mode) {
          return parsed;
        }
        // If it's a string (legacy format), convert it
        if (typeof parsed === "string") {
          return { mode: parsed as "light" | "dark" };
        }
      }
    } catch {
      // If parsing fails, clear the invalid data
      localStorage.removeItem("theme");
    }
    return { mode: "dark" };
  });

  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem("language");
      if (saved) {
        const parsed = JSON.parse(saved);
        // Validate that it has the expected structure
        if (
          parsed &&
          typeof parsed.code === "string" &&
          typeof parsed.name === "string"
        ) {
          return parsed;
        }
      }
    } catch {
      // If parsing fails, clear the invalid data
      localStorage.removeItem("language");
    }
    return languages[0];
  });

  const toggleTheme = () => {
    const newTheme = {
      mode: theme.mode === "light" ? "dark" : "light",
    } as Theme;
    setTheme(newTheme);
    localStorage.setItem("theme", JSON.stringify(newTheme));
  };

  const setLanguage = (newLanguage: Language) => {
    setLanguageState(newLanguage);
    localStorage.setItem("language", JSON.stringify(newLanguage));
  };

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme.mode === "dark");
  }, [theme]);

  const value: AppContextType = {
    theme,
    language,
    toggleTheme,
    setLanguage,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
