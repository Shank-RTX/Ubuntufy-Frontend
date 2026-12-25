import type { ReactNode } from 'react'
import PublicLayout from '../components/layout/PublicLayout'

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <PublicLayout>
      <div className="ubuntu-hero-gradient-dark mx-auto flex min-h-[calc(100vh-160px)] max-w-md flex-col justify-center px-4 py-12">
        {children}
      </div>
    </PublicLayout>
  )
}
