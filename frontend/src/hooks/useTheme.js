// Light/dark mode and accent color, saved in localStorage
import { useEffect, useState } from 'react';

const MODES = ['dark', 'light'];
export const ACCENTS = ['blue', 'purple', 'teal']

// Reads a saved choice or uses the fallback if it's missing or invalid
function saved(key, fallback, allowed) {
  const value = localStorage.getItem(key);
  return allowed.includes(value) ? value : fallback;
}

export function useTheme() {
  const [mode, setMode] = useState(() => saved('studyforge_mode', 'dark', MODES));
  const [accent, setAccent] = useState(() => saved('studyforge_accent', 'blue', ACCENTS));

  // Put the choices on the html tag so the CSS can switch colors
  useEffect(() => {
    document.documentElement.dataset.mode = mode;
    document.documentElement.dataset.accent = accent;
    localStorage.setItem('studyforge_mode', mode);
    localStorage.setItem('studyforge_accent', accent);
  }, [mode, accent]);

  function toggleMode() {
    setMode((m) => (m === 'dark' ? 'light' : 'dark'));
  }

  return { mode, accent, setAccent, toggleMode };
}