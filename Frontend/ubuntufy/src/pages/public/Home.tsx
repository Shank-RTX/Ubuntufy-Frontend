import { Link, useNavigate } from 'react-router-dom'
import PublicLayout from '../../components/layout/PublicLayout'

const heroImage =
  'https://lh3.googleusercontent.com/aida/ALJJyrB3MKpI5voLmYoWAnnFPyjCrqQpCvoXWJzKmyn60Y-rh3ClyL6CN4ilrUmjRTX9ACDxFza2b7kQS02acNXIw0OrDjHN0WKPNgbO-d6C3tv_-80FtcfzlLWLeDmgx2ivI7oIwVb5Biiyx7U_YX6ySFu-PKd6cdar63AX3ouIo33LgvuNvoIOIz4yG_Qr9wsZA7Ae3hVHUby1hN2XlWmQpKPhzTCd27mbcGg4CoFxhWmCjOpMwCXKu1wbfenC6bvF5w'
const classroomImage =
  'https://lh3.googleusercontent.com/aida/ALJJyrCLhgiUms5TbELetKqQPJLDh-jPeMGytC8DJME477o_eOYFuyTe7NJq7e_zyJP0eC_9cns6MysCuMhqsMXgqb9Za8Gq5sGza3Z8bpGy43cNswPUImLOJu3-iCXuWIrPr5FDeyX3xlodRX1fnFLLfWlXolL5W71QRzoYSfMNDmClt-PU_me4neTTiJ9GCiPpmpKNtQCj0uklK-oLjRXw92WJ3yITDoq1NV_labcGS5BJydgXd10cg8VzRWBq6g'
const notesImage =
  'https://lh3.googleusercontent.com/aida/ALJJyrAasD94BOqoU5u35Xk5tG2-a8NDaBMRANVaX_KSbViqMhEAr7Nng71QkW7ZRhh0jM0CiQy2W-JHhviaZghE5VscRjgwgteIN0WjYiKS8v4jZqfoqXAEUgC6H8VzhcMwJLGr9DVvAh5ZFqPUzmZJJFQXSQlCPmtXztwmtcq_5mFkACbIyWUA6Yd8pag6fQbjudGexz_kNhPO0L1nB-cOKZdanZmHR84OJqkeUf0XsLM6YjzAapQ4eE-UY7tqKBJL0g'

const pillars = [
  {
    icon: 'sms',
    iconClass: 'text-secondary-container',
    title: 'Direct SMS Outreach',
    description: 'Low-bandwidth messaging that reaches parents even without a smartphone or data plan.',
  },
  {
    icon: 'trending_up',
    iconClass: 'text-secondary-container',
    title: 'Marks & Performance',
    description: 'Clear academic journeys helping parents see where children excel and where support helps.',
  },
  {
    icon: 'handshake',
    iconClass: 'text-tertiary-fixed',
    title: 'Human-Centric Trust',
    description: 'Strengthening bonds between teachers, parents, and students through mutual respect.',
  },
  {
    icon: 'diversity_1',
    iconClass: 'text-tertiary-fixed',
    title: 'Community Accountability',
    description: 'Shared visibility so the entire village is empowered to support every child.',
  },
]

const stories = [
  {
    icon: 'bolt',
    iconWrap: 'bg-primary text-on-primary',
    title: 'Built for Local Reality',
    description:
      'Engineered to run smoothly on entry-level Android devices and low-bandwidth connections—no heavy graphics, no wasted data.',
  },
  {
    icon: 'healing',
    iconWrap: 'bg-secondary-fixed text-on-secondary-fixed',
    title: 'Healing Through Connection',
    description:
      'When families and educators share timely, honest updates, misunderstandings fade and communities heal around shared care for children.',
  },
  {
    icon: 'groups',
    iconWrap: 'bg-tertiary-fixed text-on-tertiary-fixed',
    title: 'Youth-Led Innovation',
    description:
      'Created by young entrepreneurs committed to turning lived community challenges into practical, dignified tools for schools.',
  },
]

