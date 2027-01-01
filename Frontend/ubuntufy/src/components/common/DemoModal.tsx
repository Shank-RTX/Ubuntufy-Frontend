import { useEffect, useState, type FormEvent } from 'react'
import toast from 'react-hot-toast'

interface DemoModalProps {
  open: boolean
  onClose: () => void
}

export default function DemoModal({ open, onClose }: DemoModalProps) {
  const [school, setSchool] = useState('')
  const [email, setEmail] = useState('')

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    toast.success(`Thanks! We'll reach out to ${email.trim()} about ${school.trim()}.`)
    setSchool('')
    setEmail('')
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-surface-container-lowest/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="flex w-full max-w-md flex-col gap-5 rounded-2xl border border-outline-variant bg-surface-container p-8 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 id="demo-modal-title" className="font-h2 text-h2 font-bold text-on-surface">
            Request a School Demo
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close demo modal"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-outline-variant text-on-surface hover:bg-surface-container-high"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="ub-label-caps text-primary">School Name</span>
            <input
              type="text"
              required
              value={school}
              onChange={(event) => setSchool(event.target.value)}
              placeholder="e.g. Community Primary School"
              className="ub-input"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="ub-label-caps text-primary">Work Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="principal@school.co.za"
              className="ub-input"
            />
          </label>
          <button type="submit" className="ub-pill-gold mt-2 inline-flex min-h-[48px] items-center justify-center px-6 text-base">
            Schedule Walkthrough
          </button>
        </form>
      </div>
    </div>
  )
}
