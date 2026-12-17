import { createContext, useContext, useEffect, useCallback, useMemo } from 'react';
import { usePersistentState } from '../hooks/usePersistentState';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [dark, setDark] = usePersistentState('welfora-dark', true);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  }, [dark]);

  const toggleTheme = useCallback(() => {
    setDark(prev => !prev);
  }, [setDark]);

  const value = useMemo(
    () => ({ dark, setDark, toggleTheme }),
    [dark, setDark, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
