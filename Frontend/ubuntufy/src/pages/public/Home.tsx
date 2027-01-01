import { useState } from 'react'
import { Link } from 'react-router-dom'
import PublicLayout from '../../components/layout/PublicLayout'
import DemoModal from '../../components/common/DemoModal'

const heroImage = '/images/ubuntufy-hero.svg'
const classroomImage = '/images/ubuntufy-classroom.svg'
const notesImage = '/images/ubuntufy-notes.svg'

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
    description: 'Runs smoothly on entry-level phones and low bandwidth.',
  },
  {
    icon: 'healing',
    iconWrap: 'bg-secondary-fixed text-on-secondary-fixed',
    title: 'Healing Through Connection',
    description: 'Timely updates turn distance into trust.',
  },
  {
    icon: 'groups',
    iconWrap: 'bg-tertiary-fixed text-on-tertiary-fixed',
    title: 'Youth-Led Innovation',
    description: 'Made by young South Africans for local schools.',
  },
]

type FeatureId = 'attendance' | 'notes' | 'sms' | 'marks'

interface Feature {
  id: FeatureId
  step: string
  badge: string
  badgeClass: string
  checkClass: string
  title: string
  description: string
  points: string[]
  canvasClass: string
  next: { href: string; eyebrow: string; title: string }
}

const features: Feature[] = [
  {
    id: 'attendance',
    step: '01 / 04',
    badge: 'Attendance',
    badgeClass: 'bg-primary text-on-primary',
    checkClass: 'text-tertiary-fixed',
    title: 'Real-time Presence Tracking',
    description:
      'Instant notifications to parents when students arrive or depart, fostering safety and peace of mind within the school community.',
    points: [
      'Parents know the moment their child arrives safely.',
      'Teachers mark attendance in seconds, not minutes.',
      'Works on low-bandwidth connections and any device.',
    ],
    canvasClass: 'ub-feature-canvas',
    next: { href: '#feature-notes', eyebrow: 'Next Feature · 02 / 04', title: 'Digital Notes & Observations' },
  },
  {
    id: 'notes',
    step: '02 / 04',
    badge: 'Collaboration',
    badgeClass: 'bg-secondary-fixed text-on-secondary-fixed',
    checkClass: 'text-secondary-container',
    title: 'Digital Notes & Observations',
    description:
      'Teachers can leave contextual notes about student behavior and milestones, creating a rich narrative of growth that goes beyond just numbers.',
    points: [
      'Capture milestones, behaviour, and classroom moments.',
      'Parents see a clear, human story of their child’s growth.',
      'Simple for teachers to write, simple for families to read.',
    ],
    canvasClass: 'ub-feature-canvas ub-feature-canvas-gold',
    next: { href: '#feature-sms', eyebrow: 'Next Feature · 03 / 04', title: 'Direct SMS Outreach' },
  },
  {
    id: 'sms',
    step: '03 / 04',
    badge: 'Low-bandwidth',
    badgeClass: 'bg-secondary-container text-on-secondary-fixed',
    checkClass: 'text-secondary-container',
    title: 'Direct SMS Outreach',
    description:
      'Low-bandwidth messaging that reaches parents even without a smartphone or data plan — so no family is left out of their child’s school life.',
    points: [
      'Works on any phone, including basic feature phones.',
      'No app download and no mobile data required.',
      'Arrival alerts and school updates delivered straight to parents.',
    ],
    canvasClass: 'ub-feature-canvas ub-feature-canvas-green',
    next: { href: '#feature-marks', eyebrow: 'Next Feature · 04 / 04', title: 'Marks & Performance' },
  },
  {
    id: 'marks',
    step: '04 / 04',
    badge: 'Academic progress',
    badgeClass: 'bg-tertiary-fixed text-on-tertiary-fixed',
    checkClass: 'text-tertiary-fixed',
    title: 'Marks & Performance',
    description:
      'Clear academic journeys helping parents see where children excel and where support helps — so families can encourage growth at the right time.',
    points: [
      'See subject marks and progress in one clear view.',
      'Spot where a child is excelling and where support is needed.',
      'Builds a shared understanding between teachers and parents.',
    ],
    canvasClass: 'ub-feature-canvas',
    next: { href: '#philosophy', eyebrow: 'Beyond the Features', title: 'Built on the Philosophy of Ubuntu' },
  },
]

function NextFeatureButton({
  href,
  eyebrow,
  title,
  icon = 'south',
}: {
  href: string
  eyebrow: string
  title: string
  icon?: string
}) {
  return (
    <a href={href} className="ub-next-feature group">
      <span className="flex flex-col gap-0.5 text-left">
        <span className="ub-label-caps uppercase text-secondary">{eyebrow}</span>
        <span className="font-button text-button font-bold text-on-surface transition-colors group-hover:text-secondary-fixed">
          {title}
        </span>
      </span>
      <span className="ub-next-feature-badge">
        <span className="material-symbols-outlined text-[22px]" aria-hidden="true">{icon}</span>
      </span>
    </a>
  )
}

