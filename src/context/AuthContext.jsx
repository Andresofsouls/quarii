import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

const MOCK_PROFILE = {
  id: 'mock-user',
  full_name: 'Administrador Demo',
  role: 'administrator',
  avatar_url: null,
  contact_info: {},
  bio: 'Perfil de demostración',
  accent_color: '#7F77DD',
  dark_mode: false,
  created_at: new Date().toISOString()
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const initialized = useRef(false)

  const fetchProfile = useCallback(async (userId) => {
    if (!userId) return null
    console.log('📋 Buscando perfil para:', userId)
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()
      if (error) {
        console.error('❌ Error fetching profile:', error.code, error.message)
        return null
      }
      console.log('✅ Perfil encontrado:', data.full_name, data.role)
      setProfile(data)
      return data
    } catch (err) {
      console.error('❌ Excepción fetching profile:', err.message)
      return null
    }
  }, [])

  useEffect(() => {
    if (initialized.current) return
    initialized.current = true

    const initAuth = async () => {
      console.log('🔐 AuthContext init...')
      try {
        const { data: sessionData } = await supabase.auth.getSession()
        console.log('📡 getSession:', sessionData?.session?.user?.email || 'no session')
        
        if (sessionData?.session?.user) {
          setUser(sessionData.session.user)
          await fetchProfile(sessionData.session.user.id)
        }
      } catch (err) {
        console.error('❌ Auth init error:', err.message)
      } finally {
        setLoading(false)
        console.log('✅ Auth loading done')
      }
    }
    initAuth()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('🔄 Auth event:', event)
      if (session?.user) {
        setUser(session.user)
        await fetchProfile(session.user.id)
        setLoading(false)
      } else if (event === 'SIGNED_OUT') {
        setUser(null)
        setProfile(null)
        setLoading(false)
      } else {
        setLoading(false)
      }
    })

    return () => subscription.unsubscribe()
  }, [fetchProfile])

  const login = async (email, password) => {
    console.log('🔑 Intentando login...')
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      console.error('❌ Login error:', error.message, error.status)
      throw error
    }
    console.log('✅ Login exitoso:', data.user?.email)
    return data
  }

  const register = async (email, password, fullName, role) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, role } }
    })
    if (error) throw error
    if (data.user) {
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({ id: data.user.id, full_name: fullName, role })
      if (profileError) throw profileError
    }
    return data
  }

  const logout = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    setUser(null)
    setProfile(null)
  }

  const updateProfile = async (updates) => {
    if (!user) throw new Error('No authenticated user')
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)
      .select()
      .single()
    if (error) throw error
    setProfile(data)
    return data
  }

  const enterAsDemo = () => {
    console.log('🎭 Entrando en modo demo')
    setUser({ id: 'mock-user', email: 'admin@quarii.com' })
    setProfile(MOCK_PROFILE)
    setLoading(false)
  }

  const value = {
    user,
    profile,
    loading,
    role: profile?.role || null,
    login,
    register,
    logout,
    updateProfile,
    enterAsDemo,
    fetchProfile
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}

