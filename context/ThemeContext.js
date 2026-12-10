import { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext({
  theme: "dark",
  setTheme: () => {},
  toggleTheme: () => {},
});

const STORAGE_KEY = "portfolio_theme";

export const ThemeProvider = ({ children }) => {
  const [theme, setThemeState] = useState("dark");

  useEffect(() => {
    const saved =
      typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
    const initial = saved === "light" || saved === "dark" ? saved : "dark";
    applyThemeToDom(initial);
    setThemeState(initial);
  }, []);

  const applyThemeToDom = (nextTheme) => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(nextTheme);
    root.style.colorScheme = nextTheme;
  };

  const setTheme = (nextTheme) => {
    const valid = nextTheme === "light" ? "light" : "dark";
    setThemeState(valid);
    applyThemeToDom(valid);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, valid);
    }
  };

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
