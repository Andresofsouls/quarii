import { createContext, useContext, useEffect, useState } from 'react'
import { useAuth } from './AuthContext'
import { supabase } from '../lib/supabase'

const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  const { profile, updateProfile } = useAuth()
  const [darkMode, setDarkMode] = useState(false)
  const [accentColor, setAccentColor] = useState('#7F77DD')

  useEffect(() => {
    const saved = localStorage.getItem('quarii_darkMode')
    const savedAccent = localStorage.getItem('quarii_accent')
    if (saved) setDarkMode(saved === 'true')
    if (savedAccent) setAccentColor(savedAccent)
  }, [])

  useEffect(() => {
    if (profile) {
      if (profile.dark_mode !== undefined) setDarkMode(profile.dark_mode)
      if (profile.accent_color) setAccentColor(profile.accent_color)
    }
  }, [profile])

  useEffect(() => {
    document.documentElement.style.setProperty('--accent', accentColor)
    document.documentElement.style.setProperty('--accent-light', `${accentColor}dd`)
    document.documentElement.style.setProperty('--accent-dark', `${accentColor}99`)
    document.documentElement.style.setProperty('--accent-glow', `${accentColor}33`)
    localStorage.setItem('quarii_accent', accentColor)
  }, [accentColor])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
    document.body.classList.toggle('dark', darkMode)
    localStorage.setItem('quarii_darkMode', darkMode)
  }, [darkMode])

  const toggleDarkMode = async () => {
    const newValue = !darkMode
    setDarkMode(newValue)
    if (profile) {
      try { await updateProfile({ dark_mode: newValue }) } catch (err) { console.error(err) }
    }
  }

  const setAccent = async (color) => {
    setAccentColor(color)
    if (profile) {
      try { await updateProfile({ accent_color: color }) } catch (err) { console.error(err) }
    }
  }

  return (
    <ThemeContext.Provider value={{ darkMode, accentColor, toggleDarkMode, setAccent }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useTheme must be used within ThemeProvider')
  return context
}
