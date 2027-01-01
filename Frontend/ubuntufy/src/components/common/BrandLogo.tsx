import { Link } from 'react-router-dom'

interface BrandLogoProps {
  variant?: 'nav' | 'footer'
  className?: string
}

function CommunityGlyph({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="currentColor" aria-hidden="true">
      <circle cx="24" cy="15.5" r="5.2" />
      <path d="M11 38c0-7.2 5.8-11.5 13-11.5S37 30.8 37 38" />
      <circle cx="10.5" cy="24" r="3.2" opacity="0.72" />
      <path d="M3.5 37.5c0-4.9 3.1-8 7-8 1.3 0 2.4.3 3.4.8-1.7 1.9-2.6 4.3-2.6 7.2H3.5Z" opacity="0.72" />
      <circle cx="37.5" cy="24" r="3.2" opacity="0.72" />
      <path d="M34.1 30.3c1-.5 2.1-.8 3.4-.8 3.9 0 7 3.1 7 8h-7.8c0-2.9-.9-5.3-2.6-7.2Z" opacity="0.72" />
    </svg>
  )
}

export default function BrandLogo({ variant = 'nav', className = '' }: BrandLogoProps) {
  return (
    <Link to="/" className={`flex shrink-0 items-center gap-2.5 ${className}`} aria-label="Ubuntufy home">
      {variant === 'nav' ? (
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-secondary-container text-on-secondary-fixed">
          <CommunityGlyph className="h-6 w-6" />
        </span>
      ) : (
        <span className="inline-flex h-8 w-8 items-center justify-center text-secondary-container">
          <CommunityGlyph className="h-8 w-8" />
        </span>
      )}
      <span className="font-h1 text-h1-mobile font-bold tracking-tight text-on-surface">ubuntufy</span>
    </Link>
  )
}
