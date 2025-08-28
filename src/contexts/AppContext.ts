import { createContext } from "react";

export interface Theme {
  mode: "light" | "dark";
}

export interface Language {
  code: "en" | "es";
  name: string;
}

export interface AppContextType {
  theme: Theme;
  language: Language;
  toggleTheme: () => void;
  setLanguage: (language: Language) => void;
}

export const AppContext = createContext<AppContextType | undefined>(undefined);
