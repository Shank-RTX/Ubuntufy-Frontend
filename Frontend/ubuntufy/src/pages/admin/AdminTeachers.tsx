import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import AdminLayout from '../../layouts/AdminLayout'
import { useAdminShell } from './adminShellContext'
import './styles/teachers.css'

type Role = 'admin' | 'teacher' | 'parent'
type UserStatus = 'active' | 'inactive' | 'pending'
type InviteStatus = 'accepted' | 'pending' | 'expired'

interface DirectoryUser {
  id: string
  firstName: string
  middleName: string
  surname: string
  gender: string
  dob: string
  photo: string
  employeeId: string
  employmentDate: string
  employmentType: string
  department: string
  position: string
  employmentStatus: string
  email: string
  phone: string
  altPhone: string
  address: string
  grades: string[]
  classes: string[]
  subjects: string[]
  classTeacher: string
  role: Role
  status: UserStatus
  invitation: InviteStatus
  linkedStudents: string[]
  permissions: string[]
  lastLogin: string
  activity: Array<{ title: string; time: string }>
}

const CLASSES = ['Grade 8A', 'Grade 8B', 'Grade 9A', 'Grade 9B', 'Grade 10A', 'Grade 10B', 'Grade 11A', 'Grade 11B', 'Grade 12A', 'Grade 12B']
const GRADES = ['Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12']
const SUBJECTS = ['Mathematics', 'English', 'Physical Science', 'Life Science', 'History', 'Geography', 'Accounting', 'Business Studies', 'isiZulu', 'Afrikaans', 'Physical Education', 'Life Orientation', 'Computer Applications Technology']
const STUDENTS = ['Ayanda Dlamini (Grade 9A)', 'Sipho Ngcobo (Grade 10B)', 'Lerato Mokoena (Grade 11A)', 'Thabo Molefe (Grade 8B)', 'Naledi Sithole (Grade 12A)', 'Dineo Khumalo (Grade 10A)', 'Katlego Botha (Grade 11B)', 'Amogelang Joyi (Grade 12B)']
const PERMISSION_OPTIONS = ['Yes', 'No', 'Assigned classes', 'Assigned classes (view)', 'Assigned classes (limited)', 'Linked children']
const PERMISSION_DEFS = [
  { key: 'viewStudents', label: 'View students', admin: 'Yes', teacher: 'Assigned classes', parent: 'Linked children' },
  { key: 'manageStudents', label: 'Manage students', admin: 'Yes', teacher: 'No', parent: 'No' },
  { key: 'manageTeachers', label: 'Manage teachers', admin: 'Yes', teacher: 'No', parent: 'No' },
  { key: 'manageClasses', label: 'Manage classes', admin: 'Yes', teacher: 'Assigned classes (view)', parent: 'No' },
  { key: 'enterMarks', label: 'Enter marks', admin: 'Yes', teacher: 'Assigned classes', parent: 'No' },
  { key: 'viewMarks', label: 'View marks', admin: 'Yes', teacher: 'Assigned classes', parent: 'Linked children' },
  { key: 'viewAttendance', label: 'View attendance', admin: 'Yes', teacher: 'Assigned classes', parent: 'Linked children' },
  { key: 'manageAnnouncements', label: 'Manage announcements', admin: 'Yes', teacher: 'No', parent: 'No' },
  { key: 'viewAnnouncements', label: 'View announcements', admin: 'Yes', teacher: 'Yes', parent: 'Yes' },
  { key: 'manageSettings', label: 'Manage school settings', admin: 'Yes', teacher: 'No', parent: 'No' },
  { key: 'viewReports', label: 'View reports', admin: 'Yes', teacher: 'Assigned classes (limited)', parent: 'No' },
]

type PermMatrix = Record<string, Record<Role, string>>
const DEFAULT_PERMS: PermMatrix = Object.fromEntries(
  PERMISSION_DEFS.map((d) => [d.key, { admin: d.admin, teacher: d.teacher, parent: d.parent }]),
)

const STORAGE_USERS = 'ubuntify_teachers_users_v1'
const STORAGE_PERMS = 'ubuntify_teacher_permissions_v1'

