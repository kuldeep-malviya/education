import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../providers/ThemeProvider';

export const ThemeToggle = () => {
  const { theme, toggle } = useTheme();
  return (
    <button
      onClick={toggle}
      aria-label="Toggle theme"
      className="grid h-9 w-9 place-items-center rounded-xl ring-1 ring-slate-200 hover:bg-slate-100
                 dark:ring-slate-700 dark:hover:bg-slate-800 transition-colors"
    >
      {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
};
