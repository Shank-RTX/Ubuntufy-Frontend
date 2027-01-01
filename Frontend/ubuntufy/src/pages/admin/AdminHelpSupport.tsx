import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import AdminLayout from '../../layouts/AdminLayout'
import { useAdminShell } from './adminShellContext'
import './styles/help.css'

interface HelpArticle {
  id: string
  title: string
  summary: string
  intro: string
  steps: string[]
  tip: string
  tipKind: 'tip' | 'warning'
  related: string[]
}

interface HelpCategory {
  id: string
  name: string
  icon: string
  articles: HelpArticle[]
}

interface SupportTicket {
  ref: string
  subject: string
  category: string
  priority: 'Low' | 'Normal' | 'High' | 'Urgent'
  status: 'Open' | 'In Progress' | 'Awaiting Response' | 'Resolved' | 'Closed'
  module: string
  submittedAt: string
  updatedAt: string
  description: string
  attachment: string
}

interface HelpPrefs {
  helpCategory: string
  ticketStatus: string
  ticketPriority: string
  ticketSort: 'newest' | 'oldest'
}

const TICKETS_KEY = 'ubuntify_help_support_tickets_v1'
const PREFS_KEY = 'ubuntify_help_support_prefs_v1'

const HELP_CATEGORIES: HelpCategory[] = [
  {
    id: 'getting-started', name: 'Getting Started', icon: 'ti ti-rocket',
    articles: [
      { id: 'nav-dashboard', title: 'Navigating the Dashboard', summary: 'Understand the key cards, shortcuts and activity feeds on the admin landing page.', intro: 'The Dashboard is the starting point for the school administrator. It brings together key counts, pending actions and quick links into one view.', steps: ['Open Dashboard from the Main group in the sidebar.', 'Review the summary cards for students, enrollment requests and pending items.', 'Use the quick-action buttons to jump directly to the module you need.', 'Check the date chip and the global search when looking for recent records.'], tip: 'Badge counts in this prototype use locally saved demonstration data and may reset when demo data is cleared.', tipKind: 'tip', related: ['user-roles', 'manage-account'] },
      { id: 'user-roles', title: 'Understanding User Roles', summary: 'Learn how administrator, registrar and teacher roles affect access.', intro: 'Ubuntufy uses assigned roles to decide which modules and actions a user can see. Role assignment is handled through administration workflows, not inside Profile.', steps: ['Open Profile to confirm your assigned role in Account Information.', 'Compare the modules available in your sidebar with the role description.', 'If access is missing, ask an administrator to review the role assignment.', 'Do not attempt to change your own role; the Profile page keeps it read-only.'], tip: 'Teachers and users can be managed from Teachers & Users by an authorised administrator.', tipKind: 'tip', related: ['manage-account', 'roles-access'] },
      { id: 'manage-account', title: 'Managing Your Account', summary: 'Keep your personal contact details and preferences current.', intro: 'Your account area contains details that belong to you, not school-wide configuration. School-wide labels and settings belong in School Settings.', steps: ['Open Profile from the Account group in the sidebar.', 'Select Edit Profile and update your personal information.', 'Save Changes or Cancel if you do not want to keep edits.', 'Open Preferences to change language, date, time and notification settings.'], tip: 'Profile information and preferences persist in this browser only.', tipKind: 'tip', related: ['update-profile', 'config-school-settings'] },
      { id: 'update-profile', title: 'Updating Your Profile', summary: 'Change your photo, display name and contact details safely.', intro: 'The Profile page allows the logged-in user to maintain their own demonstration profile without entering user administration.', steps: ['Open Profile and select Edit Profile.', 'Update first name, last name, email, phone or preferred display name.', 'Choose a local photo if you want a preview; only the image preview is saved locally.', 'Select Save Changes and reload the page to confirm the details remain.'], tip: 'Cancel restores the last saved values and leaves your previous photo unchanged.', tipKind: 'tip', related: ['manage-account', 'user-roles'] },
    ],
  },
  {
    id: 'student-management', name: 'Student Management', icon: 'ti ti-school',
    articles: [
      { id: 'add-student', title: 'Adding a Student', summary: 'Create a new student record with the required demographic and class details.', intro: 'Use the Students page when a learner needs to be added outside of the enrollment workflow.', steps: ['Open Students from the Main group in the sidebar.', 'Select Add Student and complete the required name and contact fields.', 'Choose the grade, class and enrolment status that match the learner.', 'Save the record and confirm it appears in the student list.'], tip: 'Check for duplicate names before saving a new record.', tipKind: 'tip', related: ['edit-student', 'import-student-data'] },
      { id: 'edit-student', title: 'Editing Student Information', summary: 'Update contact details and class assignment for an existing learner.', intro: 'Student records can be edited from the Students page when information changes during the school year.', steps: ['Search for the student using the list search field.', 'Open the record detail or edit action.', 'Change the permitted contact, address or class fields.', 'Save and verify the updated value in the list.'], tip: 'Do not change system identifiers such as admission number unless your administration workflow requires it.', tipKind: 'warning', related: ['add-student', 'manage-records'] },
      { id: 'manage-records', title: 'Managing Student Records', summary: 'Find, filter and review student records across grades and statuses.', intro: 'The Students prototype supports filtering and searching so administrators can quickly locate the right learner.', steps: ['Open Students and use the search box for a name or admission number.', 'Apply grade, class or status filters to narrow the list.', 'Open a record to review its details.', 'Use Reports & Exports when you need a printable student list.'], tip: 'Filters work together; clear them when results look unexpectedly narrow.', tipKind: 'tip', related: ['add-student', 'generate-reports'] },
      { id: 'import-student-data', title: 'Importing Student Data', summary: 'Use a CSV file to bring multiple student records into the prototype.', intro: 'CSV import is useful for migrating a class list or updating a set of learners at once.', steps: ['Open Students and choose Import from the header actions.', 'Select a CSV file that matches the expected columns.', 'Review the preview for missing or malformed values.', 'Confirm the import and check the resulting student records.'], tip: 'Keep a backup of the source file before importing large batches.', tipKind: 'warning', related: ['add-student', 'manage-records'] },
    ],
  },
  {
    id: 'teachers-users', name: 'Teachers & Users', icon: 'ti ti-users-group',
    articles: [
      { id: 'create-teacher', title: 'Creating Teacher Accounts', summary: 'Add a new staff member with the teacher role and contact details.', intro: 'Teacher accounts give staff access to the modules relevant to their teaching responsibilities.', steps: ['Open Teachers & Users from the Main group.', 'Select Add User or Add Teacher.', 'Enter the staff name, email and role information.', 'Save the account and confirm it appears in the user list.'], tip: 'Use a school email address so account records remain recognisable.', tipKind: 'tip', related: ['manage-staff', 'roles-access'] },
      { id: 'manage-staff', title: 'Managing Staff Accounts', summary: 'Search and update existing teacher and administrator records.', intro: 'Staff records can be reviewed and edited when contact information or access needs change.', steps: ['Open Teachers & Users and search for the staff member.', 'Apply a role filter if the list is long.', 'Open the edit action and change the permitted fields.', 'Save and verify the updated account.'], tip: 'Editable role and permission controls are demonstration features only.', tipKind: 'tip', related: ['create-teacher', 'roles-access'] },
      { id: 'roles-access', title: 'Understanding Roles and Access', summary: 'See how role assignments shape the available modules.', intro: 'The platform uses roles to separate school administration, enrollment work and teaching responsibilities.', steps: ['Review the roles shown in Teachers & Users.', 'Open Profile to see your own assigned role as read-only information.', 'Compare sidebar modules with the access described for your role.', 'Request access changes through an administrator rather than editing your own account.'], tip: 'Profile never allows users to promote themselves or change account status.', tipKind: 'warning', related: ['user-roles', 'why-no-access'] },
    ],
  },
  {
    id: 'classes-subjects', name: 'Classes & Subjects', icon: 'ti ti-building-store',
    articles: [
      { id: 'create-class', title: 'Creating Classes', summary: 'Set up a class with a grade, name and capacity.', intro: 'Classes connect students, subjects and teachers in the school structure.', steps: ['Open Classes & Enrollments from the Main group.', 'Switch to the Classes view and select New Class.', 'Enter the class name, grade and capacity.', 'Save and confirm the class appears in the list.'], tip: 'Choose a naming convention that matches your grade and stream structure.', tipKind: 'tip', related: ['manage-subjects', 'assign-teacher'] },
      { id: 'manage-subjects', title: 'Managing Subjects', summary: 'Add and maintain the subjects offered by the school.', intro: 'Subjects are the learning areas that can be linked to classes and teachers.', steps: ['Open Classes & Enrollments and go to the Subjects area.', 'Add a subject or open an existing one.', 'Update the subject name and short description.', 'Save and check that the subject is available for class assignment.'], tip: 'Use consistent subject names across reports and timetables.', tipKind: 'tip', related: ['create-class', 'assign-teacher'] },
      { id: 'assign-teacher', title: 'Assigning Teachers', summary: 'Link a teacher account to a class or subject.', intro: 'Teacher assignments make it clear who is responsible for each class.', steps: ['Open the relevant class in Classes & Enrollments.', 'Find the teacher assignment control.', 'Choose the teacher from the available staff list.', 'Save and verify the teacher name on the class card.'], tip: 'If a teacher is missing, create or update the account in Teachers & Users first.', tipKind: 'tip', related: ['create-class', 'create-teacher'] },
      { id: 'class-capacity', title: 'Managing Class Capacity', summary: 'Monitor class size and avoid over-enrollment.', intro: 'Capacity helps administrators understand whether a class can accept additional learners.', steps: ['Open Classes & Enrollments and review the class list.', 'Compare the enrolled count with the configured capacity.', 'Edit the capacity when the school changes a class size rule.', 'Save and confirm any warning indicators clear or appear as expected.'], tip: 'Capacity figures in this prototype are local demonstration values.', tipKind: 'tip', related: ['create-class', 'approve-enrollment'] },
    ],
  },
  {
    id: 'enrollments', name: 'Enrollments', icon: 'ti ti-clipboard-check',
    articles: [
      { id: 'register-student', title: 'Registering New Students', summary: 'Capture an enrollment application before approval.', intro: 'Registration records the learner details submitted for admission.', steps: ['Open Classes & Enrollments and switch to Enrollments.', 'Select Register New Student and complete the application fields.', 'Attach or note supporting information where required.', 'Submit the application so it appears in the review list.'], tip: 'Check that the applicant is not already present in Students.', tipKind: 'tip', related: ['review-applications', 'approve-enrollment'] },
      { id: 'review-applications', title: 'Reviewing Applications', summary: 'Inspect pending enrollment requests and their details.', intro: 'Reviewing is the step where an administrator checks information before making a decision.', steps: ['Open Enrollments and filter for pending applications.', 'Select an application to open its detail view.', 'Check learner details, grade preference and supporting notes.', 'Return to the list or continue to approval.'], tip: 'Use the search field to find an application by learner name.', tipKind: 'tip', related: ['register-student', 'approve-enrollment'] },
      { id: 'approve-enrollment', title: 'Approving Enrollments', summary: 'Approve a reviewed application and update its status.', intro: 'Approval moves an application forward and makes the next administrative step clear.', steps: ['Open the pending application in Enrollments.', 'Confirm the learner and requested class details.', 'Choose Approve and confirm the status change.', 'Verify the updated status and check Audit Log for the recorded activity.'], tip: 'Do not approve an application until supporting information has been reviewed.', tipKind: 'warning', related: ['review-applications', 'audit-logs'] },
      { id: 'manage-transfers', title: 'Managing Transfers', summary: 'Handle learner movement between classes or schools.', intro: 'Transfer requests help keep student placement information current.', steps: ['Open Enrollments and locate the transfer request.', 'Open the detail view to see current and requested placement.', 'Approve or decline the transfer according to your school process.', 'Confirm the student or application status reflects the decision.'], tip: 'Transfer activity should be traceable in Audit Log.', tipKind: 'tip', related: ['approve-enrollment', 'edit-student'] },
    ],
  },
  {
    id: 'communication', name: 'Communication', icon: 'ti ti-speakerphone',
    articles: [
      { id: 'create-announcement', title: 'Creating Announcements', summary: 'Publish a school message to the right audience.', intro: 'Announcements communicate news and instructions to selected groups.', steps: ['Open Announcements from the Communication group.', 'Select New Announcement and enter a clear title.', 'Write the message and choose the target audience.', 'Publish immediately or schedule it using the available controls.'], tip: 'Keep announcements short and specific so recipients know what action is required.', tipKind: 'tip', related: ['manage-notifications', 'sms-logs'] },
      { id: 'manage-notifications', title: 'Managing Notifications', summary: 'Review alerts and keep on top of unread items.', intro: 'Notifications highlight activity that needs your attention across modules.', steps: ['Open Notifications from the Communication group.', 'Use the unread filter to focus on outstanding items.', 'Open a notification for context and follow any available link.', 'Mark items as read once they have been handled.'], tip: 'Notification preferences can be changed in Profile under Preferences.', tipKind: 'tip', related: ['create-announcement', 'update-profile'] },
      { id: 'sms-logs', title: 'Understanding SMS Logs', summary: 'Inspect delivered, queued and failed SMS messages.', intro: 'SMS Logs show the delivery story for messages sent through Ubuntufy.', steps: ['Open SMS Logs from the Communication group.', 'Filter by status, date or recipient to narrow the list.', 'Open a message to review its delivery details.', 'Use Reports & Exports if you need a printable summary.'], tip: 'SMS gateway status shown in System Status is simulated demonstration data.', tipKind: 'tip', related: ['create-announcement', 'generate-reports'] },
    ],
  },
  {
    id: 'school-management', name: 'School Management', icon: 'ti ti-settings',
    articles: [
      { id: 'config-school-settings', title: 'Configuring School Settings', summary: 'Update school-wide details, terms and communication defaults.', intro: 'School Settings controls information that appears across the platform, not your personal account.', steps: ['Open School Settings from the School Management group.', 'Choose the section you need to change.', 'Edit the fields and use Save Section or Save All Changes.', 'Reload the page to confirm the values persist in this browser.'], tip: 'Always check validation messages before leaving a section with unsaved edits.', tipKind: 'warning', related: ['manage-account', 'generate-reports'] },
      { id: 'generate-reports', title: 'Generating Reports', summary: 'Preview, generate and export school reports.', intro: 'Reports & Exports provides ready-made reports for common school administration needs.', steps: ['Open Reports & Exports from the School Management group.', 'Choose a report from the catalogue.', 'Apply date, campus or module filters and open the preview.', 'Generate the report or export it as CSV or print output.'], tip: 'Generated history is saved locally for demonstration purposes.', tipKind: 'tip', related: ['audit-logs', 'config-school-settings'] },
      { id: 'audit-logs', title: 'Understanding Audit Logs', summary: 'Search and review recorded demonstration actions.', intro: 'Audit Log is a read-only view of simulated activity across modules.', steps: ['Open Audit Log from the School Management group.', 'Filter by date, user, module, action type or status.', 'Open a record to review the full detail view.', 'Export the filtered results as CSV if needed.'], tip: 'Records are demonstration data and cannot be edited or deleted.', tipKind: 'tip', related: ['approve-enrollment', 'generate-reports'] },
    ],
  },
]

