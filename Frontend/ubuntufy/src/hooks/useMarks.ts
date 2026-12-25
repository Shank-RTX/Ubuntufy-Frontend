import { useCallback, useEffect, useState } from 'react'
import { marksApi } from '../api/marksApi'
import type { Mark, NewMarkInput } from '../types/marks.types'

export function useMarks() {
  const [marks, setMarks] = useState<Mark[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    setLoading(true)
    setMarks(await marksApi.listMarks())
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

  const addMark = useCallback(async (input: NewMarkInput) => {
    const created = await marksApi.addMark(input)
    await refresh()
    return created
  }, [refresh])

  return { marks, loading, refresh, addMark }
}
