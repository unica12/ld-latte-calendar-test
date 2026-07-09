import { useState } from 'react'
import type { SlotInfo } from 'react-big-calendar'
import { Calendar, type CalendarEvent } from '@/components/Calendar'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

function App() {
  const [reloadSignal] = useState(0)
  const [createSlot, setCreateSlot] = useState<SlotInfo | null>(null)
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)

  return (
    <div className="flex h-screen flex-col bg-white">
      <header className="border-b border-border px-6 py-4">
        <h1 className="text-xl font-medium text-foreground">Календарь встреч LD LATTE</h1>
        <p className="text-sm text-muted-foreground">
          Общий календарь встреч сотрудников компании
        </p>
      </header>
      <main className="flex-1 overflow-hidden p-6">
        <Calendar
          reloadSignal={reloadSignal}
          onSelectSlot={setCreateSlot}
          onSelectEvent={setSelectedEvent}
        />
      </main>

      <Dialog open={createSlot !== null} onOpenChange={(open) => !open && setCreateSlot(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Новая встреча</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Форма создания встречи будет добавлена на следующем шаге.
          </p>
        </DialogContent>
      </Dialog>

      <Dialog
        open={selectedEvent !== null}
        onOpenChange={(open) => !open && setSelectedEvent(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedEvent?.title}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Детали встречи будут добавлены на следующем шаге.
          </p>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default App
