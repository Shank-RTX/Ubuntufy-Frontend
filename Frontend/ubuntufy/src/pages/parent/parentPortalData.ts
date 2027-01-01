export interface ParentMarkRecord {
  subject: string
  assessment: string
  score: number
  term: string
  date: string
  teacher: string
}

export interface ParentChildRecord {
  id: string
  name: string
  grade: string
  stream: string
  attendance: number
  present: number
  late: number
  absent: number
  average: number
  subjects: number
  teacher: string
  termAtt: number[]
  marks: ParentMarkRecord[]
}

export interface ParentNoticeRecord {
  id: string
  title: string
  category: 'School' | 'Teacher'
  date: string
  body: string
  unread: boolean
}

export interface ParentMessageRecord {
  teacher: string
  subject: string
  body: string
  date: string
  unread: boolean
}

export interface ParentEventRecord {
  day: string
  month: string
  title: string
  detail: string
  type: 'School Event' | 'Assessment' | 'Reminder' | 'Term Date'
}

export interface ParentAttendanceLogEntry {
  date: string
  status: 'Present' | 'Late' | 'Absent'
  arrival: string
  note: string
}

export interface ParentProfileData {
  title: string
  fullName: string
  email: string
  phone: string
  relationship: string
  language: string
  address: string
  lastLogin: string
}

export interface ParentPreferences {
  announcements: boolean
  results: boolean
  attendance: boolean
  messages: boolean
}

export interface ParentHelpGuide {
  id: string
  title: string
  summary: string
  steps: string[]
}

export interface ParentHelpFaq {
  q: string
  a: string
}

export const CHILDREN: ParentChildRecord[] = [
  {
    id: 'STU-2026-0891',
    name: 'Bandile Mthembu',
    grade: 'Grade 8',
    stream: '8A',
    attendance: 96.4,
    present: 54,
    late: 3,
    absent: 2,
    average: 74.2,
    subjects: 8,
    teacher: 'Mrs. P. Mashaba',
    termAtt: [92, 94, 98, 96],
    marks: [
      { subject: 'Mathematics', assessment: 'Class Test 3', score: 91, term: 'Term 4', date: '17 Nov 2026', teacher: 'Mrs. P. Mashaba' },
      { subject: 'Physical Science', assessment: 'Lab Practical', score: 68, term: 'Term 4', date: '14 Nov 2026', teacher: 'Dr. Sipho Moyo' },
      { subject: 'English HL', assessment: 'Essay', score: 84, term: 'Term 4', date: '11 Nov 2026', teacher: 'Mr. T. Mabaso' },
      { subject: 'History', assessment: 'Term Test', score: 76, term: 'Term 4', date: '08 Nov 2026', teacher: 'Ms. R. Nkuna' },
      { subject: 'Geography', assessment: 'Map Work', score: 78, term: 'Term 4', date: '04 Nov 2026', teacher: 'Mr. V. Sigama' },
      { subject: 'Life Orientation', assessment: 'Portfolio', score: 81, term: 'Term 4', date: '01 Nov 2026', teacher: 'Mrs. L. Chauke' },
      { subject: 'Mathematics', assessment: 'Class Test 2', score: 88, term: 'Term 3', date: '28 Aug 2026', teacher: 'Mrs. P. Mashaba' },
      { subject: 'English HL', assessment: 'Oral', score: 79, term: 'Term 3', date: '22 Aug 2026', teacher: 'Mr. T. Mabaso' },
    ],
  },
  {
    id: 'STU-2025-0744',
    name: 'Lerato Mthembu',
    grade: 'Grade 10',
    stream: '10B',
    attendance: 92.1,
    present: 52,
    late: 5,
    absent: 2,
    average: 81.6,
    subjects: 7,
    teacher: 'Mrs. L. Chauke',
    termAtt: [88, 90, 91, 92],
    marks: [
      { subject: 'Life Sciences', assessment: 'Theory Test', score: 94, term: 'Term 4', date: '16 Nov 2026', teacher: 'Mrs. L. Chauke' },
      { subject: 'Mathematics', assessment: 'Assignment', score: 86, term: 'Term 4', date: '13 Nov 2026', teacher: 'Mrs. P. Mashaba' },
      { subject: 'English HL', assessment: 'Essay', score: 89, term: 'Term 4', date: '10 Nov 2026', teacher: 'Mr. T. Mabaso' },
      { subject: 'Business Studies', assessment: 'Case Study', score: 82, term: 'Term 4', date: '07 Nov 2026', teacher: 'Ms. R. Nkuna' },
      { subject: 'Geography', assessment: 'Term Test', score: 74, term: 'Term 4', date: '03 Nov 2026', teacher: 'Mr. V. Sigama' },
      { subject: 'Life Sciences', assessment: 'Practical', score: 90, term: 'Term 3', date: '29 Aug 2026', teacher: 'Mrs. L. Chauke' },
      { subject: 'Mathematics', assessment: 'Exam', score: 78, term: 'Term 3', date: '21 Aug 2026', teacher: 'Mrs. P. Mashaba' },
    ],
  },
]

