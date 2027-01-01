import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import AdminLayout from '../../layouts/AdminLayout'
import { useAdminShell } from './adminShellContext'
import './styles/students.css'

const PAGE_SIZE = 8
const PROTOTYPE_TODAY = '2026-11-17'

interface StudentRecord {
  id: string
  firstName: string
  middleName: string
  lastName: string
  dob: string
  gender: 'Male' | 'Female' | ''
  photo: string | null
  grade: string
  className: string
  admissionDate: string
  status: 'Active' | 'Pending' | 'Inactive'
  guardian: string
  relationship: string
  phone: string
  email: string
  altPhone: string
  address: string
  emergency: string
  medical: string
  dateAdded: string
}

const INITIAL_STUDENTS: StudentRecord[] = [
  { id: 'UB-2026-0891', firstName: 'Bandile', middleName: '', lastName: 'Mthembu', dob: '2012-05-18', gender: 'Male', photo: null, grade: 'Grade 8', className: '8A', admissionDate: '2026-11-12', status: 'Active', guardian: 'Thandi Mthembu', relationship: 'Mother', phone: '+27 82 345 6789', email: 'thandi.mthembu@example.co.za', altPhone: '082 341 9900', address: '14 Mphatheleni Street, Polokwane, Limpopo', emergency: 'Joel Mthembu · 083 221 7788', medical: '', dateAdded: '2026-11-12' },
  { id: 'UB-2026-0892', firstName: 'Lerato', middleName: '', lastName: 'Mashaba', dob: '2011-08-02', gender: 'Female', photo: null, grade: 'Grade 9', className: '9B', admissionDate: '2026-11-10', status: 'Active', guardian: 'Sarah Mashaba', relationship: 'Mother', phone: '+27 83 221 4567', email: 's.mashaba@example.co.za', altPhone: '', address: '22 Tzaneen Road, Polokwane, Limpopo', emergency: 'Peter Mashaba · 082 778 1122', medical: 'Asthma · inhaler in class bag', dateAdded: '2026-11-10' },
  { id: 'UB-2026-0893', firstName: 'Sipho', middleName: '', lastName: 'Ndlovu', dob: '2012-03-14', gender: 'Male', photo: null, grade: 'Grade 8', className: '8A', admissionDate: '2026-11-08', status: 'Pending', guardian: 'Joel Ndlovu', relationship: 'Father', phone: '+27 71 908 1122', email: '', altPhone: '071 908 1123', address: '7 Makhado Crescent, Thohoyandou, Limpopo', emergency: 'Joel Ndlovu · 071 908 1122', medical: '', dateAdded: '2026-11-08' },
  { id: 'UB-2026-0894', firstName: 'Thandiwe', middleName: 'Grace', lastName: 'Baloyi', dob: '2010-11-27', gender: 'Female', photo: null, grade: 'Grade 10', className: '10A', admissionDate: '2026-11-05', status: 'Active', guardian: 'Grace Baloyi', relationship: 'Grandmother', phone: '+27 84 555 0134', email: 'grace.baloyi@example.co.za', altPhone: '', address: '31 Vhembe Close, Louis Trichardt, Limpopo', emergency: 'Grace Baloyi · 084 555 0134', medical: '', dateAdded: '2026-11-05' },
  { id: 'UB-2026-0895', firstName: 'Mpho', middleName: '', lastName: 'Ramukumba', dob: '2009-07-19', gender: 'Male', photo: null, grade: 'Grade 11', className: '11B', admissionDate: '2026-10-28', status: 'Active', guardian: 'Joseph Ramukumba', relationship: 'Father', phone: '+27 82 771 3390', email: 'j.ramukumba@example.co.za', altPhone: '082 771 3391', address: '18 Sekhukhune Drive, Burgersfort, Limpopo', emergency: 'Joseph Ramukumba · 082 771 3390', medical: '', dateAdded: '2026-10-28' },
  { id: 'UB-2026-0896', firstName: 'Nomsa', middleName: '', lastName: 'Chauke', dob: '2008-09-05', gender: 'Female', photo: null, grade: 'Grade 12', className: '12A', admissionDate: '2026-10-21', status: 'Active', guardian: 'Elizabeth Chauke', relationship: 'Mother', phone: '+27 83 442 9018', email: 'elizabeth.chauke@example.co.za', altPhone: '', address: '45 Waterberg Street, Lephalale, Limpopo', emergency: 'Elizabeth Chauke · 083 442 9018', medical: '', dateAdded: '2026-10-21' },
  { id: 'UB-2026-0897', firstName: 'Kgabo', middleName: '', lastName: 'Mokoena', dob: '2011-01-30', gender: 'Male', photo: null, grade: 'Grade 9', className: '9A', admissionDate: '2026-10-15', status: 'Pending', guardian: 'Refilwe Mokoena', relationship: 'Mother', phone: '+27 76 118 2245', email: '', altPhone: '', address: '9 Capricorn Way, Polokwane, Limpopo', emergency: 'Refilwe Mokoena · 076 118 2245', medical: '', dateAdded: '2026-10-15' },
  { id: 'UB-2026-0898', firstName: 'Ayanda', middleName: '', lastName: 'Dlamini', dob: '2010-04-12', gender: 'Female', photo: null, grade: 'Grade 10', className: '10B', admissionDate: '2026-10-02', status: 'Active', guardian: 'Busisiwe Dlamini', relationship: 'Mother', phone: '+27 82 333 7781', email: 'busi.dlamini@example.co.za', altPhone: '082 333 7782', address: '12 Mopane Lane, Tzaneen, Limpopo', emergency: 'Busisiwe Dlamini · 082 333 7781', medical: '', dateAdded: '2026-10-02' },
  { id: 'UB-2026-0899', firstName: 'Tshifhiwa', middleName: '', lastName: 'Mudau', dob: '2009-12-03', gender: 'Female', photo: null, grade: 'Grade 11', className: '11A', admissionDate: '2026-09-24', status: 'Active', guardian: 'Tshilidzi Mudau', relationship: 'Father', phone: '+27 71 662 4409', email: 't.mudau@example.co.za', altPhone: '', address: '26 Makhado Street, Thohoyandou, Limpopo', emergency: 'Tshilidzi Mudau · 071 662 4409', medical: '', dateAdded: '2026-09-24' },
  { id: 'UB-2026-0900', firstName: 'Thuso', middleName: '', lastName: 'Mabaso', dob: '2012-06-21', gender: 'Male', photo: null, grade: 'Grade 8', className: '8B', admissionDate: '2026-09-12', status: 'Inactive', guardian: 'Nosipho Mabaso', relationship: 'Mother', phone: '+27 84 900 2311', email: '', altPhone: '', address: '3 Newtown Road, Polokwane, Limpopo', emergency: 'Nosipho Mabaso · 084 900 2311', medical: '', dateAdded: '2026-09-12' },
  { id: 'UB-2026-0901', firstName: 'Zanele', middleName: '', lastName: 'Nkuna', dob: '2008-02-16', gender: 'Female', photo: null, grade: 'Grade 12', className: '12B', admissionDate: '2026-08-30', status: 'Active', guardian: 'Samuel Nkuna', relationship: 'Father', phone: '+27 83 120 5543', email: 'samuel.nkuna@example.co.za', altPhone: '083 120 5544', address: '51 Linyanti Drive, Makhado, Limpopo', emergency: 'Samuel Nkuna · 083 120 5543', medical: '', dateAdded: '2026-08-30' },
  { id: 'UB-2026-0902', firstName: 'Vhahangwele', middleName: '', lastName: 'Sigama', dob: '2011-10-09', gender: 'Male', photo: null, grade: 'Grade 9', className: '9A', admissionDate: '2026-08-18', status: 'Active', guardian: 'Mavis Sigama', relationship: 'Mother', phone: '+27 76 509 8832', email: '', altPhone: '', address: '8 Tshifudi Road, Thohoyandou, Limpopo', emergency: 'Mavis Sigama · 076 509 8832', medical: '', dateAdded: '2026-08-18' },
  { id: 'UB-2026-0903', firstName: 'Refilwe', middleName: '', lastName: 'Sekhonyana', dob: '2010-03-25', gender: 'Female', photo: null, grade: 'Grade 10', className: '10A', admissionDate: '2026-08-05', status: 'Pending', guardian: 'Daniel Sekhonyana', relationship: 'Father', phone: '+27 82 615 7720', email: 'd.sekhonyana@example.co.za', altPhone: '', address: '17 Nebo Street, Sekhukhune, Limpopo', emergency: 'Daniel Sekhonyana · 082 615 7720', medical: '', dateAdded: '2026-08-05' },
  { id: 'UB-2026-0904', firstName: 'Sanele', middleName: '', lastName: 'Shabangu', dob: '2009-05-11', gender: 'Male', photo: null, grade: 'Grade 11', className: '11B', admissionDate: '2026-07-22', status: 'Active', guardian: 'Thandeka Shabangu', relationship: 'Mother', phone: '+27 84 207 6691', email: 'thandeka.s@example.co.za', altPhone: '084 207 6692', address: '29 Baobab Avenue, Tzaneen, Limpopo', emergency: 'Thandeka Shabangu · 084 207 6691', medical: '', dateAdded: '2026-07-22' },
  { id: 'UB-2026-0905', firstName: 'Ndivhuho', middleName: '', lastName: 'Ligege', dob: '2008-11-08', gender: 'Male', photo: null, grade: 'Grade 12', className: '12A', admissionDate: '2026-07-10', status: 'Active', guardian: 'Rendani Ligege', relationship: 'Mother', phone: '+27 71 330 8812', email: 'rendani.ligege@example.co.za', altPhone: '', address: '4 Vondo Crescent, Thohoyandou, Limpopo', emergency: 'Rendani Ligege · 071 330 8812', medical: '', dateAdded: '2026-07-10' },
  { id: 'UB-2026-0906', firstName: 'Keabetswe', middleName: '', lastName: 'Molepo', dob: '2012-01-14', gender: 'Female', photo: null, grade: 'Grade 8', className: '8A', admissionDate: '2026-06-27', status: 'Inactive', guardian: 'Isaac Molepo', relationship: 'Father', phone: '+27 83 770 2256', email: '', altPhone: '', address: '62 Lephalale Road, Lephalale, Limpopo', emergency: 'Isaac Molepo · 083 770 2256', medical: '', dateAdded: '2026-06-27' },
  { id: 'UB-2026-0907', firstName: 'Mihlali', middleName: '', lastName: 'Sobane', dob: '2011-07-30', gender: 'Female', photo: null, grade: 'Grade 9', className: '9B', admissionDate: '2026-06-14', status: 'Active', guardian: 'Nonhlanhla Sobane', relationship: 'Mother', phone: '+27 82 990 4478', email: 'n.sobane@example.co.za', altPhone: '', address: '11 Mopane Street, Polokwane, Limpopo', emergency: 'Nonhlanhla Sobane · 082 990 4478', medical: '', dateAdded: '2026-06-14' },
  { id: 'UB-2026-0908', firstName: 'Lethabo', middleName: '', lastName: 'Phasha', dob: '2010-09-17', gender: 'Male', photo: null, grade: 'Grade 10', className: '10B', admissionDate: '2026-05-30', status: 'Active', guardian: 'Anna Phasha', relationship: 'Grandmother', phone: '+27 76 401 9983', email: '', altPhone: '076 401 9984', address: '38 Mohlaweng Street, Burgersfort, Limpopo', emergency: 'Anna Phasha · 076 401 9983', medical: '', dateAdded: '2026-05-30' },
]

