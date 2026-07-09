import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Calendar as BigCalendar,
  dateFnsLocalizer,
  Views,
  type View,
  type SlotInfo,
} from 'react-big-calendar'
import { format, parse, startOfWeek, endOfWeek, getDay, startOfDay, endOfDay } from 'date-fns'
import { ru } from 'date-fns/locale'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import { fetchMeetings } from '@/lib/supabase'
import type { Meeting } from '@/types'
import { meetingColor } from '@/lib/colors'

const locales = { ru }

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: (date: Date) => startOfWeek(date, { locale: ru }),
  getDay,
  locales,
})

const messages = {
  date: 'Дата',
  time: 'Время',
  event: 'Встреча',
  allDay: 'Весь день',
  week: 'Неделя',
  day: 'День',
  previous: 'Назад',
  next: 'Вперёд',
  today: 'Сегодня',
  noEventsInRange: 'На этот период встреч нет',
  showMore: (total: number) => `+ ещё ${total}`,
}

const formats = {
  weekdayFormat: (date: Date) => format(date, 'EEEEEE', { locale: ru }),
  dayFormat: (date: Date) => format(date, 'dd EEEEEE', { locale: ru }),
}

const MIN_TIME = new Date(2024, 0, 1, 8, 0, 0)
const MAX_TIME = new Date(2024, 0, 1, 22, 0, 0)

function slotPropGetter(date: Date) {
  const now = new Date()
  const isCurrentHour =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate() &&
    date.getHours() === now.getHours()

  if (isCurrentHour) {
    return {
      style: {
        backgroundColor: 'rgba(134, 239, 172, 0.25)',
      },
    }
  }
  return {}
}

export interface CalendarEvent {
  id: string
  title: string
  start: Date
  end: Date
  meeting: Meeting
}

interface CalendarProps {
  reloadSignal: number
  onSelectSlot: (slotInfo: SlotInfo) => void
  onSelectEvent: (event: CalendarEvent) => void
}

export function Calendar({ reloadSignal, onSelectSlot, onSelectEvent }: CalendarProps) {
  const [view, setView] = useState<View>(Views.WEEK)
  const [date, setDate] = useState(new Date())
  const [meetings, setMeetings] = useState<Meeting[]>([])
  const [loading, setLoading] = useState(true)
  const [initialLoad, setInitialLoad] = useState(true)

  const range = useMemo(() => {
    if (view === Views.DAY) {
      return { from: startOfDay(date), to: endOfDay(date) }
    }
    return {
      from: startOfWeek(date, { locale: ru }),
      to: endOfWeek(date, { locale: ru }),
    }
  }, [date, view])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    fetchMeetings(range.from, range.to)
      .then((data) => {
        if (!cancelled) setMeetings(data)
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
          setInitialLoad(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [range, reloadSignal])

  const events = useMemo<CalendarEvent[]>(
    () =>
      meetings.map((meeting) => ({
        id: meeting.id,
        title: meeting.title,
        start: new Date(meeting.start_at),
        end: new Date(meeting.end_at),
        meeting,
      })),
    [meetings],
  )

  const eventPropGetter = useCallback((event: CalendarEvent) => {
    const firstParticipantId = event.meeting.participant_ids[0] ?? event.meeting.id
    const { backgroundColor, borderColor } = meetingColor(firstParticipantId)
    return {
      style: {
        backgroundColor,
        borderColor,
        color: '#1f2028',
      },
    }
  }, [])

  if (initialLoad) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
        Загружаем календарь…
      </div>
    )
  }

  return (
    <div className="relative h-full">
      {!loading && events.length === 0 && (
        <div className="pointer-events-none absolute inset-x-0 top-24 z-10 text-center text-sm text-muted-foreground">
          {view === Views.DAY ? 'На этот день' : 'На этой неделе'} встреч нет. Кликните по
          свободному слоту, чтобы создать первую.
        </div>
      )}
      <BigCalendar
        localizer={localizer}
        culture="ru"
        messages={messages}
        formats={formats}
        min={MIN_TIME}
        max={MAX_TIME}
        events={events}
        startAccessor="start"
        endAccessor="end"
        views={[Views.WEEK, Views.DAY]}
        view={view}
        onView={setView}
        date={date}
        onNavigate={setDate}
        selectable
        onSelectSlot={onSelectSlot}
        onSelectEvent={onSelectEvent}
        eventPropGetter={eventPropGetter}
        slotPropGetter={slotPropGetter}
        style={{ height: '100%' }}
      />
    </div>
  )
}
