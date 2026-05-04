import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export function useWall() {
  const { user } = useAuth()
  const [posts, setPosts] = useState([])
  const [config, setConfig] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    const fetchData = async () => {
      try {
        const [postsRes, configRes] = await Promise.all([
          supabase.from('wall_posts').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
          supabase.from('wall_config').select('*').eq('user_id', user.id).single()
        ])
        if (postsRes.error) throw postsRes.error
        if (configRes.error && configRes.code !== 'PGRST116') throw configRes.error
        setPosts(postsRes.data || [])
        setConfig(configRes.data || null)
      } catch (err) {
        console.error('Error fetching wall:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [user])

  const addPost = useCallback(async (postData) => {
    if (!user) return
    const { data, error } = await supabase
      .from('wall_posts')
      .insert({ user_id: user.id, ...postData })
      .select()
      .single()
    if (error) throw error
    setPosts(prev => [data, ...prev])
    return data
  }, [user])

  const deletePost = useCallback(async (postId) => {
    const { error } = await supabase.from('wall_posts').delete().eq('id', postId)
    if (error) throw error
    setPosts(prev => prev.filter(p => p.id !== postId))
  }, [])

  const updateConfig = useCallback(async (newConfig) => {
    if (!user) return
    const existing = await supabase.from('wall_config').select('id').eq('user_id', user.id).single()
    let result
    if (existing.data) {
      result = await supabase.from('wall_config').update(newConfig).eq('user_id', user.id).select().single()
    } else {
      result = await supabase.from('wall_config').insert({ user_id: user.id, ...newConfig }).select().single()
    }
    if (result.error) throw result.error
    setConfig(result.data)
  }, [user])

  return { posts, config, loading, addPost, deletePost, updateConfig }
}
