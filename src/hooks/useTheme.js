import { useEffect, useState } from 'react'

const THEME_STORAGE_KEY = 'wyrd-workspace-theme'

function readSavedTheme() {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY)
    if (savedTheme === 'light' || savedTheme === 'dark') {
      return savedTheme
    }
  } catch {
    // Gracefully ignore unavailable or restricted localStorage.
  }

  return null
}

function getSystemTheme() {
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light'
  }
  return 'light'
}

function persistTheme(nextTheme) {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme)
  } catch {
    // Gracefully ignore unavailable or restricted localStorage.
  }
}

export function useTheme() {
  const [explicitTheme, setExplicitTheme] = useState(readSavedTheme)
  const [systemTheme, setSystemTheme] = useState(getSystemTheme)

  const theme = explicitTheme ?? systemTheme

  // Sync the active theme attribute to <html> without writing OS defaults to storage.
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  // Follow live OS theme changes while the user has not chosen an explicit override.
  useEffect(() => {
    if (
      explicitTheme !== null ||
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return undefined
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    function handleChange(event) {
      setSystemTheme(event.matches ? 'dark' : 'light')
    }

    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [explicitTheme])

  function setTheme(nextTheme) {
    setExplicitTheme(nextTheme)
    persistTheme(nextTheme)
  }

  function toggleTheme() {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }

  return {
    theme,
    isDark: theme === 'dark',
    setTheme,
    toggleTheme,
  }
}