function FeatureVisual({ id }: { id: FeatureId }) {
  if (id === 'attendance') {
    return (
      <div className="ub-visual-frame">
        <div className="ub-visual-frame-inner p-3">
          <img
            src={classroomImage}
            alt="Illustration of a classroom with real-time attendance tracking"
            className="block h-auto w-full rounded-2xl object-cover"
            width={640}
            height={420}
            loading="lazy"
          />
        </div>
      </div>
    )
  }

  if (id === 'notes') {
    return (
      <div className="ub-visual-frame">
        <div className="ub-visual-frame-inner p-3">
          <img
            src={notesImage}
            alt="Illustration of a tablet showing digital student notes and observations"
            className="block h-auto w-full rounded-2xl object-cover"
            width={640}
            height={420}
            loading="lazy"
          />
        </div>
      </div>
    )
  }

  if (id === 'sms') {
    return (
      <div className="ub-visual-frame">
        <div className="ub-visual-frame-inner flex items-center justify-center p-8 md:p-12">
          <div className="w-full max-w-sm rounded-2xl border border-outline-variant bg-surface-container-lowest p-5 shadow-xl">
            <div className="mb-4 flex items-center gap-3 border-b border-outline-variant pb-4">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-secondary-container text-on-secondary-fixed">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">sms</span>
              </span>
              <div>
                <p className="font-button text-button font-bold text-on-surface">Ubuntufy</p>
                <p className="font-label-caps text-label-caps uppercase text-on-surface-variant">SMS update</p>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <div className="max-w-[85%] rounded-2xl rounded-tl-md bg-primary-container px-4 py-3">
                <p className="font-body-md text-body-md text-on-surface">Good morning, Thabo arrived safely at school at 07:58.</p>
              </div>
              <div className="max-w-[85%] rounded-2xl rounded-tl-md bg-surface-container px-4 py-3">
                <p className="font-body-md text-body-md text-on-surface">Reminder: Parent meeting tomorrow at 15:00 in Hall A.</p>
              </div>
              <p className="pt-1 font-label-caps text-label-caps uppercase text-tertiary-fixed">Delivered · No data needed</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="ub-visual-frame">
      <div className="ub-visual-frame-inner flex items-center justify-center p-8 md:p-12">
        <div className="flex w-full max-w-sm flex-col gap-5">
          <div className="flex items-center justify-between">
            <p className="font-h2 text-h2 font-bold text-on-surface">Term progress</p>
            <span className="rounded-full bg-tertiary-fixed px-3 py-1 font-label-caps text-label-caps uppercase text-on-tertiary-fixed">On track</span>
          </div>
          {[
            { subject: 'Mathematics', value: 72, color: 'bg-primary' },
            { subject: 'English', value: 81, color: 'bg-secondary-container' },
            { subject: 'Natural Sciences', value: 68, color: 'bg-tertiary-fixed' },
            { subject: 'Life Skills', value: 90, color: 'bg-primary' },
          ].map((row) => (
            <div key={row.subject} className="flex flex-col gap-2">
              <div className="flex items-center justify-between font-body-md text-body-md">
                <span className="font-semibold text-on-surface">{row.subject}</span>
                <span className="font-bold text-on-surface-variant">{row.value}%</span>
              </div>
              <div className="h-3 rounded-full bg-surface-container-lowest">
                <div className={`h-3 rounded-full ${row.color}`} style={{ width: `${row.value}%` }} />
              </div>
            </div>
          ))}
          <p className="pt-2 font-body-md text-body-md text-on-surface-variant">A clear view for parents — no spreadsheets, no confusion.</p>
        </div>
      </div>
    </div>
  )
}

function FeatureSection({ feature, index }: { feature: Feature; index: number }) {
  const reversed = index % 2 === 1

  return (
    <section
      id={`feature-${feature.id}`}
      className={`${feature.canvasClass} flex min-h-[100svh] items-center border-b border-outline-variant px-6 py-20`}
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
        <div className={`order-1 lg:col-span-6 ${reversed ? 'lg:order-2' : 'lg:order-1'}`}>
          <FeatureVisual id={feature.id} />
        </div>
        <div className={`order-2 flex flex-col items-start gap-6 lg:col-span-6 ${reversed ? 'lg:order-1' : 'lg:order-2'}`}>
          <div className="flex w-full max-w-md items-center gap-4">
            <span className="font-label-caps text-label-caps font-bold uppercase tracking-widest text-secondary">
              {feature.step}
            </span>
            <span className="h-px flex-1 bg-gradient-to-r from-secondary-container/60 to-transparent" />
          </div>
          <span className={`inline-flex items-center rounded-full px-4 py-1.5 font-label-caps text-label-caps font-bold uppercase tracking-wider ${feature.badgeClass}`}>
            {feature.badge}
          </span>
          <h3 className="font-h1 text-display-lg-mobile font-bold text-on-surface md:text-h1">
            {feature.title}
          </h3>
          <p className="max-w-xl font-body-lg text-body-lg text-on-surface-variant">
            {feature.description}
          </p>
          <ul className="flex flex-col gap-3 font-body-md text-body-md text-on-surface-variant">
            {feature.points.map((point) => (
              <li key={point} className="flex items-start gap-3">
                <span className={`material-symbols-outlined mt-0.5 text-[20px] ${feature.checkClass}`} aria-hidden="true">check_circle</span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <div className="mt-2">
            <NextFeatureButton {...feature.next} />
          </div>
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  const [demoOpen, setDemoOpen] = useState(false)

  return (
    <PublicLayout>
      <div id="top">
        {/* First fold: hero + bottom community strip (fills viewport, no peeking content) */}
        <section className="flex min-h-[calc(100svh-76px)] flex-col border-b border-outline-variant">
          <div className="ubuntu-hero-gradient-dark flex flex-1 items-center text-on-surface">
            <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-6 py-14 lg:grid-cols-12 lg:py-16">
              <div className="flex flex-col items-start gap-6 lg:col-span-6">
                <span className="inline-flex items-center gap-2 rounded-full bg-secondary-container px-4 py-2 font-label-caps text-label-caps uppercase tracking-wider text-on-secondary-fixed">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">diversity_3</span>
                  Ubuntu: I Am Because We Are
                </span>

                <h1 className="max-w-2xl font-h1 text-display-lg-mobile font-bold text-on-surface md:text-display-lg">
                  Connecting schools &amp; parents through simple communication.
                </h1>

                <p className="max-w-xl font-body-lg text-body-lg text-on-surface-variant">
                  Bridging the gap between the classroom and the home. Ubuntufy empowers South African school communities with calm, low-bandwidth updates for every student&apos;s journey.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => setDemoOpen(true)}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-secondary-container px-8 py-3.5 font-button text-button font-bold text-on-secondary-fixed transition-colors hover:bg-secondary-fixed-dim"
                  >
                    <span>Request a demo</span>
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">chevron_right</span>
                  </button>
                  <a
                    href="#features"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-primary px-8 py-3.5 font-button text-button font-bold text-on-primary transition-colors hover:bg-primary-fixed"
                  >
                    <span>Explore features</span>
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">chevron_right</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-2xl border-2 border-outline-variant bg-surface-container shadow-xl">
                  <img
                    src={heroImage}
                    alt="Illustration of smiling South African students with backpacks and notebooks"
                    className="block h-auto w-full object-cover"
                    width={640}
                    height={480}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Bottom-of-fold community strip (last thing seen without scrolling) */}
          <div className="border-t border-outline-variant bg-tertiary-container py-4 text-tertiary-fixed">
            <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-6 md:flex-row md:items-center">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-tertiary-fixed text-on-tertiary-fixed">
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">campaign</span>
                </span>
                <p className="font-body-md text-body-md font-bold">
                  Built for South African schools: real-time SMS arrival alerts and digital notes that work on any device.
                </p>
              </div>
              <a
                href="#feature-attendance"
                className="group inline-flex min-h-[56px] shrink-0 items-center gap-3 rounded-full bg-tertiary-fixed py-1.5 pl-5 pr-1.5 text-on-tertiary-fixed transition-all hover:bg-[#62df7d] hover:shadow-lg"
              >
                <span className="flex flex-col leading-tight text-left">
                  <span className="ub-label-caps text-[10px] uppercase opacity-75">See how it works</span>
                  <span className="font-button text-[15px] font-bold">Real-time Presence Tracking</span>
                </span>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-on-tertiary-fixed text-tertiary-fixed transition-transform group-hover:translate-y-0.5">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">south</span>
                </span>
              </a>
            </div>
          </div>
        </section>

        {/* Functional Clarity intro (full screen) */}
        <section id="features" className="ub-feature-canvas flex min-h-[100svh] items-center border-b border-outline-variant px-6 py-20 text-center">
          <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-8">
            <span className="font-label-caps text-label-caps font-bold uppercase tracking-widest text-secondary">
              Functional Clarity
            </span>
            <h2 className="font-h1 text-display-lg-mobile font-bold text-on-surface md:text-display-lg">
              Designed to reduce cognitive load for educators and families
            </h2>
            <p className="max-w-2xl font-body-lg text-body-lg text-on-surface-variant">
              Every screen in Ubuntufy is built to be calm, clear, and quick to use — so teachers spend less time on admin, and parents get the information that matters without the noise.
            </p>
            <div className="mt-4">
              <NextFeatureButton
                href="#feature-attendance"
                eyebrow="Start With Feature · 01 / 04"
                title="Real-time Presence Tracking"
              />
            </div>
          </div>
        </section>

        {/* Full-screen feature chapters */}
        {features.map((feature, index) => (
          <FeatureSection key={feature.id} feature={feature} index={index} />
        ))}

        {/* Philosophy (full-screen chapter) */}
        <section id="philosophy" className="ub-feature-canvas ub-feature-canvas-gold flex min-h-[100svh] items-center border-b border-outline-variant px-6 py-20">
          <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="flex flex-col items-start gap-6 lg:col-span-5">
              <div className="flex w-full max-w-md items-center gap-4">
                <span className="font-label-caps text-label-caps font-bold uppercase tracking-widest text-secondary">05 / 05 · Our Philosophy</span>
                <span className="h-px flex-1 bg-gradient-to-r from-secondary-container/60 to-transparent" />
              </div>
              <h2 className="font-h1 text-display-lg-mobile font-bold text-on-surface md:text-h1">
                Built on the Philosophy of Ubuntu
              </h2>
              <p className="max-w-xl font-body-lg text-body-lg text-on-surface-variant">
                Technology should never replace the human touch. Every feature is crafted to honor low-bandwidth realities and strengthen the bond between home and school.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => setDemoOpen(true)}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-secondary-container px-7 py-3.5 font-button text-button font-bold text-on-secondary-fixed transition-colors hover:bg-secondary-fixed-dim"
                >
                  <span>Partner with us</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
                </button>
              </div>
              <div className="pt-2">
                <NextFeatureButton href="#story" eyebrow="Continue · Our Story" title="Made by young entrepreneurs" />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              {pillars.map((pillar) => (
                <div key={pillar.title} className="flex flex-col gap-3 rounded-2xl border border-outline-variant/80 bg-surface-container/40 p-6 backdrop-blur-sm">
                  <span className={`material-symbols-outlined text-[32px] ${pillar.iconClass}`} aria-hidden="true">{pillar.icon}</span>
                  <h3 className="font-h2 text-h2 font-bold text-on-surface">{pillar.title}</h3>
                  <p className="font-body-md text-body-md text-on-surface-variant">{pillar.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Story + closing CTA (shares the final screen with the footer) */}
        <section id="story" className="ub-feature-canvas flex items-center border-b border-outline-variant px-6 py-12 md:min-h-[calc(100svh-260px)]">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-8">
            <div className="flex flex-col items-center gap-3 text-center">
              <span className="inline-flex items-center gap-2 rounded-full bg-tertiary-fixed px-4 py-1 font-label-caps text-label-caps font-bold uppercase tracking-wider text-on-tertiary-fixed">
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">volunteer_activism</span>
                Our Story &amp; Purpose
              </span>
              <h2 className="font-h1 text-h1-mobile font-bold text-on-surface md:text-h1">
                Made by young entrepreneurs to help heal our communities
              </h2>
              <p className="max-w-2xl font-body-md text-body-md text-on-surface-variant">
                Born from lived experience in South African schools — a calm bridge between classroom and home.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {stories.map((story) => (
                <div key={story.title} className="flex items-start gap-4 rounded-2xl border border-outline-variant/80 bg-surface-container/40 p-5 backdrop-blur-sm">
                  <span className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${story.iconWrap}`}>
                    <span className="material-symbols-outlined text-[22px]" aria-hidden="true">{story.icon}</span>
                  </span>
                  <div className="flex flex-col gap-1">
                    <h3 className="font-h2 text-[18px] leading-6 font-bold text-on-surface">{story.title}</h3>
                    <p className="font-body-md text-body-md text-on-surface-variant">{story.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col items-center gap-3 border-t border-outline-variant pt-6 text-center">
              <h2 className="font-h1 text-[22px] leading-7 font-bold text-on-surface">Ready to empower your school community?</h2>
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setDemoOpen(true)}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-primary px-7 py-3 font-button text-button font-bold text-on-primary transition-colors hover:bg-primary-fixed"
                >
                  <span>Request a demo</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
                </button>
                <Link
                  to="/portal-selection"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-secondary-container px-7 py-3 font-button text-button font-bold text-on-secondary-fixed transition-colors hover:bg-secondary-fixed-dim"
                >
                  Log in to your portal
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>

      <DemoModal open={demoOpen} onClose={() => setDemoOpen(false)} />
    </PublicLayout>
  )
}
