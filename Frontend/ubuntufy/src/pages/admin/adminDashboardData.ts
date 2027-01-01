export interface GradeDatum {
  grade: string
  total: number
  male: number
  female: number
}

export type AdmissionStatus = 'Pending Review' | 'Approved' | 'Incomplete Docs'

export interface AdmissionRecord {
  id: string
  name: string
  grade: string
  className: string
  guardian: string
  phone: string
  date: string
  status: AdmissionStatus
}

export interface AdminClassRecord {
  name: string
  grade: string
  teacher: string
  enrolled: number
  capacity: number
  status: 'Active'
}

export interface AdminActivityRecord {
  title: string
  desc: string
  user: string
  time: string
  icon: string
  colour: 'green' | 'blue' | 'purple' | 'amber' | 'teal' | 'red'
}

export interface AdminNoticeRecord {
  title: string
  time: string
  icon: string
  colour: 'amber' | 'red' | 'blue' | 'green' | 'purple'
  unread: boolean
}

export const GRADE_DATA: GradeDatum[] = [
  { grade: 'Grade 8', total: 278, male: 142, female: 136 },
  { grade: 'Grade 9', total: 245, male: 124, female: 121 },
  { grade: 'Grade 10', total: 238, male: 122, female: 116 },
  { grade: 'Grade 11', total: 262, male: 130, female: 132 },
  { grade: 'Grade 12', total: 225, male: 94, female: 131 },
]

export const INITIAL_REGISTRATIONS: AdmissionRecord[] = [
  { id: 'UB-2026-0891', name: 'Bandile Mthembu', grade: 'Grade 8', className: '8A', guardian: 'Thandi Mthembu', phone: '+27 82 345 6789', date: '2026-11-12', status: 'Pending Review' },
  { id: 'UB-2026-0892', name: 'Lerato Mashaba', grade: 'Grade 9', className: '9B', guardian: 'Sarah Mashaba', phone: '+27 83 221 4567', date: '2026-11-10', status: 'Approved' },
  { id: 'UB-2026-0893', name: 'Sipho Ndlovu', grade: 'Grade 8', className: '8A', guardian: 'Joel Ndlovu', phone: '+27 71 908 1122', date: '2026-11-08', status: 'Incomplete Docs' },
  { id: 'UB-2026-0894', name: 'Thandiwe Baloyi', grade: 'Grade 10', className: '10A', guardian: 'Grace Baloyi', phone: '+27 84 555 0134', date: '2026-11-05', status: 'Approved' },
  { id: 'UB-2026-0895', name: 'Mpho Ramukumba', grade: 'Grade 11', className: '11B', guardian: 'Joseph Ramukumba', phone: '+27 82 771 3390', date: '2026-10-28', status: 'Pending Review' },
  { id: 'UB-2026-0896', name: 'Nomsa Chauke', grade: 'Grade 12', className: '12A', guardian: 'Elizabeth Chauke', phone: '+27 83 442 9018', date: '2026-10-21', status: 'Approved' },
  { id: 'UB-2026-0897', name: 'Kgabo Mokoena', grade: 'Grade 9', className: '9A', guardian: 'Refilwe Mokoena', phone: '+27 76 118 2245', date: '2026-10-15', status: 'Pending Review' },
  { id: 'UB-2026-0898', name: 'Ayanda Dlamini', grade: 'Grade 10', className: '10B', guardian: 'Busisiwe Dlamini', phone: '+27 82 333 7781', date: '2026-10-02', status: 'Approved' },
  { id: 'UB-2026-0899', name: 'Tshifhiwa Mudau', grade: 'Grade 11', className: '11A', guardian: 'Tshilidzi Mudau', phone: '+27 71 662 4409', date: '2026-09-24', status: 'Incomplete Docs' },
  { id: 'UB-2026-0900', name: 'Thuso Mabaso', grade: 'Grade 8', className: '8B', guardian: 'Nosipho Mabaso', phone: '+27 84 900 2311', date: '2026-09-12', status: 'Approved' },
  { id: 'UB-2026-0901', name: 'Zanele Nkuna', grade: 'Grade 12', className: '12B', guardian: 'Samuel Nkuna', phone: '+27 83 120 5543', date: '2026-08-30', status: 'Pending Review' },
  { id: 'UB-2026-0902', name: 'Vhahangwele Sigama', grade: 'Grade 9', className: '9A', guardian: 'Mavis Sigama', phone: '+27 76 509 8832', date: '2026-08-18', status: 'Approved' },
  { id: 'UB-2026-0903', name: 'Refilwe Sekhonyana', grade: 'Grade 10', className: '10A', guardian: 'Daniel Sekhonyana', phone: '+27 82 615 7720', date: '2026-08-05', status: 'Incomplete Docs' },
  { id: 'UB-2026-0904', name: 'Sanele Shabangu', grade: 'Grade 11', className: '11B', guardian: 'Thandeka Shabangu', phone: '+27 84 207 6691', date: '2026-07-22', status: 'Approved' },
  { id: 'UB-2026-0905', name: 'Ndivhuho Ligege', grade: 'Grade 12', className: '12A', guardian: 'Rendani Ligege', phone: '+27 71 330 8812', date: '2026-07-10', status: 'Approved' },
  { id: 'UB-2026-0906', name: 'Keabetswe Molepo', grade: 'Grade 8', className: '8A', guardian: 'Isaac Molepo', phone: '+27 83 770 2256', date: '2026-06-27', status: 'Pending Review' },
  { id: 'UB-2026-0907', name: 'Mihlali Sobane', grade: 'Grade 9', className: '9B', guardian: 'Nonhlanhla Sobane', phone: '+27 82 990 4478', date: '2026-06-14', status: 'Approved' },
  { id: 'UB-2026-0908', name: 'Lethabo Phasha', grade: 'Grade 10', className: '10B', guardian: 'Anna Phasha', phone: '+27 76 401 9983', date: '2026-05-30', status: 'Approved' },
]

