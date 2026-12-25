export interface Mark extends MarkSummary {
  studentId: string
  studentName: string
  subject: string
  type: string
  score: number
  term: string
  date: string
  time?: string
}

export interface NewMarkInput {
  studentId: string
  subject: string
  type: string
  score: number
  term: string
}

export interface MarkSummary {
  id: string
  subject: string
  type: string
  score: number
}
