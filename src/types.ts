export interface Employee {
  id: string
  name: string
  created_at: string
}

export interface Meeting {
  id: string
  title: string
  start_at: string
  end_at: string
  participant_ids: string[]
  created_at: string
}

export interface Conflict {
  meeting: Meeting
  participantIds: string[]
}
