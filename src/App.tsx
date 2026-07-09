import { useEffect, useState } from 'react'
import type { SlotInfo } from 'react-big-calendar'
import { CalendarDays } from 'lucide-react'
import { Calendar, type CalendarEvent } from '@/components/Calendar'
import { MeetingDialog } from '@/components/MeetingDialog'
import { MeetingDetails } from '@/components/MeetingDetails'
import { fetchEmployees } from '@/lib/supabase'
import type { Employee } from '@/types'

function App() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [reloadSignal, setReloadSignal] = useState(0)
  const [createSlot, setCreateSlot] = useState<SlotInfo | null>(null)
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)

  useEffect(() => {
    fetchEmployees().then(setEmployees)
  }, [])

  return (
    <div className="flex h-screen flex-col bg-white">
      <header className="flex items-center gap-3 border-b border-border px-6 py-4">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
          <CalendarDays className="size-5 text-primary" />
        </div>
        <div>
          <h1 className="text-xl font-medium text-foreground">Календарь встреч LD LATTE</h1>
          <p className="text-sm text-muted-foreground">
            Общий календарь встреч сотрудников компании
          </p>
        </div>
      </header>
      <main className="flex-1 overflow-hidden p-6">
        <Calendar
          reloadSignal={reloadSignal}
          onSelectSlot={setCreateSlot}
          onSelectEvent={setSelectedEvent}
        />
      </main>

      <MeetingDialog
        open={createSlot !== null}
        onOpenChange={(open) => !open && setCreateSlot(null)}
        slotInfo={createSlot}
        employees={employees}
        onCreated={() => setReloadSignal((signal) => signal + 1)}
      />

      <MeetingDetails
        open={selectedEvent !== null}
        onOpenChange={(open) => !open && setSelectedEvent(null)}
        event={selectedEvent}
        employees={employees}
        onDeleted={() => setReloadSignal((signal) => signal + 1)}
      />
    </div>
  )
}

export default App
