import { useState, useEffect, useRef } from 'react'
import {
  ArrowRight, Check, Clock, Calendar, Dumbbell, Droplets, Eye, EyeOff,
  Gift, Leaf, Lock, Mail, Phone, Zap, Target, Users,
  Dumbbell as DumbbellIcon, Heart, Sparkles,
} from 'lucide-react'
import BmiCalculatorModal from './BmiCalculatorModal.jsx'
import { api } from '../services/api.js'

const FALLBACK_SVG = (label) =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#111827"/>
          <stop offset="0.55" stop-color="#090D16"/>
          <stop offset="1" stop-color="#1E1B4B"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="800" fill="url(#g)"/>
      <path d="M600 210 L760 540 L680 540 L600 360 L520 540 L440 540 Z" fill="none" stroke="#10B981" stroke-width="10"/>
      <line x1="540" y1="455" x2="660" y2="455" stroke="#6366F1" stroke-width="10"/>
      <text x="600" y="650" text-anchor="middle" font-family="Arial, sans-serif" font-size="34" font-weight="700" fill="#F8FAFC">${label}</text>
    </svg>`
  )

const FLOORS = [
  {
    id: 'strength',
    icon: Dumbbell,
    name: 'Strength & Olympic Lifting',
    img: 'https://images.pexels.com/photos/841130/pexels-photo-841130.jpeg?auto=compress&cs=tinysrgb&w=800',
    desc: 'Eleiko- and Rogue-spec racks, calibrated plates, deadlift platforms and a dedicated Olympic lifting zone.',
    occupancy: '18 / 30 spots active',
    pct: 60,
    timing: 'Mon–Sat 05:30 AM – 11:30 PM · Sun 06:30 AM – 09:30 PM',
    tags: ['8 lifting platforms', 'Calibrated plates', 'Spotting assistance'],
    trainer: 'Coach Arjun Patel',
    trainerImg: 'https://images.pexels.com/photos/1552242/pexels-photo-1552242.jpeg?auto=compress&cs=tinysrgb&w=150',
  },
  {
    id: 'cardio',
    icon: Zap,
    name: 'Cardio & Turf Lab',
    img: 'https://images.pexels.com/photos/1954524/pexels-photo-1954524.jpeg?auto=compress&cs=tinysrgb&w=800',
    desc: 'Sprint turf, rowers and ski ergs paired with heart-rate-zone conditioning circuits led off the trainer roster.',
    occupancy: '14 / 24 spots active',
    pct: 58,
    timing: 'Mon–Sat 05:30 AM – 11:30 PM · Sun 06:30 AM – 09:30 PM',
    tags: ['Sprint turf', 'Rowers & ski ergs', 'HR-zone circuits'],
    trainer: 'Coach Maya Singh',
    trainerImg: 'https://images.pexels.com/photos/3822622/pexels-photo-3822622.jpeg?auto=compress&cs=tinysrgb&w=150',
  },
  {
    id: 'pool',
    icon: Droplets,
    name: '25m Indoor Lap Pool',
    img: 'https://images.pexels.com/photos/261185/pexels-photo-261185.jpeg?auto=compress&cs=tinysrgb&w=800',
    desc: 'Temperature-controlled 25m lap lanes with coached swim sets, plus hydro-recovery sessions after heavy floor work.',
    occupancy: '11 / 20 spots active',
    pct: 55,
    timing: 'Lap lanes 05:30 AM – 09:30 PM · Recovery until 11:30 PM',
    tags: ['25m lap pool', 'Coached swim sets', 'Hydro-recovery'],
    trainer: 'Coach Rohan Das',
    trainerImg: 'https://images.pexels.com/photos/1954524/pexels-photo-1954524.jpeg?auto=compress&cs=tinysrgb&w=150',
  },
  {
    id: 'yoga',
    icon: Leaf,
    name: 'Mind-Body Yoga Studio',
    img: 'https://images.pexels.com/photos/3822622/pexels-photo-3822622.jpeg?auto=compress&cs=tinysrgb&w=800',
    desc: 'A quiet, mat-only studio for mobility, breathwork and coached mind-body classes between high-load training days.',
    occupancy: '16 / 28 spots active',
    pct: 57,
    timing: 'Classes 06:30 AM · 07:30 AM · 06:00 PM · 07:00 PM',
    tags: ['Mobility flows', 'Breathwork', 'Mat-only studio'],
    trainer: 'Coach Priya Nair',
    trainerImg: 'https://images.pexels.com/photos/3822622/pexels-photo-3822622.jpeg?auto=compress&cs=tinysrgb&w=150',
  },
]

const MEMBERSHIP_TIERS = [
  {
    id: 'starter',
    name: 'Starter Monthly',
    price: 1999,
    period: '/mo',
    popular: false,
    features: [
      'Access to 1 training floor',
      'Basic workout logging',
      'Monthly progress report',
      'QR gate entry',
      'App access',
    ],
    cta: 'Select Tier',
  },
  {
    id: 'quarterly',
    name: 'Quarterly Core',
    price: 5199,
    period: '/3 mo',
    popular: false,
    features: [
      'Access to 2 training floors',
      'Full workout & diet tracking',
      'Bi-weekly check-ins',
      'QR gate entry + guest pass (1/mo)',
      'App + web portal access',
    ],
    cta: 'Select Tier',
  },
  {
    id: 'pro',
    name: 'Pro 6-Month',
    price: 9499,
    period: '/6 mo',
    popular: true,
    features: [
      'Access to 3 training floors',
      'Advanced analytics & AI coaching',
      'Weekly trainer check-ins',
      'QR gate entry + guest passes (2/mo)',
      'Priority class booking',
      'InBody scan quarterly',
    ],
    cta: 'Select Tier',
  },
  {
    id: 'elite',
    name: 'Annual Elite',
    price: 16999,
    period: '/12 mo',
    popular: false,
    features: [
      'Unlimited all 4 training floors',
      'Full AI coaching + nutrition plans',
      'Dedicated head trainer access',
      'Unlimited guest passes',
      'Priority everything + locker',
      'Monthly InBody + blood panel',
    ],
    cta: 'Select Tier',
  },
]

const GOAL_OPTIONS = [
  {
    id: 'muscle-gain',
    label: 'Muscle Gain',
    icon: DumbbellIcon,
    baseMonthly: 2499,
    desc: 'Build size and strength with coached lifting programmes on the strength deck.',
    zones: ['Strength & Olympic Lifting', 'Cardio & Turf Lab'],
    extraZoneOn5Days: '25m Indoor Lap Pool',
  },
  {
    id: 'weight-loss',
    label: 'Weight Loss',
    icon: Target,
    baseMonthly: 2199,
    desc: 'Fat-burning circuits, cardio tracking and habit coaching to stay consistent.',
    zones: ['Cardio & Turf Lab', 'Strength & Olympic Lifting'],
    extraZoneOn5Days: '25m Indoor Lap Pool',
  },
  {
    id: 'athletic-endurance',
    label: 'Athletic Endurance',
    icon: Zap,
    baseMonthly: 2699,
    desc: 'Engine building with turf work, coached pool sets and conditioning blocks.',
    zones: ['Cardio & Turf Lab', '25m Indoor Lap Pool'],
    extraZoneOn5Days: 'Strength & Olympic Lifting',
  },
  {
    id: 'yoga-recovery',
    label: 'Yoga & Mobility',
    icon: Leaf,
    baseMonthly: 1999,
    desc: 'Mobility, breathwork, gentle lap swimming and hydro-recovery sessions.',
    zones: ['Mind-Body Yoga Studio', '25m Indoor Lap Pool'],
    extraZoneOn5Days: 'Cardio & Turf Lab',
  },
]

const ACCESS_OPTIONS = [
  { id: '3-days', label: '3 Days / Week', addMonthly: 0, desc: 'Train on your chosen weekdays, at your own pace.', icon: Calendar },
  { id: '5-days', label: '5 Days / Week', addMonthly: 700, desc: 'Our most popular rhythm — plus one extra training zone.', icon: Calendar },
  { id: 'unlimited', label: 'Unlimited 7-Day Access', addMonthly: 1400, desc: 'Every day, every floor — all four training zones.', icon: Calendar },
]

const DURATION_OPTIONS = [
  { id: '1-month', label: '1 Month', months: 1, bonusDays: 0, bonusLabel: 'No Free Days', desc: 'Start today, renew monthly.' },
  { id: '3-months', label: '3 Months', months: 3, bonusDays: 7, bonusLabel: '+7 Days Free', desc: 'A full season of training.' },
  { id: '6-months', label: '6 Months', months: 6, bonusDays: 15, bonusLabel: '+15 Days Free', desc: 'Half a year to transform.' },
  { id: '12-months', label: '12 Months', months: 12, bonusDays: 30, bonusLabel: '+30 Days Free', desc: 'A full year, best value.' },
]

const ROLE_OPTIONS = [
  { id: 'member', label: 'Member Portal', icon: Users, desc: 'Workouts, diet plans, attendance, billing', handler: 'member' },
  { id: 'staff', label: 'Staff & Admin', icon: Users, desc: 'Check-ins, rosters, equipment, payments', handler: 'staff' },
  { id: 'head-trainer', label: 'Head Trainer', icon: DumbbellIcon, desc: 'Client programs, floor management, analytics', handler: 'staff' },
  { id: 'nutritionist', label: 'Club Nutritionist', icon: Heart, desc: 'Meal plans, macros tracking, consultations', handler: 'staff' },
]

const TELEMETRY = [
  { value: '10', label: 'Active Members', suffix: 'K+' },
  { value: '96%', label: 'Equipment Uptime' },
  { value: '4', label: 'Specialized Zones' },
  { value: '21', label: 'Connected Modules' },
]

const formatINR = (amount) => `₹${amount.toLocaleString('en-IN')}`

const clampPct = (n) => Math.max(0, Math.min(100, n))

export default function LandingPage({
  onLogin,
  onOpenBmi,
  roleTab,
  onRoleTabChange,
  theme,
  onToggleTheme,
  onGoogleLogin,
}) {
  const [internalRole, setInternalRole] = useState('member')
  const [internalTheme, setInternalTheme] = useState(
    () => (typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme')) || 'dark'
  )
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [internalBmiOpen, setInternalBmiOpen] = useState(false)
  const [failedImgs, setFailedImgs] = useState({})
  const [planGoal, setPlanGoal] = useState('muscle-gain')
  const [planAccess, setPlanAccess] = useState('5-days')
  const [planDuration, setPlanDuration] = useState('6-months')
  const [selectedTier, setSelectedTier] = useState(null)
  const [tickerOffset, setTickerOffset] = useState(0)
  const tickerRef = useRef(null)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [telemetryValues, setTelemetryValues] = useState([0, 0, 0, 0])
  const sectionRefs = useRef([])

  const role = roleTab ?? internalRole
  const isMember = role !== 'staff' && role !== 'head-trainer' && role !== 'nutritionist'
  const currentTheme = theme ?? internalTheme

  useEffect(() => {
    const ticker = tickerRef.current
    if (!ticker) return
    let width = ticker.scrollWidth
    let pos = 0
    const animate = () => {
      pos -= 0.5
      if (Math.abs(pos) >= width / 2) pos = 0
      ticker.style.transform = `translateX(${pos}px)`
      requestAnimationFrame(animate)
    }
    requestAnimationFrame(animate)
  }, [])
  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      setScrollProgress(docHeight > 0 ? scrollTop / docHeight : 0)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('is-visible')
        })
      },
      { threshold: 0.15 }
    )
    sectionRefs.current.forEach((el) => el && observer.observe(el))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const targets = [10, 96, 4, 21]
    const duration = 1600
    let start = null
    const step = (ts) => {
      if (start === null) start = ts
      const t = Math.min((ts - start) / duration, 1)
      const eased = 1 - Math.pow(1 - t, 4)
      setTelemetryValues(targets.map((v) => Math.round(v * eased)))
      if (t < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [])

  const handleToggleTheme = () => {
    if (onToggleTheme) {
      onToggleTheme()
    } else {
      const next = currentTheme === 'dark' ? 'light' : 'dark'
      setInternalTheme(next)
      document.documentElement.setAttribute('data-theme', next)
      localStorage.setItem('clubos-theme', next)
    }
  }

  const setRole = (next) => {
    setInternalRole(next)
    if (onRoleTabChange) onRoleTabChange(next)
  }

  const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID
  const [googleLoading, setGoogleLoading] = useState(false)
  const [googleError, setGoogleError] = useState(null)
  const googleButtonRef = useRef(null)
  const gsiInitialized = useRef(false)

  const loadGoogleClient = () => new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) return resolve()
    const existing = document.querySelector('script[src*="accounts.google.com/gsi/client"]')
    if (existing) { existing.onload = () => resolve(); existing.onerror = () => reject(); return }
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Failed to load Google Identity Services'))
    document.head.appendChild(script)
  })

  const handleCredentialResponse = async (response) => {
    setGoogleLoading(true)
    setGoogleError(null)
    try {
      const result = await api.auth.google(response.credential)
      if (onGoogleLogin) onGoogleLogin(result)
    } catch (err) {
      setGoogleError(err.message || 'Google sign-in failed')
    } finally {
      setGoogleLoading(false)
    }
  }

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID === 'CHANGE_ME' || gsiInitialized.current) return
    loadGoogleClient().then(() => {
      gsiInitialized.current = true
      try {
        google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleCredentialResponse,
        })
        if (googleButtonRef.current) {
          google.accounts.id.renderButton(googleButtonRef.current, {
            theme: 'outline',
            size: 'large',
            width: 'auto',
            logo_alignment: 'center',
          })
        }
      } catch (err) {
        setGoogleError('Google Sign-In is not configured')
      }
    }).catch(() => setGoogleError('Google Sign-In is not available'))
  }, [GOOGLE_CLIENT_ID, onGoogleLogin])

  const scrollToSection = (id, nextRole) => {
    if (nextRole) setRole(nextRole)
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    if (nextRole) {
      window.setTimeout(() => {
        const input = document.getElementById('apex-login-email')
        if (input) input.focus({ preventScroll: true })
      }, 500)
    }
  }

  const handleTilt = (e) => {
    const el = e.currentTarget
    const rect = el.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const rx = ((y / rect.height) - 0.5) * -8
    const ry = ((x / rect.width) - 0.5) * 8
    el.style.setProperty('--mx', `${x}px`)
    el.style.setProperty('--my', `${y}px`)
    el.style.setProperty('--rx', `${Math.max(-4, Math.min(4, rx))}deg`)
    el.style.setProperty('--ry', `${Math.max(-4, Math.min(4, ry))}deg`)
  }
  const resetTilt = (e) => {
    const el = e.currentTarget
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
  }
  const handleOpenBmi = () => {
    if (onOpenBmi) onOpenBmi()
    else setInternalBmiOpen(true)
  }

  const handleSignIn = (e) => {
    e.preventDefault()
    const targetRole = role === 'head-trainer' ? 'trainer' : role
    if (onLogin) onLogin(targetRole)
  }

  const fillDemo = (demoRole) => {
    const demos = {
      member: { email: 'rahul.sharma@apexathletic.in', password: 'Member@2024' },
      staff: { email: 'manager@apexathletic.in', password: 'Staff@2024' },
      'head-trainer': { email: 'arjun.patel@apexathletic.in', password: 'Trainer@2024' },
      nutritionist: { email: 'priya.nair@apexathletic.in', password: 'Nutri@2024' },
    }
    const d = demos[demoRole] || demos.member
    setEmail(d.email)
    setPassword(d.password)
    setRole(demoRole)
  }

  const selectedGoal = GOAL_OPTIONS.find((g) => g.id === planGoal) || GOAL_OPTIONS[0]
  const selectedAccess = ACCESS_OPTIONS.find((a) => a.id === planAccess) || ACCESS_OPTIONS[0]
  const selectedDuration = DURATION_OPTIONS.find((d) => d.id === planDuration) || DURATION_OPTIONS[0]
  const monthlyPrice = selectedGoal.baseMonthly + selectedAccess.addMonthly
  const totalPrice = monthlyPrice * selectedDuration.months
  const includedZones =
    selectedAccess.id === 'unlimited'
      ? FLOORS.map((f) => f.name)
      : selectedAccess.id === '5-days'
        ? [...selectedGoal.zones, selectedGoal.extraZoneOn5Days]
        : selectedGoal.zones

  const bmiModal =
    !onOpenBmi && internalBmiOpen ? (
      <BmiCalculatorModal open={internalBmiOpen} onClose={() => setInternalBmiOpen(false)} theme={currentTheme} onToggleTheme={handleToggleTheme} />
    ) : null

  return (
    <div className="apex-landing" data-theme={currentTheme}>
      <style>{LANDING_CSS}</style>

      <div className="apex-ticker" aria-hidden="true">
        <div className="apex-ticker-track" ref={tickerRef}>
          <span className="apex-ticker-item">🟢 OPEN DAILY 05:30 AM – 11:30 PM</span>
          <span className="apex-ticker-sep" aria-hidden="true">◆</span>
          <span className="apex-ticker-item">📊 LIVE FLOOR CAPACITY TRACKING</span>
          <span className="apex-ticker-sep" aria-hidden="true">◆</span>
          <span className="apex-ticker-item">🥗 PERSONALIZED INDIAN NUTRITION &amp; WORKOUT PLANS</span>
          <span className="apex-ticker-sep" aria-hidden="true">◆</span>
          <span className="apex-ticker-item">⚡ INSTANT QR GATE ENTRY</span>
          <span className="apex-ticker-sep" aria-hidden="true">◆</span>
          <span className="apex-ticker-item">🟢 OPEN DAILY 05:30 AM – 11:30 PM</span>
          <span className="apex-ticker-sep" aria-hidden="true">◆</span>
          <span className="apex-ticker-item">📊 LIVE FLOOR CAPACITY TRACKING</span>
          <span className="apex-ticker-sep" aria-hidden="true">◆</span>
          <span className="apex-ticker-item">🥗 PERSONALIZED INDIAN NUTRITION &amp; WORKOUT PLANS</span>
          <span className="apex-ticker-sep" aria-hidden="true">◆</span>
          <span className="apex-ticker-item">⚡ INSTANT QR GATE ENTRY</span>
        </div>
      </div>

      <header className="apex-nav" role="banner">
        <div className="apex-nav-container">
          <a className="apex-brand" href="#apex-top" aria-label="APEX ATHLETIC home">
            <svg className="apex-monogram" viewBox="0 0 44 44" role="img" aria-label="APEX monogram">
              <rect x="1" y="1" width="42" height="42" rx="9" fill="none" stroke="rgba(255,255,255,0.18)" />
              <path d="M22 8 L34 34 L28.5 34 L22 19 L15.5 34 L10 34 Z" fill="#10B981" />
              <line x1="16.5" y1="27" x2="27.5" y2="27" stroke="#6366F1" strokeWidth="3" />
            </svg>
            <span className="apex-brand-text">
              <strong>APEX ATHLETIC</strong>
              <small>ClubOS v2.4</small>
            </span>
          </a>

          <nav className="apex-nav-links" aria-label="Landing sections">
            <a href="#training-floors">Training Floors</a>
            <a href="#memberships">Memberships</a>
            <a href="#find-plan">Find Your Plan</a>
            <a href="#portal-login">Portal Login</a>
          </nav>

          <div className="apex-nav-actions">
            <button
              type="button"
              className="apex-btn apex-btn-ghost apex-theme-toggle"
              onClick={handleToggleTheme}
              aria-label={currentTheme === 'dark' ? 'Switch to Light mode' : 'Switch to Dark mode'}
            >
              {currentTheme === 'dark' ? '☀️ Light' : '🌙 Dark'}
            </button>
            <button type="button" className="apex-btn apex-btn-ghost" onClick={handleOpenBmi}>
              Calculate BMI &amp; Macros
            </button>
            <button type="button" className="apex-btn apex-btn-primary" onClick={() => scrollToSection('portal-login')}>
              Member &amp; Staff Login
            </button>
          </div>
        </div>
      </header>

      <div className="apex-scroll-progress" style={{ transform: `scaleX(${scrollProgress})` }} aria-hidden="true" />

      <main id="apex-top" className="apex-main">
        <div className="apex-container">
          <section className="apex-hero" aria-labelledby="apex-hero-title">
          <div className="apex-hero-gradient" aria-hidden="true" />
          <div className="apex-hero-content" role="banner">
            <p className="apex-kicker fade-up" style={{ animationDelay: '0ms' }}>
              <span className="apex-live-dot" aria-hidden="true" />
              Apex Athletic · Performance Training &amp; Club Operations
            </p>
            <h1 id="apex-hero-title" className="apex-headline fade-up" style={{ animationDelay: '120ms' }}>
              Train With Precision.<br /><span>Manage With Clarity.</span>
            </h1>
            <p className="apex-lede fade-up" style={{ animationDelay: '240ms' }}>
              Unified platform for athletes and club operations — four specialized training floors, 
              AI-powered programming, Indian nutrition plans, and real-time floor capacity tracking.
            </p>

            <div className="apex-hero-cta fade-up" style={{ animationDelay: '360ms' }}>
              <button type="button" className="apex-btn apex-btn-primary apex-btn-lg" onClick={() => scrollToSection('find-plan')}>
                Find Your Plan <ArrowRight size={18} aria-hidden="true" />
              </button>
              <button type="button" className="apex-btn apex-btn-outline apex-btn-lg" onClick={() => scrollToSection('portal-login', 'member')}>
                Member &amp; Staff Login <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="apex-telemetry-bar fade-up" style={{ animationDelay: '480ms' }} aria-label="Live club telemetry">
              {TELEMETRY.map((m, i) => (
                <div key={m.label} className="apex-telemetry-item" style={{ animationDelay: `${540 + i * 80}ms` }}>
                   <div className="apex-telemetry-value">
                     <span>{i === 0 ? `${telemetryValues[0]}K+` : i === 1 ? `${telemetryValues[1]}%` : telemetryValues[i]}</span>
                     {m.suffix && i !== 0 && <span className="apex-telemetry-suffix">{m.suffix}</span>}
                   </div>
                  <div className="apex-telemetry-label">{m.label}</div>
                  {i < TELEMETRY.length - 1 && <div className="apex-telemetry-divider" aria-hidden="true" />}
                </div>
              ))}
            </div>
          </div>
          </section>

          <div className="apex-floor-load-strip reveal" ref={(el) => (sectionRefs.current[0] = el)}>
            <h3>Live Club Floor Load</h3>
            <div className="apex-floor-load-zones">
              {[
                { name: 'Strength Deck', pct: 78, status: 'Peak' },
                { name: 'Turf & Conditioning', pct: 62, status: 'Moderate' },
                { name: '25m Indoor Lap Pool', pct: 35, status: 'Quiet' },
                { name: 'Yoga & Recovery Studio', pct: 45, status: 'Moderate' },
              ].map((z) => (
                <div key={z.name} className="apex-floor-load-zone">
                  <div className="apex-floor-load-head">
                    <span>{z.name}</span>
                    <span className={`apex-floor-load-badge ${z.status.toLowerCase()}`}>{z.status}</span>
                  </div>
                  <div className="apex-floor-load-bar"><span style={{ width: `${z.pct}%` }} /></div>
                  <span className="apex-floor-load-pct">{z.pct}%</span>
                </div>
              ))}
            </div>
          </div>

          <section id="training-floors" className="apex-section reveal" ref={(el) => (sectionRefs.current[1] = el)} aria-labelledby="apex-floors-title">
            <div className="apex-container">
              <header className="apex-section-head">
            <p className="apex-section-kicker">Training Floors</p>
            <h2 id="apex-floors-title">4 Purpose-Built Training Floors</h2>
            <p>Every zone is staffed, maintained and capacity-tracked inside ClubOS — live occupancy shown on each card.</p>
          </header>

          <div className="apex-floors-grid">
            {FLOORS.map((floor, index) => {
              const Icon = floor.icon
              const src = failedImgs[floor.id] ? FALLBACK_SVG(floor.name) : floor.img
              return (
                <article
                  key={floor.id}
                  className={`apex-floor-card fade-up tilt-card`}
                  style={{ animationDelay: `${index * 100}ms` }}
                  onMouseMove={handleTilt}
                  onMouseLeave={resetTilt}
                >
                  <div className="apex-floor-image">
                    <img
                      src={src}
                      alt={floor.name}
                      loading="lazy"
                      onError={() => setFailedImgs((prev) => ({ ...prev, [floor.id]: true }))}
                    />
                  </div>
                  <div className="apex-floor-content">
                    <div className="apex-floor-header">
                      <span className="apex-live-badge">
                        <span className="apex-live-dot live-pulse" aria-hidden="true" />
                        Live: {floor.occupancy}
                      </span>
                      <span className="apex-floor-icon">
                        <Icon size={20} aria-hidden="true" />
                      </span>
                    </div>
                    <h3>{floor.name}</h3>
                    <p className="apex-floor-desc">{floor.desc}</p>
                    <div className="apex-floor-meta">
                      <div className="apex-occupancy-bar" aria-label={`Occupancy ${floor.pct}%`}>
                        <span style={{ width: `${clampPct(floor.pct)}%` }} />
                      </div>
                      <div className="apex-floor-timing">
                        <Clock size={14} aria-hidden="true" /> {floor.timing}
                      </div>
                    </div>
                    <ul className="apex-floor-tags">
                      {floor.tags.map((tag) => (
                        <li key={tag}>{tag}</li>
                      ))}
                    </ul>
                    <div className="apex-floor-trainer">
                      <img
                        src={floor.trainerImg}
                        alt={floor.trainer}
                        className="apex-trainer-avatar"
                        loading="lazy"
                      />
                      <div className="apex-trainer-info">
                        <span className="apex-trainer-role">Lead Trainer</span>
                        <span className="apex-trainer-name">{floor.trainer}</span>
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
            </div>
            </div>
          </section>

          <section id="memberships" className="apex-section reveal" ref={(el) => (sectionRefs.current[2] = el)} aria-labelledby="apex-membership-title">
            <div className="apex-container">
              <header className="apex-section-head">
            <p className="apex-section-kicker">Memberships</p>
            <h2 id="apex-membership-title">Choose Your Membership</h2>
            <p>Transparent tiered pricing — all plans include QR gate entry, app access, and real-time floor capacity. Upgrade or downgrade anytime.</p>
          </header>

          <div className="apex-tiers-grid">
            {MEMBERSHIP_TIERS.map((tier, index) => (
                <article
                  key={tier.id}
                  className={`apex-tier-card fade-up tilt-card ${tier.popular ? 'apex-tier-popular' : ''}`}
                  style={{ animationDelay: `${index * 80}ms` }}
                  onMouseMove={handleTilt}
                  onMouseLeave={resetTilt}
                >
                {tier.popular && (
                  <div className="apex-popular-badge">MOST POPULAR</div>
                )}
                <div className="apex-tier-header">
                  <h3>{tier.name}</h3>
                  <div className="apex-tier-price">
                    <span className="apex-tier-amount">{formatINR(tier.price)}</span>
                    <span className="apex-tier-period">{tier.period}</span>
                  </div>
                </div>
                <ul className="apex-tier-features">
                  {tier.features.map((feature, fi) => (
                    <li key={fi} className="fade-up" style={{ animationDelay: `${100 + fi * 60}ms` }}>
                      <Check size={16} aria-hidden="true" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  className={`apex-btn ${tier.popular ? 'apex-btn-primary' : 'apex-btn-outline'} apex-btn-block apex-tier-cta`}
                  onClick={() => {
                    setSelectedTier(tier.id)
                    scrollToSection('portal-login', 'member')
                  }}
                >
                  {tier.cta} <ArrowRight size={16} aria-hidden="true" />
                </button>
                </article>
              ))}
            </div>
            </div>
          </section>

          <section id="find-plan" className="apex-section reveal" ref={(el) => (sectionRefs.current[3] = el)} aria-labelledby="apex-find-plan-title">
            <div className="apex-container">
              <header className="apex-section-head">
            <p className="apex-section-kicker">Find Your Plan</p>
            <h2 id="apex-find-plan-title">Interactive Plan Customizer</h2>
            <p>Select your goal, weekly frequency and duration — live INR pricing, bonus free days and included zones update instantly with spring animation.</p>
          </header>

          <div className="apex-builder">
            <div className="apex-builder-options">
              <fieldset className="apex-builder-group">
                <legend>Primary Goal</legend>
                <div className="apex-opt-grid apex-opt-grid-4">
                  {GOAL_OPTIONS.map((goal, index) => (
                    <label key={goal.id} className="apex-opt spring-card">
                      <input
                        type="radio"
                        name="plan-goal"
                        value={goal.id}
                        aria-label={goal.label}
                        checked={planGoal === goal.id}
                        onChange={() => setPlanGoal(goal.id)}
                      />
                      <span className="apex-opt-card">
                        <span className="apex-opt-icon">
                          <goal.icon size={22} aria-hidden="true" />
                        </span>
                        <span className="apex-opt-label">{goal.label}</span>
                        <span className="apex-opt-desc">{goal.desc}</span>
                        <span className="apex-opt-meta">{formatINR(goal.baseMonthly)}/mo base</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="apex-builder-group">
                <legend>Weekly Frequency</legend>
                <div className="apex-opt-grid apex-opt-grid-3">
                  {ACCESS_OPTIONS.map((access, index) => (
                    <label key={access.id} className="apex-opt spring-card">
                      <input
                        type="radio"
                        name="plan-access"
                        value={access.id}
                        aria-label={access.label}
                        checked={planAccess === access.id}
                        onChange={() => setPlanAccess(access.id)}
                      />
                      <span className="apex-opt-card">
                        <span className="apex-opt-label">{access.label}</span>
                        <span className="apex-opt-desc">{access.desc}</span>
                        <span className="apex-opt-meta">
                          {access.addMonthly === 0 ? 'Included in base price' : `+${formatINR(access.addMonthly)}/mo`}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="apex-builder-group">
                <legend>Duration &amp; Free Bonus Days</legend>
                <div className="apex-opt-grid apex-opt-grid-4">
                  {DURATION_OPTIONS.map((duration, index) => (
                    <label key={duration.id} className="apex-opt spring-card">
                      <input
                        type="radio"
                        name="plan-duration"
                        value={duration.id}
                        aria-label={duration.label}
                        checked={planDuration === duration.id}
                        onChange={() => setPlanDuration(duration.id)}
                      />
                      <span className="apex-opt-card">
                        <span className="apex-opt-label">{duration.label}</span>
                        <span className="apex-opt-desc">{duration.desc}</span>
                        {duration.bonusDays > 0 && (
                          <span className="apex-opt-badge">
                            <Gift size={12} aria-hidden="true" />
                            {duration.bonusLabel}
                          </span>
                        )}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>

            <aside className="apex-builder-summary spring-panel" aria-live="polite" aria-label="Your plan summary">
              <p className="apex-summary-kicker">Your Plan</p>
              <h3 className="spring-text">
                {selectedGoal.label} — {selectedAccess.label}
              </h3>
              <p className="apex-summary-line spring-text">
                {selectedDuration.label} membership
                {selectedDuration.bonusDays > 0 && <span> · {selectedDuration.bonusDays} free days on top</span>}
              </p>

              <div className="apex-summary-prices">
                <div className="spring-panel">
                  <span>Monthly Price</span>
                  <strong className="apex-price-anim spring-value">{formatINR(monthlyPrice)}<small>/month</small></strong>
                </div>
                <div className="spring-panel">
                  <span>Total Price</span>
                  <strong className="apex-price-anim spring-value">{formatINR(totalPrice)}</strong>
                </div>
              </div>
              <p className="apex-summary-breakdown spring-text">
                {formatINR(monthlyPrice)} × {selectedDuration.months} {selectedDuration.months === 1 ? 'month' : 'months'}
                {selectedDuration.bonusDays > 0 ? <span> · {selectedDuration.bonusDays} bonus days free</span> : <span> · no bonus days</span>}
              </p>

              <div className="apex-bonus-row spring-row">
                <span>Free Bonus Days</span>
                {selectedDuration.bonusDays > 0 ? (
                  <span className="apex-bonus-badge spring-badge">
                    <Gift size={14} aria-hidden="true" />
                    +{selectedDuration.bonusDays} Days Free
                  </span>
                ) : (
                  <span className="apex-bonus-badge apex-bonus-badge-muted">No Free Days</span>
                )}
              </div>

              <div className="apex-summary-zones spring-panel">
                <h4>Included Zones</h4>
                <ul>
                  {includedZones.map((zone) => (
                    <li key={zone} className="spring-text">
                      <Check size={15} aria-hidden="true" /> {zone}
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                className="apex-btn apex-btn-primary apex-btn-block apex-builder-cta spring-cta"
                onClick={() => scrollToSection('portal-login', 'member')}
              >
                Lock Plan &amp; Sign In <ArrowRight size={16} aria-hidden="true" />
              </button>
              <p className="apex-summary-note spring-text">No payment taken now — sign in below to lock this plan and finish joining.</p>
            </aside>
              </div>
            </div>
          </section>

          <section id="portal-login" className="apex-section apex-portal-section" aria-labelledby="apex-portal-title">
            <div className="apex-container">
              <header className="apex-section-head" style={{ maxWidth: '100%', textAlign: 'center', marginBottom: '48px' }}>
            <p className="apex-section-kicker">Portal Access</p>
            <h2 id="apex-portal-title">Unified Sign In</h2>
            <p>One secure gateway for athletes and club operations — role-based dashboards, instant QR entry, and real-time data sync.</p>
          </header>

          <div className="apex-portal-split">
            <div className="apex-portal-visual">
              <div className="apex-portal-image">
                <img
                  src="https://images.pexels.com/photos/1552242/pexels-photo-1552242.jpeg?auto=compress&cs=tinysrgb&w=1600"
                  alt="Apex Athletic training floor"
                  loading="eager"
                />
              </div>
              <div className="apex-portal-overview">
                <h3>Unified Access for Athletes &amp; Club Operations</h3>
                <p>
                  Members track workouts, personalized Indian nutrition plans, attendance history, and billing — 
                  all synced in real time. Staff manage check-ins, trainer rosters, equipment health, and payments 
                  from a single command center. Four roles, one platform, zero friction.
                </p>
                <ul className="apex-portal-highlights">
                  <li><Sparkles size={16} aria-hidden="true" /> Role-based dashboards with live data</li>
                  <li><Sparkles size={16} aria-hidden="true" /> Instant QR gate entry &amp; capacity tracking</li>
                  <li><Sparkles size={16} aria-hidden="true" /> 21 connected modules, one source of truth</li>
                  <li><Sparkles size={16} aria-hidden="true" /> Dark/light mode, fully responsive</li>
                </ul>
              </div>
            </div>

            <div className="apex-portal-form-card">
              <div className="apex-portal-form-head">
                <h3>Sign In to Your Dashboard</h3>
                <p>Select your role, enter credentials, and access your personalized command center.</p>
              </div>

              <div className="apex-role-grid" role="radiogroup" aria-label="Select portal role">
                {ROLE_OPTIONS.map((roleOpt) => (
                  <button
                    key={roleOpt.id}
                    type="button"
                    className={`apex-role-card ${role === roleOpt.id ? 'active' : ''}`}
                    onClick={(e) => { e.preventDefault(); setRole(roleOpt.id); }}
                    aria-label={roleOpt.label}
                  >
                    <span className="apex-role-card-inner">
                      <span className="apex-role-icon">
                        <roleOpt.icon size={20} aria-hidden="true" />
                      </span>
                      <span className="apex-role-label">{roleOpt.label}</span>
                      <span className="apex-role-desc">{roleOpt.desc}</span>
                    </span>
                  </button>
                ))}
              </div>

              <div className="apex-demo-box">
                <div className="apex-demo-box-head">
                  <span className="apex-demo-box-title">Demo Credentials Quick-Fill</span>
                    <button
                      type="button"
                      className="apex-btn apex-btn-sm apex-btn-ghost"
                      onClick={(e) => { e.preventDefault(); fillDemo(role); }}
                    >
                      Fill Demo Details
                    </button>
                </div>
              <p className="apex-demo-box-note">
                {role === 'member' && 'Member: rahul.sharma@apexathletic.in / Member@2024'}
                {role === 'staff' && 'Staff: manager@apexathletic.in / Staff@2024'}
                {role === 'head-trainer' && 'Head Trainer: arjun.patel@apexathletic.in / Trainer@2024'}
                {role === 'nutritionist' && 'Nutritionist: priya.nair@apexathletic.in / Nutri@2024'}
              </p>
            </div>

            <div className="apex-google-box">
              <p className="apex-google-title">Or continue with Google</p>
              <div ref={googleButtonRef} className="apex-gsi-button" />
              {googleLoading && <p className="apex-google-msg">Signing in with Google&hellip;</p>}
              {googleError && <p className="apex-google-msg apex-google-error">{googleError}</p>}
              {!GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID === 'CHANGE_ME' && (
                <p className="apex-google-msg apex-google-note">Set VITE_GOOGLE_CLIENT_ID to enable Google Sign-In.</p>
              )}
            </div>

            <form id="apex-login-form" className="apex-login-form" onSubmit={handleSignIn}>
                <label htmlFor="apex-login-email">Email Address</label>
                <div className="apex-field">
                  <Mail size={16} aria-hidden="true" />
                  <input
                    id="apex-login-email"
                    type="email"
                    autoComplete="email"
                    placeholder={role === 'member' ? 'rahul.sharma@apexathletic.in' : role === 'staff' ? 'manager@apexathletic.in' : role === 'head-trainer' ? 'arjun.patel@apexathletic.in' : 'priya.nair@apexathletic.in'}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <label htmlFor="apex-login-password">Password</label>
                <div className="apex-field">
                  <Lock size={16} aria-hidden="true" />
                  <input
                    id="apex-login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="apex-password-toggle"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    <span>{showPassword ? 'Hide' : 'Show'}</span>
                  </button>
                </div>

                <button type="submit" className="apex-btn apex-btn-primary apex-btn-block apex-btn-lg apex-login-submit">
                  Sign In to Dashboard <ArrowRight size={18} aria-hidden="true" />
                </button>
              </form>

              <p className="apex-login-note">
                Demo entry opens the live dashboard with seeded club data. 
                <button type="button" className="apex-link" onClick={handleOpenBmi}>Calculate BMI &amp; Macros</button>
              </p>
            </div>
            </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="apex-footer">
        <div className="apex-container">
          <div className="apex-footer-grid">
          <div className="apex-footer-brand">
            <span className="apex-brand">
              <svg className="apex-monogram" viewBox="0 0 44 44" role="img" aria-label="APEX monogram">
                <rect x="1" y="1" width="42" height="42" rx="9" fill="none" stroke="rgba(255,255,255,0.18)" />
                <path d="M22 8 L34 34 L28.5 34 L22 19 L15.5 34 L10 34 Z" fill="#10B981" />
                <line x1="16.5" y1="27" x2="27.5" y2="27" stroke="#6366F1" strokeWidth="3" />
              </svg>
              <span className="apex-brand-text">
                <strong>APEX ATHLETIC</strong>
                <small>Apex ClubOS · Club Management Platform</small>
              </span>
            </span>
            <p>Performance training and club operations, unified in one member-and-staff platform.</p>
          </div>

          <div>
            <h3>Operating Hours</h3>
            <p className="apex-num">Mon–Sat: 05:30 AM – 11:30 PM</p>
            <p className="apex-num">Sun: 06:30 AM – 09:30 PM</p>
          </div>

          <div>
            <h3>Concierge &amp; Support</h3>
            <p>
              <a className="apex-contact-link" href="tel:+912261849200">
                <Phone size={15} aria-hidden="true" /> <span className="apex-num">+91 22 6184 9200</span>
              </a>
            </p>
            <p>
              <a className="apex-contact-link" href="mailto:concierge@apexathletic.in">
                <Mail size={15} aria-hidden="true" /> concierge@apexathletic.in
              </a>
            </p>
          </div>

          <nav aria-label="Footer login links">
            <h3>Quick Login</h3>
            <p>
              <button type="button" className="apex-footer-link" onClick={() => scrollToSection('portal-login', 'member')}>
                Member Login <ArrowRight size={14} aria-hidden="true" />
              </button>
            </p>
            <p>
              <button type="button" className="apex-footer-link" onClick={() => scrollToSection('portal-login', 'staff')}>
                Staff Login <ArrowRight size={14} aria-hidden="true" />
              </button>
            </p>
            <p>
              <button type="button" className="apex-footer-link" onClick={handleOpenBmi}>
                Calculate BMI &amp; Macros
              </button>
            </p>
          </nav>
          </div>
        </div>
        <div className="apex-footer-bottom">
          <span>APEX ATHLETIC · Apex ClubOS v2.4</span>
          <span className="apex-num">Mon–Sat 05:30 AM – 11:30 PM · Sun 06:30 AM – 09:30 PM</span>
        </div>
      </footer>

      {bmiModal}
    </div>
  )
}

const LANDING_CSS = `
.apex-landing {
  width: 100%;
  max-width: 100%;
  --apex-bg: #090D16;
  --apex-card: #111827;
  --apex-border: rgba(255,255,255,0.08);
  --apex-emerald: #10B981;
  --apex-indigo: #6366F1;
  --apex-ink: #F8FAFC;
  --apex-muted: #94A3B8;
  --apex-faint: #64748B;
  background: #090D16;
  color: #F8FAFC;
  font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
  min-height: 100vh;
  overflow-x: hidden;
}
.apex-landing *, .apex-landing *::before, .apex-landing *::after { box-sizing: border-box; }
.apex-landing a { color: inherit; text-decoration: none; }
.apex-landing a:focus-visible, .apex-landing button:focus-visible, .apex-landing input:focus-visible {
  outline: 2px solid #6366F1; outline-offset: 2px;
}
.apex-num, .apex-telemetry-value, .apex-summary-prices strong, .apex-occupancy,
.apex-floor-timing, .apex-hours-line, .apex-footer-bottom { font-variant-numeric: tabular-nums; }
.apex-live-dot {
  display: inline-block; width: 8px; height: 8px; border-radius: 50%;
  background: #10B981; box-shadow: 0 0 0 4px rgba(16,185,129,0.16); flex: none;
}
.apex-live-dot.live-pulse {
  animation: pulse-ring 2s ease-out infinite;
}
@keyframes pulse-ring {
  0% { box-shadow: 0 0 0 4px rgba(16,185,129,0.16); }
  70% { box-shadow: 0 0 0 12px rgba(16,185,129,0); }
  100% { box-shadow: 0 0 0 4px rgba(16,185,129,0); }
}

