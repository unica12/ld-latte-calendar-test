import { supabase } from '@/lib/supabase'
import type { Conflict } from '@/types'

export async function checkConflict(
  participantIds: string[],
  startAt: Date,
  endAt: Date,
): Promise<Conflict | null> {
  const { data, error } = await supabase
    .from('meetings')
    .select('*')
    .overlaps('participant_ids', participantIds)
    .lt('start_at', endAt.toISOString())
    .gt('end_at', startAt.toISOString())

  if (error) throw error

  if (data && data.length > 0) {
    const conflictingMeeting = data[0]
    const conflictingParticipants = conflictingMeeting.participant_ids.filter((id: string) =>
      participantIds.includes(id),
    )
    return {
      meeting: conflictingMeeting,
      participantIds: conflictingParticipants,
    }
  }
  return null
}
