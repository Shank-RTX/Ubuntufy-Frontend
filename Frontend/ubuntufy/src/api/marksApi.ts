import { initialMarks, loadStore, saveStore } from './mockData'
import { pushActivity, pushNotification, pushSmsLog } from './notificationApi'
import { initialStudents } from './mockData'
import type { Mark, NewMarkInput } from '../types/marks.types'
import type { Student } from '../types/student.types'
import { todayLabel } from '../utils/formatDate'

const KEY = 'marks'

function marks(): Mark[] {
  return loadStore<Mark[]>(KEY, initialMarks)
}

export const marksApi = {
  async listMarks(): Promise<Mark[]> {
    return marks()
  },
  async addMark(input: NewMarkInput): Promise<Mark> {
    const list = marks()
    const students = loadStore<Student[]>('students', initialStudents)
    const student = students.find((item) => item.id === input.studentId)
    const mark: Mark = {
      id: `M-${Date.now()}`,
      studentId: input.studentId,
      studentName: student?.name ?? 'Unknown student',
      subject: input.subject,
      type: input.type,
      score: Number(input.score),
      term: input.term,
      date: todayLabel(),
      time: 'Just now',
    }
    saveStore(KEY, [mark, ...list])

    if (student) {
      const studentMarks = [...student.marks, { id: mark.id, subject: mark.subject, type: mark.type, score: mark.score }]
      const avgMark = Math.round(studentMarks.reduce((sum, item) => sum + item.score, 0) / studentMarks.length)
      const updated = students.map((item) =>
        item.id === student.id
          ? { ...item, marks: studentMarks, avgMark, recentMark: mark.score }
          : item,
      )
      saveStore('students', updated)
      pushSmsLog({
        recipient: student.phone,
        studentName: student.name,
        message: `Ubuntufy: New ${mark.subject} ${mark.type} mark: ${mark.score}% for ${student.name}.`,
        type: 'Marks',
      })
    }

    pushNotification({
      title: 'New mark captured',
      body: `${mark.subject} ${mark.type}: ${mark.score}% for ${mark.studentName}.`,
      type: 'marks',
    })
    pushActivity({
      title: 'New mark captured',
      detail: `${mark.studentName} · ${mark.subject} · ${mark.score}%`,
      icon: 'star',
      tone: 'gold',
    })
    return mark
  },
}
