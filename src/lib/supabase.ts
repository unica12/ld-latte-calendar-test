import { createClient } from '@supabase/supabase-js'
import type { Employee, Meeting } from '@/types'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export async function fetchEmployees(): Promise<Employee[]> {
  const { data, error } = await supabase.from('employees').select('*').order('name')
  if (error) throw error
  return data
}

export async function fetchMeetings(from: Date, to: Date): Promise<Meeting[]> {
  const { data, error } = await supabase
    .from('meetings')
    .select('*')
    .lt('start_at', to.toISOString())
    .gt('end_at', from.toISOString())
    .order('start_at')
  if (error) throw error
  return data
}

export async function createMeeting(meeting: {
  title: string
  start_at: string
  end_at: string
  participant_ids: string[]
}): Promise<Meeting> {
  const { data, error } = await supabase.from('meetings').insert(meeting).select().single()
  if (error) throw error
  return data
}

export async function deleteMeeting(id: string): Promise<void> {
  const { error } = await supabase.from('meetings').delete().eq('id', id)
  if (error) throw error
}
