import type { Student } from '../types/student.types'
import type { Mark } from '../types/marks.types'
import type { Note } from '../types/notes.types'
import type { AttendanceRegister } from '../types/attendance.types'
import type { ActivityItem, Announcement, Notification, SchoolClass, SmsLog } from '../types/api.types'
import { todayISO, todayLabel } from '../utils/formatDate'

const STORE_PREFIX = 'ubuntufy_data_'

export function loadStore<T>(key: string, seed: T): T {
  const raw = localStorage.getItem(STORE_PREFIX + key)
  if (!raw) {
    localStorage.setItem(STORE_PREFIX + key, JSON.stringify(seed))
    return structuredClone(seed)
  }
  try {
    return JSON.parse(raw) as T
  } catch {
    localStorage.setItem(STORE_PREFIX + key, JSON.stringify(seed))
    return structuredClone(seed)
  }
}

export function saveStore<T>(key: string, value: T): void {
  localStorage.setItem(STORE_PREFIX + key, JSON.stringify(value))
}

export function resetMockData(): void {
  Object.keys(localStorage)
    .filter((key) => key.startsWith(STORE_PREFIX))
    .forEach((key) => localStorage.removeItem(key))
}

export const initialStudents: Student[] = [
  {
    id: 'STU-88291', name: 'Thabo Mokoena', grade: 'Grade 10', className: 'Grade 10A',
    attendanceRate: 98, avgMark: 87, recentMark: 88, colour: '#022448',
    lastActive: '2 hours ago', status: 'present', parentName: 'Mrs. Mokoena',
    phone: '+27 82 111 2233', email: 'mokoena.parent@email.com', termAttendance: [98, 95, 98, 0],
    marks: [
      { id: 'M-1', subject: 'Mathematics', type: 'Class Test', score: 88 },
      { id: 'M-2', subject: 'English HL', type: 'Essay', score: 82 },
      { id: 'M-3', subject: 'Physical Science', type: 'Practical', score: 91 },
    ],
  },
  {
    id: 'STU-88412', name: 'Lerato Molefe', grade: 'Grade 10', className: 'Grade 10A',
    attendanceRate: 92, avgMark: 74, recentMark: 76, colour: '#3b6d11',
    lastActive: '1 day ago', status: 'present', parentName: 'Mr. Molefe',
    phone: '+27 73 234 5678', email: 'molefe.parent@email.com', termAttendance: [95, 90, 92, 0],
    marks: [
      { id: 'M-4', subject: 'Mathematics', type: 'Assignment', score: 76 },
      { id: 'M-5', subject: 'History', type: 'Essay', score: 80 },
      { id: 'M-6', subject: 'English HL', type: 'Test', score: 68 },
    ],
  },
  {
    id: 'STU-88305', name: 'Johan Van der Merwe', grade: 'Grade 10', className: 'Grade 10B',
    attendanceRate: 85, avgMark: 64, recentMark: 61, colour: '#185fa5',
    lastActive: '5 hours ago', status: 'late', parentName: 'Mrs. Van der Merwe',
    phone: '+27 61 345 6789', email: 'vdm.parent@email.com', termAttendance: [90, 82, 85, 0],
    marks: [
      { id: 'M-7', subject: 'Mathematics', type: 'Class Test', score: 61 },
      { id: 'M-8', subject: 'Physical Science', type: 'Lab', score: 67 },
      { id: 'M-9', subject: 'Geography', type: 'Test', score: 58 },
    ],
  },
  {
    id: 'STU-88002', name: 'Zinhle Gumede', grade: 'Grade 11', className: 'Grade 11A',
    attendanceRate: 100, avgMark: 92, recentMark: 94, colour: '#0f6e56',
    lastActive: '10 mins ago', status: 'present', parentName: 'Mrs. Gumede',
    phone: '+27 83 456 7890', email: 'gumede.parent@email.com', termAttendance: [100, 99, 100, 0],
    marks: [
      { id: 'M-10', subject: 'Mathematics', type: 'Exam', score: 94 },
      { id: 'M-11', subject: 'Physical Science', type: 'Practical', score: 91 },
      { id: 'M-12', subject: 'English HL', type: 'Essay', score: 89 },
    ],
  },
  {
    id: 'STU-88512', name: 'Sipho Ndlovu', grade: 'Grade 10', className: 'Grade 10B',
    attendanceRate: 88, avgMark: 75, recentMark: 72, colour: '#854f0b',
    lastActive: '3 hours ago', status: 'present', parentName: 'Mr. Ndlovu',
    phone: '+27 74 567 8901', email: 'ndlovu.parent@email.com', termAttendance: [92, 85, 88, 0],
    marks: [
      { id: 'M-13', subject: 'Business Studies', type: 'Assignment', score: 78 },
      { id: 'M-14', subject: 'Mathematics', type: 'Test', score: 66 },
      { id: 'M-15', subject: 'History', type: 'Essay', score: 72 },
    ],
  },
  {
    id: 'STU-88614', name: 'Amara Dube', grade: 'Grade 10', className: 'Grade 10A',
    attendanceRate: 78, avgMark: 58, recentMark: 55, colour: '#a32d2d',
    lastActive: '2 days ago', status: 'absent', parentName: 'Mrs. Dube',
    phone: '+27 82 678 9012', email: 'dube.parent@email.com', termAttendance: [85, 75, 78, 0],
    marks: [
      { id: 'M-16', subject: 'Mathematics', type: 'Class Test', score: 52 },
      { id: 'M-17', subject: 'English HL', type: 'Essay', score: 60 },
      { id: 'M-18', subject: 'Life Orientation', type: 'Portfolio', score: 65 },
    ],
  },
  {
    id: 'STU-88701', name: 'Bongani Zwane', grade: 'Grade 12', className: 'Grade 12C',
    attendanceRate: 95, avgMark: 86, recentMark: 88, colour: '#022448',
    lastActive: '4 hours ago', status: 'present', parentName: 'Mrs. Zwane',
    phone: '+27 73 789 0123', email: 'zwane.parent@email.com', termAttendance: [96, 94, 95, 0],
    marks: [
      { id: 'M-19', subject: 'Mathematics', type: 'Trial Exam', score: 88 },
      { id: 'M-20', subject: 'Physical Science', type: 'Trial Exam', score: 85 },
      { id: 'M-21', subject: 'English HL', type: 'Trial Exam', score: 79 },
    ],
  },
  {
    id: 'STU-88803', name: 'Chloe Khoza', grade: 'Grade 11', className: 'Grade 11A',
    attendanceRate: 93, avgMark: 82, recentMark: 80, colour: '#3b6d11',
    lastActive: '6 hours ago', status: 'late', parentName: 'Mr. Khoza',
    phone: '+27 61 890 1234', email: 'khoza.parent@email.com', termAttendance: [95, 91, 93, 0],
    marks: [
      { id: 'M-22', subject: 'Life Sciences', type: 'Test', score: 86 },
      { id: 'M-23', subject: 'Mathematics', type: 'Class Test', score: 74 },
      { id: 'M-24', subject: 'English HL', type: 'Essay', score: 83 },
    ],
  },
  {
    id: 'STU-88905', name: 'David Motsuenyane', grade: 'Grade 10', className: 'Grade 10B',
    attendanceRate: 90, avgMark: 71, recentMark: 69, colour: '#185fa5',
    lastActive: '1 hour ago', status: 'present', parentName: 'Mrs. Motsuenyane',
    phone: '+27 83 901 2345', email: 'mot.parent@email.com', termAttendance: [93, 88, 90, 0],
    marks: [
      { id: 'M-25', subject: 'Mathematics', type: 'Assignment', score: 69 },
      { id: 'M-26', subject: 'Geography', type: 'Test', score: 74 },
      { id: 'M-27', subject: 'Business Studies', type: 'Test', score: 66 },
    ],
  },
  {
    id: 'STU-89001', name: 'Lindiwe Shabalala', grade: 'Grade 12', className: 'Grade 12C',
    attendanceRate: 96, avgMark: 93, recentMark: 94, colour: '#5b3fa0',
    lastActive: '30 mins ago', status: 'present', parentName: 'Mr. Shabalala',
    phone: '+27 74 012 3456', email: 'shabalala.parent@email.com', termAttendance: [97, 95, 96, 0],
    marks: [
      { id: 'M-28', subject: 'Mathematics', type: 'Trial Exam', score: 96 },
      { id: 'M-29', subject: 'Physical Science', type: 'Trial Exam', score: 93 },
      { id: 'M-30', subject: 'English HL', type: 'Trial Exam', score: 91 },
    ],
  },
]

