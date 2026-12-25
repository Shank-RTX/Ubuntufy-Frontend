import { useMemo, useState, type ReactNode } from 'react'
import { ThemeContext } from './themeContext'

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState('English')
  const value = useMemo(() => ({ theme: 'dark' as const, language, setLanguage }), [language])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