const SEED_USERS: DirectoryUser[] = [
  { id: 'EMP-2026-001', firstName: 'Nomsa', middleName: '', surname: 'Dlamini', gender: 'Female', dob: '1978-03-14', photo: '', employeeId: 'EMP-2026-001', employmentDate: '2008-01-15', employmentType: 'Permanent', department: 'Administration', position: 'Principal', employmentStatus: 'Employed', email: 'nomsa.dlamini@greenwood.edu.za', phone: '082 555 0101', altPhone: '021 465 0101', address: '18 Kirstenbosch Drive, Cape Town', grades: [], classes: [], subjects: [], classTeacher: '', role: 'admin', status: 'active', invitation: 'accepted', linkedStudents: [], permissions: PERMISSION_DEFS.map((d) => d.key), lastLogin: '2026-11-17T07:42:00', activity: [{ title: 'Signed in to admin portal', time: '17 Nov 2026 · 07:42' }, { title: 'Approved staff leave request', time: '16 Nov 2026 · 14:20' }, { title: 'Reviewed November reports', time: '15 Nov 2026 · 11:05' }] },
  { id: 'EMP-2026-002', firstName: 'Pieter', middleName: 'J', surname: 'van Wyk', gender: 'Male', dob: '1982-09-02', photo: '', employeeId: 'EMP-2026-002', employmentDate: '2013-07-01', employmentType: 'Permanent', department: 'Administration', position: 'Vice Principal', employmentStatus: 'Employed', email: 'pieter.vanwyk@greenwood.edu.za', phone: '083 402 1188', altPhone: '021 465 1188', address: '7 Protea Road, Rondebosch', grades: [], classes: [], subjects: [], classTeacher: '', role: 'admin', status: 'active', invitation: 'accepted', linkedStudents: [], permissions: PERMISSION_DEFS.map((d) => d.key), lastLogin: '2026-11-16T16:15:00', activity: [{ title: 'Updated school timetable', time: '16 Nov 2026 · 16:15' }, { title: 'Signed in to admin portal', time: '16 Nov 2026 · 08:03' }] },
  { id: 'EMP-2026-003', firstName: 'Thandiwe', middleName: '', surname: 'Ngcobo', gender: 'Female', dob: '1985-12-19', photo: '', employeeId: 'EMP-2026-003', employmentDate: '2017-01-12', employmentType: 'Permanent', department: 'Administration', position: 'Head of Academics', employmentStatus: 'Employed', email: 'thandiwe.ngcobo@greenwood.edu.za', phone: '072 881 2043', altPhone: '021 465 2043', address: '44 Main Road, Claremont', grades: [], classes: [], subjects: [], classTeacher: '', role: 'admin', status: 'active', invitation: 'accepted', linkedStudents: [], permissions: PERMISSION_DEFS.map((d) => d.key), lastLogin: '2026-11-17T08:10:00', activity: [{ title: 'Viewed role permissions', time: '17 Nov 2026 · 08:10' }, { title: 'Signed in to admin portal', time: '17 Nov 2026 · 08:09' }] },
  { id: 'EMP-2026-004', firstName: 'Sibusiso', middleName: 'T', surname: 'Mahlangu', gender: 'Male', dob: '1979-06-30', photo: '', employeeId: 'EMP-2026-004', employmentDate: '2019-04-08', employmentType: 'Contract', department: 'Administration', position: 'IT & Data Administrator', employmentStatus: 'Employed', email: 'sibusiso.mahlangu@greenwood.edu.za', phone: '060 512 3390', altPhone: '021 465 3390', address: '9 Belvedere Road, Athlone', grades: [], classes: [], subjects: [], classTeacher: '', role: 'admin', status: 'inactive', invitation: 'accepted', linkedStudents: [], permissions: PERMISSION_DEFS.map((d) => d.key), lastLogin: '2026-10-28T10:31:00', activity: [{ title: 'Account deactivated by administrator', time: '28 Oct 2026 · 10:31' }, { title: 'Signed in to admin portal', time: '28 Oct 2026 · 09:14' }] },
  { id: 'EMP-2026-005', firstName: 'Lerato', middleName: '', surname: 'Mokoena', gender: 'Female', dob: '1988-01-22', photo: '', employeeId: 'EMP-2026-005', employmentDate: '2016-01-18', employmentType: 'Permanent', department: 'Sciences', position: 'Senior Teacher', employmentStatus: 'Employed', email: 'lerato.mokoena@greenwood.edu.za', phone: '082 340 7781', altPhone: '021 465 7781', address: '12 Alpine Road, Constantia', grades: ['Grade 10', 'Grade 11', 'Grade 12'], classes: ['Grade 10A', 'Grade 11A', 'Grade 12A'], subjects: ['Physical Science', 'Life Science'], classTeacher: 'Grade 11A', role: 'teacher', status: 'active', invitation: 'accepted', linkedStudents: [], permissions: [], lastLogin: '2026-11-17T07:55:00', activity: [{ title: 'Captured Grade 11 science marks', time: '17 Nov 2026 · 07:55' }, { title: 'Opened assigned class view', time: '16 Nov 2026 · 13:12' }] },
  { id: 'EMP-2026-006', firstName: 'Johan', middleName: 'P', surname: 'Pretorius', gender: 'Male', dob: '1974-11-05', photo: '', employeeId: 'EMP-2026-006', employmentDate: '2010-08-16', employmentType: 'Permanent', department: 'General Education', position: 'Teacher', employmentStatus: 'Employed', email: 'johan.pretorius@greenwood.edu.za', phone: '083 226 4501', altPhone: '021 465 4501', address: '3 Durbanville Avenue, Durbanville', grades: ['Grade 8', 'Grade 9'], classes: ['Grade 8A', 'Grade 9A'], subjects: ['Mathematics', 'Computer Applications Technology'], classTeacher: 'Grade 8A', role: 'teacher', status: 'active', invitation: 'accepted', linkedStudents: [], permissions: [], lastLogin: '2026-11-16T15:20:00', activity: [{ title: 'Uploaded Mathematics worksheet', time: '16 Nov 2026 · 15:20' }, { title: 'Signed in to admin portal', time: '16 Nov 2026 · 07:41' }] },
  { id: 'EMP-2026-007', firstName: 'Fatima', middleName: '', surname: 'Abrahams', gender: 'Female', dob: '1990-04-17', photo: '', employeeId: 'EMP-2026-007', employmentDate: '2018-02-01', employmentType: 'Permanent', department: 'Humanities', position: 'Teacher', employmentStatus: 'Employed', email: 'fatima.abrahams@greenwood.edu.za', phone: '081 334 9920', altPhone: '021 465 9920', address: '22 Athlone Road, Athlone', grades: ['Grade 9', 'Grade 10', 'Grade 11'], classes: ['Grade 9B', 'Grade 10B', 'Grade 11B'], subjects: ['English', 'History'], classTeacher: 'Grade 9B', role: 'teacher', status: 'active', invitation: 'accepted', linkedStudents: [], permissions: [], lastLogin: '2026-11-17T08:02:00', activity: [{ title: 'Viewed attendance for Grade 9B', time: '17 Nov 2026 · 08:02' }] },
  { id: 'EMP-2026-008', firstName: 'Zanele', middleName: 'N', surname: 'Khumalo', gender: 'Female', dob: '1992-07-11', photo: '', employeeId: 'EMP-2026-008', employmentDate: '2020-01-13', employmentType: 'Permanent', department: 'General Education', position: 'Class Teacher', employmentStatus: 'Employed', email: 'zanele.khumalo@greenwood.edu.za', phone: '076 118 6677', altPhone: '021 465 6677', address: '15 Bishopscourt Road, Bishopscourt', grades: ['Grade 8', 'Grade 9'], classes: ['Grade 8B', 'Grade 9B'], subjects: ['isiZulu', 'Life Orientation'], classTeacher: 'Grade 8B', role: 'teacher', status: 'active', invitation: 'accepted', linkedStudents: [], permissions: [], lastLogin: '2026-11-15T12:44:00', activity: [{ title: 'Updated class teacher designation', time: '15 Nov 2026 · 12:44' }] },
  { id: 'EMP-2026-009', firstName: 'Michael', middleName: '', surname: 'Sithole', gender: 'Male', dob: '1986-02-28', photo: '', employeeId: 'EMP-2026-009', employmentDate: '2015-06-15', employmentType: 'Permanent', department: 'Sciences', position: 'Head of Department', employmentStatus: 'Employed', email: 'michael.sithole@greenwood.edu.za', phone: '082 901 3344', altPhone: '021 465 3344', address: '31 Meadowridge Road, Meadowridge', grades: ['Grade 11', 'Grade 12'], classes: ['Grade 11A', 'Grade 12B'], subjects: ['Physical Science', 'Mathematics'], classTeacher: '', role: 'teacher', status: 'active', invitation: 'accepted', linkedStudents: [], permissions: [], lastLogin: '2026-11-16T17:05:00', activity: [{ title: 'Reviewed Grade 12 science reports', time: '16 Nov 2026 · 17:05' }] },
  { id: 'EMP-2026-010', firstName: 'Anja', middleName: 'M', surname: 'du Plessis', gender: 'Female', dob: '1994-10-09', photo: '', employeeId: 'EMP-2026-010', employmentDate: '2021-01-11', employmentType: 'Contract', department: 'Arts & Culture', position: 'Teacher', employmentStatus: 'Employed', email: 'anja.duplessis@greenwood.edu.za', phone: '079 442 1208', altPhone: '021 465 1208', address: '6 Cavendish Road, Claremont', grades: ['Grade 8', 'Grade 9', 'Grade 10'], classes: ['Grade 8A', 'Grade 9A', 'Grade 10A'], subjects: ['Afrikaans', 'Physical Education'], classTeacher: '', role: 'teacher', status: 'pending', invitation: 'pending', linkedStudents: [], permissions: [], lastLogin: '2026-11-01T09:30:00', activity: [{ title: 'Invitation resent', time: '10 Nov 2026 · 10:12' }, { title: 'Invitation created', time: '01 Nov 2026 · 09:30' }] },
  { id: 'EMP-2026-011', firstName: 'Sanele', middleName: '', surname: 'Mthembu', gender: 'Male', dob: '1989-08-25', photo: '', employeeId: 'EMP-2026-011', employmentDate: '2019-03-04', employmentType: 'Permanent', department: 'Humanities', position: 'Teacher', employmentStatus: 'Employed', email: 'sanele.mthembu@greenwood.edu.za', phone: '084 550 7812', altPhone: '021 465 7812', address: '27 Kenilworth Road, Kenilworth', grades: ['Grade 10', 'Grade 11'], classes: ['Grade 10B', 'Grade 11B'], subjects: ['Geography', 'History'], classTeacher: 'Grade 10B', role: 'teacher', status: 'active', invitation: 'accepted', linkedStudents: [], permissions: [], lastLogin: '2026-11-14T11:18:00', activity: [{ title: 'Viewed Geography assignments', time: '14 Nov 2026 · 11:18' }] },
  { id: 'EMP-2026-012', firstName: 'Ntando', middleName: 'A', surname: 'Joyi', gender: 'Female', dob: '1996-05-03', photo: '', employeeId: 'EMP-2026-012', employmentDate: '2023-01-16', employmentType: 'Temporary', department: 'General Education', position: 'Teacher', employmentStatus: 'Employed', email: 'ntando.joyi@greenwood.edu.za', phone: '061 770 2245', altPhone: '021 465 2245', address: '10 Retreat Road, Retreat', grades: ['Grade 12'], classes: ['Grade 12A', 'Grade 12B'], subjects: ['Accounting', 'Business Studies'], classTeacher: '', role: 'teacher', status: 'active', invitation: 'accepted', linkedStudents: [], permissions: [], lastLogin: '2026-11-13T13:26:00', activity: [{ title: 'Captured Accounting marks', time: '13 Nov 2026 · 13:26' }] },
  { id: 'EMP-2026-013', firstName: 'Karabo', middleName: '', surname: 'Molefe', gender: 'Female', dob: '1991-12-12', photo: '', employeeId: 'EMP-2026-013', employmentDate: '2017-09-01', employmentType: 'Permanent', department: 'Sciences', position: 'Teacher', employmentStatus: 'On leave', email: 'karabo.molefe@greenwood.edu.za', phone: '072 609 4418', altPhone: '021 465 4418', address: '5 Constantia Road, Constantia', grades: ['Grade 8', 'Grade 9'], classes: ['Grade 8B', 'Grade 9A'], subjects: ['Life Science', 'Life Orientation'], classTeacher: '', role: 'teacher', status: 'inactive', invitation: 'accepted', linkedStudents: [], permissions: [], lastLogin: '2026-10-30T08:50:00', activity: [{ title: 'Account deactivated by administrator', time: '30 Oct 2026 · 08:50' }] },
  { id: 'EMP-2026-014', firstName: 'David', middleName: 'R', surname: 'Naidoo', gender: 'Male', dob: '1984-03-08', photo: '', employeeId: 'EMP-2026-014', employmentDate: '2014-02-10', employmentType: 'Permanent', department: 'Arts & Culture', position: 'Teacher', employmentStatus: 'Employed', email: 'david.naidoo@greenwood.edu.za', phone: '083 778 2210', altPhone: '021 465 2210', address: '14 Woodstock Road, Woodstock', grades: ['Grade 10', 'Grade 11', 'Grade 12'], classes: ['Grade 10A', 'Grade 11B', 'Grade 12A'], subjects: ['English', 'isiZulu'], classTeacher: 'Grade 11B', role: 'teacher', status: 'active', invitation: 'accepted', linkedStudents: [], permissions: [], lastLogin: '2026-11-16T09:12:00', activity: [{ title: 'Viewed linked class attendance', time: '16 Nov 2026 · 09:12' }] },
  { id: 'PAR-2026-015', firstName: 'Phumzile', middleName: '', surname: 'Ndlovu', gender: 'Female', dob: '1981-07-19', photo: '', employeeId: 'PAR-2026-015', employmentDate: '', employmentType: 'Not applicable', department: 'Not applicable', position: 'Parent/Guardian', employmentStatus: 'Not applicable', email: 'phumzile.ndlovu@example.co.za', phone: '082 445 9003', altPhone: '021 690 9003', address: '29 Gugulethu Avenue, Cape Town', grades: [], classes: [], subjects: [], classTeacher: '', role: 'parent', status: 'active', invitation: 'accepted', linkedStudents: ['Ayanda Dlamini (Grade 9A)', 'Sipho Ngcobo (Grade 10B)'], permissions: [], lastLogin: '2026-11-12T18:31:00', activity: [{ title: 'Viewed linked learner marks', time: '12 Nov 2026 · 18:31' }] },
  { id: 'PAR-2026-016', firstName: 'Willem', middleName: '', surname: 'Botha', gender: 'Male', dob: '1976-05-24', photo: '', employeeId: 'PAR-2026-016', employmentDate: '', employmentType: 'Not applicable', department: 'Not applicable', position: 'Parent/Guardian', employmentStatus: 'Not applicable', email: 'willem.botha@example.co.za', phone: '083 265 7714', altPhone: '021 883 7714', address: '3 Durbanville Avenue, Durbanville', grades: [], classes: [], subjects: [], classTeacher: '', role: 'parent', status: 'active', invitation: 'accepted', linkedStudents: ['Katlego Botha (Grade 11B)'], permissions: [], lastLogin: '2026-11-10T20:04:00', activity: [{ title: 'Viewed linked learner attendance', time: '10 Nov 2026 · 20:04' }] },
  { id: 'PAR-2026-017', firstName: 'Aisha', middleName: '', surname: 'Jacobs', gender: 'Female', dob: '1987-09-30', photo: '', employeeId: 'PAR-2026-017', employmentDate: '', employmentType: 'Not applicable', department: 'Not applicable', position: 'Parent/Guardian', employmentStatus: 'Not applicable', email: 'aisha.jacobs@example.co.za', phone: '071 338 5620', altPhone: '021 638 5620', address: '18 Mitchells Plain Road, Mitchells Plain', grades: [], classes: [], subjects: [], classTeacher: '', role: 'parent', status: 'pending', invitation: 'pending', linkedStudents: ['Dineo Khumalo (Grade 10A)'], permissions: [], lastLogin: '2026-11-02T14:15:00', activity: [{ title: 'Invitation created', time: '02 Nov 2026 · 14:15' }] },
  { id: 'PAR-2026-018', firstName: 'Mandla', middleName: '', surname: 'Zulu', gender: 'Male', dob: '1979-12-06', photo: '', employeeId: 'PAR-2026-018', employmentDate: '', employmentType: 'Not applicable', department: 'Not applicable', position: 'Parent/Guardian', employmentStatus: 'Not applicable', email: 'mandla.zulu@example.co.za', phone: '060 944 1028', altPhone: '021 744 1028', address: '52 KwaLanga Street, Langa', grades: [], classes: [], subjects: [], classTeacher: '', role: 'parent', status: 'inactive', invitation: 'expired', linkedStudents: ['Amogelang Joyi (Grade 12B)'], permissions: [], lastLogin: '2026-09-21T10:45:00', activity: [{ title: 'Invitation expired', time: '15 Oct 2026 · 09:00' }, { title: 'Account deactivated by administrator', time: '21 Sep 2026 · 10:45' }] },
]

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : JSON.parse(JSON.stringify(fallback)) as T
  } catch {
    return JSON.parse(JSON.stringify(fallback)) as T
  }
}
function nameOf(u: DirectoryUser) { return [u.firstName, u.middleName, u.surname].filter(Boolean).join(' ').trim() }
function getInitials(u: DirectoryUser) {
  const parts = [u.firstName, u.surname].filter(Boolean)
  return parts.length ? parts.map((p) => p[0]).join('').toUpperCase() : 'U'
}
function roleName(r: Role) { return r === 'admin' ? 'Administrator' : r === 'teacher' ? 'Teacher' : 'Parent/Guardian' }
function formatDate(iso: string) {
  if (!iso) return '—'
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('en-ZA', { day: '2-digit', month: 'short', year: 'numeric' })
}
function avatarColors(id: string): { background: string; color: string } {
  const pairs = [
    { background: 'var(--surface-mid)', color: 'var(--primary)' },
    { background: 'var(--green-bg)', color: 'var(--green)' },
    { background: 'var(--amber-bg)', color: 'var(--amber-soft)' },
    { background: 'var(--purple-bg)', color: 'var(--purple)' },
    { background: 'var(--teal-bg)', color: 'var(--teal)' },
    { background: 'var(--red-bg)', color: 'var(--red)' },
  ]
  let sum = 0
  for (let i = 0; i < id.length; i++) sum += id.charCodeAt(i)
  return pairs[sum % pairs.length]
}
function generateEmployeeId(users: DirectoryUser[], role: Role) {
  const prefix = role === 'parent' ? 'PAR' : 'EMP'
  let n = 1
  let id = `${prefix}-2026-${String(n).padStart(3, '0')}`
  while (users.some((u) => u.id === id || u.employeeId === id)) {
    n++
    id = `${prefix}-2026-${String(n).padStart(3, '0')}`
  }
  return id
}
function inviteLink(u: DirectoryUser) { return `https://invite.greenwood.edu.za/join/${encodeURIComponent(u.id.toLowerCase())}` }
function nowLabel() {
  return new Date().toLocaleString('en-ZA', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function TeachersInner() {
  const { globalQuery, setGlobalQuery, showToast, setPendingCount } = useAdminShell()
  const photoRef = useRef<HTMLInputElement>(null)

  const [users, setUsers] = useState<DirectoryUser[]>(() => loadJSON(STORAGE_USERS, SEED_USERS))
  const [permissions, setPermissions] = useState<PermMatrix>(() => loadJSON(STORAGE_PERMS, DEFAULT_PERMS))
  const [draftPerms, setDraftPerms] = useState<PermMatrix>(DEFAULT_PERMS)

  const [dirSearch, setDirSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<'all' | Role>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | UserStatus>('all')
  const [classFilter, setClassFilter] = useState('all')
  const [subjectFilter, setSubjectFilter] = useState('all')
  const [sortBy, setSortBy] = useState<'name' | 'name-desc' | 'login-desc' | 'login-asc'>('name')
  const [page, setPage] = useState(1)
  const [roleTab, setRoleTab] = useState<Role>('admin')
  const [inviteTab, setInviteTab] = useState<InviteStatus>('pending')

  const [drawerId, setDrawerId] = useState<string | null>(null)
  const [drawerTab, setDrawerTab] = useState<'overview' | 'activity' | 'access'>('overview')

  const [addTeacherOpen, setAddTeacherOpen] = useState(false)
  const [addUserOpen, setAddUserOpen] = useState(false)
  const [editUserOpen, setEditUserOpen] = useState(false)
  const [permOpen, setPermOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [exportScope, setExportScope] = useState<'all' | 'filtered' | Role>('all')
  const [inviteOpen, setInviteOpen] = useState(false)
  const [confirmState, setConfirmState] = useState<{ title: string; message: string; action: () => void } | null>(null)

  // Form states
  const [tForm, setTForm] = useState({
    firstName: '', middleName: '', surname: '', gender: '', dob: '', photo: '',
    employmentDate: new Date().toISOString().slice(0, 10), employmentType: 'Permanent',
    department: 'General Education', position: 'Teacher', employmentStatus: 'Employed',
    email: '', phone: '', altPhone: '', address: '',
    grades: ['Grade 10'], classes: ['Grade 10A'], subjects: ['Mathematics'], classTeacher: '',
    loginEmail: '', status: 'active' as UserStatus, invitation: 'accepted' as InviteStatus,
  })
  const [tErr, setTErr] = useState('')

  const [uForm, setUForm] = useState({
    fullName: '', phone: '', email: '', status: 'active' as UserStatus, role: '' as Role | '',
    adminPerms: PERMISSION_DEFS.map((d) => d.key), classes: [] as string[], subjects: [] as string[], linkedStudents: [] as string[],
  })
  const [uErr, setUErr] = useState('')

  const [eForm, setEForm] = useState<DirectoryUser | null>(null)
  const [eErr, setEErr] = useState('')

  const [iForm, setIForm] = useState({ name: '', email: '', role: '' as Role | '', status: 'pending' as InviteStatus })
  const [iErr, setIErr] = useState('')

  useEffect(() => {
    localStorage.setItem(STORAGE_USERS, JSON.stringify(users))
  }, [users])

  useEffect(() => {
    localStorage.setItem(STORAGE_PERMS, JSON.stringify(permissions))
  }, [permissions])

  useEffect(() => {
    setDirSearch(globalQuery)
    setPage(1)
  }, [globalQuery])

  const stats = useMemo(() => {
    const activeTeachers = users.filter((u) => u.role === 'teacher' && u.status === 'active').length
    const inactive = users.filter((u) => u.status === 'inactive').length
    const pending = users.filter((u) => u.invitation === 'pending').length
    const admins = users.filter((u) => u.role === 'admin').length
    const teachers = users.filter((u) => u.role === 'teacher').length
    const parents = users.filter((u) => u.role === 'parent').length
    return { total: users.length, activeTeachers, inactive, pending, admins, teachers, parents, roles: new Set(users.map((u) => u.role)).size }
  }, [users])

  useEffect(() => {
    setPendingCount(stats.pending)
  }, [stats.pending, setPendingCount])

  const classOptions = useMemo(() => Array.from(new Set(users.flatMap((u) => u.classes || []))).sort(), [users])
  const subjectOptions = useMemo(() => Array.from(new Set(users.flatMap((u) => u.subjects || []))).sort(), [users])

  const filtered = useMemo(() => {
    const q = dirSearch.trim().toLowerCase()
    const list = users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false
      if (statusFilter !== 'all' && u.status !== statusFilter) return false
      if (classFilter !== 'all' && !(u.classes || []).includes(classFilter)) return false
      if (subjectFilter !== 'all' && !(u.subjects || []).includes(subjectFilter)) return false
      if (q) {
        const hay = [nameOf(u), u.employeeId, u.email, u.phone].join(' ').toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
    const collator = new Intl.Collator('en', { sensitivity: 'base' })
    list.sort((a, b) => {
      if (sortBy === 'name') return collator.compare(nameOf(a), nameOf(b))
      if (sortBy === 'name-desc') return collator.compare(nameOf(b), nameOf(a))
      if (sortBy === 'login-desc') return new Date(b.lastLogin || 0).getTime() - new Date(a.lastLogin || 0).getTime()
      return new Date(a.lastLogin || 0).getTime() - new Date(b.lastLogin || 0).getTime()
    })
    return list
  }, [users, dirSearch, roleFilter, statusFilter, classFilter, subjectFilter, sortBy])

  const pageSize = 8
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)
  const drawerUser = drawerId ? users.find((u) => u.id === drawerId) ?? null : null
  const invitations = users.filter((u) => u.invitation === inviteTab)

  function clearFilters() {
    setDirSearch('')
    setGlobalQuery('')
    setRoleFilter('all')
    setStatusFilter('all')
    setClassFilter('all')
    setSubjectFilter('all')
    setSortBy('name')
    setPage(1)
  }

  function handleMultiSelect(e: ChangeEvent<HTMLSelectElement>) {
    return Array.from(e.target.selectedOptions).map((o) => o.value)
  }

  function submitTeacher(e: FormEvent) {
    e.preventDefault()
    if (!tForm.firstName.trim() || !tForm.surname.trim() || !tForm.gender || !tForm.dob || !tForm.employmentDate || !tForm.email.trim() || !tForm.phone.trim() || !tForm.loginEmail.trim()) {
      setTErr('Please complete all required fields before saving.')
      return
    }
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRe.test(tForm.email.trim()) || !emailRe.test(tForm.loginEmail.trim())) {
      setTErr('Enter a valid email address.')
      return
    }
    if (users.some((u) => u.email.toLowerCase() === tForm.email.trim().toLowerCase() || u.email.toLowerCase() === tForm.loginEmail.trim().toLowerCase())) {
      setTErr('A user with this email address already exists.')
      return
    }
    const id = generateEmployeeId(users, 'teacher')
    const created: DirectoryUser = {
      id, employeeId: id,
      firstName: tForm.firstName.trim(), middleName: tForm.middleName.trim(), surname: tForm.surname.trim(),
      gender: tForm.gender, dob: tForm.dob, photo: tForm.photo,
      employmentDate: tForm.employmentDate, employmentType: tForm.employmentType, department: tForm.department,
      position: tForm.position, employmentStatus: tForm.employmentStatus,
      email: tForm.email.trim(), phone: tForm.phone.trim(), altPhone: tForm.altPhone.trim(), address: tForm.address.trim(),
      grades: tForm.grades, classes: tForm.classes, subjects: tForm.subjects, classTeacher: tForm.classTeacher,
      role: 'teacher', status: tForm.status, invitation: tForm.invitation,
      linkedStudents: [], permissions: [],
      lastLogin: tForm.status === 'active' ? new Date().toISOString() : '',
      activity: [{ title: 'Teacher account created', time: nowLabel() }],
    }
    setUsers((prev) => [created, ...prev])
    setAddTeacherOpen(false)
    showToast(`${nameOf(created)} added to the directory`)
  }

  function submitUser(e: FormEvent) {
    e.preventDefault()
    if (!uForm.fullName.trim() || !uForm.phone.trim() || !uForm.email.trim() || !uForm.role) {
      setUErr('Please complete all required fields before saving.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(uForm.email.trim())) {
      setUErr('Enter a valid email address.')
      return
    }
    if (users.some((u) => u.email.toLowerCase() === uForm.email.trim().toLowerCase())) {
      setUErr('A user with this email address already exists.')
      return
    }
    const parts = uForm.fullName.trim().split(/\s+/)
    const firstName = parts.shift() || ''
    const surname = parts.pop() || ''
    const middleName = parts.join(' ')
    const role = uForm.role
    const id = generateEmployeeId(users, role)
    const created: DirectoryUser = {
      id, employeeId: id, firstName, middleName, surname, gender: '', dob: '', photo: '',
      employmentDate: role === 'teacher' ? new Date().toISOString().slice(0, 10) : '',
      employmentType: role === 'teacher' ? 'Permanent' : 'Not applicable',
      department: role === 'admin' ? 'Administration' : role === 'teacher' ? 'General Education' : 'Not applicable',
      position: roleName(role), employmentStatus: role === 'teacher' ? 'Employed' : 'Not applicable',
      email: uForm.email.trim(), phone: uForm.phone.trim(), altPhone: '', address: '',
      grades: [], classes: role === 'teacher' ? uForm.classes : [], subjects: role === 'teacher' ? uForm.subjects : [],
      classTeacher: '', role, status: uForm.status, invitation: uForm.status === 'pending' ? 'pending' : 'accepted',
      linkedStudents: role === 'parent' ? uForm.linkedStudents : [],
      permissions: role === 'admin' ? uForm.adminPerms : [],
      lastLogin: uForm.status === 'active' ? new Date().toISOString() : '',
      activity: [{ title: 'User account created', time: nowLabel() }],
    }
    setUsers((prev) => [created, ...prev])
    setAddUserOpen(false)
    showToast(`${roleName(role)} account created for ${nameOf(created)}`)
  }

  function submitEdit(e: FormEvent) {
    e.preventDefault()
    if (!eForm) return
    if (!eForm.firstName.trim() || !eForm.surname.trim() || !eForm.email.trim() || !eForm.phone.trim()) {
      setEErr('Please complete all required fields before saving.')
      return
    }
    if (users.some((u) => u.email.toLowerCase() === eForm.email.trim().toLowerCase() && u.id !== eForm.id)) {
      setEErr('Another user already uses this email address.')
      return
    }
    const updated: DirectoryUser = {
      ...eForm,
      firstName: eForm.firstName.trim(),
      middleName: eForm.middleName.trim(),
      surname: eForm.surname.trim(),
      email: eForm.email.trim(),
      phone: eForm.phone.trim(),
      activity: [{ title: 'Profile updated by administrator', time: nowLabel() }, ...eForm.activity].slice(0, 12),
    }
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)))
    setEditUserOpen(false)
    showToast(`Changes saved for ${nameOf(updated)}`)
  }

  function submitInvite(e: FormEvent) {
    e.preventDefault()
    if (!iForm.name.trim() || !iForm.email.trim() || !iForm.role) {
      setIErr('Please complete all required fields before saving.')
      return
    }
    if (users.some((u) => u.email.toLowerCase() === iForm.email.trim().toLowerCase())) {
      setIErr('A user with this email already exists. Invitations must use a unique email.')
      return
    }
    const parts = iForm.name.trim().split(/\s+/)
    const firstName = parts.shift() || ''
    const surname = parts.pop() || ''
    const middleName = parts.join(' ')
    const role = iForm.role
    const id = generateEmployeeId(users, role)
    const created: DirectoryUser = {
      id, employeeId: id, firstName, middleName, surname, gender: '', dob: '', photo: '',
      employmentDate: '', employmentType: 'Not applicable',
      department: role === 'admin' ? 'Administration' : role === 'teacher' ? 'General Education' : 'Not applicable',
      position: roleName(role), employmentStatus: 'Not applicable',
      email: iForm.email.trim(), phone: '', altPhone: '', address: '',
      grades: [], classes: [], subjects: [], classTeacher: '', role,
      status: iForm.status === 'accepted' ? 'active' : 'pending', invitation: iForm.status,
      linkedStudents: [], permissions: [], lastLogin: '',
      activity: [{ title: 'Invitation created (simulated)', time: nowLabel() }],
    }
    setUsers((prev) => [created, ...prev])
    setInviteOpen(false)
    showToast(`Invitation created for ${nameOf(created)} (simulated)`)
  }

  function toggleStatus(u: DirectoryUser) {
    const activating = u.status !== 'active'
    setConfirmState({
      title: activating ? 'Activate account?' : 'Deactivate account?',
      message: `${activating ? 'Activate' : 'Deactivate'} ${nameOf(u)}? This updates the local mock account status only.`,
      action: () => {
        setUsers((prev) => prev.map((x) => (x.id === u.id ? {
          ...x,
          status: activating ? 'active' : 'inactive',
          lastLogin: activating ? new Date().toISOString() : x.lastLogin,
          activity: [{ title: activating ? 'Account activated by administrator' : 'Account deactivated by administrator', time: nowLabel() }, ...x.activity].slice(0, 12),
        } : x)))
        showToast(`${nameOf(u)} ${activating ? 'activated' : 'deactivated'}`)
      },
    })
  }

  function resetPassword(u: DirectoryUser) {
    setConfirmState({
      title: 'Reset password?',
      message: `Simulate a password reset for ${nameOf(u)}? No actual password is created, changed or displayed.`,
      action: () => {
        setUsers((prev) => prev.map((x) => (x.id === u.id ? {
          ...x,
          activity: [{ title: 'Password reset simulated by administrator', time: nowLabel() }, ...x.activity].slice(0, 12),
        } : x)))
        showToast(`Password reset simulated for ${nameOf(u)}`)
      },
    })
  }

  function resendInvite(u: DirectoryUser) {
    if (u.invitation === 'accepted') {
      showToast('This invitation has already been accepted', true)
      return
    }
    setUsers((prev) => prev.map((x) => (x.id === u.id ? {
      ...x,
      invitation: 'pending',
      activity: [{ title: 'Invitation resent (simulated)', time: nowLabel() }, ...x.activity].slice(0, 12),
    } : x)))
    showToast(`Invitation resent to ${u.email} (simulated)`)
  }

  function cancelInvite(u: DirectoryUser) {
    setConfirmState({
      title: 'Cancel invitation?',
      message: `Cancel the invitation for ${nameOf(u)}? The mock invitation state will be marked as expired.`,
      action: () => {
        setUsers((prev) => prev.map((x) => (x.id === u.id ? {
          ...x,
          invitation: 'expired',
          activity: [{ title: 'Invitation cancelled by administrator', time: nowLabel() }, ...x.activity].slice(0, 12),
        } : x)))
        showToast(`Invitation cancelled for ${nameOf(u)}`)
      },
    })
  }

  function copyLink(u: DirectoryUser) {
    const link = inviteLink(u)
    navigator.clipboard?.writeText(link)
      .then(() => showToast('Invitation link copied'))
      .catch(() => showToast('Copy failed — select the link manually', true))
  }

  function doExport() {
    const rows = exportScope === 'all' ? users
      : exportScope === 'filtered' ? filtered
        : users.filter((u) => u.role === exportScope)
    const headers = ['Full Name', 'Employee ID', 'Email', 'Phone', 'Role', 'Assigned Classes', 'Subjects', 'Status', 'Invitation', 'Last Login']
    const cell = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`
    const lines = [headers.map(cell).join(',')]
    rows.forEach((u) => lines.push([nameOf(u), u.employeeId, u.email, u.phone, roleName(u.role), (u.classes || []).join('; '), (u.subjects || []).join('; '), u.status, u.invitation, formatDate(u.lastLogin)].map(cell).join(',')))
    const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ubuntify-users-${exportScope}-2026-11-17.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setExportOpen(false)
    showToast(`${rows.length} user${rows.length === 1 ? '' : 's'} exported`)
  }

  return (
    <div className="adm-teachers" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <section className="page-header">
        <div>
          <div className="breadcrumb"><Link to="/admin">Dashboard</Link><i className="ti ti-chevron-right" /><span>Teachers &amp; Users</span></div>
          <h1 className="page-title">Teachers &amp; Users</h1>
          <p className="page-subtitle">Manage school staff, user accounts and access permissions.</p>
        </div>
        <div className="header-actions">
          <div className="count-chip"><i className="ti ti-users" /><strong>{stats.total}</strong> total users</div>
          <button type="button" className="btn-navy" onClick={() => { setTErr(''); setTForm((f) => ({ ...f, firstName: '', middleName: '', surname: '', gender: '', dob: '', photo: '', email: '', phone: '', altPhone: '', address: '', loginEmail: '' })); setAddTeacherOpen(true) }}>
            <i className="ti ti-user-plus" />Add Teacher
          </button>
          <button type="button" className="btn-outline" onClick={() => { setUErr(''); setUForm({ fullName: '', phone: '', email: '', status: 'active', role: '', adminPerms: PERMISSION_DEFS.map((d) => d.key), classes: [], subjects: [], linkedStudents: [] }); setAddUserOpen(true) }}>
            <i className="ti ti-plus" />Add User
          </button>
          <button type="button" className="btn-outline" onClick={() => setExportOpen(true)}>
            <i className="ti ti-download" />Export Users
          </button>
        </div>
      </section>

      <section className="stat-grid">
        <div className="stat-card">
          <div className="stat-card-top"><div className="stat-icon-wrap blue"><i className="ti ti-users" /></div><span className="mini-badge">All roles</span></div>
          <div><div className="stat-lbl">Total Users</div><div className="stat-value">{stats.total}</div><div className="stat-desc">Registered staff and parent accounts</div></div>
          <div className="stat-sub blue"><i className="ti ti-trending-up" /><span>Across {stats.roles} user roles</span></div>
        </div>
        <div className="stat-card">
          <div className="stat-card-top"><div className="stat-icon-wrap green"><i className="ti ti-user-check" /></div><span className="mini-badge">Active</span></div>
          <div><div className="stat-lbl">Active Teachers</div><div className="stat-value">{stats.activeTeachers}</div><div className="stat-desc">Teaching staff with active accounts</div></div>
          <div className="stat-sub green"><i className="ti ti-circle-check" /><span>{stats.activeTeachers} ready for assignment</span></div>
        </div>
        <div className="stat-card">
          <div className="stat-card-top"><div className="stat-icon-wrap red"><i className="ti ti-user-x" /></div><span className="mini-badge red">Disabled</span></div>
          <div><div className="stat-lbl">Inactive Accounts</div><div className="stat-value">{stats.inactive}</div><div className="stat-desc">Accounts currently deactivated</div></div>
          <div className="stat-sub red"><i className="ti ti-lock" /><span>Requires administrator review</span></div>
        </div>
        <div className="stat-card priority">
          <div className="stat-card-top"><div className="stat-icon-wrap amber"><i className="ti ti-mail-forward" /></div><span className="mini-badge amber">Action needed</span></div>
          <div><div className="stat-lbl amber">Pending Invitations</div><div className="stat-value">{stats.pending}</div><div className="stat-desc">Invitations awaiting acceptance</div></div>
          <div className="stat-sub amber"><i className="ti ti-clock" /><span>{stats.pending ? `Check ${stats.pending} invitation${stats.pending === 1 ? '' : 's'}` : 'All invitations resolved'}</span></div>
        </div>
        <div className="stat-card">
          <div className="stat-card-top"><div className="stat-icon-wrap purple"><i className="ti ti-shield-check" /></div><span className="mini-badge">Privileged</span></div>
          <div><div className="stat-lbl">Administrators</div><div className="stat-value">{stats.admins}</div><div className="stat-desc">Users with school-wide access</div></div>
          <div className="stat-sub purple"><i className="ti ti-lock" /><span>Role-level permissions only</span></div>
        </div>
      </section>

      <section>
        <div className="section-head">
          <div><h2 className="section-title">User Directory</h2><p className="section-subtitle">Search, filter and manage every staff and parent account.</p></div>
          <span className="mini-badge">{filtered.length} result{filtered.length === 1 ? '' : 's'}</span>
        </div>
        <div className="table-card">
          <div className="filter-bar">
            <div className="filter-pills-wrap">
              {([
                ['all', 'All', stats.total],
                ['teacher', 'Teachers', stats.teachers],
                ['admin', 'Administrators', stats.admins],
                ['parent', 'Parents', stats.parents],
              ] as const).map(([key, label, count]) => (
                <button key={key} type="button" className={`pill${roleFilter === key ? ' active' : ''}`} onClick={() => { setRoleFilter(key); setPage(1) }}>
                  {label} <span className="count-badge">{count}</span>
                </button>
              ))}
            </div>
            <div className="filter-controls">
              <div className="table-input-search"><i className="ti ti-search" /><input type="text" value={dirSearch} onChange={(e) => { setDirSearch(e.target.value); setPage(1) }} placeholder="Name, ID or email…" /></div>
              <select className="filter-select" value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value as 'all' | Role); setPage(1) }}>
                <option value="all">All roles</option><option value="admin">Administrator</option><option value="teacher">Teacher</option><option value="parent">Parent/Guardian</option>
              </select>
              <select className="filter-select" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value as 'all' | UserStatus); setPage(1) }}>
                <option value="all">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option><option value="pending">Pending</option>
              </select>
              <select className="filter-select" value={classFilter} onChange={(e) => { setClassFilter(e.target.value); setPage(1) }}>
                <option value="all">All classes</option>
                {classOptions.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <select className="filter-select" value={subjectFilter} onChange={(e) => { setSubjectFilter(e.target.value); setPage(1) }}>
                <option value="all">All subjects</option>
                {subjectOptions.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <select className="filter-select" value={sortBy} onChange={(e) => { setSortBy(e.target.value as typeof sortBy); setPage(1) }}>
                <option value="name">Sort: Name A–Z</option><option value="name-desc">Sort: Name Z–A</option><option value="login-desc">Sort: Recent login</option><option value="login-asc">Sort: Oldest login</option>
              </select>
              <button type="button" className="btn-clear" onClick={clearFilters}><i className="ti ti-filter-off" />Clear</button>
            </div>
          </div>
          <div className="responsive-table-wrap">
            <table className="user-table">
              <thead>
                <tr>
                  <th className={`sortable${sortBy.startsWith('name') ? ' sorted' : ''}`} onClick={() => setSortBy((s) => (s === 'name' ? 'name-desc' : 'name'))}>
                    User <i className="ti ti-arrows-sort sort-icon" />
                  </th>
                  <th>Employee ID</th><th>Email</th><th>Phone</th><th>Role</th><th>Assigned Classes</th><th>Subjects</th><th>Status</th>
                  <th className={`sortable${sortBy.startsWith('login') ? ' sorted' : ''}`} onClick={() => setSortBy((s) => (s === 'login-desc' ? 'login-asc' : 'login-desc'))}>
                    Last Login <i className="ti ti-arrows-sort sort-icon" />
                  </th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.length === 0 ? (
                  <tr>
                    <td colSpan={10}>
                      <div className="empty-state">
                        <div className="empty-state-icon"><i className="ti ti-search-off" /></div>
                        <h3>No matching users</h3>
                        <p>Try a different search term or clear the active filters to see more accounts.</p>
                      </div>
                    </td>
                  </tr>
                ) : pageRows.map((u) => (
                  <tr key={u.id} onClick={() => { setDrawerId(u.id); setDrawerTab('overview') }}>
                    <td>
                      <div className="user-cell">
                        {u.photo ? <img className="user-avatar-sm" src={u.photo} alt="" /> : <div className="user-avatar-sm" style={avatarColors(u.id)}>{getInitials(u)}</div>}
                        <div className="user-info">
                          <span className="user-name-cell">{nameOf(u)}</span>
                          <span className="user-meta-cell">{u.position || roleName(u.role)}</span>
                        </div>
                      </div>
                    </td>
                    <td><span className="id-chip">{u.employeeId}</span></td>
                    <td className="email-cell" title={u.email}>{u.email}</td>
                    <td className="phone-cell">{u.phone}</td>
                    <td>
                      <span className={`role-pill ${u.role}`}>
                        <i className={`ti ${u.role === 'admin' ? 'ti-shield-check' : u.role === 'teacher' ? 'ti-school' : 'ti-users'}`} />
                        {roleName(u.role)}
                      </span>
                    </td>
                    <td>
                      {u.classes.length === 0 ? <span style={{ color: 'var(--faint)' }}>—</span> : (
                        <div className="tag-list">
                          {u.classes.slice(0, 2).map((c) => <span key={c} className="tag">{c}</span>)}
                          {u.classes.length > 2 && <span className="tag more">+{u.classes.length - 2}</span>}
                        </div>
                      )}
                    </td>
                    <td>
                      {u.subjects.length === 0 ? <span style={{ color: 'var(--faint)' }}>—</span> : (
                        <div className="tag-list">
                          {u.subjects.slice(0, 2).map((s) => <span key={s} className="tag">{s}</span>)}
                          {u.subjects.length > 2 && <span className="tag more">+{u.subjects.length - 2}</span>}
                        </div>
                      )}
                    </td>
                    <td>
                      <span className={`status-pill ${u.status}`}>
                        <i className={`ti ${u.status === 'active' ? 'ti-circle-check' : u.status === 'pending' ? 'ti-clock' : 'ti-circle-x'}`} />
                        {u.status[0].toUpperCase() + u.status.slice(1)}
                      </span>
                    </td>
                    <td className="date-cell">{formatDate(u.lastLogin)}</td>
                    <td>
                      <div className="action-btns" onClick={(e) => e.stopPropagation()}>
                        <button type="button" className="act-btn" title="View profile" onClick={() => { setDrawerId(u.id); setDrawerTab('overview') }}><i className="ti ti-eye" /></button>
                        <button type="button" className="act-btn" title="Edit user" onClick={() => { setEErr(''); setEForm({ ...u }); setEditUserOpen(true) }}><i className="ti ti-edit" /></button>
                        <button type="button" className="act-btn" title="Manage access" onClick={() => { setDrawerId(u.id); setDrawerTab('access') }}><i className="ti ti-shield-cog" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="table-footer">
            <div className="page-info">
              {filtered.length ? `Showing ${(safePage - 1) * pageSize + 1}–${Math.min(safePage * pageSize, filtered.length)} of ${filtered.length} users` : 'Showing 0–0 of 0 users'}
            </div>
            <div className="page-btns">
              <button type="button" className="page-btn" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}><i className="ti ti-chevron-left" /></button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button key={p} type="button" className={`page-btn${p === safePage ? ' active' : ''}`} onClick={() => setPage(p)}>{p}</button>
              ))}
              <button type="button" className="page-btn" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}><i className="ti ti-chevron-right" /></button>
            </div>
          </div>
        </div>
      </section>

      <section className="management-grid">
        <div className="mgmt-card">
          <div className="mgmt-head">
            <div><h2 className="section-title">Role &amp; Permission Management</h2><p className="section-subtitle">Inspect role-level access. Changes are simulated locally.</p></div>
            <button type="button" className="btn-outline" onClick={() => { setDraftPerms(JSON.parse(JSON.stringify(permissions))); setPermOpen(true) }}>
              <i className="ti ti-settings" />Manage Matrix
            </button>
          </div>
          <div className="role-tabs">
            {([['admin', 'Administrator'], ['teacher', 'Teacher'], ['parent', 'Parent/Guardian']] as const).map(([r, label]) => (
              <button key={r} type="button" className={`role-tab${roleTab === r ? ' active' : ''}`} onClick={() => setRoleTab(r)}>{label}</button>
            ))}
          </div>
          <table className="perm-table">
            <thead>
              <tr>
                <th>Permission</th>
                <th className={roleTab === 'admin' ? 'highlight' : ''}>Admin</th>
                <th className={roleTab === 'teacher' ? 'highlight' : ''}>Teacher</th>
                <th className={roleTab === 'parent' ? 'highlight' : ''}>Parent</th>
              </tr>
            </thead>
            <tbody>
              {PERMISSION_DEFS.map((d) => (
                <tr key={d.key}>
                  <td>{d.label}</td>
                  {(['admin', 'teacher', 'parent'] as const).map((r) => (
                    <td key={r} className={roleTab === r ? 'highlight' : ''}><span className="mini-badge">{permissions[d.key]?.[r]}</span></td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="matrix-note"><i className="ti ti-info-circle" /><span>Role permissions are independent of individual account status. This prototype does not provide real security — all values are mock-only.</span></div>
        </div>

        <div className="mgmt-card">
          <div className="mgmt-head">
            <div><h2 className="section-title">Invitations &amp; Activation</h2><p className="section-subtitle">Simulated invitations — no emails or SMS are sent.</p></div>
            <button type="button" className="btn-outline" onClick={() => { setIErr(''); setIForm({ name: '', email: '', role: '', status: 'pending' }); setInviteOpen(true) }}>
              <i className="ti ti-mail-plus" />New Invitation
            </button>
          </div>
          <div className="invite-tabs">
            {(['pending', 'accepted', 'expired'] as const).map((tab) => (
              <button key={tab} type="button" className={`role-tab${inviteTab === tab ? ' active' : ''}`} onClick={() => setInviteTab(tab)}>
                {tab[0].toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
          <div>
            {invitations.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon"><i className="ti ti-mail-off" /></div>
                <h3>No {inviteTab} invitations</h3>
                <p>{inviteTab === 'pending' ? 'All invitations have been resolved. Create a new invitation to invite a staff member or parent.' : `There are no ${inviteTab} invitations to display right now.`}</p>
              </div>
            ) : invitations.map((u) => (
              <div className="invite-row" key={u.id}>
                <div className="invite-icon"><i className={`ti ${u.role === 'parent' ? 'ti-users' : u.role === 'admin' ? 'ti-shield-check' : 'ti-school'}`} /></div>
                <div className="invite-body">
                  <div className="invite-title">{nameOf(u)} <span className={`status-pill ${u.invitation}`}>{u.invitation[0].toUpperCase() + u.invitation.slice(1)}</span></div>
                  <div className="invite-sub">{roleName(u.role)} · {u.email} · {formatDate(u.lastLogin)}</div>
                  <span className="link-chip">{inviteLink(u)}</span>
                  <div className="invite-actions">
                    {u.invitation !== 'accepted' && <button type="button" className="mini-btn" onClick={() => resendInvite(u)}><i className="ti ti-mail-forward" />Resend</button>}
                    {u.invitation === 'pending' && <button type="button" className="mini-btn danger" onClick={() => cancelInvite(u)}><i className="ti ti-x" />Cancel</button>}
                    <button type="button" className="mini-btn" onClick={() => copyLink(u)}><i className="ti ti-link" />Copy link</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button
          type="button"
          className="btn-clear"
          onClick={() => setConfirmState({
            title: 'Reset demo data?',
            message: 'Restore the default seeded users and permission matrix? Any local changes in this browser will be replaced.',
            action: () => {
              setUsers(JSON.parse(JSON.stringify(SEED_USERS)))
              setPermissions(JSON.parse(JSON.stringify(DEFAULT_PERMS)))
              showToast('Demo data reset to defaults')
            },
          })}
        >
          <i className="ti ti-refresh" />Reset demo data
        </button>
      </div>

      {/* User Drawer */}
      <div className={`drawer-overlay${drawerUser ? ' open' : ''}`} onClick={() => setDrawerId(null)}>
        {drawerUser && (
          <div className="drawer" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-hero">
              <button type="button" className="drawer-close" onClick={() => setDrawerId(null)} aria-label="Close"><i className="ti ti-x" /></button>
              <div className="drawer-av" style={drawerUser.photo ? { background: 'transparent' } : { ...avatarColors(drawerUser.id), border: '2px solid var(--amber-soft)' }}>
                {drawerUser.photo ? <img src={drawerUser.photo} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : getInitials(drawerUser)}
              </div>
              <div className="drawer-name">{nameOf(drawerUser)}</div>
              <div className="drawer-meta-row">
                <span>{drawerUser.employeeId}</span>
                <span>{roleName(drawerUser.role)}</span>
                <span className={`status-pill ${drawerUser.status}`}>{drawerUser.status[0].toUpperCase() + drawerUser.status.slice(1)}</span>
              </div>
            </div>
            <div className="tabs">
              {(['overview', 'activity', 'access'] as const).map((t) => (
                <button key={t} type="button" className={`tab${drawerTab === t ? ' active' : ''}`} onClick={() => setDrawerTab(t)}>{t[0].toUpperCase() + t.slice(1)}</button>
              ))}
            </div>
            <div className="drawer-body">
              {drawerTab === 'overview' && (
                <div className="tab-panel active">
                  <div>
                    <div className="drawer-section-title">Personal Details</div>
                    <div className="drawer-info-grid">
                      <div className="info-block"><span className="info-label">Full name</span><span className="info-val">{nameOf(drawerUser)}</span></div>
                      <div className="info-block"><span className="info-label">Gender</span><span className="info-val">{drawerUser.gender || '—'}</span></div>
                      <div className="info-block"><span className="info-label">Date of birth</span><span className="info-val">{formatDate(drawerUser.dob)}</span></div>
                      <div className="info-block"><span className="info-label">Employee ID</span><span className="info-val">{drawerUser.employeeId}</span></div>
                    </div>
                  </div>
                  <div>
                    <div className="drawer-section-title">Contact Information</div>
                    <div className="drawer-info-grid">
                      <div className="info-block wide"><span className="info-label">Email</span><span className="info-val">{drawerUser.email}</span></div>
                      <div className="info-block"><span className="info-label">Phone</span><span className="info-val">{drawerUser.phone || '—'}</span></div>
                      <div className="info-block"><span className="info-label">Alternative</span><span className="info-val">{drawerUser.altPhone || '—'}</span></div>
                      <div className="info-block wide"><span className="info-label">Address</span><span className="info-val">{drawerUser.address || '—'}</span></div>
                    </div>
                  </div>
                  {drawerUser.role === 'teacher' && (
                    <>
                      <div>
                        <div className="drawer-section-title">Employment Information</div>
                        <div className="drawer-info-grid">
                          <div className="info-block"><span className="info-label">Employment date</span><span className="info-val">{formatDate(drawerUser.employmentDate)}</span></div>
                          <div className="info-block"><span className="info-label">Employment type</span><span className="info-val">{drawerUser.employmentType}</span></div>
                          <div className="info-block"><span className="info-label">Department</span><span className="info-val">{drawerUser.department}</span></div>
                          <div className="info-block"><span className="info-label">Position</span><span className="info-val">{drawerUser.position}</span></div>
                          <div className="info-block"><span className="info-label">Employment status</span><span className="info-val">{drawerUser.employmentStatus}</span></div>
                          <div className="info-block"><span className="info-label">Class teacher</span><span className="info-val">{drawerUser.classTeacher || '—'}</span></div>
                        </div>
                      </div>
                      <div>
                        <div className="drawer-section-title">Teaching Subjects &amp; Classes</div>
                        <div className="drawer-info-grid">
                          <div className="info-block wide"><span className="info-label">Teaching subjects</span><span className="info-val">{drawerUser.subjects.join(', ') || '—'}</span></div>
                          <div className="info-block wide"><span className="info-label">Assigned classes</span><span className="info-val">{drawerUser.classes.join(', ') || '—'}</span></div>
                        </div>
                      </div>
                    </>
                  )}
                  {drawerUser.role === 'parent' && (
                    <div>
                      <div className="drawer-section-title">Linked Children</div>
                      <div className="drawer-info-grid">
                        <div className="info-block wide"><span className="info-label">Linked students</span><span className="info-val">{drawerUser.linkedStudents.join(', ') || 'None linked'}</span></div>
                      </div>
                    </div>
                  )}
                  {drawerUser.role === 'admin' && (
                    <div>
                      <div className="drawer-section-title">Administrative Role</div>
                      <div className="drawer-info-grid">
                        <div className="info-block"><span className="info-label">Position</span><span className="info-val">{drawerUser.position}</span></div>
                        <div className="info-block"><span className="info-label">Department</span><span className="info-val">{drawerUser.department}</span></div>
                        <div className="info-block wide"><span className="info-label">Permissions</span><span className="info-val">School-wide role-level access</span></div>
                      </div>
                    </div>
                  )}
                  <div>
                    <div className="drawer-section-title">Account Status</div>
                    <div className="drawer-info-grid">
                      <div className="info-block"><span className="info-label">Role</span><span className="info-val">{roleName(drawerUser.role)}</span></div>
                      <div className="info-block"><span className="info-label">Account status</span><span className="info-val">{drawerUser.status}</span></div>
                      <div className="info-block"><span className="info-label">Invitation status</span><span className="info-val">{drawerUser.invitation}</span></div>
                      <div className="info-block"><span className="info-label">Last login</span><span className="info-val">{formatDate(drawerUser.lastLogin)}</span></div>
                    </div>
                  </div>
                </div>
              )}
              {drawerTab === 'activity' && (
                <div className="tab-panel active">
                  <div className="drawer-section-title">Recent Activity</div>
                  <div className="activity-list">
                    {(drawerUser.activity.length ? drawerUser.activity : [{ title: 'No recent activity recorded', time: '—' }]).map((a, i) => (
                      <div className="activity-item" key={i}>
                        <div className="activity-icon"><i className="ti ti-history" /></div>
                        <div><div className="activity-title">{a.title}</div><div className="activity-time">{a.time}</div></div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {drawerTab === 'access' && (
                <div className="tab-panel active">
                  <div className="drawer-section-title">Role-Level Permissions · {roleName(drawerUser.role)}</div>
                  <table className="perm-table">
                    <thead><tr><th>Permission</th><th>Access</th></tr></thead>
                    <tbody>
                      {PERMISSION_DEFS.map((d) => (
                        <tr key={d.key}><td>{d.label}</td><td><span className="mini-badge">{permissions[d.key]?.[drawerUser.role]}</span></td></tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="matrix-note"><i className="ti ti-info-circle" /><span>Account status is separate from role permissions. An active role does not imply real security in this prototype.</span></div>
                </div>
              )}
            </div>
            <div className="drawer-actions">
              <button type="button" className="btn-outline" onClick={() => { setEErr(''); setEForm({ ...drawerUser }); setEditUserOpen(true) }}><i className="ti ti-edit" />Edit User</button>
              <button type="button" className="btn-outline" onClick={() => toggleStatus(drawerUser)}><i className="ti ti-toggle-left" />Toggle Status</button>
              <button type="button" className="btn-outline" onClick={() => resetPassword(drawerUser)}><i className="ti ti-key" />Reset Password</button>
              <button type="button" className="btn-navy" onClick={() => resendInvite(drawerUser)}><i className="ti ti-mail-forward" />Resend Invite</button>
            </div>
          </div>
        )}
      </div>

      {/* Add Teacher Modal */}
      <div className={`overlay${addTeacherOpen ? ' open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setAddTeacherOpen(false) }}>
        <div className="sheet wide" role="dialog" aria-modal="true">
          <div className="sheet-hd"><div className="sheet-title">Add Teacher</div><button type="button" className="sheet-close" onClick={() => setAddTeacherOpen(false)}><i className="ti ti-x" /></button></div>
          {tErr && <div className="error-box">{tErr}</div>}
          <form onSubmit={submitTeacher} noValidate>
            <div className="form-section-title">Personal Information</div>
            <div className="form-grid">
              <div className="field"><label>First name <span className="req">*</span></label><input value={tForm.firstName} onChange={(e) => setTForm({ ...tForm, firstName: e.target.value })} /></div>
              <div className="field"><label>Middle name</label><input value={tForm.middleName} onChange={(e) => setTForm({ ...tForm, middleName: e.target.value })} /></div>
              <div className="field"><label>Surname <span className="req">*</span></label><input value={tForm.surname} onChange={(e) => setTForm({ ...tForm, surname: e.target.value })} /></div>
              <div className="field"><label>Gender <span className="req">*</span></label><select value={tForm.gender} onChange={(e) => setTForm({ ...tForm, gender: e.target.value })}><option value="">Select gender</option><option>Female</option><option>Male</option><option>Other</option></select></div>
              <div className="field"><label>Date of birth <span className="req">*</span></label><input type="date" value={tForm.dob} onChange={(e) => setTForm({ ...tForm, dob: e.target.value })} /></div>
              <div className="field">
                <label>Profile photograph</label>
                <div className="photo-row">
                  <div className="avatar-preview" style={tForm.photo ? { backgroundImage: `url("${tForm.photo}")`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}>{!tForm.photo && '—'}</div>
                  <div className="photo-actions">
                    <input ref={photoRef} type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => setTForm((p) => ({ ...p, photo: String(r.result) })); r.readAsDataURL(f) }} />
                    <button type="button" className="photo-clear" onClick={() => { if (photoRef.current) photoRef.current.value = ''; setTForm({ ...tForm, photo: '' }) }}>Remove photo</button>
                  </div>
                </div>
              </div>
            </div>
            <div className="form-section-title">Employment Information</div>
            <div className="form-grid">
              <div className="field"><label>Employee ID</label><input value={generateEmployeeId(users, 'teacher')} readOnly /><span className="hint">Generated automatically.</span></div>
              <div className="field"><label>Employment date <span className="req">*</span></label><input type="date" value={tForm.employmentDate} onChange={(e) => setTForm({ ...tForm, employmentDate: e.target.value })} /></div>
              <div className="field"><label>Employment type</label><select value={tForm.employmentType} onChange={(e) => setTForm({ ...tForm, employmentType: e.target.value })}><option>Permanent</option><option>Contract</option><option>Temporary</option><option>Locum</option></select></div>
              <div className="field"><label>Department</label><select value={tForm.department} onChange={(e) => setTForm({ ...tForm, department: e.target.value })}><option>General Education</option><option>Sciences</option><option>Humanities</option><option>Arts &amp; Culture</option><option>Sport</option></select></div>
              <div className="field"><label>Position</label><select value={tForm.position} onChange={(e) => setTForm({ ...tForm, position: e.target.value })}><option>Teacher</option><option>Senior Teacher</option><option>Head of Department</option><option>Class Teacher</option></select></div>
              <div className="field"><label>Employment status</label><select value={tForm.employmentStatus} onChange={(e) => setTForm({ ...tForm, employmentStatus: e.target.value })}><option>Employed</option><option>Probation</option><option>On leave</option></select></div>
            </div>
            <div className="form-section-title">Contact Information</div>
            <div className="form-grid">
              <div className="field span-2"><label>Email address <span className="req">*</span></label><input type="email" value={tForm.email} onChange={(e) => setTForm({ ...tForm, email: e.target.value })} /></div>
              <div className="field"><label>Phone number <span className="req">*</span></label><input placeholder="082 123 4567" value={tForm.phone} onChange={(e) => setTForm({ ...tForm, phone: e.target.value })} /></div>
              <div className="field"><label>Alternative contact</label><input placeholder="021 123 4567" value={tForm.altPhone} onChange={(e) => setTForm({ ...tForm, altPhone: e.target.value })} /></div>
              <div className="field span-3"><label>Residential address</label><textarea value={tForm.address} onChange={(e) => setTForm({ ...tForm, address: e.target.value })} /></div>
            </div>
            <div className="form-section-title">Academic Assignment</div>
            <div className="form-grid">
              <div className="field span-2"><label>Assigned grades</label><select multiple value={tForm.grades} onChange={(e) => setTForm({ ...tForm, grades: handleMultiSelect(e) })}>{GRADES.map((g) => <option key={g} value={g}>{g}</option>)}</select><span className="hint">Hold Ctrl/Cmd to select multiple.</span></div>
              <div className="field span-2"><label>Assigned classes</label><select multiple value={tForm.classes} onChange={(e) => setTForm({ ...tForm, classes: handleMultiSelect(e) })}>{CLASSES.map((c) => <option key={c} value={c}>{c}</option>)}</select></div>
              <div className="field span-2"><label>Teaching subjects</label><select multiple value={tForm.subjects} onChange={(e) => setTForm({ ...tForm, subjects: handleMultiSelect(e) })}>{SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}</select></div>
              <div className="field"><label>Class teacher designation</label><select value={tForm.classTeacher} onChange={(e) => setTForm({ ...tForm, classTeacher: e.target.value })}><option value="">None</option>{CLASSES.map((c) => <option key={c} value={c}>{c}</option>)}</select></div>
            </div>
            <div className="form-section-title">Account Information</div>
            <div className="form-grid">
              <div className="field span-2"><label>Login email <span className="req">*</span></label><input type="email" value={tForm.loginEmail} onChange={(e) => setTForm({ ...tForm, loginEmail: e.target.value })} /></div>
              <div className="field"><label>Assigned role</label><input value="Teacher" readOnly /></div>
              <div className="field"><label>Account status</label><select value={tForm.status} onChange={(e) => setTForm({ ...tForm, status: e.target.value as UserStatus })}><option value="active">Active</option><option value="pending">Pending</option><option value="inactive">Inactive</option></select></div>
              <div className="field"><label>Invitation status</label><select value={tForm.invitation} onChange={(e) => setTForm({ ...tForm, invitation: e.target.value as InviteStatus })}><option value="accepted">Accepted</option><option value="pending">Pending</option><option value="expired">Expired</option></select></div>
            </div>
            <div className="sheet-actions">
              <button type="button" className="btn-outline" onClick={() => setAddTeacherOpen(false)}>Cancel</button>
              <button type="submit" className="btn-navy"><i className="ti ti-device-floppy" />Save Teacher</button>
            </div>
          </form>
        </div>
      </div>

      {/* Add User Modal */}
      <div className={`overlay${addUserOpen ? ' open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setAddUserOpen(false) }}>
        <div className="sheet" role="dialog" aria-modal="true">
          <div className="sheet-hd"><div className="sheet-title">Add User</div><button type="button" className="sheet-close" onClick={() => setAddUserOpen(false)}><i className="ti ti-x" /></button></div>
          {uErr && <div className="error-box">{uErr}</div>}
          <form onSubmit={submitUser} noValidate>
            <div className="form-grid">
              <div className="field span-2"><label>Full name <span className="req">*</span></label><input value={uForm.fullName} onChange={(e) => setUForm({ ...uForm, fullName: e.target.value })} /></div>
              <div className="field"><label>Phone number <span className="req">*</span></label><input value={uForm.phone} onChange={(e) => setUForm({ ...uForm, phone: e.target.value })} /></div>
              <div className="field span-2"><label>Email <span className="req">*</span></label><input type="email" value={uForm.email} onChange={(e) => setUForm({ ...uForm, email: e.target.value })} /></div>
              <div className="field"><label>Account status</label><select value={uForm.status} onChange={(e) => setUForm({ ...uForm, status: e.target.value as UserStatus })}><option value="active">Active</option><option value="pending">Pending</option><option value="inactive">Inactive</option></select></div>
              <div className="field span-3"><label>Role <span className="req">*</span></label><select value={uForm.role} onChange={(e) => setUForm({ ...uForm, role: e.target.value as Role | '' })}><option value="">Select role</option><option value="admin">School Administrator</option><option value="teacher">Teacher</option><option value="parent">Parent/Guardian</option></select></div>
            </div>
            {uForm.role === 'admin' && (
              <div className="role-block visible">
                <div className="form-section-title">Administrative Permissions</div>
                <div className="check-grid">
                  {PERMISSION_DEFS.map((d) => (
                    <label className="check-item" key={d.key}>
                      <input type="checkbox" checked={uForm.adminPerms.includes(d.key)} onChange={(e) => setUForm((p) => ({ ...p, adminPerms: e.target.checked ? [...p.adminPerms, d.key] : p.adminPerms.filter((k) => k !== d.key) }))} />
                      <span>{d.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
            {uForm.role === 'teacher' && (
              <div className="role-block visible">
                <div className="form-section-title">Teacher Assignment</div>
                <div className="form-grid">
                  <div className="field span-2"><label>Assigned classes</label><select multiple value={uForm.classes} onChange={(e) => setUForm({ ...uForm, classes: handleMultiSelect(e) })}>{CLASSES.map((c) => <option key={c} value={c}>{c}</option>)}</select></div>
                  <div className="field span-2"><label>Teaching subjects</label><select multiple value={uForm.subjects} onChange={(e) => setUForm({ ...uForm, subjects: handleMultiSelect(e) })}>{SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}</select></div>
                </div>
              </div>
            )}
            {uForm.role === 'parent' && (
              <div className="role-block visible">
                <div className="form-section-title">Linked Students</div>
                <div className="field"><label>Link to one or more students</label><select multiple value={uForm.linkedStudents} onChange={(e) => setUForm({ ...uForm, linkedStudents: handleMultiSelect(e) })}>{STUDENTS.map((s) => <option key={s} value={s}>{s}</option>)}</select><span className="hint">Optional for this prototype.</span></div>
              </div>
            )}
            <div className="sheet-actions">
              <button type="button" className="btn-outline" onClick={() => setAddUserOpen(false)}>Cancel</button>
              <button type="submit" className="btn-navy"><i className="ti ti-user-plus" />Create User</button>
            </div>
          </form>
        </div>
      </div>

      {/* Edit User Modal */}
      <div className={`overlay${editUserOpen && eForm ? ' open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setEditUserOpen(false) }}>
        {eForm && (
          <div className="sheet wide" role="dialog" aria-modal="true">
            <div className="sheet-hd"><div className="sheet-title">Edit User</div><button type="button" className="sheet-close" onClick={() => setEditUserOpen(false)}><i className="ti ti-x" /></button></div>
            {eErr && <div className="error-box">{eErr}</div>}
            <form onSubmit={submitEdit} noValidate>
              <div className="form-section-title">Personal &amp; Contact Information</div>
              <div className="form-grid">
                <div className="field"><label>First name <span className="req">*</span></label><input value={eForm.firstName} onChange={(e) => setEForm({ ...eForm, firstName: e.target.value })} /></div>
                <div className="field"><label>Middle name</label><input value={eForm.middleName} onChange={(e) => setEForm({ ...eForm, middleName: e.target.value })} /></div>
                <div className="field"><label>Surname <span className="req">*</span></label><input value={eForm.surname} onChange={(e) => setEForm({ ...eForm, surname: e.target.value })} /></div>
                <div className="field"><label>Email <span className="req">*</span></label><input type="email" value={eForm.email} onChange={(e) => setEForm({ ...eForm, email: e.target.value })} /></div>
                <div className="field"><label>Phone number <span className="req">*</span></label><input value={eForm.phone} onChange={(e) => setEForm({ ...eForm, phone: e.target.value })} /></div>
                <div className="field"><label>Alternative contact</label><input value={eForm.altPhone} onChange={(e) => setEForm({ ...eForm, altPhone: e.target.value })} /></div>
                <div className="field span-3"><label>Residential address</label><textarea value={eForm.address} onChange={(e) => setEForm({ ...eForm, address: e.target.value })} /></div>
              </div>
              <div className="form-section-title">Employment, Assignment &amp; Account</div>
              <div className="form-grid">
                <div className="field"><label>Employee ID</label><input value={eForm.employeeId} readOnly /></div>
                <div className="field"><label>Employment date</label><input type="date" value={eForm.employmentDate} onChange={(e) => setEForm({ ...eForm, employmentDate: e.target.value })} /></div>
                <div className="field"><label>Employment type</label><select value={eForm.employmentType} onChange={(e) => setEForm({ ...eForm, employmentType: e.target.value })}><option>Permanent</option><option>Contract</option><option>Temporary</option><option>Locum</option><option>Not applicable</option></select></div>
                <div className="field"><label>Department</label><select value={eForm.department} onChange={(e) => setEForm({ ...eForm, department: e.target.value })}><option>General Education</option><option>Sciences</option><option>Humanities</option><option>Arts &amp; Culture</option><option>Sport</option><option>Administration</option><option>Not applicable</option></select></div>
                <div className="field"><label>Position</label><input value={eForm.position} onChange={(e) => setEForm({ ...eForm, position: e.target.value })} /></div>
                <div className="field"><label>Employment status</label><select value={eForm.employmentStatus} onChange={(e) => setEForm({ ...eForm, employmentStatus: e.target.value })}><option>Employed</option><option>Probation</option><option>On leave</option><option>Not applicable</option></select></div>
                <div className="field span-2"><label>Assigned classes</label><select multiple value={eForm.classes} onChange={(e) => setEForm({ ...eForm, classes: handleMultiSelect(e) })}>{CLASSES.map((c) => <option key={c} value={c}>{c}</option>)}</select></div>
                <div className="field span-2"><label>Subjects</label><select multiple value={eForm.subjects} onChange={(e) => setEForm({ ...eForm, subjects: handleMultiSelect(e) })}>{SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}</select></div>
                <div className="field"><label>Role <span className="req">*</span></label><select value={eForm.role} onChange={(e) => setEForm({ ...eForm, role: e.target.value as Role })}><option value="admin">School Administrator</option><option value="teacher">Teacher</option><option value="parent">Parent/Guardian</option></select></div>
                <div className="field"><label>Account status</label><select value={eForm.status} onChange={(e) => setEForm({ ...eForm, status: e.target.value as UserStatus })}><option value="active">Active</option><option value="pending">Pending</option><option value="inactive">Inactive</option></select></div>
                <div className="field"><label>Invitation status</label><select value={eForm.invitation} onChange={(e) => setEForm({ ...eForm, invitation: e.target.value as InviteStatus })}><option value="accepted">Accepted</option><option value="pending">Pending</option><option value="expired">Expired</option></select></div>
                <div className="field span-2"><label>Linked students</label><select multiple value={eForm.linkedStudents} onChange={(e) => setEForm({ ...eForm, linkedStudents: handleMultiSelect(e) })}>{STUDENTS.map((s) => <option key={s} value={s}>{s}</option>)}</select></div>
              </div>
              <div className="sheet-actions">
                <button type="button" className="btn-outline" onClick={() => setEditUserOpen(false)}>Cancel</button>
                <button type="submit" className="btn-navy"><i className="ti ti-device-floppy" />Save Changes</button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Permission Matrix Modal */}
      <div className={`overlay${permOpen ? ' open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setPermOpen(false) }}>
        <div className="sheet wide" role="dialog" aria-modal="true">
          <div className="sheet-hd"><div className="sheet-title">Manage Permission Matrix</div><button type="button" className="sheet-close" onClick={() => setPermOpen(false)}><i className="ti ti-x" /></button></div>
          <div className="matrix-note"><i className="ti ti-info-circle" /><span>Mock-only simulation. Adjusting a value here changes the local prototype matrix; it does not create real access control.</span></div>
          <table className="perm-table" style={{ marginTop: 14 }}>
            <thead><tr><th>Permission</th><th>Admin</th><th>Teacher</th><th>Parent</th></tr></thead>
            <tbody>
              {PERMISSION_DEFS.map((d) => (
                <tr key={d.key}>
                  <td>{d.label}</td>
                  <td><span className="mini-badge">Yes</span></td>
                  {(['teacher', 'parent'] as const).map((r) => (
                    <td key={r}>
                      <select
                        className="perm-select"
                        value={draftPerms[d.key]?.[r] ?? ''}
                        onChange={(e) => setDraftPerms((prev) => ({ ...prev, [d.key]: { ...prev[d.key], [r]: e.target.value } }))}
                      >
                        {PERMISSION_OPTIONS.map((opt) => <option key={opt}>{opt}</option>)}
                      </select>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="sheet-actions">
            <button type="button" className="btn-outline" onClick={() => setPermOpen(false)}>Cancel</button>
            <button type="button" className="btn-navy" onClick={() => { setPermissions(draftPerms); setPermOpen(false); showToast('Permission matrix updated (simulated)') }}><i className="ti ti-device-floppy" />Save Matrix</button>
          </div>
        </div>
      </div>

      {/* Export Modal */}
      <div className={`overlay${exportOpen ? ' open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setExportOpen(false) }}>
        <div className="sheet narrow" role="dialog" aria-modal="true">
          <div className="sheet-hd"><div className="sheet-title">Export Users</div><button type="button" className="sheet-close" onClick={() => setExportOpen(false)}><i className="ti ti-x" /></button></div>
          <div className="radio-row">
            {([
              ['all', 'All users', 'Every account in the directory'],
              ['filtered', 'Filtered users', 'Current search and filter results'],
              ['teacher', 'Teachers only', 'Teaching staff accounts'],
              ['admin', 'Administrators only', 'School-wide access accounts'],
              ['parent', 'Parent accounts only', 'Linked parent/guardian users'],
            ] as const).map(([val, title, sub]) => (
              <label className="radio-option" key={val}>
                <input type="radio" name="exportScope" value={val} checked={exportScope === val} onChange={() => setExportScope(val)} />
                <span><strong>{title}</strong><span>{sub}</span></span>
              </label>
            ))}
          </div>
          <div className="sheet-actions">
            <button type="button" className="btn-outline" onClick={() => setExportOpen(false)}>Cancel</button>
            <button type="button" className="btn-navy" onClick={doExport}><i className="ti ti-file-download" />Download CSV</button>
          </div>
        </div>
      </div>

      {/* New Invitation Modal */}
      <div className={`overlay${inviteOpen ? ' open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setInviteOpen(false) }}>
        <div className="sheet narrow" role="dialog" aria-modal="true">
          <div className="sheet-hd"><div className="sheet-title">New Invitation</div><button type="button" className="sheet-close" onClick={() => setInviteOpen(false)}><i className="ti ti-x" /></button></div>
          {iErr && <div className="error-box">{iErr}</div>}
          <form onSubmit={submitInvite} noValidate>
            <div className="form-grid">
              <div className="field span-2"><label>Full name <span className="req">*</span></label><input value={iForm.name} onChange={(e) => setIForm({ ...iForm, name: e.target.value })} /></div>
              <div className="field span-2"><label>Email address <span className="req">*</span></label><input type="email" value={iForm.email} onChange={(e) => setIForm({ ...iForm, email: e.target.value })} /></div>
              <div className="field"><label>Role <span className="req">*</span></label><select value={iForm.role} onChange={(e) => setIForm({ ...iForm, role: e.target.value as Role | '' })}><option value="">Select role</option><option value="admin">School Administrator</option><option value="teacher">Teacher</option><option value="parent">Parent/Guardian</option></select></div>
              <div className="field"><label>Status</label><select value={iForm.status} onChange={(e) => setIForm({ ...iForm, status: e.target.value as InviteStatus })}><option value="pending">Pending</option><option value="expired">Expired</option><option value="accepted">Accepted</option></select></div>
            </div>
            <div className="sheet-actions">
              <button type="button" className="btn-outline" onClick={() => setInviteOpen(false)}>Cancel</button>
              <button type="submit" className="btn-navy"><i className="ti ti-mail-plus" />Create Invitation</button>
            </div>
          </form>
        </div>
      </div>

      {/* Confirm Action Modal */}
      <div className={`overlay${confirmState ? ' open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setConfirmState(null) }}>
        {confirmState && (
          <div className="sheet narrow" role="dialog" aria-modal="true">
            <div className="sheet-hd"><div className="sheet-title">{confirmState.title}</div><button type="button" className="sheet-close" onClick={() => setConfirmState(null)}><i className="ti ti-x" /></button></div>
            <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.6 }}>{confirmState.message}</p>
            <div className="sheet-actions">
              <button type="button" className="btn-outline" onClick={() => setConfirmState(null)}>Cancel</button>
              <button type="button" className="btn-danger" onClick={() => { confirmState.action(); setConfirmState(null) }}>Confirm</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function AdminTeachers() {
  return (
    <AdminLayout
      topbarTitle="Staff & Access"
      topbarSub="Directory and account administration"
      searchPlaceholder="Search staff, users or employee IDs…"
      searchShortcut="⌘ K"
    >
      <TeachersInner />
    </AdminLayout>
  )
}
