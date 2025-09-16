import { useState, useEffect } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState(false); // Default to light theme

  useEffect(() => {
    // Set light theme by default
    const root = window.document.documentElement;
    root.classList.remove('dark');
  }, []);

  const toggleTheme = () => {
    const root = window.document.documentElement;
    const newTheme = !isDark;
    
    if (newTheme) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    
    setIsDark(newTheme);
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      className="relative hover:bg-transparent hover:text-current hover:opacity-100 focus:bg-transparent active:bg-transparent"
      aria-label="Toggle theme"
    >
      <div className="relative w-6 h-6 z-10">
        <Sun className={`absolute inset-0 w-6 h-6 transition-all duration-300 ${
          isDark 
            ? 'opacity-0 rotate-45 scale-0' 
            : 'opacity-100 rotate-0 scale-100'
        }`} />
        <Moon className={`absolute inset-0 w-6 h-6 transition-all duration-300 ${
          isDark 
            ? 'opacity-100 rotate-0 scale-100' 
            : 'opacity-0 -rotate-45 scale-0'
        }`} />
      </div>
    </Button>
  );
}