const GRADES = ['Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12']
const CLASS_OPTIONS = ['8A', '8B', '9A', '9B', '10A', '10B', '11A', '11B', '12A', '12B']
const RELATIONSHIPS = ['Mother', 'Father', 'Grandmother', 'Grandfather', 'Guardian', 'Other']
const SAMPLE_SUBJECTS = ['English Home Language', 'Mathematics', 'Physical Sciences', 'Life Sciences', 'History', 'isiZulu / Sepedi']

function fullName(s: StudentRecord) {
  return [s.firstName, s.middleName, s.lastName].filter(Boolean).join(' ')
}
function fmtDate(iso: string) {
  if (!iso) return '—'
  const d = new Date(`${iso}T00:00:00`)
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString('en-ZA', { day: '2-digit', month: 'short', year: 'numeric' })
}
function getInitials(s: StudentRecord) {
  return ((s.firstName || '').charAt(0) + (s.lastName || '').charAt(0)).toUpperCase()
}
function avatarColour(id: string): [string, string] {
  const colours: [string, string][] = [
    ['#1e3a5f', '#adc8f5'],
    ['#004319', '#7ffc97'],
    ['rgba(254,166,25,0.20)', '#ffb95f'],
    ['#362463', '#d0bcff'],
    ['#00382d', '#6ff7d9'],
    ['#93000a', '#ffdad6'],
  ]
  let sum = 0
  for (const ch of id) sum += ch.charCodeAt(0)
  return colours[sum % colours.length]
}
function validPhone(v: string) {
  const d = v.replace(/\D/g, '')
  return (d.length === 10 && d.startsWith('0')) || (d.length === 11 && d.startsWith('27'))
}
function csvCell(v: unknown) {
  const s = String(v ?? '')
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}
function downloadFile(filename: string, content: string, type = 'text/csv;charset=utf-8;') {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
function parseCSV(text: string): string[][] {
  const clean = text.replace(/^\uFEFF/, '')
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false
  for (let i = 0; i < clean.length; i++) {
    const c = clean[i]
    if (quoted) {
      if (c === '"') {
        if (clean[i + 1] === '"') { cell += '"'; i++ }
        else quoted = false
      } else cell += c
    } else if (c === '"') quoted = true
    else if (c === ',') { row.push(cell); cell = '' }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = '' }
    else if (c !== '\r') cell += c
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row) }
  return rows.map((r) => r.map((c) => c.trim())).filter((r) => r.some((c) => c !== ''))
}

function makeNextId(list: StudentRecord[]) {
  let max = 0
  list.forEach((s) => {
    const n = parseInt(s.id.split('-').pop() || '', 10)
    if (!Number.isNaN(n) && n > max) max = n
  })
  return `UB-2026-${String(max + 1).padStart(4, '0')}`
}

const EMPTY_FORM: StudentRecord = {
  id: '',
  firstName: '',
  middleName: '',
  lastName: '',
  dob: '',
  gender: '',
  photo: null,
  grade: '',
  className: '',
  admissionDate: '',
  status: 'Active',
  guardian: '',
  relationship: '',
  phone: '',
  email: '',
  altPhone: '',
  address: '',
  emergency: '',
  medical: '',
  dateAdded: '',
}

