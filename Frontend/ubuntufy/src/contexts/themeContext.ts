import { createContext } from 'react'

export interface ThemeContextValue {
  theme: 'dark'
  language: string
  setLanguage: (language: string) => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)
