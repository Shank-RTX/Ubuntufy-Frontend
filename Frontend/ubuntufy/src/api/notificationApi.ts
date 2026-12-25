import {
  initialActivity,
  initialAnnouncements,
  initialClasses,
  initialNotifications,
  initialSmsLogs,
  loadStore,
  saveStore,
} from './mockData'
import type { ActivityItem, Announcement, Notification, SchoolClass, SmsLog } from '../types/api.types'

let idSequence = 0

function nextId(prefix: string): string {
  idSequence += 1
  return `${prefix}-${Date.now()}-${idSequence}`
}

export function pushNotification(input: Omit<Notification, 'id' | 'date' | 'read'>): void {
  const list = loadStore<Notification[]>('notifications', initialNotifications)
  const notification: Notification = {
    id: nextId('NT'),
    date: 'Just now',
    read: false,
    ...input,
  }
  saveStore('notifications', [notification, ...list])
}

export function pushSmsLog(input: Omit<SmsLog, 'id' | 'sentAt' | 'status'>): void {
  const list = loadStore<SmsLog[]>('smsLogs', initialSmsLogs)
  const log: SmsLog = {
    id: nextId('SMS'),
    sentAt: 'Just now',
    status: 'Delivered',
    ...input,
  }
  saveStore('smsLogs', [log, ...list])
}

export function pushActivity(input: Omit<ActivityItem, 'id' | 'time'>): void {
  const list = loadStore<ActivityItem[]>('activity', initialActivity)
  saveStore('activity', [{ id: nextId('AC'), time: 'Just now', ...input }, ...list])
}

export const notificationApi = {
  async listNotifications(): Promise<Notification[]> {
    return loadStore<Notification[]>('notifications', initialNotifications)
  },
  async markAllRead(): Promise<Notification[]> {
    const list = loadStore<Notification[]>('notifications', initialNotifications).map((n) => ({ ...n, read: true }))
    saveStore('notifications', list)
    return list
  },
  async listAnnouncements(): Promise<Announcement[]> {
    return loadStore<Announcement[]>('announcements', initialAnnouncements)
  },
  async addAnnouncement(input: Omit<Announcement, 'id' | 'date' | 'status'>): Promise<Announcement> {
    const list = loadStore<Announcement[]>('announcements', initialAnnouncements)
    const item: Announcement = {
      id: `A-${Date.now()}`,
      date: 'Just now',
      status: 'Delivered',
      ...input,
    }
    saveStore('announcements', [item, ...list])
    pushNotification({ title: 'School announcement', body: input.subject, type: 'announcement' })
    pushSmsLog({ recipient: 'All parents', studentName: input.audience, message: `Ubuntufy: ${input.subject}`, type: 'Announcement' })
    return item
  },
  async listSmsLogs(): Promise<SmsLog[]> {
    return loadStore<SmsLog[]>('smsLogs', initialSmsLogs)
  },
  async listActivity(): Promise<ActivityItem[]> {
    return loadStore<ActivityItem[]>('activity', initialActivity)
  },
  async listClasses(): Promise<SchoolClass[]> {
    return loadStore<SchoolClass[]>('classes', initialClasses)
  },
}
