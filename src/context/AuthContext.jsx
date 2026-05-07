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
      setLoading(true)
      try {
        const { data: sessionData } = await supabase.auth.getSession()
        
        if (sessionData?.session?.user) {
          const currentUser = sessionData.session.user
          setUser(currentUser)
          // Esperamos a que el perfil cargue antes de quitar el loading inicial
          await fetchProfile(currentUser.id)
        }
      } catch (err) {
        console.error('❌ Auth init error:', err.message)
      } finally {
        setLoading(false)
      }
    }
    
    initAuth()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('🔄 Auth event:', event)
      
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        if (session?.user) {
          setUser(session.user)
          await fetchProfile(session.user.id)
        }
      } else if (event === 'SIGNED_OUT') {
        setUser(null)
        setProfile(null)
      }
      
      // Solo quitamos loading cuando estemos seguros de tener (o no) el perfil
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [fetchProfile])

  // CORRECCIÓN AQUÍ: La función login ahora es síncrona respecto al perfil
  const login = async (email, password) => {
    console.log('🔑 Intentando login...')
    
    // 1. Autenticar
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error

    // 2. Cargar perfil inmediatamente
    // Esto asegura que cuando 'login' termine en el componente, 
    // el estado 'profile' ya esté seteado en el Context.
    const userProfile = await fetchProfile(data.user.id)
    
    if (!userProfile) {
      throw new Error('No se pudo encontrar el perfil del usuario.')
    }

    setUser(data.user)
    return { user: data.user, profile: userProfile }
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
      await fetchProfile(data.user.id)
    }
    return data
  }

  const logout = async () => {
    await supabase.auth.signOut()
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