export type AttendanceStatus = 'present' | 'late' | 'absent' | 'unmarked'

export interface AttendanceEntry {
  studentId: string
  studentName: string
  grade: string
  status: AttendanceStatus
  note?: string
}

export interface AttendanceRegister {
  classId: string
  className: string
  date: string
  submitted: boolean
  entries: AttendanceEntry[]
}

export interface AttendanceSummary {
  total: number
  present: number
  late: number
  absent: number
  marked: number
}
