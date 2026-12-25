export function normalizePhone(input: string): string {
  const digits = input.replace(/\D/g, '')
  if (digits.startsWith('0')) return `+27${digits.slice(1)}`
  if (digits.startsWith('27') && digits.length >= 11) return `+${digits}`
  return digits ? `+27${digits}` : ''
}

export function validatePhone(input: string): string | null {
  const digits = input.replace(/\D/g, '')
  if (digits.length < 9 || digits.length > 12) {
    return 'Enter a valid South African phone number (e.g. 82 123 4567).'
  }
  return null
}

export function formatPhone(input: string): string {
  const digits = input.replace(/\D/g, '').replace(/^27/, '').slice(0, 9)
  if (digits.length <= 2) return digits
  if (digits.length <= 5) return `${digits.slice(0, 2)} ${digits.slice(2)}`
  return `${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5)}`
}
