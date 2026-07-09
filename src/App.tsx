import { useEffect } from 'react'
import { fetchEmployees, fetchMeetings } from '@/lib/supabase'

function App() {
  useEffect(() => {
    const from = new Date()
    from.setDate(from.getDate() - 30)
    const to = new Date()
    to.setDate(to.getDate() + 30)

    fetchEmployees().then((employees) => console.log('employees', employees))
    fetchMeetings(from, to).then((meetings) => console.log('meetings', meetings))
  }, [])

  return <h1>Hello world</h1>
}

export default App