export const INITIAL_NOTICES: ParentNoticeRecord[] = [
  { id: 'N1', title: 'Term 4 exam timetable released', category: 'School', date: '17 Nov 2026', body: 'The official Term 4 examination timetable is now available on the school portal. Please ensure learners have all required stationery and arrive 15 minutes before each session.', unread: true },
  { id: 'N2', title: 'Mathematics Class Test 3 result published', category: 'Teacher', date: '17 Nov 2026', body: 'Bandile Mthembu achieved 91% in Mathematics Class Test 3. Please encourage continued revision of Chapter 7 ahead of the final examination.', unread: true },
  { id: 'N3', title: 'Reply from Mrs. Mashaba', category: 'Teacher', date: '16 Nov 2026', body: 'Thank you for your message. Bandile has been attending the Tuesday aftercare sessions and his progress has been positive. Keep up the support at home.', unread: true },
  { id: 'N4', title: 'Parent–Teacher Conference · 21 November', category: 'School', date: '12 Nov 2026', body: 'Parent–Teacher conferences will take place on Friday, 21 November from 14:00 to 17:00 in the school hall. Slots are limited, so please book early.', unread: false },
  { id: 'N5', title: 'School fees instalment reminder', category: 'School', date: '08 Nov 2026', body: 'The final fees instalment for Term 4 is due by Friday, 27 November. Please contact the bursar’s office to arrange a payment plan if needed.', unread: false },
  { id: 'N6', title: 'Science Expo entries open', category: 'School', date: '03 Nov 2026', body: 'Learners interested in the annual Science Expo should submit their project proposals to their Life Sciences teacher by 25 November.', unread: false },
]

export const INITIAL_MESSAGES: ParentMessageRecord[] = [
  { teacher: 'Mrs. P. Mashaba', subject: 'Re: Bandile’s Mathematics progress', body: 'Thank you for checking in. Bandile is performing well and his latest test score was 91%.', date: 'Yesterday', unread: true },
  { teacher: 'Dr. Sipho Moyo', subject: 'Physical Science support', body: 'Bandile scored 68% in the recent practical. I have invited him to the Wednesday revision class.', date: '14 Nov 2026', unread: true },
  { teacher: 'School Office', subject: 'Term 4 fees statement', body: 'Your latest fees statement is available from the bursar’s office during school hours.', date: '02 Nov 2026', unread: false },
]

export const EVENTS: ParentEventRecord[] = [
  { day: '21', month: 'Nov', title: 'Parent–Teacher Conference', detail: '14:00 – 17:00 · School Hall', type: 'School Event' },
  { day: '24', month: 'Nov', title: 'Grade 8 Mathematics Test', detail: 'Period 3 · Room 4B', type: 'Assessment' },
  { day: '27', month: 'Nov', title: 'Term 4 Fees Due', detail: 'Bursar’s Office · 08:00 – 16:00', type: 'Reminder' },
  { day: '01', month: 'Dec', title: 'Science Expo', detail: '09:00 – 14:00 · School Hall', type: 'School Event' },
  { day: '05', month: 'Dec', title: 'Matric Farewell', detail: '18:00 · Civic Centre', type: 'School Event' },
  { day: '12', month: 'Dec', title: 'Term 4 Ends', detail: 'Learners dismissed at 12:00', type: 'Term Date' },
]

export const ATT_LOG: ParentAttendanceLogEntry[] = [
  { date: '17 Nov 2026', status: 'Present', arrival: '07:42', note: 'On time' },
  { date: '16 Nov 2026', status: 'Present', arrival: '07:51', note: 'On time' },
  { date: '15 Nov 2026', status: 'Late', arrival: '08:12', note: 'Arrived after register' },
  { date: '14 Nov 2026', status: 'Present', arrival: '07:38', note: 'On time' },
  { date: '13 Nov 2026', status: 'Absent', arrival: '—', note: 'Authorised absence' },
  { date: '12 Nov 2026', status: 'Present', arrival: '07:45', note: 'On time' },
]

