import { useCallback, useEffect, useState } from 'react'
import { attendanceApi } from '../api/attendanceApi'
import type { AttendanceEntry, AttendanceRegister } from '../types/attendance.types'

export function useAttendance() {
  const [registers, setRegisters] = useState<AttendanceRegister[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    setLoading(true)
    setRegisters(await attendanceApi.listRegisters())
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

  const saveDraft = useCallback(async (classId: string, entries: AttendanceEntry[]) => {
    const result = await attendanceApi.saveDraft(classId, entries)
    await refresh()
    return result
  }, [refresh])

  const submit = useCallback(async (classId: string, entries: AttendanceEntry[]) => {
    const result = await attendanceApi.submitRegister(classId, entries)
    await refresh()
    return result
  }, [refresh])

  return { registers, loading, refresh, saveDraft, submit }
}
