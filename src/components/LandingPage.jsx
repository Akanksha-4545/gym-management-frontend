import { useState } from 'react'
import {
  ArrowRight, Check, Clock, Droplets, Dumbbell, Eye, EyeOff,
  Gift, Leaf, Lock, Mail, Phone, Zap,
} from 'lucide-react'
import BmiCalculatorModal from './BmiCalculatorModal.jsx'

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
    name: 'Strength & Olympic Lifting Deck',
    img: 'https://images.pexels.com/photos/841130/pexels-photo-841130.jpeg?auto=compress&cs=tinysrgb&w=800',
    desc: 'Eleiko- and Rogue-spec racks, calibrated plates, deadlift platforms and a dedicated Olympic lifting zone.',
    occupancy: '18 / 30 spots active',
    pct: 60,
    timing: 'Mon–Sat 05:30 AM – 11:30 PM · Sun 06:30 AM – 09:30 PM',
    tags: ['8 lifting platforms', 'Calibrated plates', 'Spotting assistance'],
  },
  {
    id: 'cardio',
    icon: Zap,
    name: 'Cardio & Turf Performance Lab',
    img: 'https://images.pexels.com/photos/1954524/pexels-photo-1954524.jpeg?auto=compress&cs=tinysrgb&w=800',
    desc: 'Sprint turf, rowers and ski ergs paired with heart-rate-zone conditioning circuits led off the trainer roster.',
    occupancy: '14 / 24 spots active',
    pct: 58,
    timing: 'Mon–Sat 05:30 AM – 11:30 PM · Sun 06:30 AM – 09:30 PM',
    tags: ['Sprint turf', 'Rowers & ski ergs', 'HR-zone circuits'],
  },
  {
    id: 'pool',
    icon: Droplets,
    name: '25m Indoor Lap Pool & Hydro-Recovery',
    img: 'https://images.pexels.com/photos/261185/pexels-photo-261185.jpeg?auto=compress&cs=tinysrgb&w=800',
    desc: 'Temperature-controlled 25m lap lanes with coached swim sets, plus hydro-recovery sessions after heavy floor work.',
    occupancy: '11 / 20 spots active',
    pct: 55,
    timing: 'Lap lanes 05:30 AM – 09:30 PM · Recovery until 11:30 PM',
    tags: ['25m lap pool', 'Coached swim sets', 'Hydro-recovery'],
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
  },
]

const GOAL_OPTIONS = [
  {
    id: 'muscle-gain',
    label: 'Muscle Gain',
    baseMonthly: 2499,
    desc: 'Build size and strength with coached lifting programmes on the strength deck.',
    zones: ['Strength & Olympic Lifting Deck', 'Cardio & Turf Performance Lab'],
    extraZoneOn5Days: '25m Indoor Lap Pool & Hydro-Recovery',
  },
  {
    id: 'weight-loss',
    label: 'Weight Loss',
    baseMonthly: 2199,
    desc: 'Fat-burning circuits, cardio tracking and habit coaching to stay consistent.',
    zones: ['Cardio & Turf Performance Lab', 'Strength & Olympic Lifting Deck'],
    extraZoneOn5Days: '25m Indoor Lap Pool & Hydro-Recovery',
  },
  {
    id: 'athletic-endurance',
    label: 'Athletic Endurance',
    baseMonthly: 2699,
    desc: 'Engine building with turf work, coached pool sets and conditioning blocks.',
    zones: ['Cardio & Turf Performance Lab', '25m Indoor Lap Pool & Hydro-Recovery'],
    extraZoneOn5Days: 'Strength & Olympic Lifting Deck',
  },
  {
    id: 'yoga-recovery',
    label: 'Yoga & Recovery',
    baseMonthly: 1999,
    desc: 'Mobility, breathwork, gentle lap swimming and hydro-recovery sessions.',
    zones: ['Mind-Body Yoga Studio', '25m Indoor Lap Pool & Hydro-Recovery'],
    extraZoneOn5Days: 'Cardio & Turf Performance Lab',
  },
]

const ACCESS_OPTIONS = [
  { id: '3-days', label: '3 Days / Week', addMonthly: 0, desc: 'Train on your chosen weekdays, at your own pace.' },
  { id: '5-days', label: '5 Days / Week', addMonthly: 700, desc: 'Our most popular rhythm — plus one extra training zone.' },
  { id: 'unlimited', label: 'Unlimited 7-Day Access', addMonthly: 1400, desc: 'Every day, every floor — all four training zones.' },
]

const DURATION_OPTIONS = [
  { id: '1-month', label: '1 Month', months: 1, bonusDays: 0, bonusLabel: 'No Free Days', desc: 'Start today, renew monthly.' },
  { id: '3-months', label: '3 Months', months: 3, bonusDays: 7, bonusLabel: '+7 Days Free', desc: 'A full season of training.' },
  { id: '6-months', label: '6 Months', months: 6, bonusDays: 15, bonusLabel: '+15 Days Free', desc: 'Half a year to transform.' },
  { id: '12-months', label: '12 Months', months: 12, bonusDays: 30, bonusLabel: '+30 Days Free', desc: 'A full year, best value.' },
]

const formatINR = (amount) => `₹${amount.toLocaleString('en-IN')}`

const TELEMETRY = [
  { value: '1,248', label: 'Active Members' },
  { value: '96.4%', label: 'Equipment Uptime' },
  { value: '21', label: 'Club Modules' },
  { value: '₹4.82L', label: 'Monthly Billing' },
]

const clampPct = (n) => Math.max(0, Math.min(100, n))

