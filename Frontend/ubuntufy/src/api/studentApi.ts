import { initialStudents, loadStore, saveStore } from './mockData'
import type { NewStudentInput, Student } from '../types/student.types'

const KEY = 'students'

function students(): Student[] {
  return loadStore<Student[]>(KEY, initialStudents)
}

export const studentApi = {
  async listStudents(): Promise<Student[]> {
    return students()
  },
  async getStudent(id: string): Promise<Student | undefined> {
    return students().find((student) => student.id === id)
  },
  async addStudent(input: NewStudentInput): Promise<Student> {
    const list = students()
    const nextNumber = 89002 + list.length - initialStudents.length
    const student: Student = {
      id: `STU-${nextNumber}`,
      name: input.name,
      grade: input.grade,
      className: input.className,
      attendanceRate: 100,
      avgMark: 0,
      recentMark: 0,
      colour: '#185fa5',
      lastActive: 'Just now',
      status: 'present',
      parentName: input.parentName,
      phone: input.phone,
      email: input.email,
      termAttendance: [0, 0, 0, 0],
      marks: [],
    }
    saveStore(KEY, [student, ...list])
    return student
  },
  async updateStudent(id: string, patch: Partial<Student>): Promise<Student | undefined> {
    const list = students()
    const index = list.findIndex((student) => student.id === id)
    if (index === -1) return undefined
    list[index] = { ...list[index], ...patch }
    saveStore(KEY, list)
    return list[index]
  },
  async removeStudent(id: string): Promise<void> {
    saveStore(KEY, students().filter((student) => student.id !== id))
  },
}
