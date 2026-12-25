import { initialAttendance, loadStore, saveStore } from './mockData'
import { pushActivity, pushNotification, pushSmsLog } from './notificationApi'
import type { AttendanceEntry, AttendanceRegister } from '../types/attendance.types'
import type { Student, StudentStatus } from '../types/student.types'
import { todayISO } from '../utils/formatDate'

const KEY = 'attendance'

function registers(): AttendanceRegister[] {
  return loadStore<AttendanceRegister[]>(KEY, initialAttendance)
}

export const attendanceApi = {
  async listRegisters(): Promise<AttendanceRegister[]> {
    return registers()
  },
  async getRegister(classId: string): Promise<AttendanceRegister | undefined> {
    return registers().find((register) => register.classId === classId)
  },
  async saveDraft(classId: string, entries: AttendanceEntry[]): Promise<AttendanceRegister | undefined> {
    const list = registers()
    const index = list.findIndex((register) => register.classId === classId)
    if (index === -1) return undefined
    list[index] = { ...list[index], entries, date: todayISO() }
    saveStore(KEY, list)
    return list[index]
  },
  async submitRegister(classId: string, entries: AttendanceEntry[]): Promise<AttendanceRegister | undefined> {
    const list = registers()
    const index = list.findIndex((register) => register.classId === classId)
    if (index === -1) return undefined
    const register: AttendanceRegister = {
      ...list[index],
      entries,
      date: todayISO(),
      submitted: true,
    }
    list[index] = register
    saveStore(KEY, list)

    const students = loadStore<Student[]>('students', [])
    const updatedStudents = students.map((student) => {
      const entry = entries.find((item) => item.studentId === student.id)
      if (!entry || entry.status === 'unmarked') return student
      return { ...student, status: entry.status as StudentStatus }
    })
    saveStore('students', updatedStudents)

    const present = entries.filter((entry) => entry.status === 'present').length
    pushActivity({
      title: 'Attendance submitted',
      detail: `${register.className} · ${present}/${entries.length} present`,
      icon: 'check_circle',
      tone: 'green',
    })
    entries.forEach((entry) => {
      if (entry.status === 'unmarked') return
      const statusText = entry.status.charAt(0).toUpperCase() + entry.status.slice(1)
      pushNotification({
        title: 'Attendance marked',
        body: `${entry.studentName} was marked ${statusText} today.`,
        type: 'attendance',
      })
      const student = updatedStudents.find((item) => item.id === entry.studentId)
      if (student) {
        pushSmsLog({
          recipient: student.phone,
          studentName: student.name,
          message: `Ubuntufy: ${student.name} was marked ${statusText} today at ${register.className}.`,
          type: 'Attendance',
        })
      }
    })
    return register
  },
}