const FAQS = [
  { q: 'How do I add a new student?', a: 'Open Students, choose Add Student, complete the required learner details, select a grade or class, then save. Confirm the new record appears in the student list.' },
  { q: 'How do I reset my password?', a: 'Open Profile, go to Security and use the Change Password form. This prototype only validates the form locally; no password is changed or stored. A real reset would happen through your authentication workflow.' },
  { q: 'How do I assign a teacher to a class?', a: 'Open Classes & Enrollments, select the class, choose the teacher assignment control, pick a staff member from Teachers & Users and save.' },
  { q: 'How do I approve an enrollment?', a: 'Open the Enrollments area, filter for pending applications, review the learner details and choose Approve. The updated status can be reviewed in Audit Log.' },
  { q: 'How do I generate a school report?', a: 'Open Reports & Exports, pick a report from the catalogue, apply filters, check the preview and choose Generate, Print or Export CSV.' },
  { q: 'How do I update school information?', a: 'Open School Settings and edit the relevant section such as General or Communication. Use Save Section or Save All Changes; personal details belong in Profile instead.' },
  { q: "Why can't I access a particular page?", a: 'Access depends on your assigned role. Check your role in Profile and ask an administrator to review permissions. Some buttons in this prototype also show a toast because the linked area is not part of the prototype.' },
  { q: 'Where can I view system activity?', a: 'Open Audit Log from School Management. You can filter by date, user, module, action type and status, then open a record for its read-only detail view.' },
]

