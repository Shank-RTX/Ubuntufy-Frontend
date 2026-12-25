import { useMemo, useState } from 'react'
import { clsx } from 'clsx'
import toast from 'react-hot-toast'
import Button from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import Loader from '../../components/common/Loader'
import PageHeader from '../../components/common/PageHeader'
import { useAttendance } from '../../hooks/useAttendance'
import TeacherLayout from '../../layouts/TeacherLayout'
import type { AttendanceEntry, AttendanceStatus } from '../../types/attendance.types'
import { toastMessages } from '../../utils/toastMessages'

function statusButtonClass(status: AttendanceStatus, active: boolean): string {
  if (!active) {
    return 'border-outline-variant bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
  }
  if (status === 'present') return 'border-[#7ffc97] bg-tertiary-fixed text-on-tertiary-fixed'
  if (status === 'late') return 'border-secondary-container bg-secondary-container text-on-secondary'
  return 'border-[#ffb4ab] bg-error text-error-container'
}

export default function Attendance() {
  const { registers, loading, saveDraft, submit } = useAttendance()
  const [selectedClassId, setSelectedClassId] = useState('')
  const [saving, setSaving] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const selectedRegister = useMemo(
    () => {
      const exists = registers.some((register) => register.classId === selectedClassId)
      const activeId = selectedClassId && exists ? selectedClassId : registers[0]?.classId
      return registers.find((register) => register.classId === activeId)
    },
    [registers, selectedClassId],
  )
  const activeClassId = selectedRegister?.classId ?? ''
  const [overrides, setOverrides] = useState<Record<string, AttendanceEntry[]>>({})

  const baseEntries = selectedRegister ? selectedRegister.entries.map((entry) => ({ ...entry })) : []
  const entries = activeClassId && overrides[activeClassId] ? overrides[activeClassId] : baseEntries

  const counts = useMemo(() => {
    const present = entries.filter((entry) => entry.status === 'present').length
    const late = entries.filter((entry) => entry.status === 'late').length
    const absent = entries.filter((entry) => entry.status === 'absent').length
    const marked = present + late + absent
    return { total: entries.length, present, late, absent, marked }
  }, [entries])

  function setStatus(studentId: string, status: AttendanceStatus) {
    if (!activeClassId) return
    setOverrides((current) => {
      const source = current[activeClassId] ?? baseEntries
      return {
        ...current,
        [activeClassId]: source.map((entry) => (entry.studentId === studentId ? { ...entry, status } : entry)),
      }
    })
  }

  async function handleSaveDraft() {
    if (!selectedRegister) return
    setSaving(true)
    try {
      await saveDraft(selectedRegister.classId, entries)
      setOverrides((current) => { const next = { ...current }; delete next[selectedRegister.classId]; return next })
      toast.success(toastMessages.attendanceSaved)
    } catch {
      toast.error(toastMessages.error)
    } finally {
      setSaving(false)
    }
  }

  async function handleSubmit() {
    if (!selectedRegister) return
    setSubmitting(true)
    try {
      await submit(selectedRegister.classId, entries)
      setOverrides((current) => { const next = { ...current }; delete next[selectedRegister.classId]; return next })
      toast.success(toastMessages.attendanceSubmitted)
    } catch {
      toast.error(toastMessages.error)
    } finally {
      setSubmitting(false)
    }
  }

  const busy = saving || submitting
  const canAct = !busy && counts.marked > 0 && Boolean(selectedRegister)

  return (
    <TeacherLayout>
      <div className="flex flex-col gap-6">
        <PageHeader
          eyebrow="Daily Register"
          title="Attendance"
          subtitle="Mark learner attendance for your classes, save a draft, and submit when the register is complete."
          action={
            selectedRegister?.submitted ? (
              <span className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-tertiary-fixed/15 px-5 text-sm font-bold text-tertiary-fixed">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">check_circle</span>
                Register submitted
              </span>
            ) : undefined
          }
        />

        {loading ? (
          <Loader label="Loading attendance registers…" />
        ) : registers.length === 0 ? (
          <EmptyState
            icon="fact_check"
            title="No registers available"
            description="Class registers will appear here once they are assigned to you."
          />
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              {registers.map((register) => {
                const active = register.classId === selectedRegister?.classId
                return (
                  <button
                    key={register.classId}
                    type="button"
                    onClick={() => setSelectedClassId(register.classId)}
                    className={clsx(
                      'inline-flex min-h-[48px] items-center gap-2 rounded-full border px-5 text-sm font-bold transition-colors',
                      active
                        ? 'border-secondary-container bg-secondary-container text-on-secondary'
                        : 'border-outline-variant bg-surface-container-low text-on-surface-variant hover:bg-surface-container',
                    )}
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">groups</span>
                    {register.className}
                    {register.submitted && (
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">verified</span>
                    )}
                  </button>
                )
              })}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
              <div className="ub-card p-5">
                <p className="ub-label-caps text-outline">Total</p>
                <p className="mt-2 text-3xl font-bold text-on-surface">{counts.total}</p>
                <p className="mt-1 text-sm text-on-surface-variant">Learners in class</p>
              </div>
              <div className="ub-card p-5">
                <p className="ub-label-caps text-tertiary-fixed">Present</p>
                <p className="mt-2 text-3xl font-bold text-tertiary-fixed">{counts.present}</p>
                <p className="mt-1 text-sm text-on-surface-variant">Marked present</p>
              </div>
              <div className="ub-card p-5">
                <p className="ub-label-caps text-secondary">Late</p>
                <p className="mt-2 text-3xl font-bold text-secondary">{counts.late}</p>
                <p className="mt-1 text-sm text-on-surface-variant">Arrived late</p>
              </div>
              <div className="ub-card p-5">
                <p className="ub-label-caps text-error">Absent</p>
                <p className="mt-2 text-3xl font-bold text-error">{counts.absent}</p>
                <p className="mt-1 text-sm text-on-surface-variant">Not present</p>
              </div>
              <div className="ub-card p-5">
                <p className="ub-label-caps text-primary">Marked</p>
                <p className="mt-2 text-3xl font-bold text-primary">{counts.marked}</p>
                <p className="mt-1 text-sm text-on-surface-variant">of {counts.total} recorded</p>
              </div>
            </div>

            <div className="ub-card overflow-hidden">
              <div className="flex flex-col gap-3 border-b border-outline-variant px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-bold text-on-surface">{selectedRegister?.className}</h2>
                  <p className="text-sm text-on-surface-variant">
                    {selectedRegister?.date} · Tap a status to mark each learner.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    icon="save"
                    loading={saving}
                    disabled={!canAct}
                    onClick={() => void handleSaveDraft()}
                  >
                    Save Draft
                  </Button>
                  <Button
                    icon="send"
                    loading={submitting}
                    disabled={!canAct}
                    onClick={() => void handleSubmit()}
                  >
                    Finalise &amp; Submit
                  </Button>
                </div>
              </div>

              {entries.length === 0 ? (
                <div className="p-5">
                  <EmptyState
                    icon="person_off"
                    title="No learners in this register"
                    description="Learners assigned to this class will appear here."
                  />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-outline-variant bg-surface-lowest text-xs font-bold uppercase tracking-wider text-outline">
                        <th className="px-5 py-4">Learner</th>
                        <th className="px-5 py-4">Grade</th>
                        <th className="px-5 py-4">Status</th>
                        <th className="px-5 py-4 text-right">Mark as</th>
                      </tr>
                    </thead>
                    <tbody>
                      {entries.map((entry) => (
                        <tr key={entry.studentId} className="border-b border-outline-variant/60 last:border-0 hover:bg-surface-container/40">
                          <td className="px-5 py-4">
                            <p className="font-bold text-on-surface">{entry.studentName}</p>
                            <p className="text-xs text-outline">{entry.studentId}</p>
                          </td>
                          <td className="px-5 py-4">
                            <span className="rounded-full bg-primary/15 px-3 py-1 text-xs font-bold text-primary">
                              {entry.grade}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={clsx(
                                'inline-flex rounded-full px-3 py-1 text-xs font-bold capitalize',
                                entry.status === 'present' && 'bg-tertiary-fixed text-on-tertiary-fixed',
                                entry.status === 'late' && 'bg-secondary-container text-on-secondary',
                                entry.status === 'absent' && 'bg-error text-error-container',
                                entry.status === 'unmarked' && 'bg-surface-container text-on-surface-variant',
                              )}
                            >
                              {entry.status}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex justify-end gap-2">
                              {(['present', 'late', 'absent'] as const).map((status) => {
                                const active = entry.status === status
                                const label = status === 'present' ? 'Present' : status === 'late' ? 'Late' : 'Absent'
                                const icon = status === 'present' ? 'check' : status === 'late' ? 'schedule' : 'close'
                                return (
                                  <button
                                    key={status}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => setStatus(entry.studentId, status)}
                                    className={clsx(
                                      'inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 text-xs font-bold transition-colors',
                                      statusButtonClass(status, active),
                                    )}
                                  >
                                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">{icon}</span>
                                    {label}
                                  </button>
                                )
                              })}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </TeacherLayout>
  )
}