export const initialClasses: SchoolClass[] = [
  { id: 'CLS-10A', name: 'Grade 10A Mathematics', grade: 'Grade 10', stream: '10A', period: '08:00 – 09:00', room: 'B204', students: 34, attendanceRate: 94, averageMark: 74.2, status: 'Completed' },
  { id: 'CLS-10B', name: 'Grade 10B Mathematics', grade: 'Grade 10', stream: '10B', period: '11:30 – 12:30', room: 'B206', students: 31, attendanceRate: 0, averageMark: 71.8, status: 'Pending' },
  { id: 'CLS-11A', name: 'Grade 11C Physical Science', grade: 'Grade 11', stream: '11C', period: '13:30 – 14:30', room: 'LAB-2', students: 29, attendanceRate: 0, averageMark: 76.4, status: 'Pending' },
  { id: 'CLS-12C', name: 'Grade 12A Mathematics', grade: 'Grade 12', stream: '12A', period: '14:45 – 15:45', room: 'A101', students: 26, attendanceRate: 97, averageMark: 82.1, status: 'Completed' },
  { id: 'CLS-09A', name: 'Grade 9A Mathematics', grade: 'Grade 9', stream: '9A', period: '10:00 – 11:00', room: 'C108', students: 22, attendanceRate: 91, averageMark: 68.5, status: 'In Progress' },
]

