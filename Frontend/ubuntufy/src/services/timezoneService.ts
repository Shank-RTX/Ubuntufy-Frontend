export const timezoneService = {
  zone: 'Africa/Johannesburg',
  now(): Date {
    return new Date()
  },
  schoolDayLabel(): string {
    return new Intl.DateTimeFormat('en-ZA', {
      timeZone: this.zone,
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(this.now())
  },
  schoolTimeLabel(): string {
    return new Intl.DateTimeFormat('en-ZA', {
      timeZone: this.zone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(this.now())
  },
}
