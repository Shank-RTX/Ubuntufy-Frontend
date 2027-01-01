export const SCHOOL_NAME = 'Westridge High School'
export const SCHOOL_CIRCUIT = 'Circuit 04'
export const SCHOOL_EMIS = '700231904'
export const APP_VERSION = 'V2.8.2'
export const DEMO_OTP = '123456'
export const ROLE_HOME: Record<'parent' | 'teacher' | 'admin', string> = {
  parent: '/parent',
  teacher: '/teacher',
  admin: '/admin',
}
export const LANGUAGES = ['English', 'isiZulu', 'isiXhosa', 'Sesotho', 'Afrikaans'] as const
export const SUBJECTS = [
  'Mathematics',
  'English HL',
  'Physical Science',
  'Life Sciences',
  'History',
  'Geography',
  'Business Studies',
  'Life Orientation',
] as const
export const ASSESSMENT_TYPES = ['Class Test', 'Assignment', 'Exam', 'Practical', 'Essay', 'Trial Exam'] as const
export const NOTE_CATEGORIES = ['Homework', 'Study Notes', 'Reminder', 'Resource', 'Achievement', 'General', 'Academic', 'Behavioural', 'Wellbeing'] as const
