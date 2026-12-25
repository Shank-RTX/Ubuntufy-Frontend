import { useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react'
import Button from '../common/Button'
import { DEMO_OTP } from '../../utils/constants'

interface OTPFormProps {
  phone: string
  loading?: boolean
  onVerify: (code: string) => Promise<void>
  onResend?: () => void
  onChangePhone?: () => void
}

export default function OTPForm({ phone, loading = false, onVerify, onResend, onChangePhone }: OTPFormProps) {
  const [digits, setDigits] = useState<string[]>(Array(6).fill(''))
  const [error, setError] = useState<string | null>(null)
  const [resent, setResent] = useState(false)
  const refs = useRef<Array<HTMLInputElement | null>>([])

  function setDigit(index: number, value: string) {
    const clean = value.replace(/\D/g, '').slice(-1)
    setDigits((prev) => {
      const next = [...prev]
      next[index] = clean
      return next
    })
    if (clean && index < 5) refs.current[index + 1]?.focus()
    if (error) setError(null)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>, index: number) {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      refs.current[index - 1]?.focus()
    } else if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault()
      refs.current[index - 1]?.focus()
    } else if (event.key === 'ArrowRight' && index < 5) {
      event.preventDefault()
      refs.current[index + 1]?.focus()
    }
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    const text = event.clipboardData.getData('text')
    const pasted = text.replace(/\D/g, '').slice(0, 6).split('')
    if (!pasted.length) return
    event.preventDefault()
    const next = Array(6).fill('')
    pasted.forEach((digit, index) => { next[index] = digit })
    setDigits(next)
    refs.current[Math.min(pasted.length, 5)]?.focus()
    if (error) setError(null)
  }

  async function handleSubmit() {
    const code = digits.join('')
    if (code.length !== 6) {
      setError('Please enter all 6 digits (or paste your code).')
      return
    }
    setError(null)
    try {
      await onVerify(code)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed. Please try again.')
    }
  }

  return (
    <div className="ub-card flex flex-col gap-5 p-7 sm:p-9">
      <div className="flex items-center gap-3 rounded-2xl border border-outline-variant bg-surface-container p-4">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-on-primary">
          <span className="material-symbols-outlined text-[22px]">sms</span>
        </span>
        <div>
          <p className="font-bold text-on-surface">Check your messages</p>
          <p className="text-sm text-on-surface-variant">Code sent to {phone || 'your phone'} · expires soon</p>
        </div>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-on-surface md:text-[32px] md:leading-[40px]">
          Verify your number
        </h1>
        <p className="mt-2 text-sm text-on-surface-variant">
          Enter the 6-digit one-time code. For this demo, use <strong className="font-bold text-secondary">{DEMO_OTP}</strong>.
        </p>
      </div>

      <div>
        <p className="mb-3 text-sm font-bold text-on-surface">One-time code</p>
        <div className="flex gap-2 sm:gap-3">
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(element) => { refs.current[index] = element }}
              value={digit}
              onChange={(event) => setDigit(index, event.target.value)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              onPaste={handlePaste}
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={1}
              aria-label={`Digit ${index + 1}`}
              className="h-14 w-full min-w-0 rounded-xl border border-outline-variant bg-surface-lowest text-center text-xl font-bold text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 sm:h-16"
            />
          ))}
        </div>
        <p className={`mt-3 text-sm ${resent ? 'font-semibold text-tertiary-fixed' : 'text-on-surface-variant'}`}>
          {resent ? 'A new 6-digit code was sent (demo).' : 'Tip: you can paste the full 6-digit code.'}
        </p>
        {error && <p className="mt-2 text-sm text-error" role="alert">{error}</p>}
      </div>

      <Button type="button" icon="verified_user" loading={loading} fullWidth size="lg" onClick={handleSubmit}>
        Verify &amp; continue
      </Button>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <button type="button" onClick={() => { setResent(true); onResend?.() }} className="font-bold text-primary hover:underline">
          Resend code
        </button>
        {onChangePhone && (
          <button type="button" onClick={onChangePhone} className="text-on-surface-variant hover:text-on-surface hover:underline">
            Change phone number
          </button>
        )}
      </div>
    </div>
  )
}