export const CLASSES: AdminClassRecord[] = [
  { name: '8A', grade: 'Grade 8', teacher: 'Mr. T. Mabaso', enrolled: 38, capacity: 40, status: 'Active' },
  { name: '8B', grade: 'Grade 8', teacher: 'Ms. R. Nkuna', enrolled: 36, capacity: 40, status: 'Active' },
  { name: '9A', grade: 'Grade 9', teacher: 'Mr. S. Moyo', enrolled: 35, capacity: 40, status: 'Active' },
  { name: '9B', grade: 'Grade 9', teacher: 'Mrs. P. Mashaba', enrolled: 33, capacity: 40, status: 'Active' },
  { name: '10A', grade: 'Grade 10', teacher: 'Dr. J. Mokoena', enrolled: 34, capacity: 40, status: 'Active' },
  { name: '10B', grade: 'Grade 10', teacher: 'Mr. V. Sigama', enrolled: 31, capacity: 40, status: 'Active' },
  { name: '11A', grade: 'Grade 11', teacher: 'Mrs. L. Chauke', enrolled: 30, capacity: 35, status: 'Active' },
  { name: '11B', grade: 'Grade 11', teacher: 'Mr. D. Baloyi', enrolled: 29, capacity: 35, status: 'Active' },
  { name: '12A', grade: 'Grade 12', teacher: 'Dr. S. Moyo', enrolled: 37, capacity: 40, status: 'Active' },
  { name: '12B', grade: 'Grade 12', teacher: 'Ms. N. Dlamini', enrolled: 34, capacity: 40, status: 'Active' },
]

export const ACTIVITY: AdminActivityRecord[] = [
  { title: 'New student registered', desc: 'Bandile Mthembu (UB-2026-0891) admitted to Grade 8A. Welcome SMS sent to guardian.', user: 'Mrs. N. Khumalo', time: '22m ago', icon: 'person_add', colour: 'green' },
  { title: 'Teacher account created', desc: 'Mr. V. Sigama added as Grade 10B class teacher with subject allocation.', user: 'Mr. A. Mthembu', time: '48m ago', icon: 'badge', colour: 'blue' },
  { title: 'Student enrolled in class', desc: 'Lerato Mashaba assigned to Grade 9B for the 2026 academic year.', user: 'Mrs. N. Khumalo', time: '1h 15m ago', icon: 'school', colour: 'purple' },
  { title: 'Marks submitted', desc: 'Dr. S. Moyo uploaded Physical Science Term 4 marks for Grade 11C (32 learners).', user: 'Dr. S. Moyo', time: '2h ago', icon: 'description', colour: 'amber' },
  { title: 'Attendance recorded', desc: '14 learners flagged absent in Grade 9. Guardian notifications triggered.', user: 'System · Attendance Engine', time: '3h ago', icon: 'calendar_check', colour: 'teal' },
  { title: 'Announcement published', desc: 'Term 4 exam timetable notice broadcast to 1,248 registered guardians.', user: 'Mrs. N. Khumalo', time: '5h ago', icon: 'campaign', colour: 'red' },
]

export const INITIAL_NOTICES: AdminNoticeRecord[] = [
  { title: '28 new admission applications waiting approval', time: '4 minutes ago · Admissions', icon: 'person_add', colour: 'amber', unread: true },
  { title: '8 SMS deliveries failed (MTN network timeout)', time: '15 minutes ago · SMS Gateway', icon: 'warning', colour: 'red', unread: true },
  { title: 'Dr. Moyo uploaded Physical Science Term 4 marks', time: '1 hour ago · Grade 11C', icon: 'fact_check', colour: 'blue', unread: true },
  { title: 'Quarterly SA-SAMS database export successful', time: '3 hours ago · System', icon: 'cloud_done', colour: 'green', unread: true },
  { title: 'Parent meeting confirmed for Friday 18:00', time: 'Yesterday · Announcements', icon: 'event', colour: 'purple', unread: false },
]

export const ACTIVITY_COLOURS: Record<AdminActivityRecord['colour'], string> = {
  green: 'bg-[#004319] text-[#7ffc97]',
  blue: 'bg-[#1e3a5f] text-[#adc8f5]',
  purple: 'bg-[#362463] text-[#d0bcff]',
  amber: 'bg-[#fea619]/16 text-[#ffb95f]',
  teal: 'bg-[#00382d] text-[#6ff7d9]',
  red: 'bg-[var(--ub-red-bg)] text-[var(--ub-red)]',
}

export const NOTICE_ICON_COLOURS: Record<AdminNoticeRecord['colour'], string> = {
  amber: 'bg-[#fea619]/16 text-[#ffb95f]',
  red: 'bg-[var(--ub-red-bg)] text-[var(--ub-red)]',
  blue: 'bg-[#1e3a5f] text-[#adc8f5]',
  green: 'bg-[#004319] text-[#7ffc97]',
  purple: 'bg-[#362463] text-[#d0bcff]',
}

export const GRADE_OPTIONS = ['Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12']