export default function LandingPage({
  onLogin,
  onOpenBmi,
  roleTab,
  onRoleTabChange,
  theme,
  onToggleTheme,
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

  const role = roleTab ?? internalRole
  const isMember = role !== 'staff'
  const currentTheme = theme ?? internalTheme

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

  const scrollToLogin = (nextRole) => {
    if (nextRole) setRole(nextRole)
    const card = document.getElementById('apex-login')
    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' })
    window.setTimeout(() => {
      const input = document.getElementById('apex-login-email')
      if (input) input.focus({ preventScroll: true })
    }, 450)
  }

  const focusMemberLogin = () => scrollToLogin('member')

  const handleOpenBmi = () => {
    if (onOpenBmi) onOpenBmi()
    else setInternalBmiOpen(true)
  }

  const handleSignIn = (e) => {
    e.preventDefault()
    if (onLogin) onLogin(isMember ? 'member' : 'staff')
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

      <header className="apex-nav">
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
          <a href="#training-floor">Training Floor</a>
          <a href="#memberships">Memberships</a>
          <a href="#find-plan">Find Your Plan</a>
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
          <button type="button" className="apex-btn apex-btn-primary" onClick={() => scrollToLogin()}>
            Member / Staff Login
          </button>
        </div>
      </header>

      <main id="apex-top" className="apex-main">
        <section className="apex-hero" aria-labelledby="apex-hero-title">
          <div className="apex-hero-copy">
            <p className="apex-kicker fade-slide-up" style={{ animationDelay: '0s' }}>
              <span className="apex-live-dot" aria-hidden="true" />
              Apex Athletic · Club Management Platform
            </p>
            <h1 id="apex-hero-title" className="apex-headline fade-slide-up" style={{ animationDelay: '0.14s' }}>
              Performance Training &amp; Club Operations, <span>Unified.</span>
            </h1>
            <p className="apex-lede fade-slide-up" style={{ animationDelay: '0.3s' }}>
              Apex ClubOS manages member check-ins, trainer rosters, equipment health and billing from one
              unified platform — replacing scattered registers and disconnected tools. Staff run the floor in
              real time while members track workouts, diet plans and payments from a single portal across all
              21 club modules.
            </p>

            <div className="apex-telemetry" aria-label="Live club telemetry">
              <p className="apex-telemetry-title">
                <span className="apex-live-dot" aria-hidden="true" /> Live Club Telemetry
              </p>
              <dl className="apex-telemetry-grid">
                {TELEMETRY.map((m, i) => (
                  <div key={m.label} className="apex-telemetry-cell fade-slide-up" style={{ animationDelay: `${0.35 + i * 0.1}s` }}>
                    <dt>{m.label}</dt>
                    <dd>{m.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <p className="apex-hours-line">
              <Clock size={15} aria-hidden="true" />
              <span>
                <strong>Mon–Sat:</strong> 05:30 AM – 11:30 PM&nbsp;&nbsp;·&nbsp;&nbsp;<strong>Sun:</strong> 06:30 AM – 09:30 PM
              </span>
            </p>
          </div>

          <div id="apex-login" className="apex-login-card fade-slide-up" style={{ animationDelay: '0.5s' }}>
            <div className="apex-login-head">
              <h2>Sign in to your dashboard</h2>
              <p>{isMember ? 'Tracks workouts, diet plans, attendance and billing.' : 'Runs check-ins, rosters, equipment and payments.'}</p>
            </div>

            <div className="apex-segmented" role="tablist" aria-label="Choose portal">
              <button
                type="button"
                role="tab"
                id="apex-tab-member"
                aria-selected={isMember}
                aria-controls="apex-login-panel"
                className={isMember ? 'active pulse-glow' : ''}
                onClick={() => setRole('member')}
              >
                Member Portal
              </button>
              <button
                type="button"
                role="tab"
                id="apex-tab-staff"
                aria-selected={!isMember}
                aria-controls="apex-login-panel"
                className={!isMember ? 'active pulse-glow' : ''}
                onClick={() => setRole('staff')}
              >
                Staff &amp; Admin
              </button>
            </div>

            <form
              id="apex-login-panel"
              role="tabpanel"
              aria-labelledby={isMember ? 'apex-tab-member' : 'apex-tab-staff'}
              className="apex-login-form"
              onSubmit={handleSignIn}
            >
              <label htmlFor="apex-login-email">{isMember ? 'Registered Email' : 'Staff Email'}</label>
              <div className="apex-field">
                <Mail size={16} aria-hidden="true" />
                <input
                  id="apex-login-email"
                  type="email"
                  autoComplete="email"
                  placeholder={isMember ? 'rahul@example.com' : 'manager@apexathletic.in'}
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

              <button type="submit" className="apex-btn apex-btn-primary apex-btn-block pulse-glow">
                Sign In to Dashboard <ArrowRight size={16} aria-hidden="true" />
              </button>
            </form>

            <div className="apex-demo">
              <p className="apex-demo-title">1-Click Demo Access</p>
              <button
                type="button"
                className="apex-btn apex-btn-demo"
                onClick={() => onLogin && onLogin('member')}
              >
                <span>Enter as Member — Rahul Sharma</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="apex-btn apex-btn-demo"
                onClick={() => onLogin && onLogin('staff')}
              >
                <span>Enter as Staff — Club Manager</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
              <p className="apex-demo-note">Demo entry opens the live dashboards with seeded club data.</p>
            </div>
          </div>
        </section>

        <section id="training-floor" className="apex-section" aria-labelledby="apex-floors-title">
          <header className="apex-section-head">
            <p className="apex-section-kicker">Training Floor</p>
            <h2 id="apex-floors-title">4 Purpose-Built Training Floors</h2>
            <p>Every zone is staffed, maintained and capacity-tracked inside ClubOS — occupancy below is the live floor count.</p>
          </header>

          <div className="apex-bento">
            {FLOORS.map((floor) => {
              const Icon = floor.icon
              const src = failedImgs[floor.id] ? FALLBACK_SVG(floor.name) : floor.img
              return (
                <article key={floor.id} className={`apex-floor apex-floor-${floor.id}`}>
                  <img
                    src={src}
                    alt={floor.name}
                    loading="lazy"
                    onError={() => setFailedImgs((prev) => ({ ...prev, [floor.id]: true }))}
                  />
                  <div className="apex-floor-shade" aria-hidden="true" />
                  <span className="apex-occupancy">
                    <span className="apex-live-dot live-beacon" aria-hidden="true" />
                    {floor.occupancy}
                  </span>
                  <div className="apex-floor-body">
                    <span className="apex-floor-icon">
                      <Icon size={19} aria-hidden="true" />
                    </span>
                    <h3>{floor.name}</h3>
                    <p>{floor.desc}</p>
                    <div className="apex-occupancy-bar" aria-hidden="true">
                      <span style={{ width: `${clampPct(floor.pct)}%` }} />
                    </div>
                    <p className="apex-floor-timing">
                      <Clock size={14} aria-hidden="true" /> {floor.timing}
                    </p>
                    <ul className="apex-floor-tags">
                      {floor.tags.map((tag) => (
                        <li key={tag}>{tag}</li>
                      ))}
                    </ul>
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        <section id="memberships" className="apex-section" aria-labelledby="apex-membership-title">
          <header className="apex-section-head">
            <p className="apex-section-kicker">Memberships</p>
            <h2 id="apex-membership-title">Build Your Membership Plan</h2>
            <p>Pick your goal, how often you train and how long you join for — your price, free bonus days and included zones update instantly. No hidden add-ons.</p>
          </header>
        </section>

        <section id="find-plan" className="apex-section" aria-labelledby="apex-find-plan-title">
          <header className="apex-section-head">
            <p className="apex-section-kicker">Find Your Plan</p>
            <h2 id="apex-find-plan-title">Choose Your Membership</h2>
            <p>Select your goal, weekly training days and duration — live INR pricing, bonus free days and included zones update instantly.</p>
          </header>

          <div className="apex-builder">
            <div className="apex-builder-options">
              <fieldset className="apex-builder-group">
                <legend>Fitness Goal</legend>
                <div className="apex-opt-grid apex-opt-grid-2">
                  {GOAL_OPTIONS.map((goal) => (
                    <label key={goal.id} className="apex-opt">
                      <input
                        type="radio"
                        name="plan-goal"
                        value={goal.id}
                        aria-label={goal.label}
                        checked={planGoal === goal.id}
                        onChange={() => setPlanGoal(goal.id)}
                      />
                      <span className="apex-opt-card">
                        <span className="apex-opt-label">{goal.label}</span>
                        <span className="apex-opt-desc">{goal.desc}</span>
                        <span className="apex-opt-meta">{formatINR(goal.baseMonthly)}/mo base</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="apex-builder-group">
                <legend>Weekly Access</legend>
                <div className="apex-opt-grid apex-opt-grid-3">
                  {ACCESS_OPTIONS.map((access) => (
                    <label key={access.id} className="apex-opt">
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
                <legend>{'Duration & Free Bonus Days'}</legend>
                <div className="apex-opt-grid apex-opt-grid-4">
                  {DURATION_OPTIONS.map((duration) => (
                    <label key={duration.id} className="apex-opt">
                      <input
                        type="radio"
                        name="plan-duration"
                        value={duration.id}
                        aria-label={duration.label}
                        checked={planDuration === duration.id}
                        onChange={() => setPlanDuration(duration.id)}
                      />
                      <span className="apex-opt-card">
                        <span className="apex-opt-label">{`${duration.label} (${duration.bonusLabel})`}</span>
                        <span className="apex-opt-desc">{duration.desc}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>

            <aside className="apex-builder-summary" aria-live="polite" aria-label="Your plan summary">
              <p className="apex-summary-kicker">Your Plan</p>
              <h3>
                {selectedGoal.label} — {selectedAccess.label}
              </h3>
              <p className="apex-summary-line">
                {selectedDuration.label} membership
                {selectedDuration.bonusDays > 0 ? ` · ${selectedDuration.bonusDays} free days on top` : ''}
              </p>

              <div className="apex-summary-prices">
                <div>
                  <span>Monthly Price</span>
                  <strong key={`price-monthly-${monthlyPrice}`} className="apex-price-anim">
                    {formatINR(monthlyPrice)}
                    <small>/month</small>
                  </strong>
                </div>
                  <div>
                    <span>Total Price</span>
                    <strong key={`price-total-${totalPrice}`} className="apex-price-anim">{formatINR(totalPrice)}</strong>
                  </div>
              </div>
              <p className="apex-summary-breakdown">
                {formatINR(monthlyPrice)} × {selectedDuration.months} {selectedDuration.months === 1 ? 'month' : 'months'}
                {selectedDuration.bonusDays > 0 ? ` · ${selectedDuration.bonusDays} bonus days free` : ' · no bonus days'}
              </p>

              <p className="apex-bonus-row">
                <span>Free Bonus Days</span>
                {selectedDuration.bonusDays > 0 ? (
                  <span key={`price-bonus-${selectedDuration.bonusDays}`} className="apex-bonus-badge apex-price-anim">
                    <Gift size={14} aria-hidden="true" />
                    {`+${selectedDuration.bonusDays} Days Free`}
                  </span>
                ) : (
                  <span className="apex-bonus-badge apex-bonus-badge-muted">No Free Days</span>
                )}
              </p>

              <div className="apex-summary-zones">
                <h4>Included Zones</h4>
                <ul>
                  {includedZones.map((zone) => (
                    <li key={zone}>
                      <Check size={15} aria-hidden="true" /> {zone}
                    </li>
                  ))}
                </ul>
              </div>

              <button type="button" className="apex-btn apex-btn-primary apex-btn-block apex-builder-cta" onClick={focusMemberLogin}>
                {'Lock Plan & Sign In'} <ArrowRight size={16} aria-hidden="true" />
              </button>
              <p className="apex-summary-note">No payment taken now — sign in above to lock this plan and finish joining.</p>
            </aside>
          </div>
        </section>
      </main>

      <footer className="apex-footer">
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
              <button type="button" className="apex-footer-link" onClick={() => scrollToLogin('member')}>
                Member Login <ArrowRight size={14} aria-hidden="true" />
              </button>
            </p>
            <p>
              <button type="button" className="apex-footer-link" onClick={() => scrollToLogin('staff')}>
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
.apex-num, .apex-telemetry-cell dd, .apex-summary-prices strong, .apex-occupancy,
.apex-floor-timing, .apex-hours-line, .apex-footer-bottom { font-variant-numeric: tabular-nums; }
.apex-live-dot {
  display: inline-block; width: 8px; height: 8px; border-radius: 50%;
  background: #10B981; box-shadow: 0 0 0 4px rgba(16,185,129,0.16); flex: none;
}
.apex-nav {
  position: sticky; top: 0; z-index: 40;
  display: flex; align-items: center; justify-content: space-between; gap: 24px;
  padding: 14px clamp(18px, 4vw, 48px);
  background: rgba(9,13,22,0.88); backdrop-filter: blur(14px);
  border-bottom: 1px solid rgba(255,255,255,0.08);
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
.apex-nav-actions { display: flex; gap: 10px; flex: none; }
.apex-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  font: inherit; font-size: 0.9rem; font-weight: 700; cursor: pointer;
  border-radius: 10px; padding: 10px 16px; border: 1px solid rgba(255,255,255,0.08);
  transition: transform 150ms ease, background 150ms ease, border-color 150ms ease, color 150ms ease;
  white-space: nowrap;
}
.apex-btn-primary { background: #6366F1; border-color: #6366F1; color: #FFFFFF; }
.apex-btn-primary:hover { background: #4F46E5; border-color: #4F46E5; transform: translateY(-1px); }
.apex-btn-ghost { background: #111827; color: #F8FAFC; }
.apex-btn-ghost:hover { border-color: rgba(16,185,129,0.55); color: #10B981; transform: translateY(-1px); }
.apex-btn-block { width: 100%; }
.apex-main { max-width: 1280px; margin: 0 auto; padding: 0 clamp(18px, 4vw, 48px) 72px; }
.apex-hero {
  position: relative;
  isolation: isolate;
  display: grid; grid-template-columns: 60% 40%; gap: clamp(28px, 4vw, 56px);
  padding: clamp(48px, 7vw, 88px) 0 64px; align-items: start;
  background:
    linear-gradient(90deg, rgba(9,13,22,0.78) 0%, rgba(9,13,22,0.42) 60%, rgba(9,13,22,0.65) 100%),
    url('https://images.pexels.com/photos/1552242/pexels-photo-1552242.jpeg?auto=compress&cs=tinysrgb&w=1600') center 32% / cover no-repeat,
    #090D16;
}
.apex-hero::before {
  content: "";
  position: absolute;
  top: 0; bottom: 0; left: 50%;
  width: 100vw;
  transform: translateX(-50%);
  z-index: -2;
  background:
    linear-gradient(90deg, rgba(9,13,22,0.78) 0%, rgba(9,13,22,0.42) 60%, rgba(9,13,22,0.65) 100%),
    url('https://images.pexels.com/photos/1552242/pexels-photo-1552242.jpeg?auto=compress&cs=tinysrgb&w=1600') center 32% / cover no-repeat,
    #090D16;
}
.apex-hero::after {
  content: "";
  position: absolute;
  top: 0; bottom: 0; left: 50%;
  width: 100vw;
  transform: translateX(-50%);
  z-index: -1;
  pointer-events: none;
  background:
    radial-gradient(ellipse 55% 45% at 12% 20%, rgba(16,185,129,0.22), transparent 65%),
    radial-gradient(ellipse 50% 40% at 88% 12%, rgba(99,102,241,0.28), transparent 65%);
}
.apex-hero > * { position: relative; z-index: 1; }
.apex-hero-copy { min-width: 0; padding-top: 8px; }
.apex-kicker, .apex-section-kicker {
  display: inline-flex; align-items: center; gap: 10px;
  font-family: 'Space Grotesk', sans-serif; font-size: 0.78rem; font-weight: 700;
  letter-spacing: 0.16em; text-transform: uppercase; color: #10B981; margin: 0 0 18px;
}
.apex-headline {
  font-family: 'Space Grotesk', sans-serif; font-size: clamp(2.4rem, 5vw, 4rem);
  line-height: 1.04; letter-spacing: -0.02em; margin: 0 0 20px; max-width: 11ch;
}
.apex-headline span {
  background: linear-gradient(90deg, #10B981, #6366F1);
  -webkit-background-clip: text; background-clip: text; color: transparent;
}
.apex-lede { color: #94A3B8; font-size: 1.06rem; line-height: 1.75; max-width: 58ch; margin: 0; }
.apex-telemetry {
  margin-top: 34px; background: #111827; border: 1px solid rgba(255,255,255,0.08);
  border-radius: 14px; padding: 18px 20px;
}
.apex-telemetry-title {
  display: flex; align-items: center; gap: 10px; margin: 0 0 14px;
  font-family: 'Space Grotesk', sans-serif; font-size: 0.76rem; font-weight: 700;
  letter-spacing: 0.14em; text-transform: uppercase; color: #CBD5E1;
}
.apex-telemetry-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin: 0; }
.apex-telemetry-cell { border-left: 1px solid rgba(255,255,255,0.08); padding-left: 14px; min-width: 0; }
.apex-telemetry-cell:first-child { border-left: none; padding-left: 0; }
.apex-telemetry-cell dt { color: #64748B; font-size: 0.72rem; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; margin-bottom: 6px; }
.apex-telemetry-cell dd { margin: 0; font-family: 'Space Grotesk', sans-serif; font-size: clamp(1.1rem, 2vw, 1.45rem); font-weight: 700; color: #F8FAFC; font-variant-numeric: tabular-nums; white-space: nowrap; }
.apex-telemetry-cell:nth-child(1) dd { color: #10B981; }
.apex-telemetry-cell:nth-child(3) dd { color: #818CF8; }
.apex-hours-line { display: flex; align-items: center; gap: 9px; color: #94A3B8; font-size: 0.9rem; margin: 20px 0 0; font-variant-numeric: tabular-nums; }
.apex-hours-line svg { color: #10B981; flex: none; }
.apex-login-card {
  background: #111827; border: 1px solid rgba(255,255,255,0.08); border-radius: 16px;
  padding: 26px; scroll-margin-top: 110px;
  box-shadow: 0 24px 56px rgba(0,0,0,0.42);
}
.apex-login-head h2 { font-family: 'Space Grotesk', sans-serif; font-size: 1.35rem; margin: 0 0 8px; }
.apex-login-head p { color: #94A3B8; font-size: 0.9rem; line-height: 1.55; margin: 0 0 20px; }
.apex-segmented {
  display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 4px;
  background: #090D16; border: 1px solid rgba(255,255,255,0.08); border-radius: 11px; margin-bottom: 20px;
}
.apex-segmented button {
  font: inherit; font-size: 0.88rem; font-weight: 700; cursor: pointer;
  border: 1px solid transparent; background: transparent; color: #94A3B8;
  border-radius: 8px; padding: 10px 8px;
}
.apex-segmented button.active { background: #6366F1; border-color: #6366F1; color: #FFFFFF; }
.apex-login-form label { display: block; font-size: 0.82rem; font-weight: 700; color: #CBD5E1; margin: 0 0 8px; }
.apex-field {
  display: flex; align-items: center; gap: 10px; margin-bottom: 16px;
  background: #090D16; border: 1px solid rgba(255,255,255,0.08); border-radius: 10px; padding: 0 12px;
}
.apex-field:focus-within { border-color: rgba(99,102,241,0.65); }
.apex-field > svg { color: #64748B; flex: none; }
.apex-field input {
  flex: 1; min-width: 0; font: inherit; font-size: 0.95rem; color: #F8FAFC;
  background: transparent; border: none; outline: none; padding: 12px 0;
}
.apex-field input::placeholder { color: #475569; }
.apex-password-toggle {
  display: inline-flex; align-items: center; gap: 6px; flex: none;
  font: inherit; font-size: 0.8rem; font-weight: 700; color: #94A3B8; cursor: pointer;
  background: none; border: none; padding: 6px 2px;
}
.apex-password-toggle:hover { color: #10B981; }
.apex-login-form .apex-btn-primary { width: 100%; padding: 13px 16px; }
.apex-demo { margin-top: 22px; padding-top: 20px; border-top: 1px solid rgba(255,255,255,0.08); }
.apex-demo-title {
  font-family: 'Space Grotesk', sans-serif; font-size: 0.74rem; font-weight: 700;
  letter-spacing: 0.14em; text-transform: uppercase; color: #64748B; margin: 0 0 12px;
}
.apex-btn-demo {
  width: 100%; justify-content: space-between; background: #090D16; color: #F8FAFC;
  padding: 12px 14px; margin-bottom: 10px; text-align: left;
}
.apex-btn-demo:hover { border-color: rgba(16,185,129,0.6); color: #10B981; }
.apex-btn-demo:last-of-type:hover { border-color: rgba(99,102,241,0.7); color: #A5B4FC; }
.apex-demo-note { color: #64748B; font-size: 0.8rem; margin: 2px 0 0; }
.apex-section { padding: 52px 0 8px; scroll-margin-top: 92px; }
.apex-section-head { max-width: 720px; margin-bottom: 30px; }
.apex-section-head h2 { font-family: 'Space Grotesk', sans-serif; font-size: clamp(1.7rem, 3.4vw, 2.4rem); line-height: 1.15; margin: 0 0 12px; }
.apex-section-head p:not(.apex-section-kicker) { color: #94A3B8; line-height: 1.7; margin: 0; }
.apex-section-head strong { color: #F8FAFC; }
.apex-bento { display: grid; grid-template-columns: 1.35fr 1fr; grid-auto-rows: minmax(250px, auto); gap: 18px; }
.apex-floor {
  position: relative; overflow: hidden; border-radius: 16px; min-height: 250px;
  background: #111827; border: 1px solid rgba(255,255,255,0.08); display: flex; align-items: flex-end;
  transition: border-color 0.45s ease, box-shadow 0.45s ease;
}
.apex-floor img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s ease; }
.apex-floor:hover img { transform: scale(1.06); }
.apex-floor:hover { border-color: rgba(16,185,129,0.55); box-shadow: 0 0 0 1px rgba(16,185,129,0.5), 0 18px 44px rgba(0,0,0,0.55); }
.apex-floor-shade { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(9,13,22,0.08) 35%, rgba(9,13,22,0.94) 78%); }
.apex-occupancy {
  position: absolute; top: 16px; right: 16px; z-index: 2;
  display: inline-flex; align-items: center; gap: 8px;
  background: rgba(9,13,22,0.82); border: 1px solid rgba(255,255,255,0.08); border-radius: 999px;
  padding: 7px 12px; font-size: 0.8rem; font-weight: 700; color: #F8FAFC; font-variant-numeric: tabular-nums;
  backdrop-filter: blur(8px);
}
.apex-floor-body { position: relative; z-index: 1; padding: 22px; width: 100%; }
.apex-floor-icon {
  display: inline-flex; align-items: center; justify-content: center; width: 38px; height: 38px;
  border-radius: 10px; background: #10B981; color: #090D16; margin-bottom: 12px;
}
.apex-floor-cardio .apex-floor-icon, .apex-floor-pool .apex-floor-icon { background: #6366F1; color: #FFFFFF; }
.apex-floor-body h3 { font-family: 'Space Grotesk', sans-serif; font-size: 1.22rem; margin: 0 0 8px; }
.apex-floor-strength .apex-floor-body h3 { font-size: 1.5rem; }
.apex-floor-body > p { color: #CBD5E1; font-size: 0.92rem; line-height: 1.6; margin: 0 0 12px; max-width: 52ch; }
.apex-occupancy-bar { height: 6px; border-radius: 999px; background: rgba(255,255,255,0.16); overflow: hidden; margin-bottom: 12px; }
.apex-occupancy-bar span { display: block; height: 100%; border-radius: 999px; background: #10B981; }
.apex-floor-cardio .apex-occupancy-bar span, .apex-floor-pool .apex-occupancy-bar span { background: #6366F1; }
.apex-floor-timing { display: flex; align-items: center; gap: 8px; color: #E2E8F0 !important; font-size: 0.82rem !important; font-weight: 700; font-variant-numeric: tabular-nums; margin: 0 0 12px !important; }
.apex-floor-timing svg { color: #10B981; flex: none; }
.apex-floor-tags { display: flex; flex-wrap: wrap; gap: 8px; list-style: none; margin: 0; padding: 0; }
.apex-floor-tags li { font-size: 0.76rem; font-weight: 700; color: #E2E8F0; background: rgba(17,24,39,0.78); border: 1px solid rgba(255,255,255,0.08); border-radius: 999px; padding: 5px 10px; }
.apex-builder { display: grid; grid-template-columns: minmax(0, 1fr) 380px; gap: 22px; align-items: start; }
.apex-builder-options { display: flex; flex-direction: column; gap: 28px; min-width: 0; }
.apex-builder-group { border: none; margin: 0; padding: 0; min-width: 0; }
.apex-builder-group legend {
  font-family: 'Space Grotesk', sans-serif; font-size: 1rem; font-weight: 700;
  color: #F8FAFC; margin: 0 0 12px; padding: 0;
}
.apex-opt-grid { display: grid; gap: 12px; }
.apex-opt-grid-2 { grid-template-columns: repeat(2, 1fr); }
.apex-opt-grid-3 { grid-template-columns: repeat(3, 1fr); }
.apex-opt-grid-4 { grid-template-columns: repeat(4, 1fr); }
.apex-opt { position: relative; display: block; cursor: pointer; min-width: 0; height: 100%; }
.apex-opt input {
  position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; margin: 0; cursor: pointer;
}
.apex-opt-card {
  display: flex; flex-direction: column; gap: 6px; height: 100%;
  background: #111827; border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; padding: 16px;
  transition: transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1), border-color 0.45s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.45s ease, box-shadow 0.45s ease;
}
.apex-opt:hover .apex-opt-card {
  border-color: rgba(16,185,129,0.55);
  transform: translateY(-4px) scale(1.015);
}
.apex-opt:active .apex-opt-card { transform: translateY(-2px) scale(0.995); }
.apex-opt input:checked + .apex-opt-card {
  border-color: #10B981;
  animation: selectedRing 3s ease-in-out infinite;
  background: linear-gradient(160deg, rgba(16,185,129,0.14), rgba(99,102,241,0.10) 60%, #111827);
  box-shadow: 0 0 0 1px rgba(16,185,129,0.45), 0 16px 36px rgba(0,0,0,0.35);
}
.apex-opt input:focus-visible + .apex-opt-card { outline: 2px solid #6366F1; outline-offset: 2px; }
.apex-opt-label { font-weight: 800; color: #F8FAFC; font-size: 0.95rem; line-height: 1.35; }
.apex-opt-desc { color: #94A3B8; font-size: 0.84rem; line-height: 1.55; }
.apex-opt-meta { color: #10B981; font-size: 0.82rem; font-weight: 800; font-variant-numeric: tabular-nums; margin-top: auto; padding-top: 4px; }
.apex-opt-badge {
  align-self: flex-start; background: rgba(16,185,129,0.16); color: #34D399;
  border: 1px solid rgba(16,185,129,0.35); font-size: 0.72rem; font-weight: 800;
  border-radius: 999px; padding: 4px 9px; font-variant-numeric: tabular-nums;
}
.apex-opt-badge-muted { background: rgba(148,163,184,0.12); color: #94A3B8; border-color: rgba(148,163,184,0.25); }
.apex-builder-summary {
  position: sticky; top: 104px;
  background: #111827; border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; padding: 24px;
  box-shadow: 0 24px 56px rgba(0,0,0,0.42);
}
.apex-summary-kicker {
  font-family: 'Space Grotesk', sans-serif; font-size: 0.74rem; font-weight: 700;
  letter-spacing: 0.14em; text-transform: uppercase; color: #10B981; margin: 0 0 10px;
}
.apex-builder-summary h3 { font-family: 'Space Grotesk', sans-serif; font-size: 1.3rem; line-height: 1.25; margin: 0 0 6px; }
.apex-summary-line { color: #94A3B8; font-size: 0.9rem; line-height: 1.55; margin: 0; }
.apex-summary-prices { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 18px 0 10px; }
.apex-summary-prices > div { background: #090D16; border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 14px; min-width: 0; }
.apex-summary-prices span {
  display: block; color: #64748B; font-size: 0.72rem; font-weight: 700;
  letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 6px;
}
.apex-summary-prices strong {
  font-family: 'Space Grotesk', sans-serif; font-size: clamp(1.15rem, 2vw, 1.4rem); font-weight: 700;
  color: #F8FAFC; font-variant-numeric: tabular-nums; white-space: nowrap;
}
.apex-summary-prices > div:first-child strong { color: #10B981; }
.apex-summary-prices small { font-size: 0.78rem; font-weight: 700; color: #64748B; margin-left: 3px; }
.apex-summary-breakdown { color: #64748B; font-size: 0.82rem; margin: 0 0 16px; font-variant-numeric: tabular-nums; }
.apex-bonus-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin: 0 0 18px; flex-wrap: wrap; }
.apex-bonus-row > span:first-child { font-size: 0.85rem; font-weight: 800; color: #CBD5E1; }
.apex-bonus-badge {
  display: inline-flex; align-items: center; gap: 6px;
  background: #10B981; color: #090D16; font-size: 0.78rem; font-weight: 800;
  border-radius: 999px; padding: 6px 12px; font-variant-numeric: tabular-nums;
}
.apex-bonus-badge-muted { background: rgba(148,163,184,0.16); color: #CBD5E1; }
.apex-summary-zones h4 {
  font-family: 'Space Grotesk', sans-serif; font-size: 0.82rem; letter-spacing: 0.1em;
  text-transform: uppercase; color: #E2E8F0; margin: 0 0 12px;
}
.apex-summary-zones ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.apex-summary-zones li { display: flex; gap: 10px; align-items: flex-start; color: #CBD5E1; font-size: 0.9rem; line-height: 1.5; }
.apex-summary-zones li svg { color: #10B981; flex: none; margin-top: 3px; }
.apex-builder-cta { padding: 13px 16px; margin-top: 22px; }
.apex-summary-note { color: #64748B; font-size: 0.8rem; line-height: 1.55; margin: 10px 0 0; text-align: center; }
.apex-architecture { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
.apex-arch-card { background: #111827; border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; padding: 22px; }
.apex-arch-icon { display: inline-flex; align-items: center; justify-content: center; width: 38px; height: 38px; border-radius: 10px; background: rgba(16,185,129,0.14); color: #10B981; margin-bottom: 14px; }
.apex-arch-card:nth-child(even) .apex-arch-icon { background: rgba(99,102,241,0.16); color: #A5B4FC; }
.apex-arch-card h3 { font-family: 'Space Grotesk', sans-serif; font-size: 1rem; margin: 0 0 9px; }
.apex-arch-card p { color: #94A3B8; font-size: 0.88rem; line-height: 1.65; margin: 0; }
.apex-footer { border-top: 1px solid rgba(255,255,255,0.08); background: #070A11; }
.apex-footer-grid {
  max-width: 1280px; margin: 0 auto; display: grid; grid-template-columns: 1.4fr 1fr 1fr 1fr; gap: 36px;
  padding: 48px clamp(18px, 4vw, 48px) 36px;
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
  max-width: 1280px; margin: 0 auto; padding: 18px clamp(18px, 4vw, 48px) 26px;
  border-top: 1px solid rgba(255,255,255,0.08);
  display: flex; flex-wrap: wrap; gap: 10px 28px; justify-content: space-between;
  color: #64748B; font-size: 0.82rem; font-variant-numeric: tabular-nums;
}
@media (max-width: 1020px) {
  .apex-hero { grid-template-columns: 1fr; }
  .apex-headline { max-width: 16ch; }
  .apex-login-card { max-width: 520px; }
  .apex-builder { grid-template-columns: 1fr; }
  .apex-builder-summary { position: static; max-width: 560px; }
  .apex-architecture { grid-template-columns: repeat(2, 1fr); }
  .apex-footer-grid { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 860px) {
  .apex-nav-links { display: none; }
  .apex-opt-grid-4 { grid-template-columns: repeat(2, 1fr); }
  .apex-opt-grid-3 { grid-template-columns: 1fr; }
  .apex-bento { grid-template-columns: 1fr; }
  .apex-floor-strength { grid-row: auto; min-height: 320px; }
}
@media (max-width: 560px) {
  .apex-nav { flex-wrap: wrap; }
  .apex-nav-actions { width: 100%; }
  .apex-nav-actions .apex-btn { flex: 1; }
  .apex-telemetry-grid { grid-template-columns: 1fr 1fr; }
  .apex-telemetry-cell:nth-child(3) { border-left: none; padding-left: 0; }
  .apex-opt-grid-2 { grid-template-columns: 1fr; }
  .apex-opt-grid-4 { grid-template-columns: 1fr; }
  .apex-summary-prices { grid-template-columns: 1fr 1fr; }
  .apex-architecture { grid-template-columns: 1fr; }
  .apex-footer-grid { grid-template-columns: 1fr; }
  .apex-login-card { padding: 20px; }
}
.apex-theme-toggle {
  white-space: nowrap;
  flex-shrink: 0;
  cursor: pointer;
  border-radius: 999px;
}
[data-theme="light"] .apex-landing {
  background: #F4F6FA;
  color: #0F172A;
}
[data-theme="light"] .apex-nav {
  background: rgba(255,255,255,0.92);
  border-bottom: 1px solid #E2E8F0;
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
[data-theme="light"] .apex-footer p {
  color: #475569;
}
[data-theme="light"] .apex-headline,
[data-theme="light"] .apex-section-head h2,
[data-theme="light"] .apex-login-head h2,
[data-theme="light"] .apex-arch-card h3,
[data-theme="light"] .apex-telemetry-cell dd,
[data-theme="light"] .apex-brand-text strong {
  color: #0F172A;
}
[data-theme="light"] .apex-telemetry,
[data-theme="light"] .apex-login-card,
[data-theme="light"] .apex-arch-card {
  background: #FFFFFF;
  border: 1px solid #E2E8F0;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.05);
}
[data-theme="light"] .apex-nav-links a:hover { color: #0F172A; }
[data-theme="light"] .apex-telemetry-cell { border-left-color: #E2E8F0; }
[data-theme="light"] .apex-telemetry-title { color: #0F172A; }
[data-theme="light"] .apex-segmented {
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
}
[data-theme="light"] .apex-segmented button { color: #475569; }
[data-theme="light"] .apex-segmented button.active { background: #6366F1; color: #FFFFFF; }
[data-theme="light"] .apex-login-form label { color: #0F172A; }
[data-theme="light"] .apex-field {
  background: #F8FAFC;
  border: 1px solid #CBD5E1;
}
[data-theme="light"] .apex-field input { color: #0F172A; }
[data-theme="light"] .apex-field input::placeholder { color: #475569; }
[data-theme="light"] .apex-password-toggle { color: #475569; }
[data-theme="light"] .apex-btn-ghost {
  background: #FFFFFF;
  border: 1px solid #E2E8F0;
  color: #0F172A;
}
[data-theme="light"] .apex-btn-demo {
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  color: #0F172A;
}
[data-theme="light"] .apex-demo { border-top: 1px solid #E2E8F0; }
[data-theme="light"] .apex-floor { border: 1px solid #E2E8F0; box-shadow: 0 4px 16px rgba(15, 23, 42, 0.05); }
[data-theme="light"] .apex-floor-body h3 { color: #FFFFFF; }
[data-theme="light"] .apex-floor-body > p { color: #E2E8F0; }
[data-theme="light"] .apex-footer {
  background: #FFFFFF;
  border-top: 1px solid #E2E8F0;
}
[data-theme="light"] .apex-footer h3 { color: #0F172A; }
[data-theme="light"] .apex-contact-link,
[data-theme="light"] .apex-footer-link { color: #0F172A; }
[data-theme="light"] .apex-footer-bottom {
  border-top: 1px solid #E2E8F0;
  color: #475569;
}
[data-theme="light"] .apex-hero {
  background:
    linear-gradient(90deg, rgba(9,13,22,0.78) 0%, rgba(9,13,22,0.42) 60%, rgba(9,13,22,0.65) 100%),
    url('https://images.pexels.com/photos/1552242/pexels-photo-1552242.jpeg?auto=compress&cs=tinysrgb&w=1600') center 32% / cover no-repeat,
    #090D16;
}
[data-theme="light"] .apex-hero::before {
  background:
    linear-gradient(90deg, rgba(9,13,22,0.78) 0%, rgba(9,13,22,0.42) 60%, rgba(9,13,22,0.65) 100%),
    url('https://images.pexels.com/photos/1552242/pexels-photo-1552242.jpeg?auto=compress&cs=tinysrgb&w=1600') center 32% / cover no-repeat,
    #090D16;
}
[data-theme="light"] .apex-hero .apex-headline { color: #FFFFFF; }
[data-theme="light"] .apex-hero .apex-lede,
[data-theme="light"] .apex-hero .apex-hours-line { color: #E2E8F0; }
[data-theme="light"] .apex-hero .apex-telemetry {
  background: rgba(15,23,42,0.86);
  border: 1px solid rgba(255,255,255,0.14);
  backdrop-filter: blur(12px);
  box-shadow: 0 18px 44px rgba(0,0,0,0.35);
}
[data-theme="light"] .apex-hero .apex-telemetry-title { color: #F8FAFC; }
[data-theme="light"] .apex-hero .apex-telemetry-cell { border-left-color: rgba(255,255,255,0.14); }
[data-theme="light"] .apex-hero .apex-telemetry-cell dt { color: #94A3B8; }
[data-theme="light"] .apex-hero .apex-telemetry-cell dd { color: #FFFFFF; }
[data-theme="light"] .apex-hero .apex-telemetry-cell:nth-child(1) dd { color: #10B981; }
[data-theme="light"] .apex-hero .apex-telemetry-cell:nth-child(3) dd { color: #A5B4FC; }
[data-theme="light"] .apex-builder-group legend { color: #0F172A; }
[data-theme="light"] .apex-opt-card {
  background: #FFFFFF;
  border: 1px solid #E2E8F0;
  box-shadow: 0 4px 16px rgba(15,23,42,0.05);
}
[data-theme="light"] .apex-opt input:checked + .apex-opt-card {
  border-color: #10B981;
  background: linear-gradient(160deg, #ECFDF5, #EEF2FF 65%, #FFFFFF);
  box-shadow: 0 0 0 1px rgba(16,185,129,0.45), 0 12px 30px rgba(15,23,42,0.10);
}
[data-theme="light"] .apex-opt-label { color: #0F172A; }
[data-theme="light"] .apex-opt-desc { color: #475569; }
[data-theme="light"] .apex-opt-badge-muted { background: #F1F5F9; color: #475569; border-color: #E2E8F0; }
[data-theme="light"] .apex-builder-summary {
  background: #FFFFFF;
  border: 1px solid #E2E8F0;
  box-shadow: 0 4px 16px rgba(15,23,42,0.05);
}
[data-theme="light"] .apex-builder-summary h3,
[data-theme="light"] .apex-summary-zones h4 { color: #0F172A; }
[data-theme="light"] .apex-summary-line,
[data-theme="light"] .apex-summary-zones li { color: #475569; }
[data-theme="light"] .apex-summary-prices > div { background: #F8FAFC; border: 1px solid #E2E8F0; }
[data-theme="light"] .apex-summary-prices strong { color: #0F172A; }
[data-theme="light"] .apex-summary-prices > div:first-child strong { color: #059669; }
[data-theme="light"] .apex-bonus-row > span:first-child { color: #0F172A; }
[data-theme="light"] .apex-bonus-badge-muted { background: #F1F5F9; color: #475569; }
`
