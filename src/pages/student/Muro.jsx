import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useWall } from '../../hooks/useWall'
import { supabase } from '../../lib/supabase'
import { formatDate } from '../../lib/helpers'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import { toast } from 'sonner'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'
import {
  Plus, Image, Trash2, GripVertical, BookOpen, Music, Gamepad2,
  Sparkles, Clock, Timer, BarChart3, ChevronDown, ChevronUp
} from 'lucide-react'
import { format, startOfWeek, endOfWeek, eachDayOfInterval } from 'date-fns'
import { es } from 'date-fns/locale'

const DEFAULT_WIDGETS = ['status', 'publicaciones', 'recomendaciones', 'horas', 'pomodoro', 'resumen']

export default function Muro() {
  const { user } = useAuth()
  const { posts, config, loading, addPost, deletePost, updateConfig } = useWall()
  const [widgetOrder, setWidgetOrder] = useState(DEFAULT_WIDGETS)
  const [activeWidgets, setActiveWidgets] = useState(DEFAULT_WIDGETS)
  const [collapsed, setCollapsed] = useState({})

  useEffect(() => {
    if (config) {
      if (config.widget_order) setWidgetOrder(config.widget_order)
      if (config.active_widgets) setActiveWidgets(config.active_widgets)
    }
  }, [config])

  const onDragEnd = async (result) => {
    if (!result.destination) return
    const items = Array.from(widgetOrder)
    const [reordered] = items.splice(result.source.index, 1)
    items.splice(result.destination.index, 0, reordered)
    setWidgetOrder(items)
    try {
      await updateConfig({ widget_order: items, active_widgets: activeWidgets })
    } catch (err) {
      toast.error('Error al guardar orden')
    }
  }

  const toggleWidget = async (widget) => {
    const newActive = activeWidgets.includes(widget)
      ? activeWidgets.filter(w => w !== widget)
      : [...activeWidgets, widget]
    setActiveWidgets(newActive)
    try {
      await updateConfig({ widget_order: widgetOrder, active_widgets: newActive })
    } catch (err) {
      toast.error('Error al actualizar widgets')
    }
  }

  const toggleCollapse = (widget) => {
    setCollapsed(prev => ({ ...prev, [widget]: !prev[widget] }))
  }

  const widgetConfig = {
    status: { title: 'Estado', icon: Sparkles },
    publicaciones: { title: 'Publicaciones', icon: Image },
    recomendaciones: { title: 'Recomendaciones', icon: BookOpen },
    horas: { title: 'Horas de estudio', icon: Clock },
    pomodoro: { title: 'Pomodoro', icon: Timer },
    resumen: { title: 'Resumen semanal', icon: BarChart3 }
  }

  if (loading) return <div className="text-center py-12 text-[var(--text-muted)]">Cargando muro...</div>

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Mi Muro</h1>
        <div className="flex gap-2 flex-wrap">
          {DEFAULT_WIDGETS.map(w => (
            <button
              key={w}
              onClick={() => toggleWidget(w)}
              className={`px-4 py-2 rounded-xl text-xs font-medium transition-all ${activeWidgets.includes(w) ? 'text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
              style={activeWidgets.includes(w) ? { background: 'linear-gradient(135deg, var(--accent), var(--accent-dark))', boxShadow: '0 2px 8px var(--accent-glow)' } : {}}
            >
              {widgetConfig[w].title}
            </button>
          ))}
        </div>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId="wall" direction="vertical">
          {(provided) => (
            <div {...provided.droppableProps} ref={provided.innerRef} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {widgetOrder.filter(w => activeWidgets.includes(w)).map((widget, index) => {
                const Config = widgetConfig[widget]
                const Icon = Config.icon
                return (
                  <Draggable key={widget} draggableId={widget} index={index}>
                    {(provided) => (
                      <div ref={provided.innerRef} {...provided.draggableProps}>
                        <Card>
                          <div className="flex items-center gap-2.5 mb-5">
                            <div {...provided.dragHandleProps} className="cursor-grab active:cursor-grabbing">
                              <GripVertical className="w-4 h-4 text-[var(--text-muted)]" />
                            </div>
                            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--accent-glow)' }}>
                              <Icon className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                            </div>
                            <h3 className="font-semibold tracking-tight">{Config.title}</h3>
                            <button onClick={() => toggleCollapse(widget)} className="ml-auto p-1 rounded-lg hover:bg-[var(--hover-bg)] transition-colors">
                              {collapsed[widget] ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                            </button>
                          </div>
                          {!collapsed[widget] && <WidgetContent type={widget} posts={posts} addPost={addPost} deletePost={deletePost} userId={user?.id} />}
                        </Card>
                      </div>
                    )}
                  </Draggable>
                )
              })}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </div>
  )
}

function WidgetContent({ type, posts, addPost, deletePost, userId }) {
  switch (type) {
    case 'status': return <StatusWidget posts={posts} addPost={addPost} />
    case 'publicaciones': return <PublicacionesWidget posts={posts} addPost={addPost} deletePost={deletePost} />
    case 'recomendaciones': return <RecomendacionesWidget posts={posts} addPost={addPost} deletePost={deletePost} />
    case 'horas': return <HorasWidget userId={userId} />
    case 'pomodoro': return <PomodoroWidget userId={userId} />
    case 'resumen': return <ResumenWidget userId={userId} />
    default: return null
  }
}

function StatusWidget({ posts, addPost }) {
  const [text, setText] = useState('')
  const statusPosts = posts.filter(p => p.post_type === 'status').slice(0, 3)

  const submit = async () => {
    if (!text.trim()) return
    await addPost({ content: text, post_type: 'status' })
    setText('')
    toast.success('Estado actualizado')
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input
          className="flex-1 px-4 py-2.5 rounded-xl text-sm"
          placeholder="¿Cómo te sientes hoy?"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <Button onClick={submit} size="sm" variant="primary">Guardar</Button>
      </div>
      {statusPosts.map(p => (
        <p key={p.id} className="text-sm p-4 rounded-xl" style={{ background: 'var(--bg-tertiary)' }}>{p.content}</p>
      ))}
    </div>
  )
}

function PublicacionesWidget({ posts, addPost, deletePost }) {
  const [content, setContent] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const pubPosts = posts.filter(p => p.post_type === 'post')

  const submit = async () => {
    if (!content.trim()) return
    await addPost({ content, image_url: imageUrl, post_type: 'post' })
    setContent('')
    setImageUrl('')
    toast.success('Publicación creada')
  }

  const handleImageUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    const fileExt = file.name.split('.').pop()
    const fileName = `${Date.now()}.${fileExt}`
    const { error: uploadError } = await supabase.storage.from('wall-images').upload(fileName, file)
    if (uploadError) { toast.error('Error al subir imagen'); return }
    const { data } = supabase.storage.from('wall-images').getPublicUrl(fileName)
    setImageUrl(data.publicUrl)
  }

  return (
    <div className="space-y-3">
      <textarea
        className="w-full p-4 rounded-xl text-sm resize-none"
        placeholder="Comparte algo..."
        rows={2}
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />
      <div className="flex gap-2">
        <label className="cursor-pointer px-4 py-2.5 rounded-xl text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors" style={{ background: 'var(--bg-tertiary)' }}>
          <Image className="w-4 h-4 inline mr-1" /> Imagen
          <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
        </label>
        <Button onClick={submit} size="sm" variant="primary">Publicar</Button>
      </div>
      {pubPosts.map(p => (
        <div key={p.id} className="p-4 rounded-xl relative group" style={{ background: 'var(--bg-tertiary)' }}>
          <p className="text-sm">{p.content}</p>
          {p.image_url && <img src={p.image_url} alt="" className="mt-3 rounded-xl max-h-48 object-cover" />}
          <button onClick={() => deletePost(p.id)} className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
            <Trash2 className="w-4 h-4 text-red-500" />
          </button>
        </div>
      ))}
    </div>
  )
}

function RecomendacionesWidget({ posts, addPost, deletePost }) {
  const [showForm, setShowForm] = useState(false)
  const [rec, setRec] = useState({ name: '', type: 'book', description: '' })
  const recPosts = posts.filter(p => p.post_type === 'recommendation')
  const typeEmojis = { book: '📚', music: '🎵', game: '🎮', other: '✨' }

  const submit = async () => {
    if (!rec.name.trim()) return
    await addPost({
      content: rec.name,
      post_type: 'recommendation',
      recommendation_type: rec.type,
      recommendation_meta: { name: rec.name, description: rec.description }
    })
    setRec({ name: '', type: 'book', description: '' })
    setShowForm(false)
    toast.success('Recomendación agregada')
  }

  return (
    <div className="space-y-3">
      {!showForm ? (
        <Button onClick={() => setShowForm(true)} size="sm" variant="secondary" className="w-full">
          <Plus className="w-4 h-4 mr-2" /> Agregar recomendación
        </Button>
      ) : (
        <div className="space-y-3">
          <Input placeholder="Nombre" value={rec.name} onChange={(e) => setRec({ ...rec, name: e.target.value })} />
          <select className="w-full px-4 py-2.5 rounded-xl text-sm" style={{ background: 'var(--bg-tertiary)' }} value={rec.type} onChange={(e) => setRec({ ...rec, type: e.target.value })}>
            <option value="book">📚 Libro</option>
            <option value="music">🎵 Música</option>
            <option value="game">🎮 Juego</option>
            <option value="other">✨ Otro</option>
          </select>
          <Input placeholder="Descripción (opcional)" value={rec.description} onChange={(e) => setRec({ ...rec, description: e.target.value })} />
          <div className="flex gap-2">
            <Button onClick={submit} size="sm" variant="primary">Guardar</Button>
            <Button onClick={() => setShowForm(false)} size="sm" variant="ghost">Cancelar</Button>
          </div>
        </div>
      )}
      <div className="grid grid-cols-1 gap-2">
        {recPosts.map(p => (
          <div key={p.id} className="flex items-center gap-3 p-4 rounded-xl group" style={{ background: 'var(--bg-tertiary)' }}>
            <span className="text-2xl">{typeEmojis[p.recommendation_type] || '✨'}</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{p.content}</p>
              {p.recommendation_meta?.description && <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{p.recommendation_meta.description}</p>}
            </div>
            <button onClick={() => deletePost(p.id)} className="opacity-0 group-hover:opacity-100 transition-opacity">
              <Trash2 className="w-4 h-4 text-red-500" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

function HorasWidget({ userId }) {
  const [duration, setDuration] = useState('')
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'))

  const logSession = async () => {
    if (!duration || parseInt(duration) <= 0) return
    const { error } = await supabase.from('study_sessions').insert({
      user_id: userId,
      duration_minutes: parseInt(duration),
      date,
      source: 'manual'
    })
    if (error) { toast.error('Error al registrar'); return }
    setDuration('')
    toast.success(`${duration} minutos registrados`)
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="flex-1" />
        <Input type="number" placeholder="Minutos" value={duration} onChange={(e) => setDuration(e.target.value)} className="w-24" />
      </div>
      <Button onClick={logSession} variant="primary" className="w-full">Registrar sesión</Button>
    </div>
  )
}

function PomodoroWidget({ userId }) {
  const [running, setRunning] = useState(false)
  const [isBreak, setIsBreak] = useState(false)
  const [timeLeft, setTimeLeft] = useState(25 * 60)
  const [cycles, setCycles] = useState(0)

  useEffect(() => {
    if (!running) return
    if (timeLeft <= 0) {
      if (!isBreak) {
        const newCycles = cycles + 1
        setCycles(newCycles)
        if (newCycles % 4 === 0) {
          setTimeLeft(15 * 60)
        } else {
          setTimeLeft(5 * 60)
        }
        setIsBreak(true)
      } else {
        setTimeLeft(25 * 60)
        setIsBreak(false)
      }
      return
    }
    const timer = setInterval(() => setTimeLeft(t => t - 1), 1000)
    return () => clearInterval(timer)
  }, [running, timeLeft, isBreak, cycles])

  const logToStudy = async () => {
    const minutes = cycles * 25
    if (minutes <= 0) return
    const { error } = await supabase.from('study_sessions').insert({
      user_id: userId,
      duration_minutes: minutes,
      date: format(new Date(), 'yyyy-MM-dd'),
      source: 'pomodoro'
    })
    if (error) { toast.error('Error al registrar'); return }
    toast.success(`${minutes} minutos registrados`)
  }

  const mins = Math.floor(timeLeft / 60)
  const secs = timeLeft % 60

  return (
    <div className="text-center space-y-4">
      <div className="text-5xl font-bold tabular-nums" style={{ color: isBreak ? '#10b981' : 'var(--accent)' }}>
        {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
      </div>
      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{isBreak ? 'Descanso' : 'Concentración'} • Ciclo {cycles + 1}</p>
      <div className="flex gap-2 justify-center">
        <Button onClick={() => setRunning(!running)} variant="primary">{running ? 'Pausar' : 'Iniciar'}</Button>
        <Button onClick={() => { setRunning(false); setTimeLeft(25 * 60); setIsBreak(false); setCycles(0) }} variant="ghost">Reiniciar</Button>
      </div>
      {cycles > 0 && (
        <Button onClick={logToStudy} variant="secondary" className="w-full">
          Registrar {cycles * 25} min en horas de estudio
        </Button>
      )}
    </div>
  )
}

function ResumenWidget({ userId }) {
  const [totalMinutes, setTotalMinutes] = useState(0)

  useEffect(() => {
    if (!userId) return
    const start = startOfWeek(new Date(), { locale: es })
    const end = endOfWeek(new Date(), { locale: es })
    supabase
      .from('study_sessions')
      .select('duration_minutes')
      .eq('user_id', userId)
      .gte('date', format(start, 'yyyy-MM-dd'))
      .lte('date', format(end, 'yyyy-MM-dd'))
      .then(({ data }) => {
        setTotalMinutes(data?.reduce((sum, s) => sum + (s.duration_minutes || 0), 0) || 0)
      })
  }, [userId])

  const hours = Math.floor(totalMinutes / 60)
  const mins = totalMinutes % 60

  return (
    <div className="text-center space-y-3">
      <div className="text-4xl font-bold" style={{ color: 'var(--accent)' }}>
        {hours}h {mins}m
      </div>
      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Horas de estudio esta semana</p>
      <div className="progress-bg">
        <div className="progress-bar" style={{ width: `${Math.min((totalMinutes / 600) * 100, 100)}%` }} />
      </div>
      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Meta semanal: 10h</p>
    </div>
  )
}