const SEED_TICKETS: SupportTicket[] = [
  { ref: 'SUP-2026-0018', subject: 'Unable to import CSV student file', category: 'Student Management', priority: 'High', status: 'In Progress', module: 'Students', submittedAt: '2026-11-14T09:12:00Z', updatedAt: '2026-11-16T11:40:00Z', description: 'The CSV preview did not show the final three learners in the file. I would like the import format checked before trying again.', attachment: 'student-import.csv' },
  { ref: 'SUP-2026-0017', subject: 'Class capacity warning for Grade 8A', category: 'Classes & Subjects', priority: 'Normal', status: 'Awaiting Response', module: 'Classes & Enrollments', submittedAt: '2026-11-12T13:45:00Z', updatedAt: '2026-11-15T08:20:00Z', description: 'Grade 8A appears to be at capacity but still accepts new enrollment selections. Please confirm the expected behaviour.', attachment: '' },
  { ref: 'SUP-2026-0015', subject: 'SMS log filter not matching date range', category: 'Technical Issue', priority: 'Low', status: 'Resolved', module: 'SMS Logs', submittedAt: '2026-11-08T10:05:00Z', updatedAt: '2026-11-10T15:30:00Z', description: 'Filtering SMS logs by this week and failed status returned an empty list. The issue was resolved after demo data was refreshed.', attachment: '' },
  { ref: 'SUP-2026-0012', subject: 'Request for teacher role clarification', category: 'Teachers & Users', priority: 'Normal', status: 'Closed', module: 'Teachers & Users', submittedAt: '2026-11-03T08:30:00Z', updatedAt: '2026-11-05T12:10:00Z', description: 'I needed confirmation of which modules a teacher role can access. The roles article in the Help Centre answered the question.', attachment: '' },
  { ref: 'SUP-2026-0010', subject: 'School name change not reflected in reports', category: 'School Settings', priority: 'Urgent', status: 'Open', module: 'Reports & Exports', submittedAt: '2026-10-29T16:20:00Z', updatedAt: '2026-10-30T09:05:00Z', description: 'After changing the school display name in School Settings, one exported report still shows the previous value.', attachment: 'report-export.png' },
]

const DEFAULT_PREFS: HelpPrefs = { helpCategory: 'all', ticketStatus: 'all', ticketPriority: 'all', ticketSort: 'newest' }
const STATUS_CLASS: Record<SupportTicket['status'], string> = {
  Open: 'open',
  'In Progress': 'progress',
  'Awaiting Response': 'awaiting',
  Resolved: 'resolved',
  Closed: 'closed',
}
const PRIORITY_CLASS: Record<SupportTicket['priority'], string> = {
  Low: 'low',
  Normal: 'normal',
  High: 'high',
  Urgent: 'urgent',
}

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : JSON.parse(JSON.stringify(fallback)) as T
  } catch {
    return JSON.parse(JSON.stringify(fallback)) as T
  }
}

function formatDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(date)
}

function formatDateTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).format(date)
}

function findArticle(id: string): { article: HelpArticle; category: HelpCategory } | null {
  for (const category of HELP_CATEGORIES) {
    const article = category.articles.find((item) => item.id === id)
    if (article) return { article, category }
  }
  return null
}

function HelpSupportInner() {
  const { globalQuery, showToast } = useAdminShell()
  const helpCentreRef = useRef<HTMLElement>(null)
  const requestCardRef = useRef<HTMLElement>(null)
  const subjectRef = useRef<HTMLInputElement>(null)
  const attachmentRef = useRef<HTMLInputElement>(null)

  const [tickets, setTickets] = useState<SupportTicket[]>(() => {
    const loaded = loadJSON<SupportTicket[] | null>(TICKETS_KEY, null)
    if (Array.isArray(loaded) && loaded.length) return loaded
    try { localStorage.setItem(TICKETS_KEY, JSON.stringify(SEED_TICKETS)) } catch { /* ignore */ }
    return JSON.parse(JSON.stringify(SEED_TICKETS)) as SupportTicket[]
  })
  const [prefs, setPrefs] = useState<HelpPrefs>(() => ({
    ...DEFAULT_PREFS,
    ...loadJSON<Partial<HelpPrefs>>(PREFS_KEY, DEFAULT_PREFS),
  }))

  const [helpSearch, setHelpSearch] = useState('')
  const [faqSearch, setFaqSearch] = useState('')
  const [ticketSearch, setTicketSearch] = useState('')
  const [openFaqs, setOpenFaqs] = useState<string[]>([])
  const [ticketPage, setTicketPage] = useState(1)

  const [subject, setSubject] = useState('')
  const [category, setCategory] = useState('')
  const [priority, setPriority] = useState('')
  const [moduleName, setModuleName] = useState('')
  const [description, setDescription] = useState('')
  const [attachmentName, setAttachmentName] = useState('')
  const [formErrors, setFormErrors] = useState<string[]>([])
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const [activeArticleId, setActiveArticleId] = useState<string | null>(null)
  const [activeTicketRef, setActiveTicketRef] = useState<string | null>(null)
  const [pendingTicket, setPendingTicket] = useState<SupportTicket | null>(null)
  const [statusOpen, setStatusOpen] = useState(false)

  useEffect(() => {
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)) } catch { /* ignore */ }
  }, [prefs])

  useEffect(() => {
    if (!globalQuery) return
    setHelpSearch(globalQuery)
    setFaqSearch(globalQuery)
    setTicketSearch(globalQuery)
    setTicketPage(1)
  }, [globalQuery])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveArticleId(null)
        setActiveTicketRef(null)
        setPendingTicket(null)
        setStatusOpen(false)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  const visibleCategories = useMemo(() => {
    const term = helpSearch.trim().toLowerCase()
    return HELP_CATEGORIES
      .map((cat) => ({
        category: cat,
        articles: cat.articles.filter((article) => !term || `${article.title} ${article.summary} ${cat.name}`.toLowerCase().includes(term)),
      }))
      .filter((group) => (prefs.helpCategory === 'all' || group.category.id === prefs.helpCategory) && (!term || group.articles.length > 0))
  }, [helpSearch, prefs.helpCategory])

  const totalArticles = visibleCategories.reduce((sum, g) => sum + g.articles.length, 0)

  const filteredFaqs = useMemo(() => {
    const term = faqSearch.trim().toLowerCase()
    return FAQS.filter((item) => !term || `${item.q} ${item.a}`.toLowerCase().includes(term))
  }, [faqSearch])

  const filteredTickets = useMemo(() => {
    const term = ticketSearch.trim().toLowerCase()
    return tickets
      .filter((ticket) => {
        const hay = `${ticket.ref} ${ticket.subject} ${ticket.category} ${ticket.module}`.toLowerCase()
        return (!term || hay.includes(term))
          && (prefs.ticketStatus === 'all' || ticket.status === prefs.ticketStatus)
          && (prefs.ticketPriority === 'all' || ticket.priority === prefs.ticketPriority)
      })
      .sort((a, b) => {
        const diff = new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
        return prefs.ticketSort === 'oldest' ? -diff : diff
      })
  }, [tickets, ticketSearch, prefs.ticketStatus, prefs.ticketPriority, prefs.ticketSort])

  const perPage = 5
  const totalPages = Math.max(1, Math.ceil(filteredTickets.length / perPage))
  const safePage = Math.min(ticketPage, totalPages)
  const start = (safePage - 1) * perPage
  const pageTickets = filteredTickets.slice(start, start + perPage)

  const activeArticle = activeArticleId ? findArticle(activeArticleId) : null
  const activeTicket = activeTicketRef ? tickets.find((t) => t.ref === activeTicketRef) || null : null

  function selectCategory(id: string) {
    setPrefs((p) => ({ ...p, helpCategory: id }))
    const label = id === 'all' ? 'All categories' : (HELP_CATEGORIES.find((c) => c.id === id)?.name ?? 'All categories')
    showToast(`Category: ${label}`)
  }

  function focusRequestForm() {
    requestCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setTimeout(() => subjectRef.current?.focus(), 260)
    showToast('Support request form ready')
  }

  function handleAttachmentChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) {
      setAttachmentName('')
      return
    }
    if (!/\.(pdf|png|jpe?g)$/i.test(file.name)) {
      showToast('Choose a PDF, PNG or JPG file', true)
      event.target.value = ''
      setAttachmentName('')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Attachment must be 5 MB or smaller', true)
      event.target.value = ''
      setAttachmentName('')
      return
    }
    setAttachmentName(file.name)
    showToast(`Attachment selected: ${file.name}`)
  }

  function clearRequestForm() {
    setSubject('')
    setCategory('')
    setPriority('')
    setModuleName('')
    setDescription('')
    setAttachmentName('')
    if (attachmentRef.current) attachmentRef.current.value = ''
    setFormErrors([])
    setFieldErrors({})
  }

  function generateReference() {
    let max = 0
    tickets.forEach((ticket) => {
      const match = String(ticket.ref).match(/(\d+)$/)
      if (match) max = Math.max(max, parseInt(match[1], 10))
    })
    return `SUP-2026-${String(max + 1).padStart(4, '0')}`
  }

  function handleReviewRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const errs: string[] = []
    const fErrs: Record<string, string> = {}
    if (!subject.trim()) { errs.push('Subject is required.'); fErrs.ticketSubject = 'Required' }
    if (!category) { errs.push('Support category is required.'); fErrs.ticketCategory = 'Required' }
    if (!priority) { errs.push('Priority is required.'); fErrs.ticketPriority = 'Required' }
    if (!moduleName) { errs.push('Related module is required.'); fErrs.ticketModule = 'Required' }
    if (!description.trim()) { errs.push('Description is required.'); fErrs.ticketDescription = 'Enter at least 10 characters.' }
    else if (description.trim().length < 10) { errs.push('Description must contain at least 10 characters.'); fErrs.ticketDescription = 'Enter at least 10 characters.' }

    setFormErrors(errs)
    setFieldErrors(fErrs)
    if (errs.length) return

    const now = new Date().toISOString()
    setPendingTicket({
      ref: generateReference(),
      subject: subject.trim(),
      category,
      priority: priority as SupportTicket['priority'],
      module: moduleName,
      description: description.trim(),
      attachment: attachmentName,
      status: 'Open',
      submittedAt: now,
      updatedAt: now,
    })
  }

  function handleConfirmRequest() {
    if (!pendingTicket) return
    const next = [pendingTicket, ...tickets]
    setTickets(next)
    try { localStorage.setItem(TICKETS_KEY, JSON.stringify(next)) } catch { /* ignore */ }
    const ref = pendingTicket.ref
    setPendingTicket(null)
    clearRequestForm()
    setTicketPage(1)
    showToast(`Request saved locally as ${ref}`)
  }

  function handleResetDemo() {
    const fresh = JSON.parse(JSON.stringify(SEED_TICKETS)) as SupportTicket[]
    setTickets(fresh)
    setPrefs({ ...DEFAULT_PREFS })
    setTicketPage(1)
    setOpenFaqs([])
    setHelpSearch('')
    setFaqSearch('')
    setTicketSearch('')
    clearRequestForm()
    try {
      localStorage.setItem(TICKETS_KEY, JSON.stringify(fresh))
      localStorage.setItem(PREFS_KEY, JSON.stringify(DEFAULT_PREFS))
    } catch { /* ignore */ }
    showToast('Demo data reset')
  }

  return (
    <div className="adm-help" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <section className="page-header">
        <div>
          <div className="breadcrumb">
            <Link to="/admin">Dashboard</Link>
            <i className="ti ti-chevron-right" />
            <span>Account</span>
            <i className="ti ti-chevron-right" />
            <span>Help &amp; Support</span>
          </div>
          <h1 className="page-title">Help &amp; Support</h1>
          <p className="page-subtitle">Find answers, learn the platform and submit a support request when you need a hand.</p>
        </div>
        <div className="header-actions">
          <div className="help-search">
            <i className="ti ti-search" />
            <input
              type="text"
              placeholder="Search help articles…"
              autoComplete="off"
              value={helpSearch}
              onChange={(e) => setHelpSearch(e.target.value)}
            />
            <span className="search-shortcut">⌘ K</span>
          </div>
          <button type="button" className="btn-primary" onClick={focusRequestForm}>
            <i className="ti ti-plus" />Submit a Support Request
          </button>
        </div>
      </section>

      <section>
        <div className="section-head">
          <div>
            <div className="section-title">Support overview</div>
            <div className="section-sub">Choose where you would like to start.</div>
          </div>
        </div>
        <div style={{ height: 14 }} />
        <div className="overview-grid">
          <button type="button" className="overview-card" onClick={() => { helpCentreRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); showToast('Help Centre ready') }}>
            <div className="overview-icon"><i className="ti ti-book" /></div>
            <div className="overview-title">Help Centre</div>
            <div className="overview-desc">Browse guides and frequently asked questions across every Ubuntufy module.</div>
            <div className="overview-link">Browse articles <i className="ti ti-arrow-right" /></div>
          </button>
          <button type="button" className="overview-card" onClick={() => { selectCategory('getting-started'); helpCentreRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}>
            <div className="overview-icon green"><i className="ti ti-file-text" /></div>
            <div className="overview-title">User Guides</div>
            <div className="overview-desc">Learn how to use the platform&apos;s features with short, practical step-by-step articles.</div>
            <div className="overview-link">Open guides <i className="ti ti-arrow-right" /></div>
          </button>
          <button type="button" className="overview-card" onClick={focusRequestForm}>
            <div className="overview-icon blue"><i className="ti ti-headset" /></div>
            <div className="overview-title">Contact Support</div>
            <div className="overview-desc">Submit an issue or request assistance and track your locally saved request.</div>
            <div className="overview-link">Submit request <i className="ti ti-arrow-right" /></div>
          </button>
          <button type="button" className="overview-card" onClick={() => setStatusOpen(true)}>
            <div className="overview-icon amber"><i className="ti ti-activity" /></div>
            <div className="overview-title">System Status</div>
            <div className="overview-desc">View a simulated platform status indicator and module availability.</div>
            <div className="overview-link">View status <i className="ti ti-arrow-right" /></div>
          </button>
        </div>
      </section>

      <section className="settings-card" id="helpCentre" ref={helpCentreRef}>
        <div className="settings-card-hd">
          <div>
            <h2>Help Centre</h2>
            <p>Filter by module, then open an article for detailed guidance.</p>
          </div>
          <span className="mini-badge blue">{totalArticles} article{totalArticles === 1 ? '' : 's'}</span>
        </div>
        <div className="tabs">
          <button type="button" className={`tab-btn${prefs.helpCategory === 'all' ? ' active' : ''}`} onClick={() => selectCategory('all')}>All categories</button>
          {HELP_CATEGORIES.map((cat) => (
            <button key={cat.id} type="button" className={`tab-btn${prefs.helpCategory === cat.id ? ' active' : ''}`} onClick={() => selectCategory(cat.id)}>
              {cat.name}
            </button>
          ))}
        </div>
        <div className="toolbar">
          <div className="toolbar-group">
            <span className="toolbar-label">Category</span>
            <select value={prefs.helpCategory} onChange={(e) => selectCategory(e.target.value)}>
              <option value="all">All categories</option>
              {HELP_CATEGORIES.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
            </select>
            <span className="mini-badge">{helpSearch.trim() ? `Searching: ${helpSearch.trim()}` : 'All articles'}</span>
          </div>
          <button type="button" className="btn-clear" onClick={() => { setHelpSearch(''); selectCategory('all'); showToast('Help filters cleared') }}>
            <i className="ti ti-eraser" />Clear filters
          </button>
        </div>
        <div className="category-grid">
          {visibleCategories.map((group) => (
            <div className="help-card" key={group.category.id}>
              <div className="help-card-hd">
                <i className={group.category.icon} />
                <h3>{group.category.name}</h3>
                <span className="mini-badge">{group.articles.length}</span>
              </div>
              <div className="article-list">
                {group.articles.map((article) => (
                  <button key={article.id} type="button" className="article-item" onClick={() => setActiveArticleId(article.id)}>
                    <i className="ti ti-file-text" />
                    <span><strong>{article.title}</strong><span>{article.summary}</span></span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        {visibleCategories.length === 0 && (
          <div className="empty-state">
            <i className="ti ti-file-search" />
            <h3>No help articles found</h3>
            <p>Try a different search term or choose another category.</p>
          </div>
        )}
      </section>

      <section className="settings-card">
        <div className="settings-card-hd">
          <div>
            <h2>Frequently Asked Questions</h2>
            <p>Quick answers to the questions administrators ask most.</p>
          </div>
          <span className="mini-badge">{filteredFaqs.length} question{filteredFaqs.length === 1 ? '' : 's'}</span>
        </div>
        <div className="toolbar">
          <div className="toolbar-group">
            <i className="ti ti-search" style={{ color: 'var(--faint)' }} />
            <input type="text" placeholder="Search FAQs…" autoComplete="off" value={faqSearch} onChange={(e) => setFaqSearch(e.target.value)} />
          </div>
          <button type="button" className="btn-clear" onClick={() => { setFaqSearch(''); showToast('FAQ search cleared') }}>
            <i className="ti ti-eraser" />Clear search
          </button>
        </div>
        <div className="faq-list">
          {filteredFaqs.map((item) => {
            const isOpen = openFaqs.includes(item.q)
            return (
              <div key={item.q} className={`faq-item${isOpen ? ' open' : ''}`}>
                <button
                  type="button"
                  className="faq-q"
                  onClick={() => setOpenFaqs((prev) => (prev.includes(item.q) ? prev.filter((q) => q !== item.q) : [...prev, item.q]))}
                >
                  <span>{item.q}</span>
                  <i className="ti ti-chevron-right" />
                </button>
                <div className="faq-a">{item.a}</div>
              </div>
            )
          })}
        </div>
        {filteredFaqs.length === 0 && (
          <div className="empty-state">
            <i className="ti ti-question-circle" />
            <h3>No matching questions</h3>
            <p>Try another keyword such as student, enrollment or report.</p>
          </div>
        )}
      </section>

      <section className="settings-card" ref={requestCardRef}>
        <form onSubmit={handleReviewRequest} noValidate>
          <div className="settings-card-hd">
            <div>
              <h2>Submit a Support Request</h2>
              <p>Your request is saved in this browser only as a demonstration.</p>
            </div>
            <span className="mini-badge amber">Local prototype</span>
          </div>
          <div className="settings-card-bd">
            <div className="demo-note">
              <i className="ti ti-info-circle" />
              <span>This form does not contact a real support team. Submission creates a mock ticket in localStorage.</span>
            </div>
            {formErrors.length > 0 && (
              <div className="error-box show">
                <strong>Please correct the following:</strong>
                <ul style={{ margin: '6px 0 0 16px' }}>
                  {formErrors.map((err) => <li key={err}>{err}</li>)}
                </ul>
              </div>
            )}
            <div className="form-grid">
              <div className={`field span-2${fieldErrors.ticketSubject ? ' invalid' : ''}`}>
                <label htmlFor="ticketSubject">Subject<span className="req">*</span></label>
                <input ref={subjectRef} id="ticketSubject" type="text" placeholder="Briefly describe the issue" value={subject} onChange={(e) => setSubject(e.target.value)} />
                <span className="err">{fieldErrors.ticketSubject || ''}</span>
              </div>
              <div className={`field${fieldErrors.ticketCategory ? ' invalid' : ''}`}>
                <label htmlFor="ticketCategory">Support category<span className="req">*</span></label>
                <select id="ticketCategory" value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="">Select category</option>
                  {['Account & Login', 'Student Management', 'Teachers & Users', 'Classes & Subjects', 'Enrollments', 'Communication', 'School Settings', 'Reports & Exports', 'Technical Issue', 'Other'].map((c) => <option key={c}>{c}</option>)}
                </select>
                <span className="err">{fieldErrors.ticketCategory || ''}</span>
              </div>
              <div className={`field${fieldErrors.ticketPriority ? ' invalid' : ''}`}>
                <label htmlFor="ticketPriority">Priority<span className="req">*</span></label>
                <select id="ticketPriority" value={priority} onChange={(e) => setPriority(e.target.value)}>
                  <option value="">Select priority</option>
                  {['Low', 'Normal', 'High', 'Urgent'].map((p) => <option key={p}>{p}</option>)}
                </select>
                <span className="err">{fieldErrors.ticketPriority || ''}</span>
              </div>
              <div className={`field span-2${fieldErrors.ticketModule ? ' invalid' : ''}`}>
                <label htmlFor="ticketModule">Related module<span className="req">*</span></label>
                <select id="ticketModule" value={moduleName} onChange={(e) => setModuleName(e.target.value)}>
                  <option value="">Select module</option>
                  {['Dashboard', 'Students', 'Teachers & Users', 'Classes & Enrollments', 'Announcements', 'Notifications', 'SMS Logs', 'Reports & Exports', 'School Settings', 'Audit Log', 'Profile', 'Help & Support'].map((m) => <option key={m}>{m}</option>)}
                </select>
                <span className="err">{fieldErrors.ticketModule || ''}</span>
              </div>
              <div className={`field span-2${fieldErrors.ticketDescription ? ' invalid' : ''}`}>
                <div className="field-top">
                  <label htmlFor="ticketDescription">Description<span className="req">*</span></label>
                  <span className="char-count">{description.length} / 1000</span>
                </div>
                <textarea id="ticketDescription" maxLength={1000} placeholder="Describe what happened, what you expected and any steps already tried." value={description} onChange={(e) => setDescription(e.target.value)} />
                <span className="hint">Include enough detail for a future support service to triage the request.</span>
                <span className="err">{fieldErrors.ticketDescription || ''}</span>
              </div>
              <div className="field span-2">
                <label htmlFor="ticketAttachment">Attachment (optional)</label>
                <input ref={attachmentRef} id="ticketAttachment" type="file" onChange={handleAttachmentChange} />
                <span className="hint">PDF, PNG or JPG up to 5 MB. Only the file name is saved locally.</span>
              </div>
            </div>
          </div>
          <div className="settings-card-ft">
            <span className="ft-note">A reference number is generated automatically after confirmation.</span>
            <div className="ft-actions">
              <button type="button" className="btn-outline" onClick={() => { clearRequestForm(); showToast('Support request form cleared') }}>
                <i className="ti ti-eraser" />Clear
              </button>
              <button type="submit" className="btn-primary">
                <i className="ti ti-send" />Review Request
              </button>
            </div>
          </div>
        </form>
      </section>

      <section className="settings-card" id="myRequests">
        <div className="settings-card-hd">
          <div>
            <h2>My Support Requests</h2>
            <p>Mock tickets saved in this browser, including seeded examples.</p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span className="mini-badge">{tickets.length} ticket{tickets.length === 1 ? '' : 's'}</span>
            <button type="button" className="btn-clear" onClick={handleResetDemo}><i className="ti ti-refresh" />Reset demo</button>
          </div>
        </div>
        <div className="toolbar">
          <div className="toolbar-group">
            <i className="ti ti-search" style={{ color: 'var(--faint)' }} />
            <input type="text" placeholder="Search reference, subject or module…" autoComplete="off" value={ticketSearch} onChange={(e) => { setTicketSearch(e.target.value); setTicketPage(1) }} />
          </div>
          <div className="toolbar-group">
            <select value={prefs.ticketStatus} onChange={(e) => { setPrefs((p) => ({ ...p, ticketStatus: e.target.value })); setTicketPage(1) }}>
              <option value="all">All statuses</option>
              {['Open', 'In Progress', 'Awaiting Response', 'Resolved', 'Closed'].map((s) => <option key={s}>{s}</option>)}
            </select>
            <select value={prefs.ticketPriority} onChange={(e) => { setPrefs((p) => ({ ...p, ticketPriority: e.target.value })); setTicketPage(1) }}>
              <option value="all">All priorities</option>
              {['Low', 'Normal', 'High', 'Urgent'].map((p) => <option key={p}>{p}</option>)}
            </select>
            <select value={prefs.ticketSort} onChange={(e) => { setPrefs((p) => ({ ...p, ticketSort: e.target.value as 'newest' | 'oldest' })); setTicketPage(1) }}>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
            <button
              type="button"
              className="btn-clear"
              onClick={() => { setTicketSearch(''); setPrefs((p) => ({ ...p, ticketStatus: 'all', ticketPriority: 'all', ticketSort: 'newest' })); setTicketPage(1); showToast('Ticket filters cleared') }}
            >
              <i className="ti ti-eraser" />Clear
            </button>
          </div>
        </div>
        <div className="responsive-table-wrap">
          <table className="ticket-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Subject</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Submitted</th>
                <th>Last updated</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {pageTickets.map((ticket) => (
                <tr key={ticket.ref}>
                  <td><span className="ticket-ref">{ticket.ref}</span></td>
                  <td><div className="ticket-subject">{ticket.subject}</div><div className="ticket-sub">{ticket.module}</div></td>
                  <td>{ticket.category}</td>
                  <td><span className={`status-badge ${PRIORITY_CLASS[ticket.priority] || ''}`}>{ticket.priority}</span></td>
                  <td><span className={`status-badge ${STATUS_CLASS[ticket.status] || ''}`}>{ticket.status}</span></td>
                  <td>{formatDate(ticket.submittedAt)}</td>
                  <td>{formatDateTime(ticket.updatedAt)}</td>
                  <td><button type="button" className="btn-clear" onClick={() => setActiveTicketRef(ticket.ref)}><i className="ti ti-eye" />View</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredTickets.length === 0 && (
          <div className="empty-state">
            <i className="ti ti-inbox" />
            <h3>No support requests match</h3>
            <p>Adjust the search, status or priority filters to see more tickets.</p>
          </div>
        )}
        <div className="table-footer">
          <span className="page-info">
            {filteredTickets.length ? `Showing ${start + 1}–${Math.min(start + perPage, filteredTickets.length)} of ${filteredTickets.length} requests` : '0 requests'}
          </span>
          <div className="page-btns">
            {filteredTickets.length > 0 && (
              <>
                <button type="button" className="page-btn" disabled={safePage === 1} onClick={() => setTicketPage(safePage - 1)}>‹</button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button key={p} type="button" className={`page-btn${safePage === p ? ' active' : ''}`} onClick={() => setTicketPage(p)}>{p}</button>
                ))}
                <button type="button" className="page-btn" disabled={safePage === totalPages} onClick={() => setTicketPage(safePage + 1)}>›</button>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="settings-card">
        <div className="settings-card-hd">
          <div>
            <h2>Contact Information</h2>
            <p>Demonstration details only — not a real support channel.</p>
          </div>
          <span className="mini-badge amber">Simulated</span>
        </div>
        <div className="settings-card-bd">
          <div className="demo-note">
            <i className="ti ti-alert-circle" />
            <span>The details below are placeholders for this prototype. Do not use them to contact a real organisation.</span>
          </div>
          <div className="contact-grid">
            <div className="contact-card"><i className="ti ti-mail" /><div className="contact-label">Support email</div><div className="contact-value">support@example.invalid</div><div className="contact-sub">Demonstration placeholder</div></div>
            <div className="contact-card"><i className="ti ti-phone" /><div className="contact-label">Support telephone</div><div className="contact-value">+27 (0) 11 000 0000</div><div className="contact-sub">Demonstration placeholder</div></div>
            <div className="contact-card"><i className="ti ti-clock" /><div className="contact-label">Operating hours</div><div className="contact-value">Mon–Fri, 08:00–17:00</div><div className="contact-sub">Illustrative window</div></div>
            <div className="contact-card"><i className="ti ti-timer" /><div className="contact-label">Expected response time</div><div className="contact-value">Within 2 business days</div><div className="contact-sub">Simulated service level</div></div>
          </div>
        </div>
      </section>

      {/* Article Modal */}
      <div className={`overlay${activeArticle ? ' open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setActiveArticleId(null) }}>
        {activeArticle && (
          <div className="sheet wide" role="dialog" aria-modal="true">
            <div className="sheet-hd">
              <div>
                <div className="sheet-kicker">{activeArticle.category.name}</div>
                <h2 className="sheet-title">{activeArticle.article.title}</h2>
              </div>
              <button type="button" className="sheet-close" title="Close" onClick={() => setActiveArticleId(null)}><i className="ti ti-x" /></button>
            </div>
            <div className="sheet-bd">
              <div className="article-intro">{activeArticle.article.intro}</div>
              <div className="subheading">Step-by-step</div>
              <div className="article-steps">
                {activeArticle.article.steps.map((step, index) => (
                  <div className="step-item" key={step}>
                    <div className="step-num">{index + 1}</div>
                    <div className="step-text">{step}</div>
                  </div>
                ))}
              </div>
              <div className={`callout ${activeArticle.article.tipKind}`}>
                <i className={`ti ${activeArticle.article.tipKind === 'warning' ? 'ti-alert-triangle' : 'ti-lightbulb'}`} />
                <span>{activeArticle.article.tip}</span>
              </div>
              {activeArticle.article.related.length > 0 && (
                <>
                  <div className="subheading">Related articles</div>
                  <div className="related-list">
                    {activeArticle.article.related.map((relatedId) => {
                      const other = findArticle(relatedId)
                      return other ? (
                        <button key={relatedId} type="button" className="related-btn" onClick={() => setActiveArticleId(relatedId)}>
                          {other.article.title}
                        </button>
                      ) : null
                    })}
                  </div>
                </>
              )}
            </div>
            <div className="sheet-ft">
              <button type="button" className="btn-outline" onClick={() => { setActiveArticleId(null); helpCentreRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}>
                <i className="ti ti-arrow-left" />Back to Help Centre
              </button>
              <button type="button" className="btn-primary" onClick={() => setActiveArticleId(null)}>Done</button>
            </div>
          </div>
        )}
      </div>

      {/* Confirm Submission Modal */}
      <div className={`overlay${pendingTicket ? ' open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setPendingTicket(null) }}>
        {pendingTicket && (
          <div className="sheet narrow" role="dialog" aria-modal="true">
            <div className="sheet-hd">
              <div>
                <div className="sheet-kicker">Confirm submission</div>
                <h2 className="sheet-title">Submit this support request?</h2>
              </div>
              <button type="button" className="sheet-close" title="Close" onClick={() => setPendingTicket(null)}><i className="ti ti-x" /></button>
            </div>
            <div className="sheet-bd">
              <div className="demo-note">
                <i className="ti ti-info-circle" />
                <span>This prototype stores the request in this browser only. It is not sent to a real support team.</span>
              </div>
              <div className="summary-grid">
                {[
                  ['Reference', pendingTicket.ref],
                  ['Subject', pendingTicket.subject],
                  ['Category', pendingTicket.category],
                  ['Priority', pendingTicket.priority],
                  ['Module', pendingTicket.module],
                  ['Attachment', pendingTicket.attachment || 'None'],
                ].map(([label, val]) => (
                  <div className="summary-item" key={label}>
                    <div className="summary-lbl">{label}</div>
                    <div className="summary-value">{val}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="sheet-ft">
              <button type="button" className="btn-outline" onClick={() => setPendingTicket(null)}>Cancel</button>
              <button type="button" className="btn-primary" onClick={handleConfirmRequest}><i className="ti ti-check" />Confirm &amp; Save Locally</button>
            </div>
          </div>
        )}
      </div>

      {/* Ticket Detail Modal */}
      <div className={`overlay${activeTicket ? ' open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setActiveTicketRef(null) }}>
        {activeTicket && (
          <div className="sheet wide" role="dialog" aria-modal="true">
            <div className="sheet-hd">
              <div>
                <div className="sheet-kicker">{activeTicket.ref}</div>
                <h2 className="sheet-title">{activeTicket.subject}</h2>
              </div>
              <button type="button" className="sheet-close" title="Close" onClick={() => setActiveTicketRef(null)}><i className="ti ti-x" /></button>
            </div>
            <div className="sheet-bd">
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <span className={`status-badge ${STATUS_CLASS[activeTicket.status] || ''}`}>{activeTicket.status}</span>
                <span className={`status-badge ${PRIORITY_CLASS[activeTicket.priority] || ''}`}>{activeTicket.priority}</span>
              </div>
              <div className="detail-list">
                <div className="detail-row"><div className="detail-key">Category</div><div className="detail-val">{activeTicket.category}</div></div>
                <div className="detail-row"><div className="detail-key">Module</div><div className="detail-val">{activeTicket.module}</div></div>
                <div className="detail-row"><div className="detail-key">Submitted</div><div className="detail-val">{formatDateTime(activeTicket.submittedAt)}</div></div>
                <div className="detail-row"><div className="detail-key">Last updated</div><div className="detail-val">{formatDateTime(activeTicket.updatedAt)}</div></div>
                <div className="detail-row"><div className="detail-key">Attachment</div><div className="detail-val">{activeTicket.attachment || 'None'}</div></div>
                <div className="detail-row"><div className="detail-key">Description</div><div className="detail-val">{activeTicket.description}</div></div>
              </div>
              <div className="demo-note">
                <i className="ti ti-info-circle" />
                <span>This is a locally stored demonstration ticket. No real support agent has responded.</span>
              </div>
            </div>
            <div className="sheet-ft">
              <span className="ft-note">Demonstration ticket saved locally in this browser.</span>
              <button type="button" className="btn-primary" onClick={() => setActiveTicketRef(null)}>Close</button>
            </div>
          </div>
        )}
      </div>

      {/* System Status Modal */}
      <div className={`overlay${statusOpen ? ' open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setStatusOpen(false) }}>
        <div className="sheet narrow" role="dialog" aria-modal="true">
          <div className="sheet-hd">
            <div>
              <div className="sheet-kicker">Demonstration data</div>
              <h2 className="sheet-title">Simulated System Status</h2>
            </div>
            <button type="button" className="sheet-close" title="Close" onClick={() => setStatusOpen(false)}><i className="ti ti-x" /></button>
          </div>
          <div className="sheet-bd">
            <div className="demo-note">
              <i className="ti ti-info-circle" />
              <span>These indicators are static demonstration data and do not reflect real platform availability.</span>
            </div>
            <div className="status-row"><span className="status-name">Core platform</span><span className="status-badge resolved">Operational</span></div>
            <div className="status-row"><span className="status-name">Announcements &amp; notifications</span><span className="status-badge resolved">Operational</span></div>
            <div className="status-row"><span className="status-name">SMS gateway</span><span className="status-badge high">Degraded</span></div>
            <div className="status-row"><span className="status-name">Reports &amp; exports</span><span className="status-badge resolved">Operational</span></div>
          </div>
          <div className="sheet-ft">
            <span className="ft-note">Snapshot: 18 Nov 2026, 09:00</span>
            <button type="button" className="btn-primary" onClick={() => setStatusOpen(false)}>Close</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function AdminHelpSupport() {
  return (
    <AdminLayout
      topbarTitle="Account"
      topbarSub="Help & support centre"
      searchPlaceholder="Search guides, FAQs and tickets…"
      searchShortcut="⌘ K"
    >
      <HelpSupportInner />
    </AdminLayout>
  )
}