export const initialMarks: Mark[] = initialStudents.flatMap((student) =>
  student.marks.map((mark) => ({
    ...mark,
    studentId: student.id,
    studentName: student.name,
    term: 'Term 4',
    date: '17 Nov 2026',
  })),
)

export const initialNotes: Note[] = [
  {
    id: 'N-1', title: 'Calculus Chapter 7 – homework', category: 'Homework',
    className: 'Grade 10A', date: '17 Nov 2026',
    body: 'Complete exercises 7.1 to 7.4 in your workbooks before Friday.',
    author: 'Mr. T. Mokoena',
  },
  {
    id: 'N-2', title: 'Physical Science practical preparation', category: 'Study Notes',
    className: 'Grade 11A', date: '16 Nov 2026',
    body: 'Revise the refraction experiment and bring your lab notebooks.',
    author: 'Mr. T. Mokoena',
  },
  {
    id: 'N-3', title: 'Grade 9A test reminder', category: 'Reminder',
    className: 'Grade 9A', date: '14 Nov 2026',
    body: 'The algebra test takes place next Tuesday during period 2.',
    author: 'Mr. T. Mokoena',
  },
  {
    id: 'N-4', title: 'Matric trial exam timetable', category: 'Resource',
    className: 'Grade 12C', date: '12 Nov 2026',
    body: 'The full trial examination timetable is now available on the school portal.',
    author: 'Mr. T. Mokoena',
  },
  {
    id: 'N-5', title: 'Thabo · Chapter 7 progress observation', category: 'Achievement',
    className: 'Grade 10A', date: '17 Nov 2026',
    body: 'Thabo has shown strong improvement in calculus. Keep encouraging daily practice before the final exam.',
    studentId: 'STU-88291', studentName: 'Thabo Mokoena', parentName: 'Mrs. Mokoena',
    author: 'Mr. T. Mokoena',
  },
]

