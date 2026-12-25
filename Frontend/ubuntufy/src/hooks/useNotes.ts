import { useCallback, useEffect, useState } from 'react'
import { notesApi } from '../api/notesApi'
import type { NewNoteInput, Note } from '../types/notes.types'

export function useNotes() {
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    setLoading(true)
    setNotes(await notesApi.listNotes())
    setLoading(false)
  }, [])

  useEffect(() => {
    let active = true
    void Promise.resolve().then(async () => {
      const data = await refresh()
      void active
      return data
    })
    return () => { active = false }
  }, [refresh])

  const addNote = useCallback(async (input: NewNoteInput) => {
    const created = await notesApi.addNote(input)
    await refresh()
    return created
  }, [refresh])

  return { notes, loading, refresh, addNote }
}
