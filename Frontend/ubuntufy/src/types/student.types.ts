import type { MarkSummary } from './marks.types'

export type StudentStatus = 'present' | 'late' | 'absent'

export interface Student {
  id: string
  name: string
  grade: string
  className: string
  attendanceRate: number
  avgMark: number
  recentMark: number
  colour: string
  lastActive: string
  status: StudentStatus
  parentName: string
  phone: string
  email: string
  termAttendance: number[]
  marks: MarkSummary[]
}

export interface NewStudentInput {
  name: string
  grade: string
  className: string
  parentName: string
  phone: string
  email: string
}
