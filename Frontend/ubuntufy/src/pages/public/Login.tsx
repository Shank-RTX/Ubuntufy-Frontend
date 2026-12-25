import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import AuthLayout from '../../layouts/AuthLayout'
import PhoneInputForm from '../../components/auth/PhoneInputForm'
import { useAuth } from '../../hooks/useAuth'
import { isRole } from '../../utils/roleHelpers'
import { toastMessages } from '../../utils/toastMessages'
import type { Role } from '../../types/auth.types'

export default function Login() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { requestOtp } = useAuth()
  const [loading, setLoading] = useState(false)

  const roleParam = searchParams.get('role')
  const role: Role = isRole(roleParam) ? roleParam : 'parent'

  async function handleSubmit(phone: string) {
    setLoading(true)
    try {
      await requestOtp({ phone, role })
      toast.success(toastMessages.otpSent)
      navigate(`/verify-otp?role=${role}&phone=${encodeURIComponent(phone)}`)
    } catch (error) {
      const message = error instanceof Error ? error.message : toastMessages.error
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <div className="mb-6 flex items-center justify-between gap-4">
        <Link
          to="/portal-selection"
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-on-surface"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
          <span>Back to Portal Selection</span>
        </Link>
      </div>
      <PhoneInputForm role={role} loading={loading} onSubmit={handleSubmit} />
    </AuthLayout>
  )
}
