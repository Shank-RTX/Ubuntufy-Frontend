import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import AuthLayout from '../../layouts/AuthLayout'
import OTPForm from '../../components/auth/OTPForm'
import { useAuth } from '../../hooks/useAuth'
import { tokenService } from '../../services/tokenService'
import { homeForRole, isRole } from '../../utils/roleHelpers'
import { toastMessages } from '../../utils/toastMessages'
import type { Role } from '../../types/auth.types'

export default function VerifyOTP() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { verifyOtp } = useAuth()
  const [loading, setLoading] = useState(false)

  const pending = tokenService.getPendingLogin()
  const roleParam = searchParams.get('role')
  const role: Role = isRole(roleParam) ? roleParam : (pending?.role ?? 'parent')
  const phone = searchParams.get('phone') ?? pending?.phone ?? ''

  async function handleVerify(code: string) {
    if (!phone) {
      toast.error('Missing phone number. Please start again.')
      navigate(`/login?role=${role}`)
      return
    }
    setLoading(true)
    try {
      await verifyOtp({ phone, role, code })
      toast.success(toastMessages.loginSuccess)
      navigate(homeForRole(role), { replace: true })
    } catch (error) {
      const message = error instanceof Error ? error.message : toastMessages.error
      toast.error(message)
      throw error
    } finally {
      setLoading(false)
    }
  }

  function handleResend() {
    toast.success(toastMessages.otpResent)
  }

  function handleChangePhone() {
    navigate(`/login?role=${role}`)
  }

  return (
    <AuthLayout>
      <div className="mb-6 flex items-center justify-between gap-4">
        <Link
          to={`/login?role=${role}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-on-surface"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
          <span>Back</span>
        </Link>
      </div>
      <OTPForm
        phone={phone}
        loading={loading}
        onVerify={handleVerify}
        onResend={handleResend}
        onChangePhone={handleChangePhone}
      />
    </AuthLayout>
  )
}
