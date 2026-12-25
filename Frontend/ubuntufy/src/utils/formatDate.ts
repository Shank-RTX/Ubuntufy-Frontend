import dayjs from 'dayjs'

export function formatDate(value: string | Date, format = 'DD MMM YYYY'): string {
  return dayjs(value).format(format)
}

export function todayISO(): string {
  return dayjs().format('YYYY-MM-DD')
}

export function todayLabel(): string {
  return dayjs().format('D MMM YYYY')
}

export function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function percent(count: number, total: number): number {
  if (total === 0) return 0
  return Math.round((count / total) * 100)
}

export function gradeLabel(score: number): string {
  if (score >= 80) return 'Distinction'
  if (score >= 70) return 'Merit'
  if (score >= 50) return 'Pass'
  return 'Needs Support'
}
