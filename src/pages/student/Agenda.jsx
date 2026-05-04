import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import { formatDate, getEventColor } from '../../lib/helpers'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import { toast } from 'sonner'
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, isToday, addMonths, subMonths, getDay
} from 'date-fns'
import { es } from 'date-fns/locale'
import { ChevronLeft, ChevronRight, Plus, X, Calendar } from 'lucide-react'

const DAYS_ES = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

export default function Agenda() {
  const { user } = useAuth()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [events, setEvents] = useState([])
  const [selectedDay, setSelectedDay] = useState(null)
  const [showAddEvent, setShowAddEvent] = useState(false)
  const [newEvent, setNewEvent] = useState({ title: '', description: '', date: '', eventType: 'personal' })
  const [activeTab, setActiveTab] = useState('calendar')

  useEffect(() => {
    if (!user) return
    const start = startOfMonth(currentDate)
    const end = endOfMonth(currentDate)
    supabase
      .from('events')
      .select('*')
      .eq('user_id', user.id)
      .gte('date', start.toISOString())
      .lte('date', end.toISOString())
      .order('date', { ascending: true })
      .then(({ data }) => setEvents(data || []))
  }, [user, currentDate])

  const days = eachDayOfInterval({ start: startOfMonth(currentDate), end: endOfMonth(currentDate) })
  const startDay = getDay(startOfMonth(currentDate))
  const adjustedStartDay = startDay === 0 ? 6 : startDay - 1

  const getEventsForDay = (day) => events.filter(e => isSameDay(new Date(e.date), day))

  const addEvent = async () => {
    if (!newEvent.title || !newEvent.date) { toast.error('Completa los campos requeridos'); return }
    const { error } = await supabase.from('events').insert({
      user_id: user.id,
      title: newEvent.title,
      description: newEvent.description,
      date: new Date(newEvent.date).toISOString(),
      event_type: newEvent.eventType,
      is_personal: newEvent.eventType === 'personal'
    })
    if (error) { toast.error('Error al crear evento'); return }
    toast.success('Evento creado')
    setShowAddEvent(false)
    setNewEvent({ title: '', description: '', date: '', eventType: 'personal' })
    setCurrentDate(new Date(currentDate))
  }

  const pastEvents = events.filter(e => new Date(e.date) < new Date()).sort((a, b) => new Date(b.date) - new Date(a.date))

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Agenda</h1>
        <Button onClick={() => setShowAddEvent(true)} variant="primary">
          <Plus className="w-4 h-4 mr-2" /> Nuevo evento
        </Button>
      </div>

      <div className="flex gap-2">
        <button onClick={() => setActiveTab('calendar')} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeTab === 'calendar' ? 'text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`} style={activeTab === 'calendar' ? { background: 'linear-gradient(135deg, var(--accent), var(--accent-dark))', boxShadow: '0 2px 8px var(--accent-glow)' } : {}}>
          Calendario
        </button>
        <button onClick={() => setActiveTab('history')} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeTab === 'history' ? 'text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`} style={activeTab === 'history' ? { background: 'linear-gradient(135deg, var(--accent), var(--accent-dark))', boxShadow: '0 2px 8px var(--accent-glow)' } : {}}>
          Historial
        </button>
      </div>

      {activeTab === 'calendar' && (
        <Card>
          <div className="flex items-center justify-between mb-4">
            <button onClick={() => setCurrentDate(subMonths(currentDate, 1))} className="p-2 rounded-xl hover:bg-[var(--hover-bg)] transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-semibold capitalize">{format(currentDate, 'MMMM yyyy', { locale: es })}</h2>
            <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="p-2 rounded-xl hover:bg-[var(--hover-bg)] transition-colors">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-2">
            {DAYS_ES.map(d => (
              <div key={d} className="text-center text-xs font-medium py-2" style={{ color: 'var(--text-muted)' }}>{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: adjustedStartDay }).map((_, i) => <div key={`empty-${i}`} />)}
            {days.map(day => {
              const dayEvents = getEventsForDay(day)
              const isSelected = selectedDay && isSameDay(day, selectedDay)
              return (
                <button
                  key={day.toISOString()}
                  onClick={() => setSelectedDay(isSelected ? null : day)}
                  className={`relative p-2 min-h-[60px] rounded-xl text-left transition-all ${
                    isSameMonth(day, currentDate) ? '' : 'opacity-30'
                  } ${isToday(day) ? 'ring-2' : ''} ${isSelected ? 'bg-[var(--bg-tertiary)]' : 'hover:bg-[var(--hover-bg)]'}`}
                  style={isToday(day) ? { ringColor: 'var(--accent)' } : {}}
                >
                  <span className={`text-sm ${isToday(day) ? 'font-bold' : ''}`}>{format(day, 'd')}</span>
                  <div className="mt-1 space-y-0.5">
                    {dayEvents.slice(0, 2).map(e => (
                      <div key={e.id} className="text-xs truncate px-1 rounded" style={{ backgroundColor: `${getEventColor(e.event_type)}30`, color: getEventColor(e.event_type) }}>
                        {e.title}
                      </div>
                    ))}
                    {dayEvents.length > 2 && <div className="text-xs" style={{ color: 'var(--text-muted)' }}>+{dayEvents.length - 2} más</div>}
                  </div>
                </button>
              )
            })}
          </div>
        </Card>
      )}

      {selectedDay && (
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">{format(selectedDay, "EEEE d 'de' MMMM", { locale: es })}</h3>
            <button onClick={() => setSelectedDay(null)}><X className="w-4 h-4" /></button>
          </div>
          {getEventsForDay(selectedDay).length === 0 ? (
            <p className="text-center py-4" style={{ color: 'var(--text-muted)' }}>No hay eventos para este día</p>
          ) : (
            <div className="space-y-3">
              {getEventsForDay(selectedDay).map(e => (
                <div key={e.id} className="flex items-center gap-3 p-3 rounded-xl" style={{ backgroundColor: `${getEventColor(e.event_type)}10` }}>
                  <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: getEventColor(e.event_type) }} />
                  <div>
                    <p className="font-medium text-sm">{e.title}</p>
                    {e.description && <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{e.description}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {activeTab === 'history' && (
        <Card>
          <h3 className="font-semibold mb-4">Eventos pasados</h3>
          {pastEvents.length === 0 ? (
            <p className="text-center py-6" style={{ color: 'var(--text-muted)' }}>No hay eventos pasados</p>
          ) : (
            <div className="space-y-3">
              {pastEvents.map(e => (
                <div key={e.id} className="flex items-center gap-3 py-3 opacity-60" style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: getEventColor(e.event_type) }} />
                  <div className="flex-1">
                    <p className="font-medium text-sm line-through">{e.title}</p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{e.description}</p>
                  </div>
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{formatDate(e.date)}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {showAddEvent && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Nuevo evento</h3>
              <button onClick={() => setShowAddEvent(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4">
              <Input label="Título" value={newEvent.title} onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })} required />
              <Input label="Descripción" value={newEvent.description} onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })} />
              <Input label="Fecha" type="datetime-local" value={newEvent.date} onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })} required />
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-text">Tipo</label>
                <select
                  className="w-full px-4 py-2.5 rounded-xl text-sm"
                  style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}
                  value={newEvent.eventType}
                  onChange={(e) => setNewEvent({ ...newEvent, eventType: e.target.value })}
                >
                  <option value="personal">Personal</option>
                  <option value="assignment">Tarea</option>
                  <option value="exam">Examen</option>
                  <option value="class">Clase</option>
                  <option value="institutional">Institucional</option>
                </select>
              </div>
              <Button onClick={addEvent} variant="primary" className="w-full">Crear evento</Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