export default function Home() {
  const navigate = useNavigate()

  return (
    <PublicLayout>
      <section className="ubuntu-hero-gradient-dark border-b border-outline-variant pb-16 pt-14 text-on-surface">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="flex flex-col items-start gap-6 lg:col-span-6">
              <span className="inline-flex items-center gap-2 rounded-full bg-secondary-container px-4 py-2 text-xs font-bold uppercase tracking-wider text-on-secondary">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">diversity_3</span>
                Ubuntu: I Am Because We Are
              </span>

              <h1 className="text-4xl font-bold leading-tight tracking-tight text-on-surface md:text-5xl lg:text-[56px] lg:leading-[1.1]">
                Connecting schools &amp; parents through simple communication.
              </h1>

              <p className="max-w-xl text-lg leading-relaxed text-on-surface-variant">
                Bridging the gap between the classroom and the home. Ubuntufy empowers South African school communities with calm, low-bandwidth updates for every student&apos;s journey.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/portal-selection')}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-secondary-container px-8 py-3.5 text-base font-bold text-on-secondary transition-colors hover:bg-secondary-fixed-dim"
                >
                  <span>Request a Demo</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">chevron_right</span>
                </button>
                <a
                  href="#features"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-primary px-8 py-3.5 text-base font-bold text-on-primary transition-colors hover:bg-primary-fixed"
                >
                  <span>Explore Features</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">chevron_right</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border-2 border-outline-variant bg-surface-container shadow-xl">
                <img
                  src={heroImage}
                  alt="Smiling South African students with backpacks and notebooks"
                  className="block h-auto w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-outline-variant bg-tertiary-container py-4 text-tertiary-fixed">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-6 md:flex-row md:items-center">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-tertiary-fixed text-on-tertiary-fixed">
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">campaign</span>
            </span>
            <p className="text-base font-bold">
              Built for South African schools: real-time SMS arrival alerts and digital notes that work on any device.
            </p>
          </div>
          <Link
            to="/portal-selection?role=parent"
            className="inline-flex min-h-[48px] shrink-0 items-center gap-1.5 rounded-full bg-tertiary-fixed px-5 py-2 text-base font-bold text-on-tertiary-fixed transition-colors hover:bg-[#62df7d]"
          >
            <span>Open Portal</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">chevron_right</span>
          </Link>
        </div>
      </section>

      <section className="border-b border-outline-variant bg-surface-container-lowest py-12">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-6 md:grid-cols-3">
          <Link
            to="/portal-selection?role=parent"
            className="group flex items-center justify-between gap-4 rounded-2xl border border-outline-variant bg-surface-container p-7 text-left text-on-surface shadow-sm transition-all hover:bg-surface-container-high"
          >
            <div className="flex items-center gap-4">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-on-primary">
                <span className="material-symbols-outlined text-[24px]" aria-hidden="true">school</span>
              </span>
              <div>
                <span className="block text-xl font-bold">Parent Login</span>
                <span className="text-sm text-on-surface-variant">Attendance, notes &amp; SMS alerts</span>
              </div>
            </div>
            <span className="material-symbols-outlined text-[24px] text-primary transition-transform group-hover:translate-x-1" aria-hidden="true">arrow_forward</span>
          </Link>

          <Link
            to="/portal-selection?role=teacher"
            className="group flex items-center justify-between gap-4 rounded-2xl bg-secondary-container p-7 text-left text-on-secondary shadow-sm transition-all hover:bg-secondary-fixed-dim"
          >
            <div className="flex items-center gap-4">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-on-secondary text-secondary-container">
                <span className="material-symbols-outlined text-[24px]" aria-hidden="true">person_book</span>
              </span>
              <div>
                <span className="block text-xl font-bold">Teacher Login</span>
                <span className="text-sm text-on-secondary/80">Roll call, marks &amp; observations</span>
              </div>
            </div>
            <span className="material-symbols-outlined text-[24px] transition-transform group-hover:translate-x-1" aria-hidden="true">arrow_forward</span>
          </Link>

          <Link
            to="/portal-selection?role=admin"
            className="group flex items-center justify-between gap-4 rounded-2xl border border-outline-variant bg-surface-container p-7 text-left text-on-surface shadow-sm transition-all hover:bg-surface-container-high"
          >
            <div className="flex items-center gap-4">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-tertiary-fixed text-on-tertiary-fixed">
                <span className="material-symbols-outlined text-[24px]" aria-hidden="true">admin_panel_settings</span>
              </span>
              <div>
                <span className="block text-xl font-bold">Admin Portal</span>
                <span className="text-sm text-on-surface-variant">School-wide insights &amp; setup</span>
              </div>
            </div>
            <span className="material-symbols-outlined text-[24px] text-tertiary-fixed transition-transform group-hover:translate-x-1" aria-hidden="true">arrow_forward</span>
          </Link>
        </div>
      </section>

      <section id="features" className="bg-surface-container-low py-20">
        <div className="mx-auto flex max-w-7xl flex-col gap-20 px-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-secondary">Functional Clarity</span>
            <h2 className="mt-2 text-3xl font-bold text-on-surface md:text-4xl">
              Designed to reduce cognitive load for educators and families
            </h2>
          </div>

          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-outline-variant bg-surface-container p-3">
                <img
                  src={classroomImage}
                  alt="Students in classroom with real-time presence tracking"
                  className="block h-auto w-full rounded-xl object-cover"
                />
              </div>
            </div>
            <div className="flex flex-col items-start gap-4 lg:col-span-6">
              <span className="inline-flex items-center rounded-full bg-primary px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-on-primary">
                Attendance
              </span>
              <h3 className="text-3xl font-bold text-on-surface md:text-4xl">Real-time Presence Tracking</h3>
              <p className="text-lg leading-relaxed text-on-surface-variant">
                Instant notifications to parents when students arrive or depart, fostering safety and peace of mind within the school community.
              </p>
              <Link
                to="/portal-selection?role=parent"
                className="mt-2 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-primary px-6 py-3 text-base font-bold text-on-primary transition-colors hover:bg-primary-fixed"
              >
                <span>See attendance alert</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="order-2 flex flex-col items-start gap-4 lg:order-1 lg:col-span-6">
              <span className="inline-flex items-center rounded-full bg-secondary-fixed px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-on-secondary-fixed">
                Collaboration
              </span>
              <h3 className="text-3xl font-bold text-on-surface md:text-4xl">Digital Notes &amp; Observations</h3>
              <p className="text-lg leading-relaxed text-on-surface-variant">
                Teachers can leave contextual notes about student behavior and milestones, creating a rich narrative of growth that goes beyond just numbers.
              </p>
              <Link
                to="/portal-selection?role=teacher"
                className="mt-2 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-secondary-container px-6 py-3 text-base font-bold text-on-secondary transition-colors hover:bg-secondary-fixed-dim"
              >
                <span>See the Interface</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">open_in_new</span>
              </Link>
            </div>
            <div className="order-1 lg:order-2 lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-outline-variant bg-surface-container p-3">
                <img
                  src={notesImage}
                  alt="Digital tablet showing student notes interface"
                  className="block h-auto w-full rounded-xl object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="philosophy" className="bg-surface-container-low pb-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-10 md:p-16">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="flex flex-col items-start gap-5 lg:col-span-5">
                <span className="text-xs font-bold uppercase tracking-wider text-secondary-container">Our Philosophy</span>
                <h2 className="text-3xl font-bold text-on-surface md:text-4xl">Built on the Philosophy of Ubuntu</h2>
                <p className="text-base leading-relaxed text-on-surface-variant">
                  Technology should never replace the human touch. Every feature is crafted to honor low-bandwidth realities and strengthen the bond between home and school.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/portal-selection')}
                  className="mt-2 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-secondary-container px-7 py-3.5 text-base font-bold text-on-secondary transition-colors hover:bg-secondary-fixed-dim"
                >
                  <span>Partner with us</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:col-span-7">
                {pillars.map((pillar) => (
                  <div key={pillar.title} className="flex flex-col gap-3">
                    <span className={`material-symbols-outlined text-[32px] ${pillar.iconClass}`} aria-hidden="true">{pillar.icon}</span>
                    <h3 className="text-xl font-bold text-on-surface">{pillar.title}</h3>
                    <p className="text-base leading-relaxed text-on-surface-variant">{pillar.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="story" className="border-y border-outline-variant bg-surface-container-lowest py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mx-auto mb-14 flex max-w-3xl flex-col items-center gap-4 text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-tertiary-fixed px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-on-tertiary-fixed">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">volunteer_activism</span>
              Our Story &amp; Purpose
            </span>
            <h2 className="text-3xl font-bold text-on-surface md:text-4xl">
              Made by young entrepreneurs to help heal our communities
            </h2>
            <p className="text-lg leading-relaxed text-on-surface-variant">
              Ubuntufy was founded by young South African builders who experienced the distance between school and home firsthand. Instead of waiting for someone else to fix it, we built a calm, accessible bridge so every parent can stay present in their child&apos;s education.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {stories.map((story) => (
              <div key={story.title} className="flex flex-col gap-4 rounded-2xl border border-outline-variant bg-surface-container p-8">
                <span className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${story.iconWrap}`}>
                  <span className="material-symbols-outlined text-[24px]" aria-hidden="true">{story.icon}</span>
                </span>
                <h3 className="text-xl font-bold text-on-surface">{story.title}</h3>
                <p className="text-base leading-relaxed text-on-surface-variant">{story.description}</p>
              </div>
            ))}
          </div>

          <div className="mt-16 flex flex-col items-center gap-6 text-center">
            <h2 className="text-3xl font-bold text-on-surface md:text-4xl">Ready to empower your school community?</h2>
            <p className="max-w-xl text-lg leading-relaxed text-on-surface-variant">
              Bring calm, transparent school-to-home communication to your teachers and families.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <button
                type="button"
                onClick={() => navigate('/portal-selection')}
                className="min-h-[48px] rounded-full bg-primary px-8 py-3.5 text-base font-bold text-on-primary transition-colors hover:bg-primary-fixed"
              >
                Request a Demo
              </button>
              <Link
                to="/portal-selection?role=parent"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-secondary-container px-8 py-3.5 text-base font-bold text-on-secondary transition-colors hover:bg-secondary-fixed-dim"
              >
                Open Portal Login
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  )
}
