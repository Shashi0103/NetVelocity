'use client';

import { Moon, Sun } from 'lucide-react';
import { motion } from 'framer-motion';

import { useEffect, useState } from 'react';

interface ThemeToggleProps {
  isDarkMode: boolean;
  onToggle: () => void;
}

export function ThemeToggle({ isDarkMode, onToggle }: ThemeToggleProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="w-9 h-9" />; // Render placeholder to prevent hydration mismatch
  }
  return (
    <button
      onClick={onToggle}
      className="relative w-9 h-9 rounded-full flex items-center justify-center text-gray-400 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
      aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDarkMode ? 'Light mode' : 'Dark mode'}
    >
      <motion.div
        initial={false}
        animate={{ rotate: isDarkMode ? 0 : 180, opacity: 1 }}
        transition={{ duration: 0.4, ease: 'backOut' }}
      >
        {isDarkMode ? (
          <Sun className="w-4.5 h-4.5" />
        ) : (
          <Moon className="w-4.5 h-4.5" />
        )}
      </motion.div>
    </button>
  );
}
