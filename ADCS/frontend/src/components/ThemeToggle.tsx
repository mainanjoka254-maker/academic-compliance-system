import { useEffect, useState } from 'react'
import { Sun, Moon } from 'lucide-react'

type Theme = 'light' | 'dark' | 'system'

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>('system')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    try {
      const stored = localStorage.getItem('adcs_theme') as Theme | null
      if (stored) setTheme(stored)
    } catch { /* ignore */ }
    setMounted(true)
    applyTheme()
  }, [])

  const hasMatchMedia = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
  const isDark = mounted && hasMatchMedia
    ? (theme === 'system' ? window.matchMedia('(prefers-color-scheme: dark)').matches : theme === 'dark')
    : theme === 'dark'

  function applyTheme() {
    if (!mounted || !hasMatchMedia) return
    const dark = theme === 'system'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : theme === 'dark'
    if (dark) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
    try { localStorage.setItem('adcs_theme', theme) } catch { /* ignore */ }
  }

  function cycleTheme() {
    const next: Theme = theme === 'system' ? 'dark' : theme === 'dark' ? 'light' : 'system'
    setTheme(next)
    applyTheme()
  }

  return (
    <button
      type="button"
      onClick={cycleTheme}
      className="rounded-lg p-2 text-slate-500 hover:bg-white/50 dark:text-slate-400 dark:hover:bg-white/5 transition"
      aria-label="Toggle theme"
      title={theme.charAt(0).toUpperCase() + theme.slice(1) + ' mode'}
    >
      {isDark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  )
}