.apex-container {
  width: 100%;
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 clamp(20px, 4vw, 56px);
  overflow: visible;
}
/* Nested section containers inherit the outer padded wrapper — no double gutter */
.apex-section .apex-container {
  max-width: none;
  margin: 0;
  padding: 0;
  overflow: visible;
}

.apex-ticker {
  width: 100%;
  position: relative;
  background: linear-gradient(90deg, #070A11 0%, #090D16 50%, #070A11 100%);
  border-bottom: 1px solid rgba(255,255,255,0.06);
  overflow: hidden;
  white-space: nowrap;
}
.apex-ticker-track {
  display: inline-flex;
  align-items: center;
  padding: 10px 0;
  will-change: transform;
}
.apex-ticker-item {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 0.76rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #CBD5E1;
  padding: 0 28px;
  white-space: nowrap;
}
.apex-ticker-sep {
  color: rgba(16,185,129,0.4);
  font-size: 0.7rem;
  padding: 0 8px;
}

.apex-nav {
  width: 100%;
  position: sticky; top: 0; z-index: 40;
  height: 68px;
  background: rgba(9,13,22,0.88); backdrop-filter: blur(14px);
  border-bottom: 1px solid rgba(255,255,255,0.08);
}
.apex-nav-container {
  width: 100%;
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 clamp(20px, 4vw, 56px);
  height: 100%;
  display: flex; align-items: center; justify-content: space-between; gap: 24px; flex-wrap: nowrap;
}
.apex-brand { display: inline-flex; align-items: center; gap: 12px; min-width: 0; }
.apex-monogram { width: 42px; height: 42px; flex: none; }
.apex-brand-text { display: flex; flex-direction: column; line-height: 1.15; }
.apex-brand-text strong { font-family: 'Space Grotesk', sans-serif; font-size: 1.02rem; letter-spacing: 0.08em; }
.apex-brand-text small { color: #94A3B8; font-size: 0.72rem; font-weight: 600; letter-spacing: 0.04em; }
.apex-nav-links { display: flex; gap: 30px; font-size: 0.92rem; font-weight: 600; color: #CBD5E1; }
.apex-nav-links a { position: relative; padding: 6px 0; }
.apex-nav-links a::after {
  content: "";
  position: absolute; left: 0; bottom: 0; width: 0; height: 2px;
  background: #10B981;
  transition: width 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.apex-nav-links a:hover { color: #F8FAFC; }
.apex-nav-links a:hover::after { width: 100%; }
.apex-nav-actions { display: flex; align-items: center; gap: 10px; flex-wrap: nowrap; width: auto; }
.apex-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  font: inherit; font-size: 0.9rem; font-weight: 700; cursor: pointer;
  border-radius: 10px; padding: 10px 16px; border: 1px solid rgba(255,255,255,0.08);
  transition: transform 150ms ease, background 150ms ease, border-color 150ms ease, color 150ms ease;
  white-space: nowrap;
}
.apex-btn-primary { background: #6366F1; border-color: #6366F1; color: #FFFFFF; }
.apex-btn-primary:hover { background: #4F46E5; border-color: #4F46E5; transform: translateY(-1px); }
.apex-btn-outline { background: transparent; border-color: rgba(255,255,255,0.18); color: #F8FAFC; }
.apex-btn-outline:hover { border-color: #10B981; color: #10B981; background: rgba(16,185,129,0.08); transform: translateY(-1px); }
.apex-btn-ghost { background: #111827; color: #F8FAFC; }
.apex-btn-ghost:hover { border-color: rgba(16,185,129,0.55); color: #10B981; transform: translateY(-1px); }
.apex-btn-block { width: 100%; }
.apex-nav-actions .apex-btn { width: auto; flex: 0 0 auto; white-space: nowrap; padding: 8px 14px; border-radius: 10px; }
.apex-btn-lg { padding: 14px 24px; font-size: 0.95rem; }
.apex-btn-sm { padding: 6px 12px; font-size: 0.8rem; }

.apex-main { width: 100%; max-width: 100%; margin: 0; padding: 0 0 72px; }

.apex-hero {
  position: relative;
  isolation: isolate;
  width: 100vw;
  min-height: 720px;
  display: flex; align-items: center;
  padding: clamp(60px, 10vw, 120px) max(clamp(20px, 4vw, 56px), calc((100vw - 1440px) / 2 + clamp(20px, 4vw, 56px)));
  background:
    url('https://images.pexels.com/photos/1552242/pexels-photo-1552242.jpeg?auto=compress&cs=tinysrgb&w=1600') center center / cover no-repeat,
    #090D16;
  border-radius: 0;
  margin-left: calc(50% - 50vw);
  margin-right: calc(50% - 50vw);
}
.apex-hero-gradient {
  position: absolute; inset: 0; z-index: 0;
  background: linear-gradient(90deg, rgba(9,13,22,0.92) 0%, rgba(9,13,22,0.75) 35%, rgba(9,13,22,0.45) 60%, rgba(9,13,22,0.6) 100%);
}
.apex-hero-content {
  position: relative; z-index: 1;
  max-width: 720px;
  padding-left: 0;
}
.apex-kicker, .apex-section-kicker {
  display: inline-flex; align-items: center; gap: 10px;
  font-family: 'Space Grotesk', sans-serif; font-size: 0.78rem; font-weight: 700;
  letter-spacing: 0.16em; text-transform: uppercase; color: #10B981; margin: 0 0 18px;
}
.apex-headline {
  font-family: 'Space Grotesk', sans-serif; font-size: clamp(2.8rem, 6vw, 4.5rem);
  line-height: 1.02; letter-spacing: -0.03em; margin: 0 0 22px;
}
.apex-headline span {
  background: linear-gradient(90deg, #10B981, #6366F1);
  -webkit-background-clip: text; background-clip: text; color: transparent;
}
.apex-lede { color: #CBD5E1; font-size: 1.15rem; line-height: 1.7; max-width: 58ch; margin: 0; }
.apex-hero-cta { display: flex; flex-wrap: wrap; gap: 14px; margin: 36px 0 40px; }
.apex-telemetry-bar, .apex-telemetry-grid {
  display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); width: 100%; max-width: 820px; gap: 16px; align-items: center;
  background: rgba(17,24,39,0.88); border: 1px solid rgba(255,255,255,0.08);
  border-radius: 16px; padding: 16px 20px; backdrop-filter: blur(12px);
}
.apex-telemetry-item {
  display: flex; flex-direction: column; align-items: center; padding: 0 24px; position: relative;
  min-width: 140px;
}
.apex-telemetry-item:first-child { padding-left: 0; }
.apex-telemetry-value { display: flex; align-items: baseline; gap: 2px; font-family: 'Space Grotesk', sans-serif; font-size: clamp(1.6rem, 3vw, 2.2rem); font-weight: 700; color: #F8FAFC; line-height: 1; }
.apex-telemetry-value:first-child { color: #10B981; }
.apex-telemetry-value:nth-child(3) { color: #818CF8; }
.apex-telemetry-suffix { font-size: 0.7em; font-weight: 700; color: #64748B; }
.apex-telemetry-label { color: #64748B; font-size: 0.72rem; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; margin-top: 4px; }
.apex-telemetry-divider {
  position: absolute; right: 0; top: 50%; transform: translateY(-50%);
  width: 1px; height: 60%; background: rgba(255,255,255,0.08);
}

.apex-section { padding: 56px 0 24px; scroll-margin-top: 120px; }
.apex-section-head { max-width: 720px; margin: 0 auto 48px; text-align: center; }
.apex-section-head h2 { font-family: 'Space Grotesk', sans-serif; font-size: clamp(1.9rem, 3.8vw, 2.6rem); line-height: 1.15; margin: 0 0 14px; }
.apex-section-head p:not(.apex-section-kicker) { color: #94A3B8; line-height: 1.7; margin: 0; max-width: 56ch; margin-left: auto; margin-right: auto; }
.apex-section-head strong { color: #F8FAFC; }

.apex-floors-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}
.apex-floor-card {
  background: #111827; border: 1px solid rgba(255,255,255,0.08); border-radius: 20px;
  overflow: hidden; display: flex; flex-direction: column;
  transition: border-color 0.45s ease, box-shadow 0.45s ease, transform 0.3s ease;
}
.apex-floor-card:hover {
  border-color: rgba(16,185,129,0.55);
  box-shadow: 0 0 0 1px rgba(16,185,129,0.4), 0 24px 56px rgba(0,0,0,0.45);
  transform: translateY(-4px);
}
.apex-floor-image {
  position: relative; height: 200px; overflow: hidden; flex: none;
}
.apex-floor-image img {
  width: 100%; height: 100%; object-fit: cover;
  transition: transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}
.apex-floor-card:hover .apex-floor-image img { transform: scale(1.08); }
.apex-floor-content { padding: 22px; display: flex; flex-direction: column; flex: 1; }
.apex-floor-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px; flex-wrap: wrap; }
.apex-live-badge {
  display: inline-flex; align-items: center; gap: 6px;
  background: rgba(16,185,129,0.12); border: 1px solid rgba(16,185,129,0.25);
  border-radius: 999px; padding: 5px 10px; font-size: 0.74rem; font-weight: 700;
  color: #34D399; font-variant-numeric: tabular-nums; white-space: nowrap;
}
.apex-floor-icon {
  display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px;
  border-radius: 10px; background: #10B981; color: #090D16; flex: none;
}
.apex-floor-card:nth-child(2) .apex-floor-icon,
.apex-floor-card:nth-child(3) .apex-floor-icon { background: #6366F1; color: #FFFFFF; }
.apex-floor-card:nth-child(4) .apex-floor-icon { background: #10B981; color: #090D16; }
.apex-floor-content h3 { font-family: 'Space Grotesk', sans-serif; font-size: 1.15rem; margin: 0 0 8px; line-height: 1.3; }
.apex-floor-desc { color: #CBD5E1; font-size: 0.9rem; line-height: 1.6; margin: 0 0 16px; }
.apex-floor-meta { display: flex; flex-direction: column; gap: 10px; margin-bottom: 14px; }
.apex-occupancy-bar { height: 6px; border-radius: 999px; background: rgba(255,255,255,0.12); overflow: hidden; }
.apex-occupancy-bar span { display: block; height: 100%; border-radius: 999px; background: #10B981; transition: width 0.8s ease-out; }
.apex-floor-card:nth-child(2) .apex-occupancy-bar span,
.apex-floor-card:nth-child(3) .apex-occupancy-bar span { background: #6366F1; }
.apex-floor-timing { display: flex; align-items: center; gap: 8px; color: #E2E8F0 !important; font-size: 0.8rem !important; font-weight: 700; font-variant-numeric: tabular-nums; }
.apex-floor-timing svg { color: #10B981; flex: none; }
.apex-floor-tags { display: flex; flex-wrap: wrap; gap: 8px; list-style: none; margin: 0 0 16px; padding: 0; }
.apex-floor-tags li { font-size: 0.74rem; font-weight: 700; color: #E2E8F0; background: rgba(17,24,39,0.78); border: 1px solid rgba(255,255,255,0.08); border-radius: 999px; padding: 5px 10px; }
.apex-floor-trainer { display: flex; align-items: center; gap: 12px; padding-top: 12px; border-top: 1px solid rgba(255,255,255,0.06); }
.apex-trainer-avatar { width: 40px; height: 40px; border-radius: 50%; object-fit: cover; border: 2px solid rgba(16,185,129,0.3); }
.apex-trainer-info { display: flex; flex-direction: column; }
.apex-trainer-role { font-size: 0.7rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #64748B; }
.apex-trainer-name { font-size: 0.85rem; font-weight: 700; color: #F8FAFC; }

.apex-tiers-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
  align-items: stretch;
  padding-top: 20px;
}
.apex-tier-card {
  position: relative;
  background: #111827; border: 1px solid rgba(255,255,255,0.08); border-radius: 20px;
  padding: 28px; display: flex; flex-direction: column;
  transition: border-color 0.45s ease, box-shadow 0.45s ease, transform 0.3s ease;
}
.apex-tier-card:hover {
  border-color: rgba(16,185,129,0.5);
  box-shadow: 0 0 0 1px rgba(16,185,129,0.3), 0 20px 48px rgba(0,0,0,0.4);
  transform: translateY(-4px);
}
.apex-tier-popular {
  overflow: visible !important;
  border-color: rgba(16,185,129,0.4);
  box-shadow: 0 0 0 1px rgba(16,185,129,0.25), 0 20px 48px rgba(0,0,0,0.4);
}
.apex-tier-popular::before {
  content: ""; position: absolute; top: 0; left: 0; right: 0; height: 4px;
  background: linear-gradient(90deg, #10B981, #6366F1); border-radius: 20px 20px 0 0;
}
.apex-popular-badge {
  position: absolute; top: -12px; left: 50%; transform: translateX(-50%);
  background: linear-gradient(90deg, #10B981, #6366F1); color: #090D16;
  font-family: 'Space Grotesk', sans-serif; font-size: 0.65rem; font-weight: 800;
  letter-spacing: 0.1em; padding: 4px 14px; border-radius: 999px; white-space: nowrap;
  box-shadow: 0 4px 16px rgba(16,185,129,0.4);
}
.apex-tier-header { text-align: center; margin-bottom: 20px; }
.apex-tier-header h3 { font-family: 'Space Grotesk', sans-serif; font-size: 1.1rem; margin: 0 0 10px; }
.apex-tier-price { display: flex; align-items: baseline; justify-content: center; gap: 4px; }
.apex-tier-amount { font-family: 'Space Grotesk', sans-serif; font-size: 2.4rem; font-weight: 700; color: #F8FAFC; line-height: 1; }
.apex-tier-period { color: #64748B; font-size: 0.9rem; font-weight: 600; }
.apex-tier-features { list-style: none; margin: 0 0 24px; padding: 0; display: flex; flex-direction: column; gap: 12px; flex: 1; }
.apex-tier-features li { display: flex; align-items: flex-start; gap: 10px; color: #CBD5E1; font-size: 0.9rem; line-height: 1.5; }
.apex-tier-features li svg { color: #10B981; flex: none; margin-top: 2px; }
.apex-tier-cta { margin-top: auto; }

.apex-builder { display: grid; grid-template-columns: minmax(0, 1fr) 420px; gap: 32px; align-items: start; }
.apex-builder-options { display: flex; flex-direction: column; gap: 32px; min-width: 0; }
.apex-builder-group { border: none; margin: 0; padding: 0; min-width: 0; }
.apex-builder-group legend {
  font-family: 'Space Grotesk', sans-serif; font-size: 1.05rem; font-weight: 700;
  color: #F8FAFC; margin: 0 0 16px; padding: 0;
}
.apex-opt-grid { display: grid; gap: 14px; }
.apex-opt-grid-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.apex-opt-grid-3 { grid-template-columns: repeat(3, 1fr); }
.apex-opt { position: relative; display: block; cursor: pointer; min-width: 0; height: 100%; }
.apex-opt input {
  position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; margin: 0; cursor: pointer;
}
.apex-opt-card {
  display: flex; flex-direction: column; gap: 8px; height: 100%;
  background: #111827; border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; padding: 18px;
  transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), border-color 0.45s ease, background 0.45s ease, box-shadow 0.45s ease;
}
.apex-opt:hover .apex-opt-card {
  border-color: rgba(16,185,129,0.55);
  transform: translateY(-4px) scale(1.015);
  box-shadow: 0 16px 40px rgba(0,0,0,0.35), 0 0 24px rgba(16,185,129,0.15);
}
.apex-opt:active .apex-opt-card { transform: translateY(-2px) scale(0.995); }
.apex-opt input:checked + .apex-opt-card {
  border-color: #10B981;
  animation: selectedRing 3s ease-in-out infinite;
  background: linear-gradient(160deg, rgba(16,185,129,0.14), rgba(99,102,241,0.10) 60%, #111827);
  box-shadow: 0 0 0 1px rgba(16,185,129,0.45), 0 0 20px rgba(16,185,129,0.2), 0 16px 36px rgba(0,0,0,0.35);
}
@keyframes selectedRing {
  0%, 100% { box-shadow: 0 0 0 1px rgba(16,185,129,0.45), 0 16px 36px rgba(0,0,0,0.35); }
  50% { box-shadow: 0 0 0 3px rgba(16,185,129,0.35), 0 20px 44px rgba(0,0,0,0.4); }
}
.apex-opt input:focus-visible + .apex-opt-card { outline: 2px solid #6366F1; outline-offset: 2px; }
.apex-opt-icon {
  display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px;
  border-radius: 12px; background: rgba(16,185,129,0.12); color: #10B981; margin-bottom: 4px;
}
.apex-opt input:checked + .apex-opt-card .apex-opt-icon { background: #10B981; color: #090D16; }
.apex-opt-label { font-weight: 800; color: #F8FAFC; font-size: 0.95rem; line-height: 1.35; }
.apex-opt-desc { color: #94A3B8; font-size: 0.82rem; line-height: 1.55; }
.apex-opt-meta { color: #10B981; font-size: 0.8rem; font-weight: 800; font-variant-numeric: tabular-nums; margin-top: auto; padding-top: 4px; }
.apex-opt-badge {
  align-self: flex-start; display: inline-flex; align-items: center; gap: 5px;
  background: rgba(16,185,129,0.16); color: #34D399;
  border: 1px solid rgba(16,185,129,0.35); font-size: 0.7rem; font-weight: 800;
  border-radius: 999px; padding: 4px 9px; font-variant-numeric: tabular-nums; margin-top: auto;
}

.apex-builder-summary {
  position: sticky; top: 92px; align-self: start;
  background: #111827; border: 1px solid rgba(255,255,255,0.08); border-radius: 20px; padding: 28px;
  box-shadow: 0 24px 56px rgba(0,0,0,0.42);
}
.apex-summary-kicker {
  font-family: 'Space Grotesk', sans-serif; font-size: 0.74rem; font-weight: 700;
  letter-spacing: 0.14em; text-transform: uppercase; color: #10B981; margin: 0 0 12px;
}
.apex-builder-summary h3 { font-family: 'Space Grotesk', sans-serif; font-size: 1.35rem; line-height: 1.25; margin: 0 0 8px; }
.apex-summary-line { color: #94A3B8; font-size: 0.9rem; line-height: 1.55; margin: 0 0 20px; }
.apex-summary-prices { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin: 0 0 14px; }
.apex-summary-prices > div { background: #090D16; border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; padding: 16px; min-width: 0; text-align: center; }
.apex-summary-prices span {
  display: block; color: #64748B; font-size: 0.7rem; font-weight: 700;
  letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 8px;
}
.apex-summary-prices strong {
  font-family: 'Space Grotesk', sans-serif; font-size: clamp(1.3rem, 2.5vw, 1.6rem); font-weight: 700;
  color: #F8FAFC; font-variant-numeric: tabular-nums; white-space: nowrap;
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.apex-summary-prices > div:first-child strong { color: #10B981; }
.apex-summary-prices small { font-size: 0.75rem; font-weight: 700; color: #64748B; margin-left: 3px; }
.apex-summary-breakdown { color: #64748B; font-size: 0.82rem; margin: 0 0 18px; font-variant-numeric: tabular-nums; }
.apex-bonus-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin: 0 0 20px; flex-wrap: wrap; }
.apex-bonus-row > span:first-child { font-size: 0.85rem; font-weight: 800; color: #CBD5E1; }
.apex-bonus-badge {
  display: inline-flex; align-items: center; gap: 6px;
  background: #10B981; color: #090D16; font-size: 0.78rem; font-weight: 800;
  border-radius: 999px; padding: 7px 14px; font-variant-numeric: tabular-nums;
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.apex-bonus-badge-muted { background: rgba(148,163,184,0.16); color: #CBD5E1; }
.apex-summary-zones { background: #090D16; border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; padding: 18px; margin-bottom: 22px; }
.apex-summary-zones h4 {
  font-family: 'Space Grotesk', sans-serif; font-size: 0.8rem; letter-spacing: 0.1em;
  text-transform: uppercase; color: #E2E8F0; margin: 0 0 14px;
}
.apex-summary-zones ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 12px; }
.apex-summary-zones li { display: flex; gap: 10px; align-items: flex-start; color: #CBD5E1; font-size: 0.9rem; line-height: 1.5; }
.apex-summary-zones li svg { color: #10B981; flex: none; margin-top: 3px; }
.apex-builder-cta { padding: 14px 16px; }
.apex-summary-note { color: #64748B; font-size: 0.8rem; line-height: 1.55; margin: 12px 0 0; text-align: center; }

@keyframes btnShimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
.spring-cta {
  position: relative;
  overflow: hidden;
  background-size: 200% 100%;
}
.spring-cta::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    135deg,
    transparent 0%,
    rgba(255,255,255,0.25) 50%,
    transparent 100%
  );
  background-size: 200% 100%;
  animation: btnShimmer 2.5s ease-in-out infinite;
  pointer-events: none;
}

.apex-portal-section { padding-bottom: 48px; }
.apex-portal-split {
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  gap: 32px;
  align-items: start;
  max-width: 1200px;
  margin: 0 auto;
}
.apex-portal-visual { position: relative; border-radius: 24px; overflow: hidden; background: #111827; }
.apex-portal-image { aspect-ratio: 16 / 10; overflow: hidden; }
.apex-portal-image img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.8s ease; }
.apex-portal-visual:hover .apex-portal-image img { transform: scale(1.03); }
.apex-portal-overview { padding: 28px; }
.apex-portal-overview h3 { font-family: 'Space Grotesk', sans-serif; font-size: 1.35rem; line-height: 1.3; margin: 0 0 14px; }
.apex-portal-overview p { color: #94A3B8; line-height: 1.7; margin: 0 0 20px; }
.apex-portal-highlights { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.apex-portal-highlights li { display: flex; align-items: center; gap: 10px; color: #CBD5E1; font-size: 0.9rem; }
.apex-portal-highlights li svg { color: #10B981; flex: none; }

.apex-portal-form-card {
  background: #111827; border: 1px solid rgba(255,255,255,0.08); border-radius: 24px; padding: 32px;
  box-shadow: 0 24px 56px rgba(0,0,0,0.42);
  position: sticky; top: 120px;
}
.apex-portal-form-head { margin-bottom: 28px; }
.apex-portal-form-head h3 { font-family: 'Space Grotesk', sans-serif; font-size: 1.4rem; margin: 0 0 8px; }
.apex-portal-form-head p { color: #94A3B8; margin: 0; }

.apex-role-grid {
  display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 24px;
}
.apex-role-card {
  position: relative; cursor: pointer;
  background: transparent; border: none; padding: 0; appearance: none; outline: none;
}
.apex-role-card:focus-visible { outline: 2px solid #6366F1; outline-offset: 2px; border-radius: 14px; }
.apex-role-card-inner {
  display: flex; flex-direction: column; gap: 6px;
  background: rgba(15, 23, 42, 0.85); border: 1px solid rgba(148, 163, 184, 0.16); border-radius: 14px; padding: 16px 18px;
  color: #F8FAFC;
  transition: all 0.25s cubic-bezier(0.22, 1, 0.36, 1);
}
.apex-role-card:hover .apex-role-card-inner {
  border-color: rgba(16,185,129,0.5);
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0,0,0,0.3);
}
.apex-role-card.active .apex-role-card-inner {
  background: linear-gradient(145deg, rgba(16, 185, 129, 0.18), rgba(15, 23, 42, 0.96));
  border: 1.5px solid #10B981;
  box-shadow: 0 0 24px rgba(16, 185, 129, 0.22);
}
.apex-role-icon {
  display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px;
  border-radius: 10px; background: rgba(16,185,129,0.12); color: #10B981;
}
.apex-role-card.active .apex-role-icon { background: #10B981; color: #090D16; }
.apex-role-label { font-weight: 800; color: #F8FAFC; font-size: 0.95rem; }
.apex-role-desc { color: #64748B; font-size: 0.78rem; line-height: 1.5; }

.apex-demo-box {
  background: #090D16; border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; padding: 16px 18px; margin-bottom: 24px;
  display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;
}
.apex-demo-box-head { display: flex; align-items: center; gap: 12px; }
.apex-demo-box-title { font-family: 'Space Grotesk', sans-serif; font-size: 0.74rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #E2E8F0; }
.apex-demo-box-note { color: #64748B; font-size: 0.82rem; margin: 0; font-variant-numeric: tabular-nums; }

.apex-login-form label { display: block; font-size: 0.82rem; font-weight: 700; color: #CBD5E1; margin: 0 0 8px; }
.apex-field {
  display: flex; align-items: center; gap: 10px; margin-bottom: 18px;
  background: #090D16; border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 0 14px;
}
.apex-field:focus-within { border-color: rgba(99,102,241,0.65); }
.apex-field > svg { color: #64748B; flex: none; }
.apex-field input {
  flex: 1; min-width: 0; font: inherit; font-size: 1rem; color: #F8FAFC;
  background: transparent; border: none; outline: none; padding: 14px 0;
}
.apex-field input::placeholder { color: #475569; }
.apex-password-toggle {
  display: inline-flex; align-items: center; gap: 6px; flex: none;
  font: inherit; font-size: 0.8rem; font-weight: 700; color: #94A3B8; cursor: pointer;
  background: none; border: none; padding: 6px 2px;
}
.apex-password-toggle:hover { color: #10B981; }
.apex-login-submit { padding: 16px 20px; font-size: 1rem; margin-top: 4px; }
.apex-login-note { color: #64748B; font-size: 0.82rem; text-align: center; margin: 20px 0 0; }
.apex-link { color: #10B981; font-weight: 700; background: none; border: none; cursor: pointer; padding: 0; font: inherit; }
.apex-link:hover { text-decoration: underline; }

.apex-footer { border-top: 1px solid rgba(255,255,255,0.08); background: #070A11; }
.apex-footer-grid {
  max-width: 1360px; margin: 0 auto; display: grid; grid-template-columns: 1.5fr 1fr 1.1fr 0.9fr; gap: 32px; align-items: start;
  padding: 48px 0 36px;
}
.apex-footer h3 { font-family: 'Space Grotesk', sans-serif; font-size: 0.82rem; letter-spacing: 0.12em; text-transform: uppercase; color: #E2E8F0; margin: 0 0 14px; }
.apex-footer p { color: #94A3B8; font-size: 0.9rem; line-height: 1.7; margin: 0 0 8px; }
.apex-footer-brand > p { margin-top: 16px; max-width: 34ch; }
.apex-num { font-variant-numeric: tabular-nums; }
.apex-contact-link { display: inline-flex; align-items: center; gap: 9px; color: #CBD5E1; font-weight: 700; }
.apex-contact-link:hover { color: #10B981; }
.apex-contact-link svg { color: #10B981; flex: none; }
.apex-footer-link {
  display: inline-flex; align-items: center; gap: 8px; font: inherit; font-size: 0.9rem; font-weight: 700;
  color: #CBD5E1; background: none; border: none; cursor: pointer; padding: 2px 0;
}
.apex-footer-link:hover { color: #10B981; }
.apex-footer-bottom {
  max-width: 1440px; margin: 0 auto; padding: 18px clamp(20px, 4vw, 56px) 26px;
  border-top: 1px solid rgba(255,255,255,0.08);
  display: flex; flex-wrap: wrap; gap: 10px 28px; justify-content: space-between;
  color: #64748B; font-size: 0.82rem; font-variant-numeric: tabular-nums;
}

@keyframes fade-up {
  from { opacity: 0; transform: translateY(24px); }
  to { opacity: 1; transform: translateY(0); }
}
.fade-up { animation: fade-up 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards; opacity: 0; }

.spring-card { animation: spring-in 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; opacity: 0; }
.spring-card:nth-child(1) { animation-delay: 0ms; }
.spring-card:nth-child(2) { animation-delay: 60ms; }
.spring-card:nth-child(3) { animation-delay: 120ms; }
.spring-card:nth-child(4) { animation-delay: 180ms; }
@keyframes spring-in {
  from { opacity: 0; transform: translateY(20px) scale(0.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
.spring-panel { animation: spring-in 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; opacity: 0; }
.spring-text { animation: fade-up 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards; opacity: 0; }
.spring-value { animation: spring-in 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; opacity: 0; }
.spring-row { animation: spring-in 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; opacity: 0; }
.spring-badge { animation: spring-in 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; opacity: 0; }
.spring-cta { animation: spring-in 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; opacity: 0; }

.apex-price-anim { transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1); }

@media (max-width: 1280px) {
  .apex-tiers-grid { grid-template-columns: repeat(2, 1fr); }
  .apex-floors-grid { grid-template-columns: repeat(2, 1fr); }
  .apex-opt-grid-4 { grid-template-columns: repeat(2, 1fr); }
  .apex-builder { grid-template-columns: 1fr; }
  .apex-builder-summary { position: static; max-width: 560px; margin: 0 auto; }
  .apex-portal-split { grid-template-columns: 1fr; }
  .apex-portal-form-card { position: static; }
  .apex-footer-grid { grid-template-columns: repeat(2, 1fr); gap: 24px; }
}
@media (max-width: 1100px) {
  .apex-floors-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 1020px) {
  .apex-nav-links { display: none; }
  .apex-opt-grid-3 { grid-template-columns: 1fr; }
  .apex-role-grid { grid-template-columns: 1fr; }
}
@media (max-width: 860px) {
  .apex-hero { min-height: 640px; border-radius: 0; }
  .apex-headline { max-width: 18ch; }
}
@media (max-width: 768px) {
  .apex-footer-grid { grid-template-columns: repeat(2, 1fr); gap: 24px; }
}
@media (max-width: 600px) {
  .apex-telemetry-bar, .apex-telemetry-grid { grid-template-columns: 1fr; }
  .apex-floors-grid { grid-template-columns: 1fr; }
  .apex-opt-grid-4 { grid-template-columns: 1fr; }
  .apex-opt-grid-2 { grid-template-columns: 1fr; }
  .apex-telemetry-bar { flex-direction: column; align-items: stretch; gap: 16px; padding: 20px; }
  .apex-telemetry-item { flex-direction: row; justify-content: space-between; padding: 0; min-width: 0; }
  .apex-telemetry-divider { display: none; }
  .apex-summary-prices { grid-template-columns: 1fr 1fr; }
  .apex-nav { flex-wrap: wrap; }
  .apex-nav-actions { width: 100%; justify-content: stretch; }
  .apex-nav-actions .apex-btn { flex: 1; }
  .apex-footer-grid { grid-template-columns: 1fr; }
}
@media (max-width: 560px) {
  .apex-summary-prices { grid-template-columns: 1fr; }
}

.apex-theme-toggle {
  white-space: nowrap; flex-shrink: 0; cursor: pointer; border-radius: 999px;
}

[data-theme="light"] .apex-landing {
  background: #F1F5F9; color: #0F172A;
}
[data-theme="light"] .apex-ticker {
  background: linear-gradient(90deg, #F1F5F9 0%, #FFFFFF 50%, #F1F5F9 100%);
  border-bottom: 1px solid #E2E8F0;
}
[data-theme="light"] .apex-ticker-item { color: #475569; }
[data-theme="light"] .apex-ticker-sep { color: rgba(16,185,129,0.4); }
[data-theme="light"] .apex-nav {
  background: rgba(255,255,255,0.92); border-bottom: 1px solid #E2E8F0;
}
[data-theme="light"] .apex-brand-text small,
[data-theme="light"] .apex-nav-links,
[data-theme="light"] .apex-lede,
[data-theme="light"] .apex-section-head p:not(.apex-section-kicker),
[data-theme="light"] .apex-login-head p,
[data-theme="light"] .apex-hours-line,
[data-theme="light"] .apex-arch-card p,
[data-theme="light"] .apex-telemetry-cell dt,
[data-theme="light"] .apex-demo-note,
[data-theme="light"] .apex-footer p,
[data-theme="light"] .apex-floor-desc,
[data-theme="light"] .apex-portal-overview p {
  color: #475569;
}
[data-theme="light"] .apex-headline,
[data-theme="light"] .apex-section-head h2,
[data-theme="light"] .apex-login-head h2,
[data-theme="light"] .apex-arch-card h3,
[data-theme="light"] .apex-telemetry-value,
[data-theme="light"] .apex-brand-text strong,
[data-theme="light"] .apex-floor-content h3,
[data-theme="light"] .apex-portal-overview h3,
[data-theme="light"] .apex-portal-form-head h3 {
  color: #0F172A;
}
[data-theme="light"] .apex-telemetry-bar,
[data-theme="light"] .apex-login-card,
[data-theme="light"] .apex-arch-card,
[data-theme="light"] .apex-tier-card,
[data-theme="light"] .apex-opt-card,
[data-theme="light"] .apex-builder-summary,
[data-theme="light"] .apex-portal-form-card,
[data-theme="light"] .apex-floor-card {
  background: #FFFFFF; border: 1px solid #E2E8F0;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.05);
}
[data-theme="light"] .apex-floor-card:hover,
[data-theme="light"] .apex-tier-card:hover,
[data-theme="light"] .apex-opt:hover .apex-opt-card {
  border-color: #10B981;
  box-shadow: 0 0 0 1px rgba(16,185,129,0.25), 0 16px 40px rgba(15,23,42,0.12);
  transform: translateY(-4px);
}
[data-theme="light"] .apex-nav-links a:hover { color: #0F172A; }
[data-theme="light"] .apex-telemetry-divider { background: #E2E8F0; }
[data-theme="light"] .apex-telemetry-label { color: #475569; }
[data-theme="light"] .apex-segmented {
  background: #F8FAFC; border: 1px solid #E2E8F0;
}
[data-theme="light"] .apex-segmented button { color: #475569; }
[data-theme="light"] .apex-segmented button.active { background: #6366F1; color: #FFFFFF; }
[data-theme="light"] .apex-login-form label { color: #0F172A; }
[data-theme="light"] .apex-field {
  background: #F8FAFC; border: 1px solid #CBD5E1;
}
[data-theme="light"] .apex-field input { color: #0F172A; }
[data-theme="light"] .apex-field input::placeholder { color: #475569; }
[data-theme="light"] .apex-password-toggle { color: #475569; }
[data-theme="light"] .apex-btn-ghost {
  background: #FFFFFF; border: 1px solid #E2E8F0; color: #0F172A;
}
[data-theme="light"] .apex-btn-outline {
  background: transparent; border-color: #CBD5E1; color: #0F172A;
}
[data-theme="light"] .apex-btn-outline:hover { border-color: #10B981; color: #10B981; background: rgba(16,185,129,0.08); }
[data-theme="light"] .apex-btn-demo,
[data-theme="light"] .apex-btn-ghost:hover { border-color: rgba(16,185,129,0.6); color: #10B981; }
[data-theme="light"] .apex-demo { border-top: 1px solid #E2E8F0; }
[data-theme="light"] .apex-floor-body h3 { color: #FFFFFF; }
[data-theme="light"] .apex-floor-body > p { color: #E2E8F0; }
[data-theme="light"] .apex-live-badge {
  background: rgba(16,185,129,0.12); border-color: rgba(16,185,129,0.25); color: #059669;
}
[data-theme="light"] .apex-floor-tags li { background: #F8FAFC; border-color: #E2E8F0; color: #0F172A; }
[data-theme="light"] .apex-floor-timing { color: #475569 !important; }
[data-theme="light"] .apex-floor-timing svg { color: #10B981; }
[data-theme="light"] .apex-tier-features li { color: #475569; }
[data-theme="light"] .apex-tier-features li svg { color: #059669; }
[data-theme="light"] .apex-opt-card { background: #FFFFFF; border: 1px solid #E2E8F0; box-shadow: 0 4px 16px rgba(15,23,42,0.05); }
[data-theme="light"] .apex-opt:hover .apex-opt-card { box-shadow: 0 16px 40px rgba(15,23,42,0.12); }
[data-theme="light"] .apex-opt input:checked + .apex-opt-card {
  border-color: #10B981;
  background: linear-gradient(160deg, #ECFDF5, #EEF2FF 65%, #FFFFFF);
  box-shadow: 0 0 0 1px rgba(16,185,129,0.45), 0 12px 30px rgba(15,23,42,0.10);
}
[data-theme="light"] .apex-opt-label { color: #0F172A; }
[data-theme="light"] .apex-opt-desc { color: #475569; }
[data-theme="light"] .apex-opt-icon { background: rgba(16,185,129,0.12); color: #059669; }
[data-theme="light"] .apex-opt input:checked + .apex-opt-card .apex-opt-icon { background: #10B981; color: #FFFFFF; }
[data-theme="light"] .apex-opt-badge { background: #ECFDF5; color: #059669; border-color: #A7F3D0; }
[data-theme="light"] .apex-builder-summary { background: #FFFFFF; border: 1px solid #E2E8F0; box-shadow: 0 4px 16px rgba(15,23,42,0.05); }
[data-theme="light"] .apex-builder-summary h3 { color: #0F172A; }
[data-theme="light"] .apex-summary-line { color: #475569; }
[data-theme="light"] .apex-summary-prices > div { background: #F8FAFC; border: 1px solid #E2E8F0; }
[data-theme="light"] .apex-summary-prices span { color: #475569; }
[data-theme="light"] .apex-summary-prices strong { color: #0F172A; }
[data-theme="light"] .apex-summary-prices > div:first-child strong { color: #059669; }
[data-theme="light"] .apex-summary-breakdown { color: #475569; }
[data-theme="light"] .apex-bonus-row > span:first-child { color: #0F172A; }
[data-theme="light"] .apex-bonus-badge-muted { background: #F1F5F9; color: #475569; }
[data-theme="light"] .apex-summary-zones { background: #F8FAFC; border: 1px solid #E2E8F0; }
[data-theme="light"] .apex-summary-zones h4 { color: #0F172A; }
[data-theme="light"] .apex-summary-zones li { color: #475569; }
[data-theme="light"] .apex-summary-zones li svg { color: #059669; }
[data-theme="light"] .apex-portal-visual { background: #FFFFFF; }
[data-theme="light"] .apex-portal-overview h3 { color: #0F172A; }
[data-theme="light"] .apex-portal-highlights li { color: #475569; }
[data-theme="light"] .apex-portal-highlights li svg { color: #059669; }
[data-theme="light"] .apex-portal-form-card { background: #FFFFFF; border: 1px solid #E2E8F0; box-shadow: 0 4px 16px rgba(15,23,42,0.05); }
[data-theme="light"] .apex-role-card-inner { background: #F8FAFC; border: 1px solid #CBD5E1; color: #0F172A; }
[data-theme="light"] .apex-role-card:hover .apex-role-card-inner { border-color: #059669; box-shadow: 0 8px 24px rgba(15,23,42,0.08); }
[data-theme="light"] .apex-role-card.active .apex-role-card-inner { background: linear-gradient(145deg, #ECFDF5, #FFFFFF); border: 1.5px solid #059669; box-shadow: 0 4px 16px rgba(15,23,42,0.06); }
[data-theme="light"] .apex-role-icon { background: rgba(16,185,129,0.12); color: #059669; }
[data-theme="light"] .apex-role-card.active .apex-role-icon { background: #059669; color: #FFFFFF; }
[data-theme="light"] .apex-role-label { color: #0F172A; }
[data-theme="light"] .apex-role-desc { color: #475569; }
[data-theme="light"] .apex-demo-box { background: #F8FAFC; border: 1px solid #E2E8F0; }
[data-theme="light"] .apex-demo-box-title { color: #0F172A; }
[data-theme="light"] .apex-demo-box-note { color: #475569; }
[data-theme="light"] .apex-login-form label { color: #0F172A; }
[data-theme="light"] .apex-field { background: #F8FAFC; border: 1px solid #CBD5E1; }
[data-theme="light"] .apex-field input { color: #0F172A; }
[data-theme="light"] .apex-field input::placeholder { color: #475569; }
[data-theme="light"] .apex-password-toggle { color: #475569; }
[data-theme="light"] .apex-login-note { color: #475569; }
[data-theme="light"] .apex-footer { background: #FFFFFF; border-top: 1px solid #E2E8F0; }
[data-theme="light"] .apex-footer h3 { color: #0F172A; }
[data-theme="light"] .apex-contact-link,
[data-theme="light"] .apex-footer-link { color: #0F172A; }
[data-theme="light"] .apex-footer-bottom { border-top: 1px solid #E2E8F0; color: #475569; }
[data-theme="light"] .apex-hero {
  background:
    url('https://images.pexels.com/photos/1552242/pexels-photo-1552242.jpeg?auto=compress&cs=tinysrgb&w=1600') center center / cover no-repeat,
    #090D16;
}
[data-theme="light"] .apex-hero-gradient {
  background: linear-gradient(90deg, rgba(248, 250, 252, 0.94) 0%, rgba(248, 250, 252, 0.80) 52%, rgba(248, 250, 252, 0.42) 100%);
}
[data-theme="light"] .apex-hero .apex-headline { color: #0F172A; }
[data-theme="light"] .apex-hero .apex-lede,
[data-theme="light"] .apex-hero .apex-hours-line { color: #334155; }
[data-theme="light"] .apex-hero .apex-telemetry-bar {
  background: rgba(255,255,255,0.88);
  border: 1px solid #CBD5E1;
  backdrop-filter: blur(12px);
  box-shadow: 0 18px 44px rgba(15,23,42,0.12);
}
[data-theme="light"] .apex-hero .apex-telemetry-title { color: #0F172A; }
[data-theme="light"] .apex-hero .apex-telemetry-item { border-left-color: #E2E8F0; }
[data-theme="light"] .apex-hero .apex-telemetry-item dt { color: #334155; }
[data-theme="light"] .apex-hero .apex-telemetry-item dd { color: #0F172A; }
[data-theme="light"] .apex-hero .apex-telemetry-item:first-child dd { color: #059669; }
[data-theme="light"] .apex-hero .apex-telemetry-item:nth-child(3) dd { color: #4F46E5; }

.apex-scroll-progress { position: fixed; top: 0; left: 0; right: 0; height: 3px; z-index: 9999; background: linear-gradient(90deg, #10B981, #6366F1); transform-origin: left center; transform: scaleX(0); transition: transform 0.1s linear; }
.reveal { opacity: 0; transform: translateY(20px); transition: opacity 0.6s ease, transform 0.6s ease; }
.reveal.is-visible { opacity: 1; transform: translateY(0); }
.tilt-card { transform: perspective(900px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)); transition: transform 0.15s ease; position: relative; overflow: hidden; }
.tilt-card.apex-tier-popular { overflow: visible !important; }
[data-theme="dark"] .apex-tier-popular,
[data-theme="dark"] .tilt-card.apex-tier-popular { overflow: visible !important; }
[data-theme="light"] .apex-tier-popular,
[data-theme="light"] .tilt-card.apex-tier-popular { overflow: visible !important; }
.tilt-card::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: radial-gradient(400px circle at var(--mx, 50%) var(--my, 50%), rgba(16,185,129,0.18), rgba(99,102,241,0.12) 40%, transparent 70%); opacity: 0.8; }
.apex-telemetry-value span { font-family: "JetBrains Mono", ui-monospace, monospace; font-variant-numeric: tabular-nums; }
.apex-floor-load-strip { background: #111827; border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; padding: 20px; margin: 24px 0; }
.apex-floor-load-strip h3 { margin: 0 0 14px; font-family: "Space Grotesk", sans-serif; }
.apex-floor-load-zones { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 14px; }
.apex-floor-load-zone { display: flex; flex-direction: column; gap: 6px; }
.apex-floor-load-head { display: flex; justify-content: space-between; align-items: center; font-size: 0.8rem; }
.apex-floor-load-badge { font-size: 0.7rem; font-weight: 700; padding: 2px 8px; border-radius: 999px; }
.apex-floor-load-badge.peak { background: rgba(239,68,68,0.15); color: #EF4444; }
.apex-floor-load-badge.moderate { background: rgba(245,158,11,0.15); color: #F59E0B; }
.apex-floor-load-badge.quiet { background: rgba(16,185,129,0.15); color: #10B981; }
.apex-floor-load-bar { height: 6px; border-radius: 999px; background: rgba(255,255,255,0.12); overflow: hidden; }
.apex-floor-load-bar span { display: block; height: 100%; border-radius: 999px; background: linear-gradient(90deg,#10B981,#6366F1); transition: width 0.8s ease-out; }
.apex-floor-load-pct { font-size: 0.75rem; color: #94A3B8; font-variant-numeric: tabular-nums; }

/* Theme-blended scrollbars */
.apex-landing * { scrollbar-width: thin; scrollbar-color: #2D3A54 #0B0F1A; }
.apex-landing ::-webkit-scrollbar { width: 6px; height: 6px; }
.apex-landing ::-webkit-scrollbar-track { background: #0B0F1A; }
.apex-landing ::-webkit-scrollbar-thumb { background: #2D3A54; border-radius: 999px; }
[data-theme="dark"] .apex-landing * { scrollbar-color: #2D3A54 #0B0F1A; }
[data-theme="dark"] .apex-landing ::-webkit-scrollbar-track { background: #0B0F1A; }
[data-theme="dark"] .apex-landing ::-webkit-scrollbar-thumb { background: #2D3A54; }
[data-theme="light"] .apex-landing * { scrollbar-color: #CBD5E1 #F1F5F9; }
[data-theme="light"] .apex-landing ::-webkit-scrollbar-track { background: #F1F5F9; }
[data-theme="light"] .apex-landing ::-webkit-scrollbar-thumb { background: #CBD5E1; }

/* Light mode final cascade */
[data-theme="light"] .apex-floor-load-strip { background: #FFFFFF; border: 1px solid #CBD5E1; box-shadow: 0 4px 16px rgba(15,23,42,0.05); }
[data-theme="light"] .apex-floor-load-strip h3,
[data-theme="light"] .apex-floor-load-head { color: #0F172A; }
[data-theme="light"] .apex-floor-load-pct { color: #475569; }
[data-theme="light"] .apex-floor-load-bar { background: #E2E8F0; }
[data-theme="light"] .apex-tier-amount { color: #0F172A; }
[data-theme="light"] .apex-tier-period { color: #64748B; }
[data-theme="light"] .apex-tier-header h3 { color: #0F172A; }
[data-theme="light"] .apex-tier-popular { overflow: visible !important; }
[data-theme="light"] .tilt-card.apex-tier-popular { overflow: visible !important; }
[data-theme="light"] .apex-popular-badge { z-index: 2; color: #FFFFFF; box-shadow: 0 4px 16px rgba(16,185,129,0.35); }
[data-theme="light"] .apex-builder-group legend { color: #0F172A; }
[data-theme="light"] .apex-opt-meta { color: #059669; }
[data-theme="light"] .apex-section-head strong { color: #0F172A; }
[data-theme="light"] .apex-trainer-name { color: #0F172A; }
[data-theme="light"] .apex-occupancy-bar { background: #E2E8F0; }
[data-theme="light"] .apex-monogram rect { stroke: #CBD5E1; }
[data-theme="light"] .apex-hero .apex-telemetry-value { color: #0F172A; }
[data-theme="light"] .apex-hero .apex-telemetry-value span { color: #0F172A; }
[data-theme="light"] .apex-hero .apex-telemetry-value:first-child span { color: #059669; }
[data-theme="light"] .apex-hero .apex-telemetry-label { color: #334155; }
[data-theme="light"] .apex-hero .apex-telemetry-suffix { color: #334155; }
[data-theme="light"] .apex-hero .apex-telemetry-divider { background: #CBD5E1; }
[data-theme="light"] .apex-hero .apex-btn-outline { background: rgba(255,255,255,0.92); border-color: #CBD5E1; color: #0F172A; }
[data-theme="light"] .apex-footer-brand .apex-brand-text strong { color: #0F172A; }
[data-theme="light"] .apex-footer-brand .apex-brand-text small { color: #475569; }

/* Smooth hover transitions + explicit Dark hero overlay (final cascade) */
.apex-btn, .apex-floor-card, .apex-tier-card, .apex-opt-card, .apex-role-card-inner {
  transition: all 0.25s cubic-bezier(0.22, 1, 0.36, 1);
}
[data-theme="dark"] .apex-hero-gradient {
  background: linear-gradient(90deg, rgba(9,13,22,0.92) 0%, rgba(9,13,22,0.75) 35%, rgba(9,13,22,0.45) 60%, rgba(9,13,22,0.6) 100%);
}
[data-theme="light"] .apex-hero .apex-headline { color: #0F172A; }
[data-theme="light"] .apex-hero .apex-lede { color: #334155; }

@media (max-width: 600px) {
  .apex-tiers-grid { grid-template-columns: 1fr; }
  .apex-summary-prices { grid-template-columns: 1fr; }
  .apex-summary-prices strong { white-space: normal; }
  .apex-builder-summary {
    padding: 22px;
    position: static;
  }
  .apex-portal-form-card {
    padding: 24px;
    position: static;
  }
  .apex-hero {
    padding-top: clamp(40px, 8vw, 90px);
    padding-bottom: clamp(40px, 8vw, 90px);
  }
}
@media (max-width: 390px) {
  .apex-nav-actions .apex-btn {
    padding: 8px 10px;
    font-size: 0.8rem;
  }
  .apex-role-card-inner {
    padding: 12px 14px;
  }
  .apex-role-label { font-size: 0.9rem; }
  .apex-role-desc { font-size: 0.72rem; }
  .apex-portal-form-card {
    padding: 20px;
  }
  .apex-builder-summary {
    padding: 18px;
  }
  .apex-telemetry-bar {
    padding: 14px 16px;
    gap: 10px;
  }
  .apex-telemetry-value {
    font-size: clamp(1.4rem, 3vw, 1.8rem);
  }
  .apex-section {
    padding: 40px 0 20px;
  }
  .apex-footer-grid {
    gap: 20px;
    padding: 36px 0 28px;
  }
  .apex-login-form {
    padding: 0 4px;
  }
}

/* Google Sign-In button (Google Identity Services) */
.apex-google-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  margin: 18px 0;
  padding: 14px;
  border: 1px dashed rgba(255,255,255,0.12);
  border-radius: 12px;
  background: rgba(255,255,255,0.03);
}
[data-theme="light"] .apex-google-box {
  border-color: rgba(0,0,0,0.12);
  background: rgba(0,0,0,0.02);
}
.apex-google-title {
  margin: 0;
  font-size: 0.85rem;
  color: #94A3B8;
  font-weight: 600;
  letter-spacing: 0.02em;
  text-transform: uppercase;
}
[data-theme="light"] .apex-google-title { color: #475569; }
.apex-gsi-button {
  width: 100%;
  max-width: 320px;
  height: 44px;
}
.apex-google-msg {
  margin: 6px 0 0;
  font-size: 0.8rem;
  color: #94A3B8;
  text-align: center;
}
[data-theme="light"] .apex-google-msg { color: #64748B; }
.apex-google-error { color: #EF4444; }
[data-theme="light"] .apex-google-error { color: #DC2626; }
.apex-google-note { color: #64748B; font-size: 0.75rem; }
[data-theme="light"] .apex-google-note { color: #64748B; }
`

export { LandingPage }