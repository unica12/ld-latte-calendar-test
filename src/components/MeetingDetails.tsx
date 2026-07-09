import { useState } from 'react'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { deleteMeeting } from '@/lib/supabase'
import type { CalendarEvent } from '@/components/Calendar'
import type { Employee } from '@/types'

interface MeetingDetailsProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  event: CalendarEvent | null
  employees: Employee[]
  onDeleted: () => void
}

export function MeetingDetails({
  open,
  onOpenChange,
  event,
  employees,
  onDeleted,
}: MeetingDetailsProps) {
  const [deleting, setDeleting] = useState(false)

  if (!event) return null

  const participantNames = event.meeting.participant_ids
    .map((id) => employees.find((employee) => employee.id === id)?.name ?? id)
    .join(', ')

  const dateLabel = format(event.start, 'd MMMM yyyy', { locale: ru })
  const timeLabel = `${format(event.start, 'HH:mm')} – ${format(event.end, 'HH:mm')}`

  const handleDelete = async () => {
    if (!window.confirm(`Удалить встречу "${event.title}"?`)) return
    setDeleting(true)
    try {
      await deleteMeeting(event.id)
      onDeleted()
      onOpenChange(false)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{event.title}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-2 text-sm">
          <div>
            <span className="text-muted-foreground">Когда: </span>
            {dateLabel}, {timeLabel}
          </div>
          <div>
            <span className="text-muted-foreground">Участники: </span>
            {participantNames}
          </div>
        </div>
        <DialogFooter>
          <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
            {deleting ? 'Удаляем…' : 'Удалить встречу'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