export const INITIAL_PARENT: ParentProfileData = {
  title: 'Mr.',
  fullName: 'Themba Mthembu',
  email: 'themba.mthembu@example.com',
  phone: '082 555 0148',
  relationship: 'Father',
  language: 'English',
  address: '14 Kensington Avenue, Westridge, Johannesburg',
  lastLogin: 'Today · 07:21',
}

export const INITIAL_PARENT_PREFS: ParentPreferences = {
  announcements: true,
  results: true,
  attendance: true,
  messages: true,
}

export const HELP_GUIDES: ParentHelpGuide[] = [
  { id: 'results', title: 'Understanding your child’s results', summary: 'Where to find marks and how scores are shown.', steps: ['Open Marks from the Main group in the sidebar.', 'Choose the child you want to review using the child chips.', 'Use the term filter and performance pills to narrow the results.', 'Open the report download option if you need a copy.'] },
  { id: 'attendance', title: 'Checking attendance', summary: 'Review daily registers and term attendance summaries.', steps: ['Open Attendance from the sidebar.', 'Select the relevant child from the child switcher.', 'Review the rate, late arrivals and absences at the top of the page.', 'Use the date search to find a specific day in the register.'] },
  { id: 'messages', title: 'Messaging a teacher', summary: 'Send a question to a class teacher or the school office.', steps: ['Select Message a Teacher in the sidebar or top bar.', 'Choose the teacher and the child the message concerns.', 'Add a clear subject and your message.', 'Submit the form and wait for a reply in Messages.'] },
  { id: 'notices', title: 'Keeping up with announcements', summary: 'Find school notices and mark notifications as read.', steps: ['Open Announcements from the School group.', 'Filter by unread or by category.', 'Select a notice to read its full details.', 'Use Mark all read in the notification dropdown when you are up to date.'] },
  { id: 'profile', title: 'Managing your parent profile', summary: 'Update contact details and notification preferences.', steps: ['Open My Profile from the Account group.', 'Select Edit Profile and change your details.', 'Save changes to update the profile view.', 'Use the preference switches to control which alerts you receive.'] },
]

export const HELP_FAQS: ParentHelpFaq[] = [
  { q: 'How do I view my child’s marks?', a: 'Open Marks from the sidebar and choose your child using the child chips. Results are grouped by term and can be filtered by performance.' },
  { q: 'Can I edit marks or attendance records?', a: 'No. Parent access is read-only. If something looks incorrect, use Message a Teacher to contact the relevant educator.' },
  { q: 'How do I book a parent–teacher conference slot?', a: 'Open the Dashboard and use Book a Slot on the Upcoming Event card. In this prototype the request is simulated with a confirmation toast.' },
  { q: 'Where can I see unread notices?', a: 'Open Announcements and choose the Unread filter. The bell icon in the top bar also shows the current unread notices.' },
  { q: 'How do I change my contact details?', a: 'Open My Profile, select Edit Profile, update your details and save. Changes are stored in this browser only for the prototype.' },
  { q: 'How do I log out?', a: 'Use Logout under Account in the sidebar or in the profile dropdown, then confirm in the log out dialog.' },
]

export const TEACHER_OPTIONS = [
  'Mrs. P. Mashaba · Grade 8A Mathematics',
  'Dr. Sipho Moyo · Grade 8A Physical Science',
  'Mr. T. Mabaso · Grade 8A English HL',
  'Mrs. L. Chauke · Grade 10B Life Sciences',
  'School Administration Office',
]

export function parentInitials(name: string): string {
  return name.trim().split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase()
}

export function senderInitials(name: string): string {
  return name.replace(/^(Dr\.|Mrs\.|Mr\.|Ms\.)\s*/i, '').trim().split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase()
}

export function perfClass(score: number): 'excellent' | 'good' | 'average' | 'risk' {
  return score >= 85 ? 'excellent' : score >= 70 ? 'good' : score >= 55 ? 'average' : 'risk'
}

export function eventTypeClass(type: ParentEventRecord['type']): string {
  if (type === 'Assessment') return 'assessment'
  if (type === 'Reminder') return 'reminder'
  if (type === 'Term Date') return 'term'
  return 'school'
}
