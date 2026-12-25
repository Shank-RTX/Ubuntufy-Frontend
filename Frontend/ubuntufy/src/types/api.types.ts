export interface ApiResult<T> {
  data: T
  success: boolean
  message?: string
}

export interface SmsLog {
  id: string
  recipient: string
  studentName: string
  message: string
  status: 'Delivered' | 'Queued' | 'Failed'
  sentAt: string
  type: 'Attendance' | 'Marks' | 'Announcement' | 'OTP'
}

export interface Announcement {
  id: string
  subject: string
  audience: string
  date: string
  recipients: number
  status: 'Delivered' | 'Scheduled' | 'Draft'
  body?: string
}

export interface Notification {
  id: string
  title: string
  body: string
  date: string
  read: boolean
  type: 'attendance' | 'marks' | 'notes' | 'announcement' | 'system'
}

export interface ActivityItem {
  id: string
  title: string
  detail: string
  time: string
  icon: string
  tone: 'blue' | 'gold' | 'green' | 'red' | 'purple' | 'teal'
}

export interface SchoolClass {
  id: string
  name: string
  grade: string
  stream: string
  period: string
  room: string
  students: number
  attendanceRate: number
  averageMark: number
  status: 'Completed' | 'Pending' | 'In Progress'
}