export const initialAttendance: AttendanceRegister[] = initialClasses.map((cls) => {
  const roster = initialStudents.filter((student) =>
    student.className.toLowerCase() === cls.name.toLowerCase().replace(' mathematics', '').replace(' physical science', ''),
  )
  const pool = roster.length >= 3 ? roster : initialStudents.slice(0, 5)
  return {
    classId: cls.id,
    className: cls.name,
    date: todayISO(),
    submitted: cls.status === 'Completed',
    entries: pool.map((student) => ({
      studentId: student.id,
      studentName: student.name,
      grade: student.grade,
      status: cls.status === 'Pending' ? 'unmarked' : student.status,
    })),
  }
})

export const initialAnnouncements: Announcement[] = [
  { id: 'A-1', subject: 'Homework: Mathematics Grade 10 – Chapter 7', audience: 'Grade 10B Mathematics', date: '17 Nov 2026', recipients: 31, status: 'Delivered' },
  { id: 'A-2', subject: 'Test Alert: Mathematics Midterm – Grade 10', audience: 'Grade 10B Mathematics', date: '12 Nov 2026', recipients: 31, status: 'Delivered' },
  { id: 'A-3', subject: 'Parent Meeting: Grade 11 Physical Science', audience: 'Grade 11C Physical Science', date: '08 Nov 2026', recipients: 29, status: 'Delivered' },
]

export const initialNotifications: Notification[] = [
  { id: 'NT-1', title: 'Attendance marked', body: 'Thabo Mokoena was marked Present today at 08:05.', date: 'Today, 08:07', read: false, type: 'attendance' },
  { id: 'NT-2', title: 'New mark captured', body: 'Mathematics Class Test: 88% for Thabo Mokoena.', date: 'Yesterday, 15:20', read: false, type: 'marks' },
  { id: 'NT-3', title: 'Teacher note shared', body: 'Thabo · Chapter 7 progress observation by Mr. T. Mokoena.', date: '17 Nov 2026', read: false, type: 'notes' },
  { id: 'NT-4', title: 'School announcement', body: 'Homework: Mathematics Grade 10 – Chapter 7.', date: '17 Nov 2026', read: true, type: 'announcement' },
]

export const initialSmsLogs: SmsLog[] = [
  { id: 'SMS-1001', recipient: '+27 82 111 2233', studentName: 'Thabo Mokoena', message: 'Ubuntufy: Thabo arrived at school at 08:05 today.', status: 'Delivered', sentAt: 'Today 08:07', type: 'Attendance' },
  { id: 'SMS-1002', recipient: '+27 73 234 5678', studentName: 'Lerato Molefe', message: 'Ubuntufy: New Mathematics assignment mark 76% captured.', status: 'Delivered', sentAt: 'Yesterday 15:22', type: 'Marks' },
  { id: 'SMS-1003', recipient: '+27 82 678 9012', studentName: 'Amara Dube', message: 'Ubuntufy: Amara was marked Absent today. Please contact the school office.', status: 'Delivered', sentAt: 'Today 09:15', type: 'Attendance' },
  { id: 'SMS-1004', recipient: '+27 83 456 7890', studentName: 'Zinhle Gumede', message: 'Ubuntufy 6-digit verification code: 123456', status: 'Delivered', sentAt: 'Today 07:40', type: 'OTP' },
]

export const initialActivity: ActivityItem[] = [
  { id: 'AC-1', title: 'Attendance submitted', detail: 'Grade 10A Mathematics · 32/34 present', time: '10 mins ago', icon: 'check_circle', tone: 'green' },
  { id: 'AC-2', title: 'New mark captured', detail: 'Thabo Mokoena · Mathematics · 88%', time: '35 mins ago', icon: 'star', tone: 'gold' },
  { id: 'AC-3', title: 'Parent reply received', detail: 'Mrs. Mokoena replied to Chapter 7 homework', time: '2 hours ago', icon: 'message', tone: 'blue' },
  { id: 'AC-4', title: 'Note shared', detail: 'Calculus Chapter 7 – homework · Grade 10A', time: 'Yesterday', icon: 'note', tone: 'teal' },
]

export function todayDisplay(): string {
  return todayLabel()
}
