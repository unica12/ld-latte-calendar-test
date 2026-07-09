import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import type { SlotInfo } from 'react-big-calendar'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { EmployeeSelect } from '@/components/EmployeeSelect'
import { createMeeting } from '@/lib/supabase'
import { checkConflict } from '@/lib/conflicts'
import type { Employee } from '@/types'

interface MeetingDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  slotInfo: SlotInfo | null
  employees: Employee[]
  onCreated: () => void
}

export function MeetingDialog({
  open,
  onOpenChange,
  slotInfo,
  employees,
  onCreated,
}: MeetingDialogProps) {
  const [title, setTitle] = useState('')
  const [participantIds, setParticipantIds] = useState<string[]>([])
  const [date, setDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (open && slotInfo) {
      setTitle('')
      setParticipantIds([])
      setDate(format(slotInfo.start, 'yyyy-MM-dd'))
      setStartTime(format(slotInfo.start, 'HH:mm'))
      setEndTime(format(slotInfo.end, 'HH:mm'))
      setError(null)
    }
  }, [open, slotInfo])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!title.trim()) {
      setError('Укажите название встречи')
      return
    }
    if (participantIds.length === 0) {
      setError('Выберите хотя бы одного участника')
      return
    }
    if (!date || !startTime || !endTime) {
      setError('Заполните дату и время')
      return
    }

    const startAt = new Date(`${date}T${startTime}:00`)
    const endAt = new Date(`${date}T${endTime}:00`)

    if (endAt <= startAt) {
      setError('Время окончания должно быть позже времени начала')
      return
    }

    setSubmitting(true)
    try {
      const conflict = await checkConflict(participantIds, startAt, endAt)
      if (conflict) {
        const employeeId = conflict.participantIds[0]
        const employeeName =
          employees.find((employee) => employee.id === employeeId)?.name ?? 'участника'
        const conflictStart = format(new Date(conflict.meeting.start_at), 'HH:mm')
        const conflictEnd = format(new Date(conflict.meeting.end_at), 'HH:mm')
        setError(
          `Конфликт: у ${employeeName} уже есть встреча "${conflict.meeting.title}" с ${conflictStart} до ${conflictEnd}`,
        )
        return
      }

      await createMeeting({
        title: title.trim(),
        start_at: startAt.toISOString(),
        end_at: endAt.toISOString(),
        participant_ids: participantIds,
      })
      onCreated()
      onOpenChange(false)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85vh] w-full flex-col overflow-hidden sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Новая встреча</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={handleSubmit}
          className="flex min-w-0 flex-col gap-4 overflow-y-auto"
        >
          <div className="flex min-w-0 flex-col gap-2">
            <Label htmlFor="meeting-title">Название</Label>
            <Input
              id="meeting-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Например, Синк по продукту"
            />
          </div>

          <div className="flex min-w-0 flex-col gap-2">
            <Label>Участники</Label>
            <EmployeeSelect
              employees={employees}
              selectedIds={participantIds}
              onChange={setParticipantIds}
            />
          </div>

          <div className="flex min-w-0 flex-col gap-2">
            <Label htmlFor="meeting-date">Дата</Label>
            <Input
              id="meeting-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <div className="grid min-w-0 grid-cols-2 gap-4">
            <div className="flex min-w-0 flex-col gap-2">
              <Label htmlFor="meeting-start">Начало</Label>
              <Input
                id="meeting-start"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>
            <div className="flex min-w-0 flex-col gap-2">
              <Label htmlFor="meeting-end">Окончание</Label>
              <Input
                id="meeting-end"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>
          </div>

          {error && <p className="text-sm break-words text-red-600">{error}</p>}

          <DialogFooter className="static mx-0 mt-0 mb-0 border-t-0 bg-transparent p-0 pt-2">
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Создаём…' : 'Создать встречу'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
