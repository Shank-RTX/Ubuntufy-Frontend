import { initialNotes, loadStore, saveStore } from './mockData'
import { pushActivity, pushNotification, pushSmsLog } from './notificationApi'
import type { NewNoteInput, Note } from '../types/notes.types'
import { todayLabel } from '../utils/formatDate'

const KEY = 'notes'

function notes(): Note[] {
  return loadStore<Note[]>(KEY, initialNotes)
}

export const notesApi = {
  async listNotes(): Promise<Note[]> {
    return notes()
  },
  async addNote(input: NewNoteInput, author = 'Mr. Sipho Ndlovu'): Promise<Note> {
    const list = notes()
    const note: Note = {
      id: `N-${Date.now()}`,
      title: input.title,
      category: input.category,
      body: input.body,
      className: input.className,
      studentId: input.studentId,
      date: todayLabel(),
      author,
    }
    saveStore(KEY, [note, ...list])
    pushNotification({
      title: 'Teacher note shared',
      body: `${note.title}${note.studentId ? ` · ${note.studentId}` : ''} by ${author}.`,
      type: 'notes',
    })
    pushSmsLog({
      recipient: note.studentId ? 'Parent on record' : `Parents of ${note.className}`,
      studentName: note.studentId ?? note.className,
      message: `Ubuntufy: New ${note.category.toLowerCase()} — ${note.title}`,
      type: 'Announcement',
    })
    pushActivity({
      title: 'Note shared',
      detail: `${note.title} · ${note.className}`,
      icon: 'note',
      tone: 'teal',
    })
    return note
  },
}
