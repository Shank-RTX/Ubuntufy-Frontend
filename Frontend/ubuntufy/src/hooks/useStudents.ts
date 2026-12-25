import { useCallback, useEffect, useState } from 'react'
import { studentApi } from '../api/studentApi'
import type { NewStudentInput, Student } from '../types/student.types'

export function useStudents() {
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    setLoading(true)
    setStudents(await studentApi.listStudents())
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

  const addStudent = useCallback(async (input: NewStudentInput) => {
    const created = await studentApi.addStudent(input)
    await refresh()
    return created
  }, [refresh])

  const updateStudent = useCallback(async (id: string, patch: Partial<Student>) => {
    const updated = await studentApi.updateStudent(id, patch)
    await refresh()
    return updated
  }, [refresh])

  const removeStudent = useCallback(async (id: string) => {
    await studentApi.removeStudent(id)
    await refresh()
  }, [refresh])

  return { students, loading, refresh, addStudent, updateStudent, removeStudent }
}
