import { useEffect, useState } from "react";
import { RiMoonClearLine, RiSunLine } from "react-icons/ri";
import { useTheme } from "../context/ThemeContext";

const ThemeButton = () => {
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-[38px] h-[38px] rounded-full border border-line/15 bg-secondary/70" />
    );
  }

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="flex items-center gap-1.5 px-3 py-2 rounded-full border border-line/15 bg-secondary/80 text-accent hover:bg-accent/15 hover:border-accent/50 transition-all duration-200 backdrop-blur-sm text-xs font-medium cursor-pointer"
      aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
    >
      {isDark ? (
        <>
          <RiSunLine className="text-base" />
          <span className="hidden sm:inline">Light</span>
        </>
      ) : (
        <>
          <RiMoonClearLine className="text-base" />
          <span className="hidden sm:inline">Dark</span>
        </>
      )}
    </button>
  );
};

export default ThemeButton;
