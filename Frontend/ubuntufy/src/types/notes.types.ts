export type NoteCategory = 'Homework' | 'Study Notes' | 'Reminder' | 'Resource' | 'Achievement' | 'General' | 'Academic' | 'Behavioural' | 'Wellbeing'

export interface Note {
  id: string
  title: string
  category: NoteCategory
  className: string
  date: string
  body: string
  studentId?: string
  studentName?: string
  parentName?: string
  author: string
}

export interface NewNoteInput {
  title: string
  category: NoteCategory
  body: string
  className: string
  studentId?: string
}