function StudentsInner({
  students,
  setStudents,
  formOpen,
  setFormOpen,
  editingId,
  setEditingId,
}: {
  students: StudentRecord[]
  setStudents: React.Dispatch<React.SetStateAction<StudentRecord[]>>
  formOpen: boolean
  setFormOpen: (v: boolean) => void
  editingId: string | null
  setEditingId: (v: string | null) => void
}) {
  const { globalQuery, setGlobalQuery, showToast, setPendingCount } = useAdminShell()
  const [searchParams, setSearchParams] = useSearchParams()
  const fileRef = useRef<HTMLInputElement>(null)
  const csvRef = useRef<HTMLInputElement>(null)

  const [searchInput, setSearchInput] = useState('')
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Pending' | 'Inactive'>('All')
  const [gradeFilter, setGradeFilter] = useState('all')
  const [classFilter, setClassFilter] = useState('all')
  const [genderFilter, setGenderFilter] = useState('all')
  const [sortField, setSortField] = useState<'name' | 'dateAdded'>('dateAdded')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [currentPage, setCurrentPage] = useState(1)

  const [profileId, setProfileId] = useState<string | null>(null)
  const [drawerTab, setDrawerTab] = useState<'overview' | 'attendance' | 'marks' | 'guardian'>('overview')
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [importOpen, setImportOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [exportScope, setExportScope] = useState<'all' | 'filtered'>('all')
  const [dragover, setDragover] = useState(false)

  const [form, setForm] = useState<StudentRecord>(EMPTY_FORM)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const [importRows, setImportRows] = useState<StudentRecord[]>([])
  const [importErrors, setImportErrors] = useState<Array<{ line: number; msg: string }>>([])
  const [importDone, setImportDone] = useState<{ added: number; skipped: number } | null>(null)

  useEffect(() => {
    setSearchInput(globalQuery)
    setCurrentPage(1)
  }, [globalQuery])

  useEffect(() => {
    if (searchParams.get('admit') === '1') {
      openForm(null)
      setSearchParams({}, { replace: true })
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  const stats = useMemo(() => {
    const active = students.filter((s) => s.status === 'Active').length
    const pending = students.filter((s) => s.status === 'Pending').length
    const inactive = students.filter((s) => s.status === 'Inactive').length
    const cutoff = new Date(`${PROTOTYPE_TODAY}T00:00:00`)
    cutoff.setDate(cutoff.getDate() - 30)
    const todayEnd = new Date(`${PROTOTYPE_TODAY}T23:59:59`)
    const recent = students.filter((s) => {
      const d = new Date(`${s.dateAdded}T00:00:00`)
      return !Number.isNaN(d.getTime()) && d >= cutoff && d <= todayEnd
    }).length
    return { total: students.length, active, pending, inactive, recent }
  }, [students])

  useEffect(() => {
    setPendingCount(stats.pending)
  }, [stats.pending, setPendingCount])

  const classOptions = useMemo(() => {
    return Array.from(new Set(students.map((s) => s.className))).sort((a, b) => {
      const an = parseInt(a, 10) || 0
      const bn = parseInt(b, 10) || 0
      return an - bn || a.localeCompare(b)
    })
  }, [students])

  const filtered = useMemo(() => {
    const q = searchInput.trim().toLowerCase()
    const list = students.filter((s) => {
      const matchQ = !q || fullName(s).toLowerCase().includes(q) || s.id.toLowerCase().includes(q)
      return matchQ
        && (gradeFilter === 'all' || s.grade === gradeFilter)
        && (classFilter === 'all' || s.className === classFilter)
        && (genderFilter === 'all' || s.gender === genderFilter)
        && (statusFilter === 'All' || s.status === statusFilter)
    })
    list.sort((a, b) => {
      let r = sortField === 'name'
        ? fullName(a).localeCompare(fullName(b))
        : a.dateAdded.localeCompare(b.dateAdded)
      if (r === 0) r = a.id.localeCompare(b.id)
      return sortDir === 'asc' ? r : -r
    })
    return list
  }, [students, searchInput, gradeFilter, classFilter, genderFilter, statusFilter, sortField, sortDir])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const profileStudent = profileId ? students.find((s) => s.id === profileId) ?? null : null
  const deleteStudentObj = deleteId ? students.find((s) => s.id === deleteId) ?? null : null

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFormOpen(false)
        setDeleteId(null)
        setImportOpen(false)
        setExportOpen(false)
        setProfileId(null)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [setFormOpen])

  function openForm(id: string | null) {
    setErrors({})
    setEditingId(id)
    const s = id ? students.find((x) => x.id === id) : null
    setForm(s ? { ...s } : { ...EMPTY_FORM, id: makeNextId(students) })
    setFormOpen(true)
  }

  function handleSortCol(field: 'name' | 'dateAdded') {
    if (sortField === field) {
      setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'))
    } else {
      setSortField(field)
      setSortDir('desc')
    }
  }

  function clearFilters() {
    setSearchInput('')
    setGlobalQuery('')
    setGradeFilter('all')
    setClassFilter('all')
    setGenderFilter('all')
    setStatusFilter('All')
    setSortField('dateAdded')
    setSortDir('desc')
    setCurrentPage(1)
    showToast('All filters and sorting have been reset.')
  }

  function handlePhoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      showToast('Please choose an image file.', true)
      return
    }
    const reader = new FileReader()
    reader.onload = () => setForm((prev) => ({ ...prev, photo: String(reader.result) }))
    reader.readAsDataURL(file)
  }

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault()
    const nextErrs: Record<string, string> = {}
    const required: Array<[keyof StudentRecord, string]> = [
      ['firstName', 'First name'],
      ['lastName', 'Surname'],
      ['dob', 'Date of birth'],
      ['gender', 'Gender'],
      ['grade', 'Grade'],
      ['className', 'Class'],
      ['admissionDate', 'Admission date'],
      ['status', 'Enrollment status'],
      ['guardian', 'Guardian full name'],
      ['relationship', 'Relationship'],
      ['phone', 'Phone number'],
      ['emergency', 'Emergency contact'],
    ]
    required.forEach(([key, label]) => {
      if (!String(form[key] ?? '').trim()) nextErrs[key] = `${label} is required.`
    })
    if (form.email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) {
      nextErrs.email = 'Enter a valid email address.'
    }
    if (form.phone.trim() && !validPhone(form.phone.trim())) {
      nextErrs.phone = 'Use a South African number, e.g. +27 82 345 6789.'
    }
    if (form.altPhone.trim() && !validPhone(form.altPhone.trim())) {
      nextErrs.altPhone = 'Enter a valid alternative contact number.'
    }
    if (form.dob && form.admissionDate && form.dob > form.admissionDate) {
      nextErrs.dob = 'Date of birth cannot be after admission date.'
    }
    setErrors(nextErrs)
    const count = Object.keys(nextErrs).length
    if (count > 0) {
      showToast(`Please correct ${count} invalid field${count === 1 ? '' : 's'}.`, true)
      return
    }
    const clean: StudentRecord = {
      ...form,
      firstName: form.firstName.trim(),
      middleName: form.middleName.trim(),
      lastName: form.lastName.trim(),
      guardian: form.guardian.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      altPhone: form.altPhone.trim(),
      address: form.address.trim(),
      emergency: form.emergency.trim(),
      medical: form.medical.trim(),
    }
    if (editingId) {
      setStudents((prev) => prev.map((s) => (s.id === editingId ? { ...s, ...clean } : s)))
      showToast(`${fullName(clean)} updated successfully.`)
    } else {
      const created: StudentRecord = { ...clean, id: makeNextId(students), dateAdded: clean.admissionDate }
      setStudents((prev) => [created, ...prev])
      showToast(`${fullName(created)} added successfully.`)
    }
    setFormOpen(false)
    setCurrentPage(1)
  }

  function confirmDelete() {
    if (!deleteId) return
    const s = students.find((x) => x.id === deleteId)
    setStudents((prev) => prev.filter((x) => x.id !== deleteId))
    if (s) showToast(`${fullName(s)} removed from the register.`, true)
    if (profileId === deleteId) setProfileId(null)
    setDeleteId(null)
  }

  function exportCSV() {
    const list = exportScope === 'filtered'
      ? filtered
      : students.slice().sort((a, b) => b.dateAdded.localeCompare(a.dateAdded))
    if (!list.length) {
      showToast('No students available to export.', true)
      return
    }
    const headers = ['Student ID', 'First Name', 'Middle Name', 'Surname', 'Date of Birth', 'Gender', 'Grade', 'Class', 'Admission Date', 'Date Added', 'Enrollment Status', 'Guardian', 'Relationship', 'Phone', 'Email', 'Alternative Contact', 'Residential Address', 'Emergency Contact', 'Medical Notes']
    const lines = [headers.map(csvCell).join(',')]
    list.forEach((s) => {
      lines.push([s.id, s.firstName, s.middleName, s.lastName, s.dob, s.gender, s.grade, s.className, s.admissionDate, s.dateAdded, s.status, s.guardian, s.relationship, s.phone, s.email, s.altPhone, s.address, s.emergency, s.medical].map(csvCell).join(','))
    })
    downloadFile(`ubuntufy-students-${exportScope === 'filtered' ? 'filtered-' : 'all-'}${PROTOTYPE_TODAY}.csv`, lines.join('\r\n'))
    setExportOpen(false)
    showToast(`${exportScope === 'filtered' ? `${list.length} filtered` : `${list.length} total`} student records exported to CSV.`)
  }

  function downloadSampleCSV() {
    const headers = ['studentId', 'firstName', 'middleName', 'surname', 'dob', 'gender', 'grade', 'class', 'admissionDate', 'status', 'guardian', 'relationship', 'phone', 'email', 'altPhone', 'address', 'emergency', 'medical']
    const rows = [
      ['', 'Lindiwe', 'Rose', 'Mahlangu', '2011-02-14', 'Female', 'Grade 9', '9A', '2026-11-14', 'Pending', 'Elsie Mahlangu', 'Mother', '+27 82 111 2233', 'elsie@example.co.za', '', '12 Stanford Road, Polokwane', 'Elsie Mahlangu · 082 111 2233', ''],
      ['', 'Tendai', '', 'Chirwa', '2009-06-08', 'Male', 'Grade 11', '11A', '2026-10-30', 'Active', 'Ruth Chirwa', 'Mother', '082 444 5566', '', '', '8 Makhado Street, Thohoyandou', 'Ruth Chirwa · 082 444 5566', ''],
      ['', 'Refilwe', '', 'Ndlovu', '2012-09-21', 'Female', 'Grade 8', '8B', '2026-11-01', 'Active', 'Joseph Ndlovu', 'Father', '+27 71 222 3344', '', '', '21 Vhembe Road, Makhado', 'Joseph Ndlovu · 071 222 3344', 'Peanut allergy'],
    ]
    downloadFile('ubuntufy-sample-students.csv', [headers, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n'))
    showToast('Sample CSV downloaded.')
  }

  function readCsvFile(file: File) {
    setImportDone(null)
    if (!/\.csv$/i.test(file.name) && file.type !== 'text/csv') {
      setImportRows([])
      setImportErrors([{ line: 1, msg: 'Invalid file type. Please upload a .csv file.' }])
      showToast('Only .csv files are supported.', true)
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const rows = parseCSV(String(reader.result))
      const valid: StudentRecord[] = []
      const errs: Array<{ line: number; msg: string }> = []
      if (rows.length < 2) {
        errs.push({ line: 1, msg: 'The CSV file has no data rows. Include a header row and at least one student record.' })
      } else {
        const key = (h: string) => h.toLowerCase().replace(/[^a-z]/g, '')
        const headers = rows[0].map(key)
        const reqH = ['firstname', 'surname', 'gender', 'grade', 'class', 'admissiondate', 'status', 'guardian', 'phone']
        const missing = reqH.filter((h) => !headers.includes(h))
        if (missing.length) {
          errs.push({ line: 1, msg: `Missing required columns: ${missing.join(', ')}. Download the sample CSV for the expected format.` })
        } else {
          const val = (r: string[], name: string) => {
            const j = headers.indexOf(key(name))
            return j >= 0 ? (r[j] || '').trim() : ''
          }
          rows.slice(1).forEach((r, i) => {
            const line = i + 2
            const rErrs: string[] = []
            const firstName = val(r, 'firstName')
            const surname = val(r, 'surname')
            const gender = val(r, 'gender')
            const grade = val(r, 'grade')
            const cls = val(r, 'class')
            const admission = val(r, 'admissionDate')
            const status = val(r, 'status')
            const guardian = val(r, 'guardian')
            const phone = val(r, 'phone')
            const id = val(r, 'studentId')
            const email = val(r, 'email')
            if (!firstName) rErrs.push('missing firstName')
            if (!surname) rErrs.push('missing surname')
            if (!['Male', 'Female'].includes(gender)) rErrs.push('gender must be Male or Female')
            if (!/^Grade (8|9|10|11|12)$/.test(grade)) rErrs.push('invalid grade')
            if (!/^(8|9|10|11|12)[A-C]$/.test(cls)) rErrs.push('invalid class')
            if (!/^\d{4}-\d{2}-\d{2}$/.test(admission) || Number.isNaN(new Date(`${admission}T00:00:00`).getTime())) rErrs.push('invalid admissionDate')
            if (!['Active', 'Pending', 'Inactive'].includes(status)) rErrs.push('status must be Active, Pending or Inactive')
            if (!guardian) rErrs.push('missing guardian')
            if (!validPhone(phone)) rErrs.push('invalid phone')
            if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) rErrs.push('invalid email')
            if (id) {
              if (students.some((s) => s.id.toLowerCase() === id.toLowerCase())) rErrs.push(`duplicate Student ID: ${id}`)
              if (valid.some((s) => s.id.toLowerCase() === id.toLowerCase())) rErrs.push(`duplicate Student ID within file: ${id}`)
            }
            if (rErrs.length) errs.push({ line, msg: rErrs.join('; ') })
            else valid.push({
              id: id || 'AUTO',
              firstName,
              middleName: val(r, 'middleName'),
              lastName: surname,
              dob: val(r, 'dob'),
              gender: gender as 'Male' | 'Female',
              photo: null,
              grade,
              className: cls,
              admissionDate: admission,
              status: status as 'Active' | 'Pending' | 'Inactive',
              guardian,
              relationship: val(r, 'relationship') || 'Guardian',
              phone,
              email,
              altPhone: val(r, 'altPhone'),
              address: val(r, 'address'),
              emergency: val(r, 'emergency') || `${guardian} · ${phone}`,
              medical: val(r, 'medical'),
              dateAdded: admission,
            })
          })
        }
      }
      setImportRows(valid)
      setImportErrors(errs)
      if (errs.length && !valid.length) showToast('CSV validation failed. Review the errors below.', true)
      else if (valid.length) showToast(`${valid.length} valid record(s) ready for review.`)
    }
    reader.readAsText(file)
  }

  function confirmImport() {
    if (!importRows.length) return
    const current = [...students]
    const added = importRows.map((r) => {
      const next = { ...r }
      if (next.id === 'AUTO') next.id = makeNextId(current)
      current.unshift(next)
      return next
    })
    setStudents(current)
    setImportDone({ added: added.length, skipped: importErrors.length })
    setImportRows([])
    setImportErrors([])
    showToast(`${added.length} student record(s) imported successfully.`)
  }

  const sortValue = sortField === 'name'
    ? (sortDir === 'asc' ? 'name-asc' : 'name-desc')
    : (sortDir === 'desc' ? 'date-desc' : 'date-asc')

  const profileSeed = useMemo(() => {
    if (!profileStudent) return 0
    let seed = 0
    for (const ch of profileStudent.id) seed += ch.charCodeAt(0)
    return seed
  }, [profileStudent])

  return (
    <div className="adm-students" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header">
        <div>
          <div className="breadcrumb">
            <Link to="/admin">Dashboard</Link>
            <i className="ti ti-chevron-right" aria-hidden="true" />
            <span>Students</span>
          </div>
          <div className="page-title">Students</div>
          <div className="page-subtitle">Manage student records, guardian contacts, and enrolments across Grades 8–12.</div>
        </div>
        <div className="header-actions">
          <div className="count-chip"><i className="ti ti-users" aria-hidden="true" /><strong>{students.length}</strong> students registered</div>
          <button type="button" className="btn-outline" onClick={() => { setImportRows([]); setImportErrors([]); setImportDone(null); setImportOpen(true) }}>
            <i className="ti ti-file-import" aria-hidden="true" /> Import CSV
          </button>
          <button type="button" className="btn-outline" onClick={() => setExportOpen(true)}>
            <i className="ti ti-download" aria-hidden="true" /> Export Students
          </button>
          <button type="button" className="btn-navy" onClick={() => openForm(null)}>
            <i className="ti ti-user-plus" aria-hidden="true" /> Add Student
          </button>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div>
            <div className="stat-card-top"><div className="stat-icon-wrap blue"><i className="ti ti-users" /></div><span className="mini-badge">Grades 8–12</span></div>
            <div className="stat-lbl">Total Students</div>
            <div className="stat-value">{stats.total}</div>
            <div className="stat-desc">Records in the school register</div>
          </div>
          <div className="stat-sub blue"><i className="ti ti-info-circle" /><span>Live register dataset</span></div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-card-top"><div className="stat-icon-wrap green"><i className="ti ti-user-check" /></div><span className="mini-badge">Enrolled</span></div>
            <div className="stat-lbl">Active Students</div>
            <div className="stat-value" style={{ color: 'var(--green)' }}>{stats.active}</div>
            <div className="stat-desc">Fully registered learners</div>
          </div>
          <div className="stat-sub green"><i className="ti ti-circle-check" /><span>Currently in good standing</span></div>
        </div>
        <div className="stat-card priority">
          <div>
            <div className="stat-card-top"><div className="stat-icon-wrap amber"><i className="ti ti-clock" /></div><span className="mini-badge amber">Review</span></div>
            <div className="stat-lbl amber">Pending Admissions</div>
            <div className="stat-value" style={{ color: 'var(--amber-soft)' }}>{stats.pending}</div>
            <div className="stat-desc">Awaiting documentation</div>
          </div>
          <div className="stat-sub amber"><i className="ti ti-alert-triangle" /><span>Action required by admin</span></div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-card-top"><div className="stat-icon-wrap red"><i className="ti ti-user-off" /></div><span className="mini-badge red">Archived</span></div>
            <div className="stat-lbl">Inactive Students</div>
            <div className="stat-value" style={{ color: 'var(--red)' }}>{stats.inactive}</div>
            <div className="stat-desc">Not currently enrolled</div>
          </div>
          <div className="stat-sub red"><i className="ti ti-archive" /><span>Retained for records</span></div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-card-top"><div className="stat-icon-wrap teal"><i className="ti ti-calendar-plus" /></div><span className="mini-badge">Last 30 days</span></div>
            <div className="stat-lbl">Recently Registered</div>
            <div className="stat-value" style={{ color: 'var(--teal)' }}>{stats.recent}</div>
            <div className="stat-desc">New records added this term</div>
          </div>
          <div className="stat-sub teal"><i className="ti ti-trending-up" /><span>Since 18 Oct 2026</span></div>
        </div>
      </div>

      <div className="section-head">
        <div>
          <div className="section-title">Student Records</div>
          <div className="section-subtitle">Search, filter and manage all learner profiles and guardian information</div>
        </div>
      </div>

      <div className="table-card">
        <div className="filter-bar">
          <div className="filter-pills-wrap">
            {([
              ['All', 'All Students', stats.total, '', ''],
              ['Active', 'Active', stats.active, 'ti-circle-check', 'var(--green)'],
              ['Pending', 'Pending', stats.pending, 'ti-clock', 'var(--amber-soft)'],
              ['Inactive', 'Inactive', stats.inactive, 'ti-user-off', 'var(--red)'],
            ] as const).map(([key, label, count, icon, color]) => (
              <button
                key={key}
                type="button"
                className={`pill${statusFilter === key ? ' active' : ''}`}
                onClick={() => { setStatusFilter(key); setCurrentPage(1) }}
              >
                {icon && <i className={`ti ${icon}`} style={{ color: statusFilter === key ? 'inherit' : color }} />}
                {label} <span className="count-badge">{count}</span>
              </button>
            ))}
          </div>
          <div className="filter-controls">
            <div className="table-input-search">
              <i className="ti ti-search" aria-hidden="true" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => { setSearchInput(e.target.value); setCurrentPage(1) }}
                placeholder="Search name or student ID..."
              />
            </div>
            <select className="filter-select" value={gradeFilter} onChange={(e) => { setGradeFilter(e.target.value); setCurrentPage(1) }}>
              <option value="all">All Grades</option>
              {GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
            <select className="filter-select" value={classFilter} onChange={(e) => { setClassFilter(e.target.value); setCurrentPage(1) }}>
              <option value="all">All Classes</option>
              {classOptions.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select className="filter-select" value={genderFilter} onChange={(e) => { setGenderFilter(e.target.value); setCurrentPage(1) }}>
              <option value="all">All Genders</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
            <select
              className="filter-select"
              value={sortValue}
              onChange={(e) => {
                const [f, d] = e.target.value.split('-')
                setSortField(f === 'name' ? 'name' : 'dateAdded')
                setSortDir(d === 'asc' ? 'asc' : 'desc')
              }}
            >
              <option value="date-desc">Newest first</option>
              <option value="date-asc">Oldest first</option>
              <option value="name-asc">Name A–Z</option>
              <option value="name-desc">Name Z–A</option>
            </select>
            <button type="button" className="btn-clear" onClick={clearFilters}>
              <i className="ti ti-eraser" aria-hidden="true" /> Clear
            </button>
          </div>
        </div>
        <div className="responsive-table-wrap">
          <table className="student-table">
            <thead>
              <tr>
                <th className={`sortable${sortField === 'name' ? ' sorted' : ''}`} onClick={() => handleSortCol('name')}>
                  Student <span className="sort-icon">{sortField === 'name' ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}</span>
                </th>
                <th>Student ID</th>
                <th>Grade</th>
                <th>Class</th>
                <th>Gender</th>
                <th>Guardian</th>
                <th>Contact</th>
                <th>Status</th>
                <th className={`sortable${sortField === 'dateAdded' ? ' sorted' : ''}`} onClick={() => handleSortCol('dateAdded')}>
                  Date Added <span className="sort-icon">{sortField === 'dateAdded' ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}</span>
                </th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr>
                  <td colSpan={10}>
                    <div className="empty-state">
                      <div className="empty-state-icon"><i className="ti ti-users-off" /></div>
                      <h3>No students registered</h3>
                      <p>The student register is empty. Add a student manually or import a CSV file to get started.</p>
                      <button type="button" className="btn-navy" onClick={() => openForm(null)}><i className="ti ti-user-plus" /> Add Student</button>
                    </div>
                  </td>
                </tr>
              ) : pageRows.length === 0 ? (
                <tr>
                  <td colSpan={10}>
                    <div className="empty-state">
                      <div className="empty-state-icon"><i className="ti ti-search-off" /></div>
                      <h3>No search results</h3>
                      <p>No student records match the current search and filter criteria. Try different values or clear all filters.</p>
                      <button type="button" className="btn-outline" onClick={clearFilters}><i className="ti ti-eraser" /> Clear all filters</button>
                    </div>
                  </td>
                </tr>
              ) : pageRows.map((s) => {
                const [bg, fg] = avatarColour(s.id)
                const stCls = s.status === 'Active' ? 'active' : s.status === 'Pending' ? 'pending' : 'inactive'
                const stIcon = s.status === 'Active' ? 'ti-circle-check' : s.status === 'Pending' ? 'ti-clock' : 'ti-user-off'
                return (
                  <tr key={s.id} onClick={() => { setProfileId(s.id); setDrawerTab('overview') }}>
                    <td>
                      <div className="student-cell">
                        {s.photo
                          ? <img className="stu-avatar" src={s.photo} alt="" />
                          : <div className="stu-avatar" style={{ background: bg, color: fg }}>{getInitials(s)}</div>}
                        <div className="stu-info">
                          <span className="stu-name">{fullName(s)}</span>
                          <span className="stu-meta">{s.dob ? `DOB ${fmtDate(s.dob)}` : 'No DOB'}</span>
                        </div>
                      </div>
                    </td>
                    <td><span className="id-chip">{s.id}</span></td>
                    <td><span className="grade-badge">{s.grade}</span></td>
                    <td><span className="class-badge">{s.className}</span></td>
                    <td><span className="gender-txt">{s.gender}</span></td>
                    <td>
                      <div className="guardian-cell">
                        <span className="guardian-name">{s.guardian}</span>
                        <span className="guardian-phone">{s.relationship}</span>
                      </div>
                    </td>
                    <td>
                      <div className="guardian-cell">
                        <span className="guardian-phone" style={{ marginTop: 0, color: 'var(--muted)' }}>{s.phone}</span>
                      </div>
                    </td>
                    <td><span className={`status-pill ${stCls}`}><i className={`ti ${stIcon}`} />{s.status}</span></td>
                    <td><span className="date-txt">{fmtDate(s.dateAdded)}</span></td>
                    <td>
                      <div className="action-btns" onClick={(e) => e.stopPropagation()}>
                        <button type="button" className="act-btn" title="View student details" onClick={() => { setProfileId(s.id); setDrawerTab('overview') }}>
                          <i className="ti ti-eye" />
                        </button>
                        <button type="button" className="act-btn" title="Edit student" onClick={() => openForm(s.id)}>
                          <i className="ti ti-pencil" />
                        </button>
                        <button type="button" className="act-btn danger" title="Delete student" onClick={() => setDeleteId(s.id)}>
                          <i className="ti ti-trash" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div className="table-footer">
          <span className="page-info">
            {filtered.length === 0
              ? 'No matching students found'
              : `Showing ${(safePage - 1) * PAGE_SIZE + 1} to ${Math.min(safePage * PAGE_SIZE, filtered.length)} of ${filtered.length} matching students · ${students.length} total records`}
          </span>
          <div className="page-btns">
            <button type="button" className="page-btn" disabled={safePage === 1} onClick={() => setCurrentPage(safePage - 1)}>
              <i className="ti ti-chevron-left" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button key={p} type="button" className={`page-btn${p === safePage ? ' active' : ''}`} onClick={() => setCurrentPage(p)}>
                {p}
              </button>
            ))}
            <button type="button" className="page-btn" disabled={safePage === totalPages} onClick={() => setCurrentPage(safePage + 1)}>
              <i className="ti ti-chevron-right" />
            </button>
          </div>
        </div>
      </div>

      {/* Student Profile Drawer */}
      <div className={`drawer-overlay${profileStudent ? ' open' : ''}`} onClick={() => setProfileId(null)}>
        {profileStudent && (
          <div className="drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-hero">
              <button type="button" className="drawer-close" onClick={() => setProfileId(null)} aria-label="Close profile">
                <i className="ti ti-x" />
              </button>
              <div
                className="drawer-av"
                style={profileStudent.photo
                  ? { backgroundImage: `url("${profileStudent.photo}")`, backgroundSize: 'cover', backgroundPosition: 'center' }
                  : { background: avatarColour(profileStudent.id)[0], color: avatarColour(profileStudent.id)[1] }}
              >
                {!profileStudent.photo && getInitials(profileStudent)}
              </div>
              <div className="drawer-name">{fullName(profileStudent)}</div>
              <div className="drawer-meta-row">
                <span><i className="ti ti-id" /> {profileStudent.id}</span>
                <span><i className="ti ti-school" /> {profileStudent.grade} · {profileStudent.className}</span>
                <span className={`status-pill ${profileStudent.status.toLowerCase()}`}>
                  <i className={`ti ${profileStudent.status === 'Active' ? 'ti-circle-check' : profileStudent.status === 'Pending' ? 'ti-clock' : 'ti-user-off'}`} />
                  {profileStudent.status}
                </span>
              </div>
            </div>
            <div className="tabs">
              {([['overview', 'Overview'], ['attendance', 'Attendance'], ['marks', 'Marks'], ['guardian', 'Guardian details']] as const).map(([key, label]) => (
                <button key={key} type="button" className={`tab${drawerTab === key ? ' active' : ''}`} onClick={() => setDrawerTab(key)}>
                  {label}
                </button>
              ))}
            </div>
            <div className="drawer-body">
              {drawerTab === 'overview' && (
                <div className="tab-panel active">
                  <div>
                    <div className="drawer-section-title">Student Information</div>
                    <div className="drawer-info-grid">
                      <div className="info-block wide"><span className="info-label">Full Name</span><span className="info-val">{fullName(profileStudent)}</span></div>
                      <div className="info-block"><span className="info-label">Date of Birth</span><span className="info-val">{fmtDate(profileStudent.dob)}</span></div>
                      <div className="info-block"><span className="info-label">Gender</span><span className="info-val">{profileStudent.gender || '—'}</span></div>
                      <div className="info-block wide"><span className="info-label">Home Address</span><span className="info-val">{profileStudent.address || '—'}</span></div>
                      <div className="info-block wide"><span className="info-label">Medical / Allergy Notes</span><span className="info-val">{profileStudent.medical || 'None captured'}</span></div>
                    </div>
                  </div>
                  <div>
                    <div className="drawer-section-title">Academic Information</div>
                    <div className="drawer-info-grid">
                      <div className="info-block"><span className="info-label">Student ID</span><span className="info-val">{profileStudent.id}</span></div>
                      <div className="info-block"><span className="info-label">Grade</span><span className="info-val">{profileStudent.grade}</span></div>
                      <div className="info-block"><span className="info-label">Current Class</span><span className="info-val">{profileStudent.className}</span></div>
                      <div className="info-block"><span className="info-label">Admission Date</span><span className="info-val">{fmtDate(profileStudent.admissionDate)}</span></div>
                    </div>
                  </div>
                  <div>
                    <div className="drawer-section-title">Enrollment</div>
                    <div className="drawer-info-grid">
                      <div className="info-block"><span className="info-label">Enrollment Status</span><span className="info-val">{profileStudent.status}</span></div>
                      <div className="info-block"><span className="info-label">Date Added</span><span className="info-val">{fmtDate(profileStudent.dateAdded)}</span></div>
                    </div>
                  </div>
                </div>
              )}
              {drawerTab === 'attendance' && (
                <div className="tab-panel active">
                  <div>
                    <div className="drawer-section-title">Sample Attendance · Term 4 2026</div>
                    <table className="sample-table">
                      <thead><tr><th>Month</th><th>Present</th><th>Absent</th><th>Late</th><th>Attendance</th></tr></thead>
                      <tbody>
                        {[
                          ['Sep 2026', 86 + (profileSeed % 9), 6 + (profileSeed % 5), 2 + (profileSeed % 4)],
                          ['Oct 2026', 88 + (profileSeed % 9), 5 + (profileSeed % 5), 3 + (profileSeed % 4)],
                          ['Nov 2026', 89 + (profileSeed % 9), 4 + (profileSeed % 5), 2 + (profileSeed % 4)],
                        ].map(([m, p, a, l]) => (
                          <tr key={String(m)}><td>{m}</td><td>{p}</td><td>{a}</td><td>{l}</td><td>{90 + (profileSeed % 8)}%</td></tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="stat-desc">Illustrative sample data for this prototype.</div>
                </div>
              )}
              {drawerTab === 'marks' && (
                <div className="tab-panel active">
                  <div>
                    <div className="drawer-section-title">Sample Marks · Term 4 2026</div>
                    <table className="sample-table">
                      <thead><tr><th>Subject</th><th>Mark</th><th>Grade</th></tr></thead>
                      <tbody>
                        {SAMPLE_SUBJECTS.map((sub, i) => {
                          const mark = 62 + ((profileSeed + i * 7) % 36)
                          return (
                            <tr key={sub}>
                              <td>{sub}</td>
                              <td><span className="mark-bar"><span style={{ width: `${mark}%` }} /></span>{mark}%</td>
                              <td>{mark >= 80 ? 'A' : mark >= 70 ? 'B' : mark >= 60 ? 'C' : 'D'}</td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                  <div className="stat-desc">Illustrative sample data for this prototype.</div>
                </div>
              )}
              {drawerTab === 'guardian' && (
                <div className="tab-panel active">
                  <div>
                    <div className="drawer-section-title">Parent / Guardian Information</div>
                    <div className="drawer-info-grid">
                      <div className="info-block wide"><span className="info-label">Guardian Full Name</span><span className="info-val">{profileStudent.guardian}</span></div>
                      <div className="info-block"><span className="info-label">Relationship</span><span className="info-val">{profileStudent.relationship}</span></div>
                      <div className="info-block"><span className="info-label">Phone Number</span><span className="info-val">{profileStudent.phone}</span></div>
                      <div className="info-block"><span className="info-label">Email Address</span><span className="info-val">{profileStudent.email || 'Not provided'}</span></div>
                      <div className="info-block wide"><span className="info-label">Alternative Contact</span><span className="info-val">{profileStudent.altPhone || 'Not provided'}</span></div>
                    </div>
                  </div>
                  <div>
                    <div className="drawer-section-title">Emergency &amp; Medical</div>
                    <div className="drawer-info-grid">
                      <div className="info-block wide"><span className="info-label">Emergency Contact</span><span className="info-val">{profileStudent.emergency}</span></div>
                      <div className="info-block wide"><span className="info-label">Medical / Allergy Notes</span><span className="info-val">{profileStudent.medical || 'None captured'}</span></div>
                      <div className="info-block wide"><span className="info-label">Residential Address</span><span className="info-val">{profileStudent.address || '—'}</span></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="drawer-actions">
              <button type="button" className="btn-outline" onClick={() => setDeleteId(profileStudent.id)}>
                <i className="ti ti-trash" /> Delete
              </button>
              <button type="button" className="btn-navy" onClick={() => openForm(profileStudent.id)}>
                <i className="ti ti-pencil" /> Edit Student
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Student Modal */}
      <div className={`overlay${formOpen ? ' open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setFormOpen(false) }}>
        <div className="sheet wide">
          <div className="sheet-hd">
            <span className="sheet-title">{editingId ? 'Edit Student' : 'Add Student'}</span>
            <button type="button" className="sheet-close" onClick={() => setFormOpen(false)} aria-label="Close">
              <i className="ti ti-x" />
            </button>
          </div>
          <form onSubmit={handleFormSubmit} noValidate>
            <div className="form-section-title">Personal Details</div>
            <div className="form-grid">
              <div className={`field${errors.firstName ? ' invalid' : ''}`}><label>First Name <span className="req">*</span></label><input type="text" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} placeholder="e.g. Bandile" /><div className="err">{errors.firstName}</div></div>
              <div className="field"><label>Middle Name (optional)</label><input type="text" value={form.middleName} onChange={(e) => setForm({ ...form, middleName: e.target.value })} placeholder="e.g. Jabulani" /></div>
              <div className={`field${errors.lastName ? ' invalid' : ''}`}><label>Surname <span className="req">*</span></label><input type="text" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} placeholder="e.g. Mthembu" /><div className="err">{errors.lastName}</div></div>
              <div className={`field${errors.dob ? ' invalid' : ''}`}><label>Date of Birth <span className="req">*</span></label><input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} /><div className="err">{errors.dob}</div></div>
              <div className={`field${errors.gender ? ' invalid' : ''}`}><label>Gender <span className="req">*</span></label><select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value as StudentRecord['gender'] })}><option value="">Select gender</option><option value="Male">Male</option><option value="Female">Female</option></select><div className="err">{errors.gender}</div></div>
              <div className="field"><label>Student ID</label><input type="text" value={form.id} readOnly /><div className="hint">Automatically generated in this prototype</div></div>
              <div className="field span-3">
                <label>Student Photograph / Avatar (optional)</label>
                <div className="photo-row">
                  <div className="avatar-preview" style={form.photo ? { backgroundImage: `url("${form.photo}")`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}>
                    {!form.photo && '?'}
                  </div>
                  <div className="photo-actions">
                    <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} />
                    <button type="button" className="photo-clear" onClick={() => { if (fileRef.current) fileRef.current.value = ''; setForm({ ...form, photo: null }) }}>Remove photograph</button>
                  </div>
                </div>
              </div>
            </div>

            <div className="form-section-title">Academic Details</div>
            <div className="form-grid">
              <div className={`field${errors.grade ? ' invalid' : ''}`}><label>Grade <span className="req">*</span></label><select value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })}><option value="">Select grade</option>{GRADES.map((g) => <option key={g}>{g}</option>)}</select><div className="err">{errors.grade}</div></div>
              <div className={`field${errors.className ? ' invalid' : ''}`}><label>Class <span className="req">*</span></label><select value={form.className} onChange={(e) => setForm({ ...form, className: e.target.value })}><option value="">Select class</option>{CLASS_OPTIONS.map((c) => <option key={c}>{c}</option>)}</select><div className="err">{errors.className}</div></div>
              <div className={`field${errors.admissionDate ? ' invalid' : ''}`}><label>Admission Date <span className="req">*</span></label><input type="date" value={form.admissionDate} onChange={(e) => setForm({ ...form, admissionDate: e.target.value })} /><div className="err">{errors.admissionDate}</div></div>
              <div className={`field span-3${errors.status ? ' invalid' : ''}`}><label>Enrollment Status <span className="req">*</span></label><select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as StudentRecord['status'] })}><option value="">Select status</option><option value="Active">Active</option><option value="Pending">Pending</option><option value="Inactive">Inactive</option></select><div className="hint">Date Added in the register uses the admission date for new students.</div><div className="err">{errors.status}</div></div>
            </div>

            <div className="form-section-title">Guardian &amp; Contact Information</div>
            <div className="form-grid">
              <div className={`field${errors.guardian ? ' invalid' : ''}`}><label>Guardian Full Name <span className="req">*</span></label><input type="text" value={form.guardian} onChange={(e) => setForm({ ...form, guardian: e.target.value })} placeholder="e.g. Joyce Sithole" /><div className="err">{errors.guardian}</div></div>
              <div className={`field${errors.relationship ? ' invalid' : ''}`}><label>Relationship to Student <span className="req">*</span></label><select value={form.relationship} onChange={(e) => setForm({ ...form, relationship: e.target.value })}><option value="">Select relationship</option>{RELATIONSHIPS.map((r) => <option key={r} value={r}>{r === 'Guardian' ? 'Legal Guardian' : r}</option>)}</select><div className="err">{errors.relationship}</div></div>
              <div className={`field${errors.phone ? ' invalid' : ''}`}><label>Phone Number <span className="req">*</span></label><input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+27 82 345 6789" /><div className="err">{errors.phone}</div></div>
              <div className={`field${errors.email ? ' invalid' : ''}`}><label>Email Address</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="name@example.co.za" /><div className="err">{errors.email}</div></div>
              <div className={`field${errors.altPhone ? ' invalid' : ''}`}><label>Alternative Contact Number</label><input type="tel" value={form.altPhone} onChange={(e) => setForm({ ...form, altPhone: e.target.value })} placeholder="082 000 0000" /><div className="err">{errors.altPhone}</div></div>
              <div className={`field${errors.emergency ? ' invalid' : ''}`}><label>Emergency Contact <span className="req">*</span></label><input type="text" value={form.emergency} onChange={(e) => setForm({ ...form, emergency: e.target.value })} placeholder="Name and number" /><div className="err">{errors.emergency}</div></div>
              <div className="field span-3"><label>Residential Address</label><input type="text" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Street address, suburb, town" /></div>
              <div className="field span-3"><label>Medical / Allergy Notes (optional)</label><textarea value={form.medical} onChange={(e) => setForm({ ...form, medical: e.target.value })} placeholder="e.g. Peanut allergy · inhaler kept with class teacher" /></div>
            </div>

            <div className="sheet-actions">
              <button type="button" className="btn-outline" onClick={() => setFormOpen(false)}>Cancel</button>
              <button type="submit" className="btn-navy">
                <i className={`ti ${editingId ? 'ti-device-floppy' : 'ti-user-plus'}`} /> {editingId ? 'Save Changes' : 'Save Student'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <div className={`overlay${deleteStudentObj ? ' open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setDeleteId(null) }}>
        {deleteStudentObj && (
          <div className="sheet narrow">
            <div className="sheet-hd">
              <span className="sheet-title">Confirm Student Deletion</span>
              <button type="button" className="sheet-close" onClick={() => setDeleteId(null)} aria-label="Close"><i className="ti ti-x" /></button>
            </div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <div style={{ width: 42, height: 42, borderRadius: '50%', background: 'var(--red-bg)', color: 'var(--red)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 21, flexShrink: 0 }}>
                <i className="ti ti-trash" />
              </div>
              <div style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.6 }}>
                <strong style={{ color: 'var(--text)', display: 'block', marginBottom: 4 }}>
                  {fullName(deleteStudentObj)} ({deleteStudentObj.id})
                </strong>
                will be removed from the student register. This action cannot be undone in this prototype session.
                <br /><br />
                Deleting a student from this prototype only removes the mock record stored in this page. No school system or database is affected.
              </div>
            </div>
            <div className="sheet-actions">
              <button type="button" className="btn-outline" onClick={() => setDeleteId(null)}>Cancel</button>
              <button type="button" className="btn-danger" onClick={confirmDelete}><i className="ti ti-trash" /> Delete Student</button>
            </div>
          </div>
        )}
      </div>

      {/* Import CSV Modal */}
      <div className={`overlay${importOpen ? ' open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setImportOpen(false) }}>
        <div className="sheet wide">
          <div className="sheet-hd">
            <span className="sheet-title">Import Students from CSV</span>
            <button type="button" className="sheet-close" onClick={() => setImportOpen(false)} aria-label="Close"><i className="ti ti-x" /></button>
          </div>
          <div
            className={`drop-zone${dragover ? ' dragover' : ''}`}
            onClick={() => csvRef.current?.click()}
            onDragOver={(e: DragEvent) => { e.preventDefault(); setDragover(true) }}
            onDragLeave={(e: DragEvent) => { e.preventDefault(); setDragover(false) }}
            onDrop={(e: DragEvent) => { e.preventDefault(); setDragover(false); const f = e.dataTransfer.files[0]; if (f) readCsvFile(f) }}
          >
            <i className="ti ti-file-import" aria-hidden="true" />
            <h4>Upload CSV or drag and drop it here</h4>
            <p>Only .csv files are accepted. Records are previewed before importing.</p>
            <button type="button" className="btn-navy" onClick={(e) => { e.stopPropagation(); csvRef.current?.click() }}>
              <i className="ti ti-upload" /> Upload CSV
            </button>
            <input ref={csvRef} type="file" accept=".csv,text/csv" style={{ display: 'none' }} onChange={(e) => { const f = e.target.files?.[0]; if (f) readCsvFile(f); e.target.value = '' }} />
          </div>
          <div className="import-format" style={{ marginTop: 14 }}>
            <strong style={{ color: 'var(--text)' }}>Expected CSV columns (header row required):</strong><br />
            <code>studentId, firstName, middleName, surname, dob, gender, grade, class, admissionDate, status, guardian, relationship, phone, email, altPhone, address, emergency, medical</code><br />
            Required: firstName, surname, gender, grade, class, admissionDate, status, guardian, phone. <code>studentId</code> may be blank and will be generated. Status must be Active, Pending or Inactive. Dates use <code>YYYY-MM-DD</code>.
            <div style={{ marginTop: 8 }}>
              <button type="button" className="btn-outline" style={{ padding: '6px 12px', fontSize: 11 }} onClick={downloadSampleCSV}>
                <i className="ti ti-download" /> Download sample CSV
              </button>
            </div>
          </div>

          {importDone ? (
            <div className="import-summary" style={{ marginTop: 14 }}>
              <strong>Import complete</strong>
              {importDone.added} student record(s) were added to the register. {importDone.skipped} invalid row(s) were skipped and were not imported.
            </div>
          ) : (
            <>
              {importRows.length > 0 && (
                <>
                  <div className="preview-head">
                    <h4>Import Preview · {importRows.length} valid record(s)</h4>
                    <span className="mini-badge">No records imported yet</span>
                  </div>
                  <div className="preview-wrap">
                    <table className="preview-table">
                      <thead><tr><th>Row</th><th>Student</th><th>Student ID</th><th>Grade / Class</th><th>Status</th><th>Date Added</th></tr></thead>
                      <tbody>
                        {importRows.map((r, i) => (
                          <tr key={`${r.firstName}-${i}`}>
                            <td>{i + 2}</td>
                            <td>{r.firstName} {r.lastName}</td>
                            <td>{r.id === 'AUTO' ? 'Generated on import' : r.id}</td>
                            <td>{r.grade} · {r.className}</td>
                            <td>{r.status}</td>
                            <td>{fmtDate(r.dateAdded)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
              {importErrors.length > 0 && (
                <div className="error-box" style={{ marginTop: 14 }}>
                  <strong>{importErrors.length} error(s) found · invalid rows will not be imported</strong>
                  {importErrors.map((er, i) => <div key={i}>Row {er.line}: {er.msg}</div>)}
                </div>
              )}
              {importRows.length === 0 && importErrors.length === 0 && (
                <div className="import-format" style={{ marginTop: 14 }}>Choose a CSV file to preview its records here.</div>
              )}
            </>
          )}

          <div className="sheet-actions">
            <button type="button" className="btn-outline" onClick={() => setImportOpen(false)}>Close</button>
            <button type="button" className="btn-navy" disabled={importRows.length === 0} onClick={confirmImport}>
              <i className="ti ti-check" /> Confirm Import
            </button>
          </div>
        </div>
      </div>

      {/* Export Modal */}
      <div className={`overlay${exportOpen ? ' open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setExportOpen(false) }}>
        <div className="sheet narrow">
          <div className="sheet-hd">
            <span className="sheet-title">Export Students</span>
            <button type="button" className="sheet-close" onClick={() => setExportOpen(false)} aria-label="Close"><i className="ti ti-x" /></button>
          </div>
          <div className="field">
            <label>Export Scope</label>
            <div className="radio-row">
              <label className="radio-option">
                <input type="radio" name="export-scope" value="all" checked={exportScope === 'all'} onChange={() => setExportScope('all')} />
                <span><strong>All Students</strong><span>Every record in the register</span></span>
              </label>
              <label className="radio-option">
                <input type="radio" name="export-scope" value="filtered" checked={exportScope === 'filtered'} onChange={() => setExportScope('filtered')} />
                <span><strong>Currently Filtered</strong><span>Only matching records, in current sort order</span></span>
              </label>
            </div>
          </div>
          <div className="import-format" style={{ marginTop: 14 }}>
            Export includes student ID, personal details, grade, class, enrollment status, dates and guardian contact information. Values are correctly quoted for spreadsheet use.
          </div>
          <div className="sheet-actions">
            <button type="button" className="btn-outline" onClick={() => setExportOpen(false)}>Cancel</button>
            <button type="button" className="btn-navy" onClick={exportCSV}><i className="ti ti-download" /> Download CSV</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ManageStudents() {
  const [students, setStudents] = useState<StudentRecord[]>(INITIAL_STUDENTS)
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const pendingBadge = students.filter((s) => s.status === 'Pending').length

  return (
    <AdminLayout
      topbarTitle="Students"
      topbarSub="Student Administration"
      searchPlaceholder="Search students by name or student ID..."
      searchShortcut="/"
      pendingBadge={pendingBadge}
      onAdmitClick={() => { setEditingId(null); setFormOpen(true) }}
    >
      <StudentsInner
        students={students}
        setStudents={setStudents}
        formOpen={formOpen}
        setFormOpen={setFormOpen}
        editingId={editingId}
        setEditingId={setEditingId}
      />
    </AdminLayout>
  )
}
