import { useState, type FormEvent } from 'react'
import Button from '../common/Button'
import Input from '../common/Input'
import type { Role } from '../../types/auth.types'
import { roleLabel } from '../../utils/roleHelpers'
import { validatePhone } from '../../utils/validatePhone'

interface PhoneInputFormProps {
  role: Role
  loading?: boolean
  onSubmit: (phone: string) => Promise<void>
}

export default function PhoneInputForm({ role, loading = false, onSubmit }: PhoneInputFormProps) {
  const [phone, setPhone] = useState('')
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const validationError = validatePhone(phone)
    if (validationError) {
      setError(validationError)
      return
    }
    setError(null)
    await onSubmit(phone)
  }

  return (
    <form onSubmit={handleSubmit} className="ub-card flex flex-col gap-5 p-7 sm:p-9">
      <div className="flex items-center gap-3 rounded-2xl border border-outline-variant bg-surface-container p-4">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary-container text-on-secondary">
          <span className="material-symbols-outlined text-[22px]">
            {role === 'parent' ? 'family_restroom' : role === 'teacher' ? 'person_book' : 'admin_panel_settings'}
          </span>
        </span>
        <div>
          <p className="ub-label-caps text-primary">Selected portal</p>
          <p className="mt-0.5 text-lg font-bold text-on-surface">{roleLabel(role)}</p>
        </div>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-on-surface md:text-[32px] md:leading-[40px]">
          Enter your phone number
        </h1>
        <p className="mt-2 text-sm text-on-surface-variant md:text-base">
          We'll send a one-time code by SMS to verify it's you. Use the number your school has on record.
        </p>
      </div>

      <Input
        label="Phone number"
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        placeholder="82 123 4567"
        prefixLabel="+27"
        value={phone}
        error={error}
        onChange={(event) => {
          setPhone(event.target.value.replace(/[^\d\s]/g, ''))
          if (error) setError(null)
        }}
        required
      />

      <Button type="submit" icon="arrow_forward" loading={loading} fullWidth size="lg">
        Send verification code
      </Button>

      <p className="text-center text-sm text-on-surface-variant">
        Protecting your child's information with a simple, low-data sign-in.
      </p>
    </form>
  )
}
