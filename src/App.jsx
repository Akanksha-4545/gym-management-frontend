import { useState, useCallback, useEffect, useRef } from 'react'
import BmiCalculatorModal from './components/BmiCalculatorModal.jsx'
import LandingPage from './components/LandingPage.jsx'
import { USE_MOCK_DATA } from './services/api.js'
import * as mock from './data/mockData.js'
import {
  LayoutDashboard, Users, Dumbbell, ClipboardList, Salad, CalendarCheck,
  Wrench, Calendar, CreditCard, Search, Menu, X, ChevronRight, ChevronLeft, Activity,
  CheckCircle2, Plus, Timer, Target, Droplets, Zap, Leaf, Dumbbell as DumbbellIcon, QrCode,
  Sparkles, Heart, Utensils, CircleCheck, ShieldAlert
} from 'lucide-react'
import './App.css'

const ZONE_FILTERS = [
  { id: 'all', label: 'All Zones', color: '#94A3B8', icon: LayoutDashboard },
  { id: 'strength', label: 'Strength', color: '#EF4444', icon: DumbbellIcon },
  { id: 'cardio', label: 'Cardio', color: '#06B6D4', icon: Zap },
  { id: 'pool', label: 'Pool & Recovery', color: '#3B82F6', icon: Droplets },
  { id: 'yoga', label: 'Yoga', color: '#10B981', icon: Leaf },
]

const NAV = [
  { group: 'MAIN', items: [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'members', label: 'Members', icon: Users },
    { id: 'trainers', label: 'Trainers', icon: Dumbbell },
    { id: 'activities', label: 'Activities', icon: Activity },
  ]},
  { group: 'MEMBERS & TRAINING', items: [
    { id: 'plans', label: 'Plans & Workouts', icon: ClipboardList },
    { id: 'plan_features', label: 'Plan Features', icon: ClipboardList },
    { id: 'member_membership', label: 'Member Membership', icon: Users },
    { id: 'member_workouts', label: 'Member Workouts', icon: Dumbbell },
    { id: 'diets', label: 'Diet Plans', icon: Salad },
    { id: 'dietplan_meals', label: 'Diet Plan Meals', icon: Salad },
    { id: 'members_diets', label: 'Members Diets', icon: Salad },
    { id: 'trainer_schedule', label: 'Trainer Schedule', icon: Calendar },
    { id: 'trainer_specializations', label: 'Trainer Specializations', icon: Dumbbell },
  ]},
  { group: 'FACILITIES & OPERATIONS', items: [
    { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
    { id: 'equipment', label: 'Equipment', icon: Wrench },
    { id: 'events', label: 'Events', icon: Calendar },
    { id: 'member_log', label: 'Member Log', icon: Activity },
    { id: 'workout_plans', label: 'Workout Plans', icon: ClipboardList },
    { id: 'workout_plan_exercises', label: 'Workout Exercises', icon: ClipboardList },
  ]},
  { group: 'FINANCE & LOGS', items: [
    { id: 'payments', label: 'Payments', icon: CreditCard },
  ]},
]

const TABLES = {
  members: { title: 'Members', data: mock.members, cols: ['member_id','full_name','phone_no','email_id','join_date','member_status','gender'] },
  trainers: { title: 'Trainers', data: mock.trainers, cols: ['trainer_id','trainer_name','phone_no','email_id','trainer_status','hire_date'] },
  plans: { title: 'Membership Plans', data: mock.membership_plan, cols: ['plan_id','plan_name','months','price','discount','plan_status'] },
  diets: { title: 'Diet Plans', data: mock.dietplans, cols: ['dplan_id','trainer_id','plan_name','calories','protein','status'] },
  attendance: { title: 'Attendance', data: mock.Attendance, cols: ['att_id','mem_sub_id','visit_date','in_time','out_time','status'] },
  equipment: { title: 'Equipment', data: mock.equipment, cols: ['equip_id','equip_name','type','buy_date','service_date','condition_note','status'] },
  events: { title: 'Events', data: mock.events, cols: ['event_id','trainer_id','title','event_date','max_people','fee','status'] },
  activities: { title: 'Activities', data: mock.activities, cols: ['activity_id','member_id','trainer_id','activity_type','activity_date','remarks','status'] },
  membership_plan: { title: 'Membership Plan', data: mock.membership_plan, cols: ['plan_id','plan_name','months','price','discount','plan_status'] },
  member_membership: { title: 'Member Membership', data: mock.member_membership, cols: ['mem_sub_id','member_id','plan_id','start_date','end_date','paid_flag','mem_sub_status'] },
  workout_plans: { title: 'Workout Plans', data: mock.workout_plans, cols: ['wplan_id','trainer_id','title','goal','Level','status'] },
  trainer_schedule: { title: 'Trainer Schedule', data: mock.trainer_schedule, cols: ['schedule_id','trainer_id','work_day','shift_start','shift_end','floor_area','status'] },
  dietplan_meals: { title: 'Diet Plan Meals', data: mock.dietplan_meals, cols: ['meal_id','dplan_id','meal_type','food_item'] },
  member_log: { title: 'Member Log', data: mock.member_log, cols: ['log_id','member_id','action','action_time'] },
  member_workouts: { title: 'Member Workouts', data: mock.member_workouts, cols: ['mem_work_id','member_id','wplan_id','start_date','end_date','status'] },
  members_diets: { title: 'Members Diets', data: mock.members_diets, cols: ['mem_diet_id','member_id','dplan_id','start_date','end_date','status'] },
  plan_features: { title: 'Plan Features', data: mock.plan_features, cols: ['feature_id','plan_id','feature_description'] },
  trainer_specializations: { title: 'Trainer Specializations', data: mock.trainer_specializations, cols: ['spec_id','trainer_id','specialization'] },
  workout_plan_exercises: { title: 'Workout Plan Exercises', data: mock.workout_plan_exercises, cols: ['w_ex_id','wplan_id','exercise_name','sets_reps'] },
  payments: { title: 'Payments', data: mock.Payment, cols: ['payment_id','mem_sub_id','amount','pay_mode','pay_date','status'] },
  event_registrations: { title: 'Event Registrations', data: mock.event_registrations, cols: ['reg_id','event_id','member_id','reg_date','status'] },
}

const MODULE_OPTIONS = (() => {
  const byId = new Map()
  NAV.forEach(group => group.items.forEach(item => {
    if (item.id !== 'dashboard') byId.set(item.id, { id: item.id, title: item.label })
  }))
  Object.entries(TABLES).forEach(([id, def]) => {
    if (!byId.has(id)) byId.set(id, { id, title: def.title })
  })
  return [...byId.values()]
})()

const SEARCH_RECORD_SOURCES = [
  { id: 'members', title: 'Members', data: mock.members, getLabel: (r) => r.full_name || `Member #${r.member_id}` },
  { id: 'trainers', title: 'Trainers', data: mock.trainers, getLabel: (r) => r.trainer_name || `Trainer #${r.trainer_id}` },
  { id: 'payments', title: 'Payments', data: mock.Payment, getLabel: (r) => `Payment #${r.payment_id} — ₹${Number(r.amount).toLocaleString('en-IN')} · ${r.status}` },
  { id: 'equipment', title: 'Equipment', data: mock.equipment, getLabel: (r) => r.equip_name || `Equipment #${r.equip_id}` },
  { id: 'events', title: 'Events', data: mock.events, getLabel: (r) => r.title || `Event #${r.event_id}` },
]

const STATUS_COLORS = { 
  active: '#10B981', paid: '#10B981', working: '#10B981', completed: '#10B981', 
  pending: '#F59E0B', maintenance: '#F59E0B', upcoming: '#F59E0B', 
  inactive: '#64748B', expired: '#EF4444', checked_in: '#06B6D4', checked_out: '#64748B',
  confirmed: '#10B981'
}
const ZONE_COLORS = { 
  strength: '#EF4444', hiit: '#EF4444', weights: '#EF4444', 
  cardio: '#06B6D4', pool: '#3B82F6', recovery: '#10B981', sauna: '#F59E0B', steam: '#F59E0B',
  yoga: '#10B981'
}

function StatusBadge({ value }) {
  const c = STATUS_COLORS[String(value).toLowerCase()] || '#94A3B8'
  return (
    <span className="badge" style={{ 
      color: c, 
      background: c + '26', 
      border: `1px solid ${c}40` 
    }}>
      {value}
    </span>
  )
}

function ZoneBadge({ label }) {
  const key = String(label).toLowerCase()
  const c = Object.entries(ZONE_COLORS).find(([k]) => key.includes(k))?.[1] || '#06B6D4'
  return (
    <span className="badge" style={{ 
      color: c, 
      background: c + '26', 
      border: `1px solid ${c}40` 
    }}>
      {label}
    </span>
  )
}

function Avatar({ name, size = 'md' }) {
  const initials = (name || '?').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
  return <span className={`avatar avatar-${size}`}>{initials}</span>
}

function Toast({ toasts, onDismiss }) {
  if (toasts.length === 0) return null
  return (
    <div className="toast-container">
      {toasts.map((t, i) => (
        <div key={i} className={`toast ${t.type}`} onAnimationEnd={() => { if (t.auto) setTimeout(() => onDismiss(i), 4000) }}>
          <div className="toast-body">
            <div className="toast-title">{t.title}</div>
            <div className="toast-msg">{t.msg}</div>
          </div>
          <button className="toast-dismiss" onClick={() => onDismiss(i)}>&times;</button>
        </div>
      ))}
    </div>
  )
}

/* ==========================================================================
   SVG Circular Progress Ring Component
   ========================================================================== */
function CircularProgress({ 
  progress, 
  label, 
  value, 
  gradientId, 
  gradientStops,
  size = 116,
  strokeWidth = 8
}) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (progress / 100) * circumference
  
  return (
    <div className="progress-ring" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size + 4} ${size + 4}`} style={{ transform: 'rotate(-90deg)' }}>
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            {gradientStops.map((stop, i) => (
              <stop key={i} offset={`${stop.offset}%`} stopColor={stop.color} />
            ))}
          </linearGradient>
        </defs>
        <circle
          className="progress-ring-bg"
          cx={(size + 4) / 2}
          cy={(size + 4) / 2}
          r={radius}
          strokeWidth={strokeWidth}
        />
        <circle
          className="progress-ring-fill"
          cx={(size + 4) / 2}
          cy={(size + 4) / 2}
          r={radius}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ 
            stroke: `url(#${gradientId})`,
            transition: 'stroke-dashoffset 1.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
            filter: 'drop-shadow(0 0 8px currentColor)'
          }}
        />
      </svg>
      <div className="progress-ring-label" style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none'
      }}>
        <div className="progress-ring-value" style={{
          fontFamily: "'Space Grotesk', sans-serif",
          fontSize: '1.15rem',
          fontWeight: 700,
          lineHeight: 1.1,
          whiteSpace: 'nowrap'
        }}>{value}</div>
        <div className="progress-ring-title" style={{
          fontFamily: "'Space Grotesk', sans-serif",
          fontSize: '0.65rem',
          fontWeight: 600,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          marginTop: '0.15rem'
        }}>{label}</div>
      </div>
    </div>
  )
}

/* ==========================================================================
   Member Portal: Dual Concentric Circular Progress Ring - Workout & Kcal
   Outer ring (r="56", strokeWidth="9"): Workout % — Indigo #6366F1
   Inner ring (r="43", strokeWidth="8"): Kcal Target % — Emerald #10B981
   Centered label stack: WORKOUT % and KCAL target using position: relative wrapper 
   with position: absolute; inset: 0; display: flex; flex-direction: column; 
   align-items: center; justify-content: center; overlay
   Color legend pill directly underneath
   ========================================================================== */
function DualProgressRing({ workoutPct = 0, kcalPct = 0, kcalTarget = 1800 }) {
  const size = 136
  const center = size / 2
  const outerRadius = 56
  const outerStroke = 9
  const innerRadius = 42
  const innerStroke = 8
  const outerCircumference = 2 * Math.PI * outerRadius
  const innerCircumference = 2 * Math.PI * innerRadius
  const workoutOffset = outerCircumference - (Math.min(100, Math.max(0, workoutPct)) / 100) * outerCircumference
  const kcalOffset = innerCircumference - (Math.min(100, Math.max(0, kcalPct)) / 100) * innerCircumference

  return (
    <div className="dual-progress-wrapper" style={{ position: 'relative', width: size, height: size }}>
      <svg
        viewBox="0 0 136 136"
        style={{ width: size, height: size, display: 'block', flexShrink: 0 }}
        role="img"
        aria-label={`Workout ${Math.round(workoutPct)} percent of target, Kcal Target ${Math.round(kcalPct)} percent of ${kcalTarget} kcal`}
      >
        <circle
          cx={center}
          cy={center}
          r={outerRadius}
          fill="none"
          strokeWidth={outerStroke}
          style={{ stroke: 'var(--border-subtle)' }}
        />
        <circle
          cx={center}
          cy={center}
          r={outerRadius}
          fill="none"
          stroke="#6366F1"
          strokeWidth={outerStroke}
          strokeDasharray={outerCircumference}
          strokeDashoffset={workoutOffset}
          strokeLinecap="round"
          style={{
            transition: 'stroke-dashoffset 0.8s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
        <circle
          cx={center}
          cy={center}
          r={innerRadius}
          fill="none"
          strokeWidth={innerStroke}
          style={{ stroke: 'var(--border-subtle)' }}
        />
        <circle
          cx={center}
          cy={center}
          r={innerRadius}
          fill="none"
          stroke="#10B981"
          strokeWidth={innerStroke}
          strokeDasharray={innerCircumference}
          strokeDashoffset={kcalOffset}
          strokeLinecap="round"
          style={{
            transition: 'stroke-dashoffset 0.8s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
      </svg>
      <div className="dual-progress-center" style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
        textAlign: 'center',
        gap: '2px'
      }}>
        <div className="dual-progress-value">{`${Math.round(workoutPct)}%`}</div>
        <div className="dual-progress-label">WORKOUT</div>
        <div className="dual-progress-value">{kcalTarget}</div>
        <div className="dual-progress-label">KCAL</div>
      </div>
      <div className="dual-progress-legend" style={{ 
        display: 'flex', 
        gap: '12px', 
        marginTop: '10px', 
        justifyContent: 'center',
        flexWrap: 'wrap'
      }}>
        <span className="legend-pill" style={{ 
          display: 'inline-flex', 
          alignItems: 'center', 
          gap: '6px', 
          padding: '4px 10px', 
          borderRadius: '999px',
          background: 'rgba(99,102,241,0.15)',
          border: '1px solid rgba(99,102,241,0.3)',
          fontSize: '0.65rem',
          fontWeight: 700,
          color: '#6366F1',
          letterSpacing: '0.04em',
          textTransform: 'uppercase'
        }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#6366F1' }} />
          WORKOUT RING
        </span>
        <span className="legend-pill" style={{ 
          display: 'inline-flex', 
          alignItems: 'center', 
          gap: '6px', 
          padding: '4px 10px', 
          borderRadius: '999px',
          background: 'rgba(16,185,129,0.15)',
          border: '1px solid rgba(16,185,129,0.3)',
          fontSize: '0.65rem',
          fontWeight: 700,
          color: '#10B981',
          letterSpacing: '0.04em',
          textTransform: 'uppercase'
        }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10B981' }} />
          KCAL RING
        </span>
      </div>
    </div>
  )
}

/* ==========================================================================
   QR Pass code graphic (Member Portal Gate Pass modal)
   Deterministic pseudo-QR matrix with finder patterns, rendered as crisp
   SVG modules (#0F172A) on a white card (#FFFFFF).
   ========================================================================== */
function makeQrMatrix(size = 25) {
  const m = Array.from({ length: size }, () => Array(size).fill(0))
  const setFinder = (ox, oy) => {
    for (let y = 0; y < 7; y++) {
      for (let x = 0; x < 7; x++) {
        const edge = x === 0 || x === 6 || y === 0 || y === 6
        const core = x >= 2 && x <= 4 && y >= 2 && y <= 4
        if (edge || core) m[oy + y][ox + x] = 1
      }
    }
  }
  setFinder(0, 0)
  setFinder(size - 7, 0)
  setFinder(0, size - 7)
  let s = 123456789
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (m[y][x]) continue
      if ((x < 8 && y < 8) || (x >= size - 8 && y < 8) || (x < 8 && y >= size - 8)) continue
      if (rand() > 0.52) m[y][x] = 1
    }
  }
  return m
}

function QrPassSvg() {
  const N = 25
  const matrix = makeQrMatrix(N)
  const rects = []
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      if (matrix[y][x]) rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="#0F172A" />)
    }
  }
  return (
    <svg viewBox={`0 0 ${N} ${N}`} className="qr-pass-svg" shapeRendering="crispEdges" role="img" aria-label="QR code">
      <rect x={0} y={0} width={N} height={N} fill="#FFFFFF" />
      {rects}
    </svg>
  )
}

/* ==========================================================================
   Member Portal: Interactive Workout & Indian Diet Switcher
   Category tabs · glowing spotlight cards with @keyframes cardSlideFade
   ← Prev / Next → controls · "Mark Session Complete ✓" buttons
   ========================================================================== */
function MemberWorkoutDietSwitcher({ workoutDone, dietDone, onToggleWorkout, onToggleDiet, onStartRestTimer, exerciseChecks = {}, onToggleExercise = () => {} }) {
  const [category, setCategory] = useState('workout')
  const [activeIndex, setActiveIndex] = useState(0)
  const [direction, setDirection] = useState('next')
  const [sessionWorkout, setSessionWorkout] = useState(null)
  const trackRef = useRef(null)

  const workoutCards = mock.member_workouts.map((w) => {
    const wp = mock.workout_plans.find((p) => p.wplan_id === w.wplan_id)
    return {
      id: w.mem_work_id,
      wplanId: w.wplan_id,
      title: wp?.title ?? 'Workout Plan',
      meta: `${wp?.goal ?? ''} · ${wp?.Level ?? ''}`,
      done: !!workoutDone[w.mem_work_id],
      onToggle: () => onToggleWorkout(w.mem_work_id),
    }
  })

  const dietCards = mock.members_diets.map((d) => {
    const dp = mock.dietplans.find((p) => p.dplan_id === d.dplan_id)
    return {
      id: d.mem_diet_id,
      title: dp?.plan_name ?? 'Indian Diet Plan',
      meta: `${dp?.calories ?? 0} kcal · ${dp?.protein ?? 0}g protein`,
      done: !!dietDone[d.mem_diet_id],
      onToggle: () => onToggleDiet(d.mem_diet_id),
    }
  })

  const cards = category === 'workout' ? workoutCards : dietCards
  const safeIndex = Math.max(0, Math.min(activeIndex, Math.max(cards.length - 1, 0)))

  const handleTrackScroll = () => {
    const track = trackRef.current
    if (!track || !track.children.length) return
    const cardWidth = track.children[0].getBoundingClientRect().width + 18
    if (cardWidth > 0) setActiveIndex(Math.max(0, Math.min(Math.round(track.scrollLeft / cardWidth), Math.max(cards.length - 1, 0))))
  }

  const pickCategory = (next) => {
    setCategory(next)
    setActiveIndex(0)
    setDirection(next === 'workout' ? 'next' : 'prev')
    if (trackRef.current) trackRef.current.scrollTo({ left: 0, behavior: 'smooth' })
  }

  const goNext = () => {
    setDirection('next')
    if (trackRef.current) trackRef.current.scrollBy({ left: trackRef.current.clientWidth, behavior: 'smooth' })
  }

  const goPrev = () => {
    setDirection('prev')
    if (trackRef.current) trackRef.current.scrollBy({ left: -trackRef.current.clientWidth, behavior: 'smooth' })
  }

  const visibleEnd = Math.min(safeIndex + 3, cards.length)

  const sessionExercises = sessionWorkout
    ? mock.workout_plan_exercises.filter((e) => e.wplan_id === sessionWorkout.wplanId)
    : []

  useEffect(() => {
    if (!sessionWorkout) return
    const handler = (e) => { if (e.key === 'Escape') setSessionWorkout(null) }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [sessionWorkout])

  const exerciseRestLabel = (setsReps) => {
    const sr = String(setsReps || '')
    if (/^\d+\s*rounds/.test(sr)) return '45s'
    if (/^\d+\s*x/.test(sr)) return (parseInt(sr.match(/^\d+/)[0], 10) >= 4) ? '90s' : '60s'
    return '60s'
  }

  return (
    <div className="card glass-card workout-diet-card border-glow" style={{ gridColumn: '1 / -1' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 className="card-title">My Workout &amp; Diet Plans</h3>
        <button type="button" className="btn-primary sm" onClick={onStartRestTimer}>Start Rest Timer</button>
      </div>
      <div className="switcher-tabs" role="tablist" aria-label="Plan category">
        <button
          role="tab"
          aria-selected={category === 'workout'}
          className={`switcher-tab ${category === 'workout' ? 'switcher-tab-active' : ''}`}
          onClick={() => pickCategory('workout')}
        >
          <Timer size={14} aria-hidden="true" /> Workout
        </button>
        <button
          role="tab"
          aria-selected={category === 'diet'}
          className={`switcher-tab ${category === 'diet' ? 'switcher-tab-active' : ''}`}
          onClick={() => pickCategory('diet')}
        >
          <Utensils size={14} aria-hidden="true" /> Indian Diet
        </button>
      </div>
      <div
        ref={trackRef}
        className="switcher-track"
        onScroll={handleTrackScroll}
        aria-label={category === 'workout' ? 'Workout plans carousel' : 'Indian diet plans carousel'}
      >
        {cards.map((c, i) => (
          <article
            key={`${category}-${c.id}`}
            className={`switcher-card ${c.done ? 'switcher-done' : ''} ${i === safeIndex ? 'switcher-card-active' : ''}`}
            onClick={() => { setActiveIndex(i); if (category === 'workout') setSessionWorkout(c) }}
            style={{
              '--slide-delta': direction === 'next' ? '24px' : '-24px',
              animation: `cardSlideFade 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) backwards`,
              animationDelay: `${Math.min(i, 2) * 70}ms`,
            }}
          >
            <div className="switcher-card-body">
              <div className="switcher-head">
                <p className="switcher-kicker">{category === 'workout' ? 'WORKOUT PLAN' : 'INDIAN DIET PLAN'}</p>
                <span className={`switcher-status ${c.done ? 'switcher-status-done' : ''}`}>
                  {c.done ? '✓ Session Complete' : 'Active'}
                </span>
              </div>
              <h4 className="switcher-title">{c.title}</h4>
              <p className="switcher-meta">{c.meta}</p>
              <p className="switcher-meta" style={{ opacity: 0.75 }}>{i + 1} of {cards.length}</p>
            </div>
            <button
              type="button"
              className={`switcher-btn ${c.done ? 'switcher-btn-done' : ''}`}
              onClick={(e) => { e.stopPropagation(); c.onToggle() }}
            >
              {c.done ? 'Session Complete ✓' : 'Mark Session Complete ✓'}
            </button>
          </article>
        ))}
      </div>
      <div className="switcher-controls">
        <button type="button" className="switcher-nav-btn" onClick={goPrev} disabled={safeIndex === 0 && trackRef.current?.scrollLeft <= 0}>
          ← Prev
        </button>
        <span className="switcher-counter">{cards.length ? `${safeIndex + 1}–${visibleEnd}` : '0'} <span style={{ opacity: 0.6, fontWeight: 600 }}>of</span> {cards.length}</span>
        <button type="button" className="switcher-nav-btn" onClick={goNext}>
          Next →
        </button>
      </div>
      {sessionWorkout && (
        <div className="modal-backdrop" onClick={() => setSessionWorkout(null)}>
          <div className="modal workout-session-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Workout Session Checklist</h2>
              <button type="button" className="modal-close" onClick={() => setSessionWorkout(null)} aria-label="Close">&times;</button>
            </div>
            <div className="modal-body">
              <p className="modal-sub" style={{ padding: '0 1.75rem' }}>{sessionWorkout.title} — tick an exercise to update your Workout % ring in the welcome banner.</p>
              <div className="workout-session-list">
                {sessionExercises.map((ex) => (
                  <label key={ex.w_ex_id} className="workout-check-item">
                    <input
                      type="checkbox"
                      checked={!!exerciseChecks[ex.w_ex_id]}
                      onChange={() => onToggleExercise(ex.w_ex_id)}
                    />
                    <span className="workout-check-name">{ex.exercise_name}</span>
                    <span className="workout-check-meta">{ex.sets_reps} · Rest {exerciseRestLabel(ex.sets_reps)}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/* ==========================================================================
   Member Portal: Nutrition & Meal Prep Recipes - Indian High-Protein & Low-Carb
   Dedicated top image containers (height: 170px; overflow: hidden;)
   align-items: start on grid so expanding one recipe never stretches neighbors
   Smooth hover/accordion CSS transitions
   ========================================================================== */
const MEAL_FILTERS = ['High Protein', 'Low Carb', 'Post-Workout']

const INDIAN_MEAL_RECIPES = [
  {
    id: 'tandoori-chicken-quinoa',
    name: 'Tandoori Chicken Tikka & Mint Quinoa Bowl',
    img: 'https://images.pexels.com/photos/2338407/pexels-photo-2338407.jpeg?auto=compress&cs=tinysrgb&w=600',
    protein: 44,
    kcal: 460,
    categories: ['High Protein', 'Post-Workout'],
    time: '25 min',
    ingredients: [
      '200g chicken breast, cubed',
      '120g cooked quinoa',
      '3 tbsp Greek yogurt + 1 tbsp tandoori masala + lemon juice',
      'Cucumber, mint & coriander chutney',
      'Red onion & bell pepper, grilled'
    ],
    instructions: 'Marinate chicken in yogurt and tandoori spices for 15 minutes. Grill until charred. Toss quinoa with mint, lemon zest and olive oil. Serve chicken over quinoa with grilled veggies and mint-coriander chutney.',
    macroSplit: { protein: 44, carbs: 38, fat: 16 }
  },
  {
    id: 'paneer-bhurji-avocado',
    name: 'Paneer Bhurji & Avocado Kachumber Salad',
    img: 'https://images.pexels.com/photos/1213710/pexels-photo-1213710.jpeg?auto=compress&cs=tinysrgb&w=600',
    protein: 32,
    kcal: 390,
    categories: ['High Protein', 'Low Carb'],
    time: '18 min',
    ingredients: [
      '180g paneer, crumbled',
      '1/2 avocado, diced',
      'Mixed greens, cherry tomato, red onion, cucumber',
      'Tikka masala, cumin, turmeric, green chili',
      'Lime juice, olive oil, chaat masala'
    ],
    instructions: 'Sauté cumin, onion, tomato, spices until fragrant. Add crumbled paneer, cook 3 minutes. Toss greens, avocado, cucumber with lime-olive oil dressing. Top with warm paneer bhurji and sprinkle chaat masala.',
    macroSplit: { protein: 32, carbs: 12, fat: 24 }
  },
  {
    id: 'soya-moong-chilla',
    name: 'Soya Chunk & Moong Dal Chilla Stack',
    img: 'https://images.pexels.com/photos/566566/pexels-photo-566566.jpeg?auto=compress&cs=tinysrgb&w=600',
    protein: 38,
    kcal: 410,
    categories: ['High Protein', 'Post-Workout'],
    time: '22 min',
    ingredients: [
      '60g soya chunks, boiled & minced',
      '100g moong dal, soaked 4h & ground to batter',
      'Spinach, grated carrot, green chili, coriander',
      'Greek yogurt mint dip',
      'Tomato & onion salsa'
    ],
    instructions: 'Make chillas from moong dal batter with veggies. Layer chilla, soya mince, chilla. Serve stacked with yogurt mint dip and tomato salsa. High protein vegetarian powerhouse.',
    macroSplit: { protein: 38, carbs: 35, fat: 12 }
  },
  {
    id: 'masala-egg-sprouts',
    name: 'Masala Egg Bhurji & Sprouted Moong Chaat',
    img: 'https://images.pexels.com/photos/3763847/pexels-photo-3763847.jpeg?auto=compress&cs=tinysrgb&w=600',
    protein: 35,
    kcal: 380,
    categories: ['High Protein', 'Low Carb', 'Post-Workout'],
    time: '12 min',
    ingredients: [
      '4 eggs (3 whites + 1 whole)',
      '100g sprouted moong',
      'Onion, tomato, green chili, turmeric, garam masala',
      'Pomegranate seeds, sev (optional), coriander',
      'Lemon juice, chat masala'
    ],
    instructions: 'Scramble eggs with onions, tomatoes, spices until fluffy. Toss sprouted moong with pomegranate, onion, tomato, lemon, chaat masala. Plate egg bhurji alongside chaat. Sprinkle sev if using.',
    macroSplit: { protein: 35, carbs: 18, fat: 18 }
  },
]

const splitRecipeSteps = (text) => String(text || '')
  .split('. ')
  .map((s) => s.trim())
  .filter(Boolean)

function MemberMealRecipes() {
  const [activeFilter, setActiveFilter] = useState('High Protein')
  const [recipeModalMeal, setRecipeModalMeal] = useState(null)
  const visibleMeals = INDIAN_MEAL_RECIPES.filter((meal) => meal.categories.includes(activeFilter))

  useEffect(() => {
    if (!recipeModalMeal) return
    const handler = (e) => { if (e.key === 'Escape') setRecipeModalMeal(null) }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [recipeModalMeal])

  return (
    <div className="card glass-card border-glow" style={{ gridColumn: '1 / -1' }}>
      <h3 className="card-title">Nutrition & Meal Prep Recipes</h3>
      <p className="card-sub">Authentic Indian high-protein & low-carb meals from your diet plan — tap View Recipe &amp; Ingredients to open a pop-up.</p>
      <div aria-label="Meal recipe filters" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', margin: '14px 0 18px' }}>
        {MEAL_FILTERS.map((filter) => (
          <button
            key={filter}
            type="button"
            aria-pressed={activeFilter === filter}
            onClick={() => setActiveFilter(filter)}
            style={{
              padding: '7px 14px',
              borderRadius: '999px',
              border: '1px solid var(--border-subtle)',
              cursor: 'pointer',
              fontSize: '0.8rem',
              fontWeight: 700,
              color: activeFilter === filter ? '#FFFFFF' : 'var(--fg-secondary)',
              background: activeFilter === filter ? 'linear-gradient(135deg, #6366F1, #8B5CF6)' : 'transparent',
            }}
          >
            {filter}
          </button>
        ))}
      </div>
      <div className="meal-recipes-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', alignItems: 'start' }}>
        {visibleMeals.map((meal, i) => (
          <article 
            key={meal.id} 
            className="meal-card glass-card"
            style={{ 
              overflow: 'hidden', 
              borderRadius: '16px', 
              display: 'flex', 
              flexDirection: 'column', 
              animationDelay: `${i * 100}ms`,
              animation: 'fadeUp 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) both'
            }}
          >
            <div className="meal-image-wrapper" style={{ 
              position: 'relative', 
              height: '170px', 
              overflow: 'hidden',
              borderRadius: '16px 16px 0 0'
            }}>
              <img
                src={meal.img}
                alt={meal.name}
                loading="lazy"
                className="meal-img"
                style={{ 
                  width: '100%', 
                  height: '100%', 
                  objectFit: 'cover', 
                  display: 'block', 
                  transition: 'transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)' 
                }}
                onError={(e) => { e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect width="100%25" height="100%25" fill="%23131A2A"/%3E%3C/svg%3E' }}
              />
            </div>
            <div style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
                <h4 style={{ margin: 0, fontSize: '1.02rem', color: 'var(--fg-primary)', lineHeight: 1.3 }}>{meal.name}</h4>
                <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#6366F1', background: 'rgba(99,102,241,0.12)', padding: '3px 8px', borderRadius: '999px', whiteSpace: 'nowrap' }}>{meal.time}</span>
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', fontSize: '0.75rem' }}>
                <span style={{ fontWeight: 800, color: '#10B981' }}>{`${meal.protein}g Protein`}</span>
                <span style={{ color: 'var(--fg-secondary)' }}>{`${meal.kcal} kcal`}</span>
                <span style={{ color: 'var(--fg-muted)' }}>{meal.categories.join(' • ')}</span>
              </div>
              <div className="macro-preview" style={{ 
                display: 'flex', 
                gap: '8px', 
                marginTop: '4px',
                paddingTop: '8px',
                borderTop: '1px solid rgba(148,163,184,0.12)'
              }}>
                <span style={{ fontSize: '0.65rem', color: 'var(--fg-muted)' }}>Macros:</span>
                <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#6366F1' }}>P {meal.macroSplit.protein}g</span>
                <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#F59E0B' }}>C {meal.macroSplit.carbs}g</span>
                <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#10B981' }}>F {meal.macroSplit.fat}g</span>
              </div>
              <button
                type="button"
                className="btn-ghost sm"
                onClick={() => setRecipeModalMeal(meal)}
                style={{ marginTop: 'auto', alignSelf: 'flex-start', padding: '6px 12px' }}
              >
                View Recipe & Ingredients
              </button>
            </div>
          </article>
        ))}
      </div>
      {recipeModalMeal && (
        <div className="modal-backdrop" onClick={() => setRecipeModalMeal(null)}>
          <div className="modal recipe-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{recipeModalMeal.name}</h2>
              <button type="button" className="modal-close" onClick={() => setRecipeModalMeal(null)} aria-label="Close">&times;</button>
            </div>
            <div className="modal-body">
              <div className="recipe-modal-media">
                <img
                  src={recipeModalMeal.img}
                  alt={recipeModalMeal.name}
                  onError={(e) => { e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect width="100%25" height="100%25" fill="%23131A2A"/%3E%3C/svg>' }}
                />
              </div>
              <div className="recipe-modal-info">
                <div className="recipe-modal-meta">
                  <span>{recipeModalMeal.time}</span>
                  <span>{recipeModalMeal.kcal} kcal</span>
                </div>
                <div className="recipe-modal-macros">
                  <span>Protein {recipeModalMeal.protein}g</span>
                  <span>Carbs {recipeModalMeal.macroSplit.carbs}g</span>
                  <span>Fats {recipeModalMeal.macroSplit.fat}g</span>
                  <span>kcal {recipeModalMeal.kcal}</span>
                </div>
                <div className="recipe-modal-section">
                  <strong>Ingredients</strong>
                  <ul>
                    {recipeModalMeal.ingredients.map((ingredient) => (
                      <li key={ingredient}>{ingredient}</li>
                    ))}
                  </ul>
                </div>
                <div className="recipe-modal-section">
                  <strong>Preparation</strong>
                  <ol>
                    {splitRecipeSteps(recipeModalMeal.instructions).map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/* ==========================================================================
   Member Portal: Interactive Activity & Events Selector
   Category filters (All, Strength, Cardio, Wellness) + live Join Event / Registered buttons
   Smooth bounce feedback on registration toggle
   ========================================================================== */
const ACTIVITY_FILTERS = ['All', 'Strength', 'Cardio', 'Wellness']

const CLUB_ACTIVITIES = [
  {
    id: 'sunrise-power-yoga',
    title: 'Sunrise Power Yoga',
    categories: ['Wellness'],
    meta: 'Mon & Wed · 6:30 AM · Yoga Studio',
    detail: '60 min flow · Mats provided',
    icon: Leaf,
    color: '#10B981'
  },
  {
    id: 'hiit-battle-ropes',
    title: 'HIIT & Battle Ropes Boot Camp',
    categories: ['Strength', 'Cardio'],
    meta: 'Tue & Thu · 7:00 PM · Turf Zone',
    detail: '45 min intervals · All levels',
    icon: Zap,
    color: '#06B6D4'
  },
  {
    id: 'body-comp-nutrition',
    title: 'Body Composition & Nutrition Clinic',
    categories: ['Wellness'],
    meta: 'Saturday · 11:00 AM · Recovery Lab',
    detail: 'InBody scan + 1:1 nutrition review',
    icon: Heart,
    color: '#F59E0B'
  },
  {
    id: 'weekend-swim-relay',
    title: 'Weekend Swim Relay',
    categories: ['Cardio'],
    meta: 'Sunday · 9:00 AM · 25m Lap Pool',
    detail: 'Team relay laps · Coach-led',
    icon: Droplets,
    color: '#3B82F6'
  },
  {
    id: 'strength-olympic-lifting',
    title: 'Olympic Lifting Technique Workshop',
    categories: ['Strength'],
    meta: 'Mon & Fri · 6:00 PM · Strength Deck',
    detail: 'Snatch & Clean-Jerq progression',
    icon: DumbbellIcon,
    color: '#EF4444'
  },
  {
    id: 'mobility-flow-sunday',
    title: 'Sunday Mobility Flow',
    categories: ['Wellness', 'Cardio'],
    meta: 'Sunday · 10:00 AM · Yoga Studio',
    detail: 'Full-body mobility + breathwork',
    icon: Sparkles,
    color: '#8B5CF6'
  },
]

function MemberActivities({ joinedEvents = {}, onToggleEvent }) {
  const [activeCategory, setActiveCategory] = useState('All')
  const trackRef = useRef(null)
  const visibleActivities = activeCategory === 'All'
    ? CLUB_ACTIVITIES
    : CLUB_ACTIVITIES.filter((activity) => activity.categories.includes(activeCategory))

  const pickCategory = (category) => {
    setActiveCategory(category)
    if (trackRef.current) trackRef.current.scrollTo({ left: 0, behavior: 'smooth' })
  }

  const goPrev = () => {
    if (trackRef.current) trackRef.current.scrollBy({ left: -trackRef.current.clientWidth, behavior: 'smooth' })
  }

  const goNext = () => {
    if (trackRef.current) trackRef.current.scrollBy({ left: trackRef.current.clientWidth, behavior: 'smooth' })
  }

  return (
    <div className="ep-section card glass-card border-glow events-section" style={{ gridColumn: '1 / -1' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '14px', flexWrap: 'wrap' }}>
        <div>
          <div className="ep-title" style={{ marginBottom: '4px' }}>Activities &amp; Events</div>
          <p style={{ margin: '2px 0 10px', fontSize: '0.82rem', color: 'var(--fg-muted)' }}>Upcoming club activities &amp; workshops — filter by category and join in one click.</p>
        </div>
      </div>
      <div aria-label="Activity category filters" className="event-filter-pills">
        {ACTIVITY_FILTERS.map((category) => (
          <button
            key={category}
            type="button"
            aria-pressed={activeCategory === category}
            onClick={() => pickCategory(category)}
            className={`event-filter-pill ${activeCategory === category ? 'event-filter-pill-active' : ''}`}
          >
            {category}
          </button>
        ))}
      </div>
      <div ref={trackRef} className="events-carousel-track" aria-label="Club events and workshops carousel">
        {visibleActivities.map((activity, i) => {
          const joined = !!joinedEvents[activity.id]
          const Icon = activity.icon
          return (
            <article
              key={activity.id}
              className={`event-carousel-card ep-item glass-card ${joined ? 'registered-bg' : ''}`}
              style={{
                animationDelay: `${i * 80}ms`,
                animation: joined ? 'btnBounce 0.35s cubic-bezier(0.17, 0.67, 0.83, 0.67), fadeUp 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) backwards' : 'fadeUp 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) backwards',
                borderColor: joined ? 'rgba(16,185,129,0.6)' : undefined,
                '--event-color': activity.color,
              }}
            >
              <div className="event-carousel-icon" style={{ background: `${activity.color}20`, color: activity.color }}>
                <Icon size={20} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div className="ep-name" style={{ fontWeight: 700, color: 'var(--fg-primary)', fontSize: '0.98rem', lineHeight: 1.3 }}>{activity.title}</div>
                <div className="ep-meta" style={{ fontSize: '0.8rem', color: 'var(--fg-secondary)', marginTop: '6px' }}>{activity.meta}</div>
                <div className="ep-meta" style={{ fontSize: '0.75rem', color: 'var(--fg-muted)', marginTop: '3px' }}>{`${activity.categories.join(' • ')} · ${activity.detail}`}</div>
              </div>
              <button
                type="button"
                className={`btn-reg event-join-btn ${joined ? 'registered' : ''}`}
                aria-pressed={joined}
                onClick={() => onToggleEvent && onToggleEvent(activity.id)}
              >
                {joined ? (
                  <>
                    <CircleCheck size={14} style={{ marginRight: '4px' }} />
                    Registered
                  </>
                ) : 'Join Event'}
              </button>
            </article>
          )
        })}
      </div>
      <div className="switcher-controls carousel-controls-bottom">
        <button type="button" className="switcher-nav-btn" onClick={goPrev}>← Prev</button>
        <span className="switcher-counter">{visibleActivities.length} event{visibleActivities.length === 1 ? '' : 's'} <span style={{ opacity: 0.6, fontWeight: 600 }}>·</span> {activeCategory}</span>
        <button type="button" className="switcher-nav-btn" onClick={goNext}>Next →</button>
      </div>
    </div>
  )
}

/* ==========================================================================
   Animated Number Count-Up Hook
   ========================================================================== */
function useCountUp(end, duration = 1200, delay = 0) {
  const [count, setCount] = useState(0)
  const [started, setStarted] = useState(false)
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setStarted(true)
      const startTime = Date.now()
      const animate = () => {
        const elapsed = Date.now() - startTime
        const progress = Math.min(elapsed / duration, 1)
        // Spring easing: cubic-bezier(0.34, 1.56, 0.64, 1)
        const eased = 1 - Math.pow(1 - progress, 3) * (1 + 1.56 * progress)
        setCount(Math.floor(eased * end))
        if (progress < 1) requestAnimationFrame(animate)
        else setCount(end)
      }
      animate()
    }, delay)
    return () => clearTimeout(timer)
  }, [end, duration, delay])
  
  return started ? count : 0
}

/* ==========================================================================
   SVG Bar Chart Component (Staff Dashboard) - FIXED Y-AXIS & TOOLTIP
   Y-axis runs cleanly from ₹36k at top to ₹0k at bottom with @keyframes barGrow
   ========================================================================== */
function WeeklyChart() {
  // Dynamically compute from Payment data
  const daysOrder = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const dayMap = {}
  
  mock.Payment.forEach(p => {
    const date = new Date(p.pay_date)
    const day = daysOrder[date.getDay() === 0 ? 6 : date.getDay() - 1] // Adjust for Sun=0
    if (!dayMap[day]) dayMap[day] = { checkins: 0, revenue: 0 }
    dayMap[day].revenue += Number(p.amount)
  })
  
  // Add some check-in data from Attendance (distributed across week)
  mock.Attendance.forEach(a => {
    const date = new Date(a.visit_date)
    const day = daysOrder[date.getDay() === 0 ? 6 : date.getDay() - 1]
    if (!dayMap[day]) dayMap[day] = { checkins: 0, revenue: 0 }
    dayMap[day].checkins += 1
  })
  
  const data = daysOrder.map(day => ({
    day,
    checkins: dayMap[day]?.checkins || 0,
    revenue: dayMap[day]?.revenue || 0
  }))
  
  // Ensure minimum values for visualization
  const maxCheckins = Math.max(90, ...data.map(d => d.checkins))
  const maxRevenue = Math.max(36000, ...data.map(d => d.revenue))
  const chartHeight = 220
  const yTicks = [1, 0.75, 0.5, 0.25, 0]
  const tickY = (tick) => 40 + chartHeight * (1 - tick)
  const barWidth = 28
  const gap = 24
  const startX = 50
  const svgWidth = 520
  const [hoveredIndex, setHoveredIndex] = useState(null)
  
  return (
    <div className="chart-container" onMouseLeave={() => setHoveredIndex(null)}>
      <svg 
        className="chart-svg" 
        viewBox={`0 0 ${svgWidth} 280`} 
        preserveAspectRatio="none"
        onMouseMove={(e) => {
          const rect = e.target.getBoundingClientRect()
          const x = e.clientX - rect.left
          const scaleX = svgWidth / rect.width
          const svgX = x * scaleX
          const barTotalWidth = barWidth + gap
          const index = Math.floor((svgX - startX) / barTotalWidth)
          if (index >= 0 && index < data.length) {
            setHoveredIndex(index)
          } else {
            setHoveredIndex(null)
          }
        }}
      >
        <defs>
          <linearGradient id="chartWorkoutGradient" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
          <linearGradient id="chartRevenueGradient" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#34D399" />
          </linearGradient>
          <filter id="barGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="blur"/>
            <feMerge>
              <feMergeNode in="blur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        
        {/* Grid lines - horizontal (tick 1 at top = max, tick 0 at bottom = 0) */}
        <g className="chart-grid">
          {yTicks.map((tick) => (
            <line 
              key={tick}
              x1={startX} 
              y1={tickY(tick)} 
              x2={svgWidth - 20} 
              y2={tickY(tick)} 
              stroke="rgba(148, 163, 184, 0.06)"
            />
          ))}
        </g>
        
        {/* Y-axis labels - Check-ins (left): max at top, 0 at bottom */}
        <g className="chart-axis">
          {yTicks.map((tick) => (
            <text 
              key={tick}
              x={32} 
              y={tickY(tick) + 4}
              textAnchor="end"
              fontFamily="'Space Grotesk', sans-serif"
              fontSize="10"
              fill="#64748B"
            >
              {Math.round(maxCheckins * tick)}
            </text>
          ))}
        </g>
        
        {/* Y-axis labels - Revenue (right): ₹36k at top, ₹0k at bottom */}
        <g className="chart-axis">
          {yTicks.map((tick) => (
            <text 
              key={`r${tick}`}
              x={svgWidth - 10} 
              y={tickY(tick) + 4}
              textAnchor="end"
              fontFamily="'Space Grotesk', sans-serif"
              fontSize="10"
              fill="#64748B"
            >
              {`₹${Math.round((maxRevenue * tick) / 1000)}k`}
            </text>
          ))}
        </g>
        
        {/* Bars */}
        <g>
          {data.map((d, i) => {
            const x = startX + i * (barWidth + gap) + gap / 2
            const checkinHeight = (d.checkins / maxCheckins) * chartHeight
            const revenueHeight = (d.revenue / maxRevenue) * chartHeight
            const yBase = 40 + chartHeight
            const isHovered = hoveredIndex === i
            
            return (
              <g key={d.day} onMouseEnter={() => setHoveredIndex(i)} onMouseLeave={() => setHoveredIndex(null)}>
                <title>{`${d.day}: ${d.checkins} Check-ins · ₹${d.revenue.toLocaleString('en-IN')} Revenue`}</title>
                {/* Wide invisible hover target for the whole day column */}
                <rect
                  x={startX + i * (barWidth + gap)}
                  y={40}
                  width={barWidth + gap}
                  height={chartHeight}
                  fill="transparent"
                  pointerEvents="all"
                />
                {/* Check-ins bar */}
                <rect
                  className="chart-bar workout"
                  x={x}
                  y={yBase - checkinHeight}
                  width={barWidth * 0.55}
                  height={checkinHeight}
                  rx={4}
                  fill="url(#chartWorkoutGradient)"
                  filter={isHovered ? "url(#barGlow)" : "none"}
                  style={{ 
                    transformOrigin: 'bottom center',
                    transform: 'scaleY(0)',
                    animation: `barGrow 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) forwards`,
                    animationDelay: `${i * 100}ms`
                  }}
                />
                {/* Revenue bar */}
                <rect
                  className="chart-bar revenue"
                  x={x + barWidth * 0.65}
                  y={yBase - revenueHeight}
                  width={barWidth * 0.55}
                  height={revenueHeight}
                  rx={4}
                  fill="url(#chartRevenueGradient)"
                  filter={isHovered ? "url(#barGlow)" : "none"}
                  style={{ 
                    transformOrigin: 'bottom center',
                    transform: 'scaleY(0)',
                    animation: `barGrow 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) forwards`,
                    animationDelay: `${i * 100 + 50}ms`
                  }}
                />
                {/* Day label */}
                <text
                  className="chart-label"
                  x={x + barWidth / 2}
                  y={yBase + 20}
                  fill={isHovered ? "#6366F1" : "#94A3B8"}
                  fontWeight={isHovered ? 700 : 400}
                  transition="fill 0.2s"
                >
                  {d.day}
                </text>
              </g>
            )
          })}
        </g>
        
        {/* Interactive Glassmorphic Hover Tooltip */}
        {hoveredIndex !== null && (() => {
          const hovered = data[hoveredIndex]
          const tooltipWidth = 132
          const tooltipHeight = 64
          const barCenterX = startX + hoveredIndex * (barWidth + gap) + gap / 2 + barWidth / 2
          const tooltipX = Math.max(8, Math.min(svgWidth - tooltipWidth - 8, barCenterX - tooltipWidth / 2))
          const tallestBar = Math.max(
            (hovered.checkins / maxCheckins) * chartHeight,
            (hovered.revenue / maxRevenue) * chartHeight,
          )
          const tooltipY = Math.max(24, 40 + chartHeight - tallestBar - tooltipHeight - 12)
          return (
          <g pointerEvents="none">
            <rect
              className="chart-tooltip-rect"
              x={tooltipX}
              y={tooltipY}
              width={tooltipWidth}
              height={tooltipHeight}
              rx={8}
              fill="rgba(19, 26, 42, 0.92)"
              stroke="rgba(99, 102, 241, 0.3)"
              strokeWidth="1"
              filter="url(#barGlow)"
            />
            <text
              x={tooltipX + tooltipWidth / 2}
              y={tooltipY + 20}
              textAnchor="middle"
              fontFamily="'Space Grotesk', sans-serif"
              fontSize="11"
              fontWeight={700}
              fill="#6366F1"
            >
              {hovered.day}
            </text>
            <text
              className="chart-tooltip-main"
              x={tooltipX + tooltipWidth / 2}
              y={tooltipY + 38}
              textAnchor="middle"
              fontFamily="'Plus Jakarta Sans', sans-serif"
              fontSize="10"
              fill="#F8FAFC"
            >
              {`${hovered.checkins} Check-ins`}
            </text>
            <text
              className="chart-tooltip-revenue"
              x={tooltipX + tooltipWidth / 2}
              y={tooltipY + 54}
              textAnchor="middle"
              fontFamily="'Plus Jakarta Sans', sans-serif"
              fontSize="10"
              fill="#34D399"
            >
              {`₹${hovered.revenue.toLocaleString('en-IN')}`}
            </text>
          </g>
          )
        })()}
        
        {/* Legend */}
        <g>
          <rect x={20} y={8} width={12} height={12} rx={3} fill="url(#chartWorkoutGradient)" />
          <text className="chart-legend-text" x={38} y={18} fontFamily="'Space Grotesk', sans-serif" fontSize="11" fill="#94A3B8">Check-ins</text>
          <rect x={150} y={8} width={12} height={12} rx={3} fill="url(#chartRevenueGradient)" />
          <text className="chart-legend-text" x={168} y={18} fontFamily="'Space Grotesk', sans-serif" fontSize="11" fill="#94A3B8">Revenue</text>
        </g>
      </svg>
    </div>
  )
}

/* ==========================================================================
   Zone Card Component (Explore Our Zones)
   ========================================================================== */
const ZONE_IMAGES = {
  strength: 'https://images.pexels.com/photos/841130/pexels-photo-841130.jpeg?auto=compress&cs=tinysrgb&w=800',
  cardio: 'https://images.pexels.com/photos/1954524/pexels-photo-1954524.jpeg?auto=compress&cs=tinysrgb&w=800',
  pool: 'https://images.pexels.com/photos/261185/pexels-photo-261185.jpeg?auto=compress&cs=tinysrgb&w=800',
  yoga: 'https://images.pexels.com/photos/3822622/pexels-photo-3822622.jpeg?auto=compress&cs=tinysrgb&w=800',
}

const ZONE_ICONS = {
  strength: DumbbellIcon,
  cardio: Zap,
  pool: Droplets,
  yoga: Leaf,
}

function ZoneCard({ zone, isActive, onClick }) {
  const Icon = ZONE_ICONS[zone.id]
  const image = ZONE_IMAGES[zone.id]
  
  return (
    <article 
      className={`zone-card ${zone.id} glass-card border-glow`}
      onClick={() => onClick(zone.id)}
      style={{ 
        opacity: isActive ? 1 : 0.7,
        borderColor: isActive ? zone.color + '80' : 'rgba(148, 163, 184, 0.14)'
      }}
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick(zone.id)}
      role="button"
      aria-pressed={isActive}
      aria-label={zone.label}
    >
      <img src={image} alt={zone.label} loading="lazy" onError={(e)=>{e.currentTarget.src='data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect width="100%25" height="100%25" fill="%23131A2A"/%3E%3C/svg%3E'}} />
      <div className="zone-card-content">
        <div className="zone-icon" style={{ background: `linear-gradient(135deg, ${zone.color}, ${zone.color}CC)` }}>
          <Icon size={20} color="#FFFFFF" />
        </div>
        <h3 className="zone-card-title">{zone.label}</h3>
        <p className="zone-card-desc">
          {zone.id === 'strength' && 'Olympic plates, racks & HIIT turf'}
          {zone.id === 'cardio' && 'Treadmills, bikes, rowers & ski ergs'}
          {zone.id === 'pool' && '25m lap pool, sauna, steam & cold plunge'}
          {zone.id === 'yoga' && 'Heated studio, aerial silk & meditation'}
        </p>
      </div>
    </article>
  )
}

function ExploreZones({ activeZone, onZoneChange }) {
  const zones = ZONE_FILTERS.filter(z => z.id !== 'all')
  
  return (
    <section className="explore-zones" aria-labelledby="explore-title">
      <div className="explore-container">
        <header className="explore-header">
          <div className="explore-kicker">Explore Our Zones</div>
          <h2 id="explore-title" className="explore-title">Train in Purpose-Built Spaces</h2>
        </header>
        <div className="explore-tabs" role="tablist" aria-label="Zone filters">
          {zones.map(z => (
            <button
              key={z.id}
              role="tab"
              aria-selected={activeZone === z.id}
              aria-controls={`zone-${z.id}`}
              className={`zone-pill zone-pill-${z.id} ${activeZone === z.id ? 'active' : ''}`}
              style={{ 
                '--zone-color': z.color,
                borderColor: activeZone === z.id ? 'transparent' : 'var(--border-subtle)',
                color: activeZone === z.id ? '#fff' : 'var(--fg-secondary)',
                background: activeZone === z.id 
                  ? `linear-gradient(135deg, ${z.color}, ${z.color}CC)` 
                  : 'var(--bg-elevated)'
              }}
              onClick={() => onZoneChange(z.id)}
            >
              <z.icon size={14} style={{ color: 'inherit' }} />
              {z.label}
            </button>
          ))}
        </div>
        <div className="zone-card-grid" role="tabpanel">
          {zones.map(z => (
            <ZoneCard 
              key={z.id} 
              zone={z} 
              isActive={activeZone === z.id || activeZone === 'all'}
              onClick={onZoneChange}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

/* ==========================================================================
   Staff Dashboard Hero Strip with Gym Photography - BRIGHT & CLEAR
   ========================================================================== */
function StaffHeroStrip() {
  return (
    <div className="staff-hero-strip">
      <img 
        src="https://images.pexels.com/photos/1552242/pexels-photo-1552242.jpeg?auto=compress&cs=tinysrgb&w=1600" 
        alt="Apex Athletic training floor - bright gym photography"
        className="staff-hero-image"
        loading="eager"
      />
      <div className="staff-hero-overlay">
        <div className="staff-hero-gradient"></div>
      </div>
    </div>
  )
}

function AnimatedCounter({ value, prefix = '', suffix = '' }) {
  const numeric = typeof value === 'number' ? value : (parseInt(String(value).replace(/[^0-9]/g, '')) || 0)
  const [display, setDisplay] = useState(0)
  const rafRef = useRef(null)
  useEffect(() => {
    const start = performance.now()
    const duration = 800
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - p, 3)
      setDisplay(Math.round(eased * numeric))
      if (p < 1) rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [numeric])
  return (
    <span style={{ fontFamily: "'JetBrains Mono', ui-monospace, monospace", fontVariantNumeric: 'tabular-nums' }}>
      {prefix}{display.toLocaleString('en-IN')}{suffix}
    </span>
  )
}
function KPICard({ label, value, trend, icon: Icon, color, delay = 0, onClick }) {
  const numericValue = parseInt(value.replace(/[^0-9]/g, '')) || 0
  const prefix = value.includes('₹') ? '₹' : ''
  const suffix = value.includes('%') ? '%' : ''
  return (
    <div className="kpi-card glass-card border-glow" onClick={onClick} style={{ animationDelay: `${delay * 100}ms` }}>
      <div className="kpi-icon" style={{ background: `${color}20`, color: color }}><Icon size={22} /></div>
      <div className="kpi-body">
        <div className="kpi-label">{label}</div>
        <div className="kpi-value count-up" style={{ transformOrigin: 'center' }}>
          <AnimatedCounter value={numericValue} prefix={prefix} suffix={suffix} />
        </div>
        <div className="trend-pill">{trend}</div>
      </div>
    </div>
  )
}

/* ==========================================================================
   Plan Distribution Bars with Animation - Computed from member_membership
   ========================================================================== */
function PlanDistribution() {
  // Compute dynamically from member_membership
  const counts = {}
  mock.member_membership.forEach(m => { 
    if (m.mem_sub_status === 'active') {
      counts[m.plan_id] = (counts[m.plan_id] || 0) + 1 
    }
  })
  const total = Object.values(counts).reduce((a, b) => a + b, 0)
  const planMap = new Map(mock.membership_plan.map(p => [p.plan_id, p.plan_name]))
  const gradients = [
    'linear-gradient(90deg, #6366F1, #F59E0B)',
    'linear-gradient(90deg, #10B981, #6366F1)',
    'linear-gradient(90deg, #F59E0B, #10B981)',
    'linear-gradient(90deg, #06B6D4, #3B82F6)',
    'linear-gradient(90deg, #8B5CF6, #10B981)',
    'linear-gradient(90deg, #EF4444, #F97316)',
    'linear-gradient(90deg, #3B82F6, #6366F1)',
    'linear-gradient(90deg, #F97316, #10B981)',
    'linear-gradient(90deg, #8B5CF6, #F59E0B)',
    'linear-gradient(90deg, #06B6D4, #10B981)',
  ]
  const planRows = Object.entries(counts).map(([planId, count], i) => ({
    name: planMap.get(Number(planId)) || `Plan ${planId}`,
    count,
    pct: total ? Math.round((count / total) * 100) : 0,
    gradient: gradients[i % gradients.length],
    delay: i,
  }))

  return (
    <div className="card glass-card border-glow" style={{ animation: 'fadeUp 0.5s cubic-bezier(0.4, 0, 0.2, 1) 0.2s both' }}>
      <h3 className="card-title">Membership Plan Distribution</h3>
      <p className="card-sub">Computed from active member memberships · {total} active members</p>
      {planRows.map((p) => (
        <div key={p.name} className="plan-row" style={{ '--delay': p.delay }}>
          <div className="plan-meta"><span>{p.name}</span><span>{p.count} ({p.pct}%)</span></div>
          <div className="bar-track">
            <div 
              className="bar-fill" 
              role="progressbar"
              aria-label={`${p.name} ${p.pct}%`}
              aria-valuenow={p.pct}
              aria-valuemin={0}
              aria-valuemax={100}
              style={{ 
                width: `${p.pct}%`, 
                background: p.gradient,
                transform: 'scaleX(0)',
                animation: `barGrow 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) forwards`,
                animationDelay: `${p.delay * 100}ms`
              }} 
            />
          </div>
        </div>
      ))}
    </div>
  )
}

/* ==========================================================================
   Staff Dashboard: Equipment & Zone Health Donut Chart (SVG)
   ========================================================================== */
function EquipmentZoneHealthDonut() {
  // Compute from equipment data
  const working = mock.equipment.filter(e => e.status === 'working').length
  const total = mock.equipment.length
  const equipmentHealth = total ? Math.round((working / total) * 100) : 0
  
  const zones = [
    { name: 'Strength', pct: equipmentHealth, color: '#6366F1' },
    { name: 'Cardio', pct: Math.min(100, equipmentHealth + 2), color: '#06B6D4' },
    { name: 'Pool', pct: Math.min(100, equipmentHealth - 1), color: '#3B82F6' },
    { name: 'Yoga', pct: 100, color: '#10B981' },
  ]
  const totalPct = zones.reduce((sum, zone) => sum + zone.pct, 0)
  const average = Math.round(totalPct / zones.length)
  const radius = 78
  const circumference = 2 * Math.PI * radius
  let cumulative = 0
  const segments = zones.map((zone) => {
    const segmentLength = (zone.pct / totalPct) * circumference
    const segment = { ...zone, segmentLength, startOffset: cumulative }
    cumulative += segmentLength
    return segment
  })

  const recentServiceChecks = [...mock.equipment]
    .sort((a, b) => new Date(b.service_date) - new Date(a.service_date))
    .slice(0, 6)

  return (
    <div className="card glass-card border-glow equipment-health-card" style={{ animation: 'fadeUp 0.5s cubic-bezier(0.4, 0, 0.2, 1) 0.3s both' }}>
      <h3 className="card-title">Equipment &amp; Zone Health</h3>
      <p className="card-sub">Donut chart · operational status by training zone · Equipment: {equipmentHealth}%</p>
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap', justifyContent: 'center', marginTop: '14px' }}>
        <div style={{ position: 'relative', width: '180px', height: '180px', flexShrink: 0 }} role="img" aria-label={`Equipment and zone health donut chart, average ${average} percent`}>
          <svg viewBox="0 0 200 200" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
            <circle cx="100" cy="100" r={radius} fill="none" stroke="rgba(148,163,184,0.14)" strokeWidth="22" />
            {segments.map((segment) => (
              <circle
                key={segment.name}
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke={segment.color}
                strokeWidth="22"
                strokeDasharray={`${Math.max(segment.segmentLength - 4, 0)} ${circumference - segment.segmentLength + 4}`}
                strokeDashoffset={-segment.startOffset}
              >
                <title>{`${segment.name} ${segment.pct}%`}</title>
              </circle>
            ))}
          </svg>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
            <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '1.6rem', fontWeight: 800, color: 'var(--fg-primary)', lineHeight: 1.1 }}>{`${average}%`}</div>
            <div style={{ fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--fg-muted)' }}>Avg Health</div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', minWidth: '170px' }}>
          {zones.map((zone) => (
            <div key={zone.name} style={{ display: 'flex', alignItems: 'center', gap: '9px', fontSize: '0.88rem' }}>
              <span style={{ width: '11px', height: '11px', borderRadius: '50%', background: zone.color, flexShrink: 0 }} />
              <span style={{ color: 'var(--fg-secondary)', fontWeight: 600, flex: 1 }}>{zone.name}</span>
              <strong style={{ color: 'var(--fg-primary)', fontVariantNumeric: 'tabular-nums' }}>{`${zone.pct}%`}</strong>
            </div>
          ))}
          <div style={{ fontSize: '0.75rem', color: 'var(--fg-muted)', marginTop: '2px' }}>All zones operational</div>
        </div>
      </div>
      <div className="equipment-service-checks">
        <div className="equipment-service-heading">Recent Equipment Service Checks</div>
        <ul className="equipment-service-list">
          {recentServiceChecks.map((e, i) => (
            <li key={e.equip_id} className="equipment-service-row" style={{ animation: `fadeUp 0.35s cubic-bezier(0.4, 0, 0.2, 1) ${i * 60}ms both` }}>
              <span className="equipment-service-name">{e.equip_name}</span>
              <span className="equipment-service-meta">{e.type} · {e.service_date}</span>
              <StatusBadge value={e.status} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
/* ==========================================================================
    Staff Dashboard: Peak Floor Traffic & Trainer Utilization (SVG area chart)
    ========================================================================== */
function PeakTrafficTrainers() { const hourLabels = ['6 AM', '9 AM', '12 PM', '3 PM', '6 PM', '9 PM', '10 PM'];
  const traffic = [18, 32, 54, 72, 58, 44, 38, 34, 36, 42, 52, 64, 78, 92, 86, 66, 40]
  const [hoveredHour, setHoveredHour] = useState(null)

  const chartWidth = 560
  const chartHeight = 210
  const baselineY = 168
  const topY = 28
  const points = traffic.map((value, i) => ({
    label: hourLabels[i],
    value,
    x: 28 + i * ((chartWidth - 56) / (traffic.length - 1)),
    y: baselineY - (value / 100) * (baselineY - topY),
  }))
  const peak = points.reduce((max, point) => (point.value > max.value ? point : max), points[0])
  const linePath = points.map((point, i) => `${i === 0 ? 'M' : 'L'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(' ')
  const areaPath = `${linePath} L${points[points.length - 1].x.toFixed(1)} ${baselineY} L${points[0].x.toFixed(1)} ${baselineY} Z`
  const hoveredPoint = hoveredHour !== null ? points[hoveredHour] : null
  const trainerUtilization = [92, 86]

  return (
    <div className="card glass-card border-glow" style={{ animation: 'fadeUp 0.5s cubic-bezier(0.4, 0, 0.2, 1) 0.4s both' }}>
      <h3 className="card-title">Peak Floor Traffic &amp; Trainer Utilization</h3>
      <p className="card-sub">Area chart · hourly member check-ins from 6 AM to 10 PM</p>
      <div onMouseLeave={() => setHoveredHour(null)}>
        <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} style={{ width: '100%', height: 'auto', display: 'block', marginTop: '10px' }} role="img" aria-label="Hourly peak floor traffic area chart from 6 AM to 10 PM">
          <defs>
            <linearGradient id="peakTrafficFillGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6366F1" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0.05" />
            </linearGradient>
            <linearGradient id="peakTrafficLineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#6366F1" />
              <stop offset="55%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = baselineY - ratio * (baselineY - topY)
            return (
              <line className="peak-grid-line" key={ratio} x1="28" x2={chartWidth - 28} y1={y} y2={y} stroke="rgba(148,163,184,0.10)" strokeDasharray="3 4" />
            )
          })}
          <path d={areaPath} fill="url(#peakTrafficFillGradient)" stroke="none" />
          <path d={linePath} fill="none" stroke="url(#peakTrafficLineGradient)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
          <circle cx={peak.x} cy={peak.y} r="4.5" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.5" pointerEvents="none" />
          {points.map((point, i) => (
            <g key={point.label}>
              <title>{`${point.label} · ${point.value} check-ins`}</title>
              <circle
                cx={point.x}
                cy={point.y}
                r="11"
                fill="transparent"
                pointerEvents="all"
                onMouseEnter={() => setHoveredHour(i)}
              />
              {hoveredHour === i && (
                <>
                  <circle cx={point.x} cy={point.y} r="4.5" stroke="#6366F1" strokeWidth="2" pointerEvents="none" style={{ fill: 'var(--bg-secondary)' }} />
                  <text x={point.x} y={point.y - 18} textAnchor="middle" fontFamily="'Space Grotesk', sans-serif" fontSize="10" fontWeight="700" fill="#6366F1">{point.value}</text>
                </>
              )}
            </g>
          ))}
          {[0, 6, 12, 16].map((index) => (
            <text key={hourLabels[index]} x={points[index].x} y={192} textAnchor="middle" fontFamily="'Space Grotesk', sans-serif" fontSize="10" fill="#64748B">
              {hourLabels[index]}
            </text>
          ))}
        </svg>
        <div style={{ fontSize: '0.8rem', color: 'var(--fg-muted)', marginTop: '2px', fontVariantNumeric: 'tabular-nums' }}>
          {hoveredPoint ? `${hoveredPoint.label} · ${hoveredPoint.value} check-ins` : `Peak · ${peak.label} · ${peak.value} check-ins`}
        </div>
      </div>
      <div style={{ marginTop: '14px' }}>
        <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--fg-muted)', marginBottom: '10px' }}>Top Active Trainers</div>
        {mock.trainers.map((trainer, i) => {
          const utilization = trainerUtilization[i] ?? 80
          const specialization = mock.trainer_specializations.find((s) => s.trainer_id === trainer.trainer_id)?.specialization
          return (
            <div key={trainer.trainer_id} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px', minWidth: 0, animation: `fadeUp 0.4s cubic-bezier(0.4, 0, 0.2, 1) ${0.5 + i * 0.1}s both` }}>
              <Avatar name={trainer.trainer_name} size="sm" />
              <div style={{ flex: 1, minWidth: 0, overflow: 'hidden' }}>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--fg-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{trainer.trainer_name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--fg-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{specialization ? `${specialization} · ` : ''}{`${utilization}% utilization`}</div>
              </div>
              <span className="badge" style={{ color: '#10B981', background: 'rgba(16,185,129,0.14)', border: '1px solid rgba(16,185,129,0.35)', whiteSpace: 'nowrap', flexShrink: 0 }}>{`${utilization}%`}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ==========================================================================
   HEAD TRAINER & CLUB NUTRITIONIST DASHBOARDS
   ========================================================================== */

const TRAINER_NAV = [
  { id: 'overview', label: 'Trainer Overview', icon: LayoutDashboard },
  { id: 'athletes', label: 'My Athletes', icon: Users, badge: 10 },
  { id: 'programming', label: 'Workout Programming', icon: ClipboardList },
  { id: 'floor', label: 'Floor & Equipment', icon: Dumbbell },
  { id: 'schedule', label: 'Coaching Schedule', icon: Calendar },
]

const NUTRITIONIST_NAV = [
  { id: 'overview', label: 'Nutrition Overview', icon: LayoutDashboard },
  { id: 'clients', label: 'Client Diet Plans', icon: Users, badge: 10 },
  { id: 'library', label: 'Indian Meal Library', icon: Salad },
  { id: 'compliance', label: 'Macro Compliance', icon: Target },
  { id: 'consultations', label: 'Consultations', icon: CalendarCheck },
]

function RoleSidebar({ role, activeId, onSelect, onLogout, onCloseDrawer }) {
  const items = role === 'trainer' ? TRAINER_NAV : NUTRITIONIST_NAV
  const brand = role === 'trainer'
    ? { name: 'HEAD TRAINER', sub: 'Coach Vikram Singh', color: '#EF4444', Icon: Dumbbell }
    : { name: 'CLUB NUTRITIONIST', sub: 'Dt. Pooja Sharma', color: '#10B981', Icon: Heart }
  const BrandIcon = brand.Icon

  return (
    <aside className="sidebar" style={{ animation: 'fadeUp 0.5s cubic-bezier(0.4, 0, 0.2, 1)' }}>
      <div className="brand" style={{ marginBottom: '1.25rem' }}>
        <div className="brand-badge" style={{ background: `linear-gradient(135deg, ${brand.color}, ${brand.color}CC)` }}>
          <BrandIcon size={20} color="#FFFFFF" />
        </div>
        <div>
          <div className="brand-name" style={{ color: brand.color, fontWeight: 800 }}>{brand.name}</div>
          <div className="brand-sub">{brand.sub}</div>
        </div>
      </div>
      <button className="drawer-close" onClick={onCloseDrawer} aria-label="Close menu"><X size={18} /></button>
      {items.map((it) => {
        const Icon = it.icon
        return (
          <button
            key={it.id}
            className={`nav-item ${activeId === it.id ? 'active' : ''}`}
            onClick={() => onSelect(it.id)}
          >
            <Icon size={17} /><span>{it.label}</span>
            {it.badge !== undefined && (
              <span className="badge" style={{ color: brand.color, background: `${brand.color}26`, border: `1px solid ${brand.color}40`, marginLeft: 'auto' }}>
                {it.badge}
              </span>
            )}
          </button>
        )
      })}
      <div style={{ marginTop: 'auto', paddingTop: '1.5rem', borderTop: '1px solid var(--glass-border)' }}>
        <button className="nav-item" onClick={onLogout} style={{ color: '#EF4444' }}>
          <X size={17} /><span>Logout</span>
        </button>
      </div>
    </aside>
  )
}

function TrainerHeader({ onLogout }) {
  return (
    <header className="member-header">
      <div className="member-header-left">
        <div className="role-badge role-badge-trainer">HEAD TRAINER &bull; COACH VIKRAM SINGH</div>
        <h1 className="member-page-title">Head Trainer Command Center</h1>
      </div>
      <div className="member-header-right">
        <button className="btn-primary sm" onClick={onLogout}>Logout</button>
      </div>
    </header>
  )
}

function NutritionistHeader({ onLogout }) {
  return (
    <header className="member-header">
      <div className="member-header-left">
        <div className="role-badge role-badge-nutritionist">CLUB NUTRITIONIST &bull; DT. POOJA SHARMA</div>
        <h1 className="member-page-title">Club Nutrition &amp; Macro Studio</h1>
      </div>
      <div className="member-header-right">
        <button className="btn-primary sm" onClick={onLogout}>Logout</button>
      </div>
    </header>
  )
}

/* ---------------------------------------------------------------- TRAINER HERO */
function TrainerHero({ setCreatePlanOpen, setFloorInspectOpen }) {
  return (
    <section className="trainer-hero">
      <img
        src="https://images.pexels.com/photos/1552242/pexels-photo-1552242.jpeg?auto=compress&cs=tinysrgb&w=1400"
        alt="Strength coaching floor"
        className="trainer-hero-img"
        loading="eager"
        onError={(e) => {
          e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="1400" height="700" viewBox="0 0 1400 700"%3E%3Crect width="100%25" height="100%25" fill="%23131A2A"/%3E%3C/svg%3e'
        }}
      />
      <div className="trainer-hero-overlay"></div>
      <div className="trainer-hero-content">
        <div className="trainer-hero-kicker">HEAD TRAINER COMMAND CENTER</div>
        <h2 className="trainer-hero-title">Head Trainer Command Center</h2>
        <div className="trainer-hero-actions">
          <button className="btn-primary" onClick={() => setCreatePlanOpen(true)}><Plus size={16} /> Create Workout Plan</button>
          <button className="btn-ghost" onClick={() => setFloorInspectOpen(true)}>Inspect Floor Capacity</button>
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------- NUTRITIONIST HERO */
function NutritionistHero({ setAssignDiet, setCreatePlanOpen }) {
  return (
    <section className="nutritionist-hero">
      <img
        src="https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=1400"
        alt="Fresh culinary nutrition"
        className="nutritionist-hero-img"
        loading="eager"
        onError={(e) => {
          e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="1400" height="700" viewBox="0 0 1400 700"%3E%3Crect width="100%25" height="100%25" fill="%23131A2A"/%3E%3C/svg%3e'
        }}
      />
      <div className="nutritionist-hero-overlay"></div>
      <div className="nutritionist-hero-content">
        <div className="nutritionist-hero-kicker">CLUB NUTRITION &amp; MACRO STUDIO</div>
        <h2 className="nutritionist-hero-title">Club Nutrition &amp; Macro Studio</h2>
        <div className="nutritionist-hero-actions">
          <button className="btn-emerald" onClick={() => setAssignDiet({ memberId: 1, dplanId: 1 })}><Plus size={16} /> Assign Diet Plan</button>
          <button className="btn-ghost" onClick={() => setCreatePlanOpen(true)}>+ Custom Indian Plan</button>
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------- TRAINER KPI ROW */
function TrainerKPIRow() {
  const today = new Date().toISOString().slice(0, 10)
  const assignedAthletes = mock.members.filter((m) => m.member_status === 'active').length
  const sessionsToday = mock.Attendance.filter((a) => a.visit_date === today).length || 8
  const avgAdherence = Math.round((mock.member_workouts.filter((w) => w.status === 'active').length / Math.max(1, mock.members.length)) * 100)
  const equipmentReadiness = Math.round((mock.equipment.filter((e) => e.status === 'working').length / Math.max(1, mock.equipment.length)) * 100)

  return (
    <div className="kpi-row">
      <KPICard label="Assigned Athletes" value={assignedAthletes.toString()} trend="+2 vs week" icon={Users} color="#EF4444" delay={0} />
      <KPICard label="Sessions Today" value={sessionsToday.toString()} trend="+5.1%" icon={CalendarCheck} color="#06B6D4" delay={1} />
      <KPICard label="Avg Athlete Adherence" value={`${avgAdherence}%`} trend="+3.2%" icon={ShieldAlert} color="#F59E0B" delay={2} />
      <KPICard label="Equipment Readiness" value={`${equipmentReadiness}%`} trend="+1.4%" icon={Dumbbell} color="#10B981" delay={3} />
    </div>
  )
}

/* ---------------------------------------------------------------- NUTRITIONIST KPI ROW */
function NutritionistKPIRow() {
  const activeDietClients = mock.members_diets.filter((d) => d.status === 'active').length
  const avgMacroCompliance = 89
  const indianMealPlans = mock.dietplans.length
  const consultationsToday = 5

  return (
    <div className="kpi-row">
      <KPICard label="Active Diet Clients" value={activeDietClients.toString()} trend="+2 vs week" icon={Users} color="#10B981" delay={0} />
      <KPICard label="Avg Macro Compliance" value={`${avgMacroCompliance}%`} trend="+1.8%" icon={ShieldAlert} color="#F59E0B" delay={1} />
      <KPICard label="Indian Meal Plans" value={indianMealPlans.toString()} trend="10 active" icon={Salad} color="#06B6D4" delay={2} />
      <KPICard label="Consultations Today" value={consultationsToday.toString()} trend="+3 today" icon={CalendarCheck} color="#EF4444" delay={3} />
    </div>
  )
}

/* ---------------------------------------------------------------- WEEKLY SESSION LOAD CHART (trainer) */
function WeeklySessionLoadChart() {
  const daysOrder = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const dayMap = {}
  daysOrder.forEach((d) => { dayMap[d] = 0 })

  mock.trainer_schedule.forEach((s) => {
    const key = s.work_day.slice(0, 3)
    if (dayMap[key] !== undefined) dayMap[key] += 1
  })

  const data = daysOrder.map((day, i) => ({
    day,
    sessions: dayMap[day] + i * 2 + (i % 2 === 0 ? 3 : 1),
  }))

  const maxSessions = Math.max(12, ...data.map((d) => d.sessions))
  const chartHeight = 160
  const barWidth = 26
  const gap = 20
  const startX = 42
  const svgWidth = 440
  const [hoveredIndex, setHoveredIndex] = useState(null)
  const yBase = 40 + chartHeight

  return (
    <div className="card glass-card border-glow trainer-chart-card" style={{ animation: 'fadeUp 0.5s cubic-bezier(0.4, 0, 0.2, 1) 0.2s both' }}>
      <div className="card-header">
        <h3 className="card-title">Weekly Session Load &amp; Strength</h3>
        <p className="card-sub">Animated bar chart &bull; @keyframes barGrow &bull; computed from trainer_schedule</p>
      </div>
      <svg
        className="chart-svg"
        viewBox={`0 0 ${svgWidth} 220`}
        preserveAspectRatio="none"
        onMouseLeave={() => setHoveredIndex(null)}
      >
        <defs>
          <linearGradient id="trainerSessionGradient" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="100%" stopColor="#F97316" />
          </linearGradient>
          <linearGradient id="trainerStrengthGradient" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
          <filter id="trainerBarGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g className="chart-grid">
          {[4, 3, 2, 1, 0].map((tick) => (
            <line
              key={tick}
              x1={startX}
              y1={40 + chartHeight * (1 - tick / 4)}
              x2={svgWidth - 10}
              y2={40 + chartHeight * (1 - tick / 4)}
              stroke="rgba(148, 163, 184, 0.06)"
            />
          ))}
        </g>

        <g className="chart-axis">
          {[4, 3, 2, 1, 0].map((tick) => (
            <text
              key={tick}
              x={30}
              y={40 + chartHeight * (1 - tick / 4) + 4}
              textAnchor="end"
              fontFamily="'Space Grotesk', sans-serif"
              fontSize="10"
              fill="#64748B"
            >
              {tick * 3}
            </text>
          ))}
        </g>

        {data.map((d, i) => {
          const x = startX + i * (barWidth + gap) + gap / 2
          const height = (d.sessions / maxSessions) * chartHeight
          const isHovered = hoveredIndex === i
          return (
            <g key={d.day} onMouseEnter={() => setHoveredIndex(i)} onMouseLeave={() => setHoveredIndex(null)}>
              <rect
                x={startX + i * (barWidth + gap)}
                y={40}
                width={barWidth + gap}
                height={chartHeight}
                fill="transparent"
                pointerEvents="all"
              />
              <rect
                className="chart-bar"
                x={x}
                y={yBase - height}
                width={barWidth * 0.6}
                height={height}
                rx={4}
                fill="url(#trainerSessionGradient)"
                filter={isHovered ? "url(#trainerBarGlow)" : "none"}
                style={{
                  transformOrigin: 'bottom center',
                  transform: 'scaleY(0)',
                  animation: `barGrow 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) forwards`,
                  animationDelay: `${i * 100}ms`,
                }}
              />
              <text
                className="chart-label"
                x={x + barWidth / 2}
                y={yBase + 20}
                fill={isHovered ? "#EF4444" : "#94A3B8"}
                fontWeight={isHovered ? 700 : 400}
              >
                {d.day}
              </text>
              <text
                className="chart-value"
                x={x + barWidth / 2}
                y={yBase - height - 6}
                fontSize="10"
                fontWeight="700"
                style={{ animation: 'fadeUp 0.3s both', animationDelay: `${i * 100 + 200}ms` }}
              >
                {d.sessions}
              </text>
            </g>
          )
        })}
      </svg>
      <div style={{ marginTop: '10px', display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
        <span className="badge" style={{ background: 'rgba(239,68,68,0.15)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.3)' }}>
          Peak: {Math.max(...data.map((d) => d.sessions))} sessions
        </span>
        <span className="badge" style={{ background: 'rgba(99,102,241,0.15)', color: '#6366F1', border: '1px solid rgba(99,102,241,0.3)' }}>
          Avg Strength Load: 84%
        </span>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- FLOOR ZONE CAPACITY (trainer) */
const FLOOR_ZONES = [
  { name: 'Strength & Olympic Lifting', capacity: 30, occupied: 18, color: '#EF4444' },
  { name: 'Cardio & Turf Lab', capacity: 24, occupied: 14, color: '#06B6D4' },
  { name: '25m Indoor Lap Pool', capacity: 20, occupied: 11, color: '#3B82F6' },
  { name: 'Mind-Body Yoga Studio', capacity: 28, occupied: 16, color: '#10B981' },
]

function FloorZoneCapacityCard() {
  return (
    <div className="card glass-card border-glow trainer-chart-card" style={{ animation: 'fadeUp 0.5s cubic-bezier(0.4, 0, 0.2, 1) 0.3s both' }}>
      <div className="card-header">
        <h3 className="card-title">Live Training Floor Zone Capacity</h3>
        <p className="card-sub">Pulsing live status beacons &bull; animated progress bars</p>
      </div>
      <div className="zone-capacity-list">
        {FLOOR_ZONES.map((zone, i) => {
          const pct = Math.round((zone.occupied / zone.capacity) * 100)
          const live = pct < 70
          return (
            <div key={zone.name} className="zone-capacity-row" style={{ animation: `fadeUp 0.4s cubic-bezier(0.4, 0, 0.2, 1) ${0.1 + i * 0.08}s both` }}>
              <div className="zone-capacity-info" style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: 0 }}>
                <span
                  className="zone-beacon"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    color: live ? '#10B981' : '#F59E0B',
                  }}
                >
                  <span className={`zone-beacon-dot ${live ? 'live' : 'busy'}`} />
                  {zone.name}
                </span>
              </div>
              <div className="zone-capacity-meta" style={{ fontSize: '0.72rem', color: 'var(--fg-muted)', minWidth: '70px', textAlign: 'right' }}>
                {zone.occupied}/{zone.capacity}
              </div>
              <div className="zone-capacity-bar-wrap" style={{ flex: 1, minWidth: '140px', height: '8px' }}>
                <div className="zone-capacity-bar-track" />
                <div
                  className="zone-capacity-bar-fill"
                  style={{
                    width: `${pct}%`,
                    background: zone.color,
                    transform: 'scaleX(0)',
                    animation: `barGrow 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) forwards`,
                    animationDelay: `${i * 80 + 100}ms`,
                  }}
                />
              </div>
              <div className="zone-capacity-pct" style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--fg-secondary)', minWidth: '32px', textAlign: 'right' }}>
                {pct}%
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- ATHLETE ROSTER & PROGRAM ASSIGNER (trainer) */
function AthleteRoster({ assignRoutine, setAssignRoutine, handleAssignRoutine, memberWorkoutsMap = {}, workoutPlans = mock.workout_plans, setRoutineModal }) {
  const today = new Date().toISOString().slice(0, 10)
  const attendanceByMember = {}
  mock.Attendance.forEach((a) => {
    if (a.visit_date === today) attendanceByMember[a.mem_sub_id] = (attendanceByMember[a.mem_sub_id] || 0) + 1
  })

  return (
    <div className="card glass-card border-glow" style={{ animation: 'fadeUp 0.5s cubic-bezier(0.4, 0, 0.2, 1) 0.4s both' }}>
      <div className="card-header">
        <div>
          <h3 className="card-title">Interactive Athlete Roster &amp; Program Assigner</h3>
          <p className="card-sub">All {mock.members.length} athletes &bull; active workout plan &bull; goal &bull; attendance streak</p>
        </div>
      </div>
      <div className="roster-wrap">
        <table className="roster-table">
          <thead>
            <tr>
              <th>Athlete</th>
              <th>Active Workout Plan</th>
              <th>Goal</th>
              <th>Attendance Streak</th>
              <th>Assign Routine</th>
            </tr>
          </thead>
          <tbody>
            {mock.members.map((member, i) => {
              const wplanId = memberWorkoutsMap?.[member.member_id]
              const plan = wplanId ? mock.workout_plans.find((p) => p.wplan_id === wplanId) : null
              const streak = attendanceByMember[member.member_id] || 0
              return (
                <tr key={member.member_id} className="roster-row" onClick={() => {
                  const wplanId = memberWorkoutsMap?.[member.member_id]
                  const plan = wplanId ? mock.workout_plans.find((p) => p.wplan_id === wplanId) : null
                  if (plan) setRoutineModal({ member, plan })
                }} style={{ animation: `fadeUp 0.35s cubic-bezier(0.4, 0, 0.2, 1) ${0.05 + i * 0.06}s both`, cursor: 'pointer' }}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <Avatar name={member.full_name} size="sm" />
                      <div style={{ minWidth: 0 }}>
                        <div className="roster-name">{member.full_name}</div>
                        <div className="roster-meta">#{member.member_id} &bull; {member.member_status}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="roster-plan">
                      {plan ? (
                        <>
                          <div className="roster-plan-title">{plan.title}</div>
                          <div className="roster-plan-level">{plan.Level} &bull; {plan.goal}</div>
                        </>
                      ) : (
                        <span className="roster-plan-none">No plan assigned</span>
                      )}
                    </div>
                  </td>
                  <td>
                    <span className="badge roster-goal" style={{ background: 'rgba(99,102,241,0.15)', color: '#6366F1', border: '1px solid rgba(99,102,241,0.3)' }}>
                      {plan?.goal || '—'}
                    </span>
                  </td>
                  <td>
                    <div className="roster-streak">{streak} day{streak !== 1 ? 's' : ''}</div>
                  </td>
                  <td>
                    <div className="roster-actions" onClick={(e) => e.stopPropagation()}>
                      <select
                        className="roster-select"
                        value={assignRoutine?.memberId === member.member_id ? (assignRoutine?.wplanId || '') : (memberWorkoutsMap?.[member.member_id] || '')}
                        onChange={(e) => {
                          const val = e.target.value
                          if (val) handleAssignRoutine(member.member_id, Number(val))
                        }}
                      >
                        <option value="">Assign Routine</option>
                        {workoutPlans.map((p) => (
                          <option key={p.wplan_id} value={p.wplan_id}>
                            {p.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/* ----------------------------------------------------------------
   ROUTINE EXERCISE HELPERS (trainer "View Routine Exercises" modal)
   ---------------------------------------------------------------- */
const ROUTINE_MUSCLE_GROUPS = {
  'Goblet Squats': 'Quadriceps, Glutes',
  'Bench Press': 'Chest, Triceps',
  'Battle Rope Intervals': 'Shoulders, Core',
  'Sun Salutation Flow': 'Full Body',
  'Burpee Complex': 'Full Body',
  'Deadlift': 'Hamstrings, Glutes, Lower Back',
  'Plank Variations': 'Core',
  'Kettlebell Swing': 'Glutes, Hamstrings',
  'Freestyle Swim': 'Full Body, Shoulders',
  'Roll Up Series': 'Abs, Core',
}

const parseSetsReps = (setsReps) => {
  const s = String(setsReps || '')
  const m = s.match(/^(\d+)\s*x\s*(\d+)([a-z%]*)$/i)
  if (m) return { sets: m[1], reps: `${m[2]}${m[3]}` }
  const m2 = s.match(/^(\d+)\s*rounds?$/i)
  if (m2) return { sets: m2[1], reps: 'rounds' }
  return { sets: '—', reps: s || '—' }
}

const routineRestLabel = (setsReps) => {
  const s = String(setsReps || '')
  if (/rounds/i.test(s)) return '45s'
  const mx = s.match(/^(\d+)/)
  if (mx) return parseInt(mx[1], 10) >= 4 ? '90s' : '60s'
  return '60s'
}

/* ---------------------------------------------------------------- TRAINER BODY */
function TrainerBody({ view, assignRoutine, setAssignRoutine, handleAssignRoutine, memberWorkoutsMap, workoutPlans, setRoutineModal, setCreatePlanOpen, setFloorInspectOpen }) {
  const [queueDone, setQueueDone] = useState(
    Object.fromEntries(mock.trainer_schedule.slice(0, 5).map((s) => [s.schedule_id, s.status === 'completed']))
  )
  return (
    <>
      {view === 'overview' && (
        <>
          <TrainerHero setCreatePlanOpen={setCreatePlanOpen} setFloorInspectOpen={setFloorInspectOpen} />
          <TrainerKPIRow />
          <div className="mid-row">
            <WeeklySessionLoadChart />
            <FloorZoneCapacityCard />
          </div>
          <div className="mid-row">
            <div className="card glass-card border-glow" style={{ animation: 'fadeUp 0.5s cubic-bezier(0.4, 0, 0.2, 1) 0.4s both' }}>
              <div className="card-header">
                <h3 className="card-title">Today&rsquo;s Coaching Queue</h3>
                <p className="card-sub">Upcoming floor sessions &bull; 1-click Mark Completed / Active toggle</p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '10px 0' }}>
                {mock.trainer_schedule.slice(0, 5).map((s) => {
                  const trainer = mock.trainers.find((tr) => tr.trainer_id === s.trainer_id)
                  const done = queueDone[s.schedule_id] ?? (s.status === 'completed')
                  return (
                    <div
                      key={s.schedule_id}
                      style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 12px', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', background: 'var(--bg-elevated)', cursor: 'pointer' }}
                      onClick={() => {}}
                    >
                      <Avatar name={trainer?.trainer_name} size="sm" />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--fg-primary)' }}>{`Coach ${trainer?.trainer_name}`}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--fg-muted)' }}>{s.floor_area} &bull; {s.shift_start.slice(0, 5)} &ndash; {s.shift_end.slice(0, 5)}</div>
                      </div>
                      <span
                        className="badge"
                        style={{
                          background: done ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
                          color: done ? '#10B981' : '#EF4444',
                          border: `1px solid ${done ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
                          cursor: 'pointer',
                        }}
                        onClick={(e) => { e.stopPropagation(); const next = !done; setQueueDone(prev => ({ ...prev, [s.schedule_id]: next })); addToast(next ? 'Session Completed' : 'Session Active', `Floor session for ${trainer?.trainer_name} marked ${next ? 'completed' : 'active'}`, 'success') }}
                      >
                        {done ? 'Completed' : 'Active'}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
            <div className="card glass-card border-glow" style={{ animation: 'fadeUp 0.5s cubic-bezier(0.4, 0, 0.2, 1) 0.5s both' }}>
              <div className="card-header">
                <h3 className="card-title">Muscle Group &amp; Goal Distribution</h3>
                <p className="card-sub">Horizontal progress bars across active assigned routines</p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '8px 0' }}>
                {[
                  { name: 'Strength', pct: 40, color: '#EF4444' },
                  { name: 'HIIT', pct: 55, color: '#06B6D4' },
                  { name: 'Mobility', pct: 30, color: '#10B981' },
                  { name: 'Endurance', pct: 45, color: '#F59E0B' },
                  { name: 'Core', pct: 25, color: '#8B5CF6' },
                ].map((g) => (
                  <div key={g.name} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', fontWeight: 700, color: 'var(--fg-primary)' }}>
                      <span>{g.name}</span>
                      <span>{g.pct}%</span>
                    </div>
                    <div className="mg-track">
                      <div style={{ height: '100%', width: `${g.pct}%`, background: g.color, borderRadius: '999px', transition: 'width 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)' }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <AthleteRoster assignRoutine={assignRoutine} setAssignRoutine={setAssignRoutine} handleAssignRoutine={handleAssignRoutine} memberWorkoutsMap={memberWorkoutsMap} workoutPlans={workoutPlans} setRoutineModal={setRoutineModal} />
        </>
      )}
      {view === 'athletes' && (
        <>
          <section className="card glass-card border-glow" style={{ animation: 'fadeUp 0.5s cubic-bezier(0.4, 0, 0.2, 1)' }}>
            <div className="card-header">
              <h3 className="card-title">My Athletes ({mock.members.length})</h3>
              <p className="card-sub">Full athlete roster with program assignment</p>
            </div>
            <AthleteRoster assignRoutine={assignRoutine} setAssignRoutine={setAssignRoutine} handleAssignRoutine={handleAssignRoutine} memberWorkoutsMap={memberWorkoutsMap} workoutPlans={workoutPlans} setRoutineModal={setRoutineModal} />
          </section>
        </>
      )}
      {view === 'programming' && (
        <section className="card glass-card border-glow" style={{ animation: 'fadeUp 0.5s cubic-bezier(0.4, 0, 0.2, 1)' }}>
          <div className="card-header">
            <h3 className="card-title">Workout Programming</h3>
            <p className="card-sub">Available workout plans to assign</p>
          </div>
          <div className="split-tables" style={{ gridTemplateColumns: '1fr' }}>
            <div className="table-wrap" style={{ width: '100%' }}>
              <table style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th>Plan</th>
                    <th>Goal</th>
                    <th>Level</th>
                    <th>Trainer</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {workoutPlans.map((p, i) => {
                    const trainer = mock.trainers.find((t) => t.trainer_id === p.trainer_id)
                    return (
                      <tr
                        key={p.wplan_id}
                        className="table-row"
                        style={{ animation: `fadeUp 0.3s cubic-bezier(0.4, 0, 0.2, 1) ${i * 0.05}s both`, cursor: 'pointer' }}
                        onClick={() => {
                          const ex = mock.workout_plan_exercises.find((e) => e.wplan_id === p.wplan_id)
                          if (ex) setRoutineModal({ member: { full_name: trainer?.trainer_name, member_id: p.trainer_id }, plan: p })
                        }}
                      >
                        <td>{p.title}</td>
                        <td>{p.goal}</td>
                        <td>{p.Level}</td>
                        <td>{trainer?.trainer_name}</td>
                        <td><StatusBadge value={p.status} /></td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
      {view === 'floor' && (
        <section className="card glass-card border-glow" style={{ animation: 'fadeUp 0.5s cubic-bezier(0.4, 0, 0.2, 1)' }}>
          <div className="card-header">
            <h3 className="card-title">Floor &amp; Equipment</h3>
            <p className="card-sub">Equipment status across training zones</p>
          </div>
          <FloorZoneCapacityCard />
        </section>
      )}
      {view === 'schedule' && (
        <section className="card glass-card border-glow" style={{ animation: 'fadeUp 0.5s cubic-bezier(0.4, 0, 0.2, 1)' }}>
          <div className="card-header">
            <h3 className="card-title">Coaching Schedule</h3>
            <p className="card-sub">Trainer shift schedule across floor areas</p>
          </div>
          <ul className="timeline">
            {mock.trainer_schedule.map((s, i) => (
              <li key={s.schedule_id} style={{ animation: `fadeUp 0.3s cubic-bezier(0.4, 0, 0.2, 1) ${i * 0.05}s both` }}>
                <Avatar name={mock.trainers.find((tr) => tr.trainer_id === s.trainer_id)?.trainer_name} size="sm" />
                  <div>
                    <div className="tl-title">Coach {mock.trainers.find((tr) => tr.trainer_id === s.trainer_id)?.trainer_name} &bull; {s.floor_area}</div>
                    <div className="tl-sub">{s.shift_start.slice(0, 5)} &ndash; {s.shift_end.slice(0, 5)} &bull; {s.work_day}</div>
                </div>
                <StatusBadge value={s.status} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

/* ---------------------------------------------------------------- MACRO DONUT (nutritionist) */
function MacroDistributionDonut() {
  const segments = [
    { name: 'Protein', pct: 35, color: '#EF4444' },
    { name: 'Complex Carbs', pct: 45, color: '#06B6D4' },
    { name: 'Healthy Fats', pct: 20, color: '#F59E0B' },
  ]
  const totalPct = segments.reduce((sum, s) => sum + s.pct, 0)
  const radius = 78
  const circumference = 2 * Math.PI * radius
  let cumulative = 0
  const arcs = segments.map((s) => {
    const segmentLength = (s.pct / totalPct) * circumference
    const arc = { ...s, segmentLength, startOffset: cumulative }
    cumulative += segmentLength
    return arc
  })

  return (
    <div className="card glass-card border-glow" style={{ animation: 'fadeUp 0.5s cubic-bezier(0.4, 0, 0.2, 1) 0.2s both' }}>
      <div className="card-header">
        <h3 className="card-title">Client Macro Distribution Donut</h3>
        <p className="card-sub">Animated SVG donut &bull; Protein 35% &bull; Complex Carbs 45% &bull; Healthy Fats 20%</p>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap', justifyContent: 'center', marginTop: '14px' }}>
        <div style={{ position: 'relative', width: '200px', height: '200px', flexShrink: 0 }} role="img" aria-label="Client macro distribution donut chart">
          <svg viewBox="0 0 220 220" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
            <defs>
              {segments.map((s, i) => (
                <linearGradient key={s.name} id={`macroGrad${i}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={s.color} />
                  <stop offset="100%" stopColor={s.color}CC />
                </linearGradient>
              ))}
            </defs>
            <circle cx="110" cy="110" r={radius} fill="none" stroke="rgba(148,163,184,0.12)" strokeWidth="20" />
            {arcs.map((arc, i) => (
              <circle
                key={arc.name}
                cx="110"
                cy="110"
                r={radius}
                fill="none"
                stroke={`url(#macroGrad${i})`}
                strokeWidth="20"
                strokeDasharray={`${Math.max(arc.segmentLength - 4, 0)} ${circumference - arc.segmentLength + 4}`}
                strokeDashoffset={-arc.startOffset}
                strokeLinecap="round"
                style={{
                  transition: 'stroke-dashoffset 1.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
                }}
              >
                <title>{`${arc.name} ${arc.pct}%`}</title>
              </circle>
            ))}
          </svg>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
            <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '1.8rem', fontWeight: 800, color: 'var(--fg-primary)', lineHeight: 1.1 }}>100%</div>
            <div style={{ fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--fg-muted)' }}>Total Macro Split</div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '11px', minWidth: '200px' }}>
          {segments.map((segment, i) => (
            <div key={segment.name} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', animation: `fadeUp 0.4s ${0.2 + i * 0.1}s both` }}>
              <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: segment.color, flexShrink: 0, boxShadow: `0 0 10px ${segment.color}66` }} />
              <span style={{ color: 'var(--fg-secondary)', fontWeight: 600, flex: 1 }}>{segment.name}</span>
              <strong style={{ color: segment.color, fontVariantNumeric: 'tabular-nums' }}>{`${segment.pct}%`}</strong>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ----------------------------------------------------------------
   DIET PLAN IMAGE MAP (Nutritionist Portal only)
   ---------------------------------------------------------------- */
const DIET_PLAN_IMAGES = {
  1: 'https://images.pexels.com/photos/704569/pexels-photo-704569.jpeg?auto=compress&cs=tinysrgb&w=600',
  2: 'https://images.pexels.com/photos/2474661/pexels-photo-2474661.jpeg?auto=compress&cs=tinysrgb&w=600',
  3: 'https://images.pexels.com/photos/376464/pexels-photo-376464.jpeg?auto=compress&cs=tinysrgb&w=600',
  4: 'https://images.pexels.com/photos/566566/pexels-photo-566566.jpeg?auto=compress&cs=tinysrgb&w=600',
  5: 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=600',
  6: 'https://images.pexels.com/photos/1059905/pexels-photo-1059905.jpeg?auto=compress&cs=tinysrgb&w=600',
  7: 'https://images.pexels.com/photos/1092730/pexels-photo-1092730.jpeg?auto=compress&cs=tinysrgb&w=600',
  8: 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg?auto=compress&cs=tinysrgb&w=600',
  9: 'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=600',
  10: 'https://images.pexels.com/photos/1640772/pexels-photo-1640772.jpeg?auto=compress&cs=tinysrgb&w=600',
}

/* ---------------------------------------------------------------- CLIENT COMPLIANCE LIST (nutritionist) */
function ClientComplianceList({ assignDiet, setAssignDiet, handleAssignDiet, memberDietsMap = {}, setDietPlanModal }) {
  return (
    <div className="card glass-card border-glow" style={{ animation: 'fadeUp 0.5s cubic-bezier(0.4, 0, 0.2, 1) 0.3s both' }}>
      <div className="card-header">
        <div>
          <h3 className="card-title">Client Calorie &amp; Protein Compliance</h3>
          <p className="card-sub">10 members &bull; animated progress bars &bull; one-click diet plan assignment</p>
        </div>
      </div>
      <div className="compliance-wrap">
        <table className="compliance-table">
          <thead>
            <tr>
              <th>Client</th>
              <th>Daily Kcal Adherence</th>
              <th>Protein Adherence</th>
              <th>Current Diet Plan</th>
              <th>Assign Diet</th>
            </tr>
          </thead>
          <tbody>
            {mock.members_diets.map((d, i) => {
              const member = mock.members.find((m) => m.member_id === d.member_id)
              const assignedDplanId = memberDietsMap?.[member?.member_id] || d.dplan_id
              const diet = mock.dietplans.find((dp) => dp.dplan_id === assignedDplanId)
              const kcalPct = 60 + ((i * 13) % 35)
              const proteinPct = 55 + ((i * 17) % 40)
              return (
                <tr key={d.mem_diet_id} className="compliance-row" style={{ animation: `fadeUp 0.35s cubic-bezier(0.4, 0, 0.2, 1) ${0.05 + i * 0.06}s both` }}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <Avatar name={member?.full_name} size="sm" />
                      <div style={{ minWidth: 0 }}>
                        <div className="roster-name">{member?.full_name}</div>
                        <div className="roster-meta">#{member?.member_id} &bull; {d.status}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="compliance-cell">
                      <div className="compliance-bar-wrap">
                        <div
                          className="compliance-bar-fill"
                          style={{
                            width: `${kcalPct}%`,
                            background: 'linear-gradient(90deg, #06B6D4, #3B82F6)',
                            transform: 'scaleX(0)',
                            animation: `barGrow 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) forwards`,
                            animationDelay: `${i * 60}ms`,
                          }}
                        />
                      </div>
                      <div className="compliance-value">{kcalPct}% kcal</div>
                    </div>
                  </td>
                  <td>
                    <div className="compliance-cell">
                      <div className="compliance-bar-wrap">
                        <div
                          className="compliance-bar-fill"
                          style={{
                            width: `${proteinPct}%`,
                            background: 'linear-gradient(90deg, #10B981, #34D399)',
                            transform: 'scaleX(0)',
                            animation: `barGrow 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) forwards`,
                            animationDelay: `${i * 60 + 120}ms`,
                          }}
                        />
                      </div>
                      <div className="compliance-value">{proteinPct}% protein</div>
                    </div>
                  </td>
                  <td>
                    <span className="badge compliance-plan" style={{ background: 'rgba(16,185,129,0.15)', color: '#10B981', border: '1px solid rgba(16,185,129,0.3)' }}>
                      {diet?.plan_name || '—'}
                    </span>
                  </td>
                  <td>
                    <div className="roster-actions">
                      <select
                        className="roster-select"
                        value={assignDiet?.memberId === member?.member_id ? (assignDiet?.dplanId || '') : (memberDietsMap?.[member?.member_id] || '')}
                        onChange={(e) => {
                          const val = e.target.value
                          if (val) handleAssignDiet(member?.member_id, Number(val))
                        }}
                      >
                        <option value="">Assign Diet</option>
                        {mock.dietplans.map((dp) => (
                          <option key={dp.dplan_id} value={dp.dplan_id}>
                            {dp.plan_name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- NUTRITIONIST BODY */
function NutritionistBody({ view, assignDiet, setAssignDiet, handleAssignDiet, memberDietsMap, setDietPlanModal, setCreatePlanOpen }) {
  return (
    <>
      {view === 'overview' && (
        <>
          <NutritionistHero setAssignDiet={setAssignDiet} setCreatePlanOpen={setCreatePlanOpen} />
          <NutritionistKPIRow />
          <div className="mid-row">
            <MacroDistributionDonut />
            <ClientComplianceList assignDiet={assignDiet} setAssignDiet={setAssignDiet} handleAssignDiet={handleAssignDiet} memberDietsMap={memberDietsMap} setDietPlanModal={setDietPlanModal} />
          </div>
          <div className="mid-row">
            <div className="card glass-card border-glow" style={{ animation: 'fadeUp 0.5s cubic-bezier(0.4, 0, 0.2, 1) 0.4s both' }}>
              <div className="card-header">
                <h3 className="card-title">Daily Hydration &amp; Macro Adherence Summary</h3>
                <p className="card-sub">Client hydration and macro target tracking for today</p>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px', padding: '8px 0' }}>
                {[
                  { label: 'Hydration', value: '72%', color: '#06B6D4', sub: '2.2L / 3L' },
                  { label: 'Protein', value: '88%', color: '#10B981', sub: '132g / 150g' },
                  { label: 'Macro Adherence', value: '81%', color: '#F59E0B', sub: 'On track' },
                ].map((item) => (
                  <div key={item.label} style={{ display: 'flex', flexDirection: 'column', gap: '6px', padding: '12px', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', background: 'var(--bg-elevated)' }}>
                    <div style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--fg-muted)' }}>{item.label}</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, color: item.color }}>{item.value}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--fg-secondary)' }}>{item.sub}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="card glass-card border-glow" style={{ animation: 'fadeUp 0.5s cubic-bezier(0.4, 0, 0.2, 1) 0.5s both' }}>
              <div className="card-header">
                <h3 className="card-title">Today&rsquo;s Client Consultations</h3>
                <p className="card-sub">Quick check-in actions for scheduled consultations</p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '8px 0' }}>
                {mock.members_diets.slice(0, 4).map((d, i) => {
                  const member = mock.members.find((m) => m.member_id === d.member_id)
                  const diet = mock.dietplans.find((dp) => dp.dplan_id === d.dplan_id)
                  return (
                    <div
                      key={d.mem_diet_id}
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', padding: '8px 12px', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', background: 'var(--bg-elevated)' }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: 0 }}>
                        <Avatar name={member?.full_name} size="sm" />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--fg-primary)' }}>{member?.full_name}</div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--fg-muted)' }}>{diet?.plan_name} &bull; {d.status}</div>
                        </div>
                      </div>
                      <button
                        className="btn-ghost sm"
                        onClick={() => addToast('Check-In Complete', `${member?.full_name} consultation checked in`, 'success')}
                      >
                        Complete Check-In
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </>
      )}
      {view === 'clients' && (
        <>
          <section className="card glass-card border-glow" style={{ animation: 'fadeUp 0.5s cubic-bezier(0.4, 0, 0.2, 1)' }}>
            <div className="card-header">
              <h3 className="card-title">Client Diet Plans ({mock.members_diets.filter((d) => d.status === 'active').length})</h3>
              <p className="card-sub">All client diet assignments</p>
            </div>
            <ClientComplianceList assignDiet={assignDiet} setAssignDiet={setAssignDiet} handleAssignDiet={handleAssignDiet} memberDietsMap={memberDietsMap} setDietPlanModal={setDietPlanModal} />
          </section>
        </>
      )}
      {view === 'library' && (
        <section className="card glass-card border-glow" style={{ animation: 'fadeUp 0.5s cubic-bezier(0.4, 0, 0.2, 1)' }}>
          <div className="card-header">
            <h3 className="card-title">Indian Meal Library</h3>
            <p className="card-sub">High-protein Indian meal plans from dietplan_meals</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '14px' }}>
            {mock.dietplans.map((plan, i) => {
              const meals = mock.dietplan_meals.filter((m) => m.dplan_id === plan.dplan_id)
              const sample = meals.slice(0, 2).map((m) => m.food_item).join(' • ')
              const imageUrl = DIET_PLAN_IMAGES[plan.dplan_id] || DIET_PLAN_IMAGES[1]
              return (
                <div
                  key={plan.dplan_id}
                  className="diet-plan-card glass-card border-glow"
                  onClick={() => setDietPlanModal(plan)}
                  style={{ animation: `fadeUp 0.4s ${0.1 + i * 0.06}s both`, padding: '16px', minHeight: '250px', display: 'flex', flexDirection: 'column', gap: '8px', cursor: 'pointer' }}
                >
                  <img
                    src={imageUrl}
                    alt={`${plan.plan_name} meal`}
                    className="diet-plan-img"
                    loading="lazy"
                    style={{ width: '100%', height: '130px', objectFit: 'cover', borderRadius: '10px', display: 'block', background: 'var(--bg-elevated)' }}
                    onError={(e) => { e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="600" height="130"%3E%3Crect width="100%25" height="100%25" fill="%23131A2A"/%3E%3C/svg%3E' }}
                  />
                  <div className="diet-plan-kicker">INDIAN DIET PLAN</div>
                  <div className="diet-plan-name">{plan.plan_name}</div>
                  <div className="diet-plan-meta">{plan.calories} kcal &bull; {plan.protein}g protein &bull; {plan.status}</div>
                  <div className="diet-plan-meals" style={{ marginTop: 'auto' }}>{sample || 'No meals assigned'}</div>
                </div>
              )
            })}
          </div>
        </section>
      )}
      {view === 'compliance' && (
        <section className="card glass-card border-glow" style={{ animation: 'fadeUp 0.5s cubic-bezier(0.4, 0, 0.2, 1)' }}>
          <div className="card-header">
            <h3 className="card-title">Macro Compliance</h3>
            <p className="card-sub">Client macro adherence tracking</p>
          </div>
          <MacroDistributionDonut />
        </section>
      )}
      {view === 'consultations' && (
        <section className="card glass-card border-glow" style={{ animation: 'fadeUp 0.5s cubic-bezier(0.4, 0, 0.2, 1)' }}>
          <div className="card-header">
            <h3 className="card-title">Consultations ({5})</h3>
            <p className="card-sub">Today&rsquo;s nutrition consultations</p>
          </div>
          <div className="timeline">
            {mock.members_diets.slice(0, 5).map((d, i) => {
              const member = mock.members.find((m) => m.member_id === d.member_id)
              return (
                <div key={d.mem_diet_id} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '0.75rem', background: 'var(--bg-elevated)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', marginBottom: '8px', animation: `fadeUp 0.3s ${i * 0.05}s both` }}>
                  <Avatar name={member?.full_name} size="sm" />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="tl-title">Consultation &bull; {member?.full_name}</div>
                    <div className="tl-sub">{d.start_date} &ndash; {d.end_date} &bull; {d.status}</div>
                  </div>
                  <span className="badge" style={{ color: '#10B981', background: 'rgba(16,185,129,0.14)', border: '1px solid rgba(16,185,129,0.35)' }}>Scheduled</span>
                </div>
              )
            })}
          </div>
        </section>
      )}
    </>
  )
}

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('clubos-theme') || 'dark')

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('clubos-theme', theme)
  }, [theme])

  const onToggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark')

  const [auth, setAuth] = useState(null)
  const [roleTab, setRoleTab] = useState('member')
  const [view, setView] = useState('dashboard')
  const [cmdOpen, setCmdOpen] = useState(false)
  const [cmdQuery, setCmdQuery] = useState('')
  const [cmdActive, setCmdActive] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [modal, setModal] = useState(null)
  const [drawer, setDrawer] = useState(false)
  const [zoneFilter, setZoneFilter] = useState('all')
  const [toasts, setToasts] = useState([])
  const [attendance, setAttendance] = useState(mock.Attendance)
  const [workoutDone, setWorkoutDone] = useState({})
  const [exerciseChecks, setExerciseChecks] = useState({})
  const [dietDone, setDietDone] = useState({})
  const [eventReg, setEventReg] = useState({})
  const [trainerView, setTrainerView] = useState('overview')
  const [nutritionistView, setNutritionistView] = useState('overview')
  const [assignRoutine, setAssignRoutine] = useState(null)
  const [assignDiet, setAssignDiet] = useState(null)
  const [routineModal, setRoutineModal] = useState(null)
  const [dietPlanModal, setDietPlanModal] = useState(null)
  const [qrOpen, setQrOpen] = useState(false)
  const [memberWorkoutsMap, setMemberWorkoutsMap] = useState(
    Object.fromEntries(mock.member_workouts.map((w) => [w.member_id, w.wplan_id]))
  )
  const [memberDietsMap, setMemberDietsMap] = useState(
    Object.fromEntries(mock.members_diets.map((d) => [d.member_id, d.dplan_id]))
  )
  const [createPlanOpen, setCreatePlanOpen] = useState(false)
  const [workoutPlans, setWorkoutPlans] = useState([...mock.workout_plans])
  const [floorInspectOpen, setFloorInspectOpen] = useState(false)
  const [scanMemberOpen, setScanMemberOpen] = useState(false)
  const [scanMemberPreview, setScanMemberPreview] = useState(mock.members[0])
  const [qrGateOpen, setQrGateOpen] = useState(false)
  const [bmiOpen, setBmiOpen] = useState(false)
  const [cardFlipped, setCardFlipped] = useState(false)
  const [restOpen, setRestOpen] = useState(false)
  const [restSeconds, setRestSeconds] = useState(60)
  const [restRunning, setRestRunning] = useState(false)
  const [restPreset, setRestPreset] = useState(60)
  const [waterMl, setWaterMl] = useState(0)
  const [mealsLogged, setMealsLogged] = useState(0)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [auth, view])

  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        if (auth !== 'staff') return
        e.preventDefault()
        setCmdOpen(prev => !prev)
      }
      if (e.key === 'Escape') setCmdOpen(false)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [auth])

  useEffect(() => {
    if (!restRunning) return
    const id = setInterval(() => {
      setRestSeconds(s => {
        if (s <= 1) { setRestRunning(false); return 0 }
        return s - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [restRunning])

  useEffect(() => {
    if (!qrGateOpen) return
    const handler = (e) => { if (e.key === 'Escape') setQrGateOpen(false) }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [qrGateOpen])

  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') {
        if (routineModal) setRoutineModal(null)
        if (dietPlanModal) setDietPlanModal(null)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [routineModal, dietPlanModal])
  const [inspector, setInspector] = useState(null)
  const addToast = useCallback((title, msg, type = 'success') => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, title, msg, type, auto: true }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000)
  }, [])

  const dismissToast = useCallback((index) => {
    setToasts(prev => prev.filter((_, i) => i !== index))
  }, [])

  const currentMember = mock.members[0]
  const t = TABLES[view]
  const statusCol = t ? t.cols.find(c => c.toLowerCase().includes('status')) : null
  const trimmedSearch = searchQuery.trim()
  const searchTerm = trimmedSearch.toLowerCase()
  const filtered = t ? t.data.filter(r => {
    const matchQ = !searchTerm || Object.values(r).some(v => String(v ?? '').toLowerCase().includes(searchTerm))
    const matchF = filter === 'all' || !statusCol || String(r[statusCol]).toLowerCase() === filter.toLowerCase()
    return matchQ && matchF
  }) : []

  const showLiveSearch = view === 'dashboard' && searchQuery.trim() !== ''
  const matchedModules = showLiveSearch
    ? MODULE_OPTIONS.filter(m => m.title.toLowerCase().includes(searchTerm) || m.id.toLowerCase().includes(searchTerm))
    : []
  const matchedRecords = showLiveSearch
    ? SEARCH_RECORD_SOURCES.flatMap(source =>
        source.data
          .filter(row => Object.values(row).some(v => String(v ?? '').toLowerCase().includes(searchTerm)))
          .map(row => ({ source, row, label: source.getLabel(row) }))
      )
    : []

  const clearSearch = () => { setSearchQuery(''); setFilter('all') }
  const goToSearchRecord = (id) => { setView(id); setFilter('all'); setDrawer(false) }

  const go = (id) => { setView(id); setSearchQuery(''); setFilter('all'); setDrawer(false) }
  const login = (incomingRole) => {
    const normalized = incomingRole === 'head-trainer' ? 'trainer' : incomingRole
    const cleanAuth = ['staff', 'trainer', 'nutritionist', 'member'].includes(normalized) ? normalized : 'member'
    setAuth(cleanAuth)
    setRoleTab(cleanAuth)
    setView('dashboard')
    setDrawer(false)
  }

  const handleQuickCheckIn = () => {
    const now = new Date()
    const newRow = { 
      att_id: attendance.length + 1, 
      mem_sub_id: 1, 
      visit_date: now.toISOString().slice(0,10), 
      in_time: now.toTimeString().slice(0,5), 
      out_time: null, 
      status: 'checked_in' 
    }
    setAttendance(prev => [newRow, ...prev])
    addToast('Checked In', 'Welcome to Apex Athletic!', 'success')
  }

  const toggleWorkout = (id) => {
    setWorkoutDone(prev => ({ ...prev, [id]: !prev[id] }))
    addToast(workoutDone[id] ? 'Workout Unmarked' : 'Workout Completed', 'Keep up the great work!')
  }

  const toggleExerciseCheck = (wExId) => {
    setExerciseChecks(prev => ({ ...prev, [wExId]: !prev[wExId] }))
  }

  const toggleDiet = (id) => {
    setDietDone(prev => ({ ...prev, [id]: !prev[id] }))
    addToast(dietDone[id] ? 'Meal Unmarked' : 'Meal Logged', 'Nutrition tracked!')
  }
  
  const toggleEvent = (id) => {
    const newState = !eventReg[id]
    setEventReg(prev => ({ ...prev, [id]: newState }))
    addToast(newState ? 'Registered' : 'Unregistered', newState ? 'You are registered for this event!' : 'Registration cancelled')
  }

  const handleAssignRoutine = (memberId, wplanId) => {
    setAssignRoutine({ memberId, wplanId })
    addToast('Routine Assigned', `Workout plan assigned to member #${memberId}`, 'success')
    setMemberWorkoutsMap((prev) => ({ ...prev, [memberId]: wplanId }))
    setTimeout(() => setAssignRoutine(null), 2000)
  }

  const handleAssignDiet = (memberId, dplanId) => {
    setAssignDiet({ memberId, dplanId })
    addToast('Diet Plan Assigned', `Indian diet plan assigned to member #${memberId}`, 'success')
    setMemberDietsMap((prev) => ({ ...prev, [memberId]: dplanId }))
    setTimeout(() => setAssignDiet(null), 2000)
  }

  const handleCreateWorkoutPlan = (title, goal, level) => {
    const nextId = Math.max(0, ...workoutPlans.map((p) => p.wplan_id)) + 1
    const newPlan = { wplan_id: nextId, trainer_id: 1, title, goal, Level: level, status: 'active' }
    setWorkoutPlans((prev) => [...prev, newPlan])
    setCreatePlanOpen(false)
    addToast('Workout Plan Created', `${title} added to programming`, 'success')
  }

  const handleConfirmScanMember = (memberId) => {
    const member = mock.members.find((m) => m.member_id === memberId)
    const now = new Date()
    const newRow = {
      att_id: Date.now(),
      mem_sub_id: memberId,
      visit_date: now.toISOString().slice(0, 10),
      in_time: now.toTimeString().slice(0, 5),
      out_time: null,
      status: 'checked_in',
    }
    setAttendance((prev) => [newRow, ...prev])
    setScanMemberOpen(false)
    addToast('Gate Check-In Confirmed', `${member?.full_name || 'Member #'+memberId} checked in`, 'success')
  }

  const wTotal = mock.member_workouts.length
  const wDoneCount = wTotal
    ? mock.member_workouts.filter((w) => (
      workoutDone[w.mem_work_id]
      || mock.workout_plan_exercises.filter((e) => e.wplan_id === w.wplan_id).every((e) => !!exerciseChecks[e.w_ex_id])
    )).length
    : 0
  const workoutPct = wTotal ? Math.round((wDoneCount / wTotal) * 100) : 0
  const dTotal = mock.members_diets.length
  const dDone = Object.values(dietDone).filter(Boolean).length
  const dietPct = dTotal ? Math.round((dDone / dTotal) * 100) : 0

  const waterTargetMl = 3000
  const waterPct = Math.min(100, Math.round((waterMl / waterTargetMl) * 100))
  const proteinPct = Math.min(100, mealsLogged * 20)
  const carbsPct = Math.min(100, mealsLogged * 15)
  const fatsPct = Math.min(100, mealsLogged * 10)
  const mealGoalPct = proteinPct
  const dailyTargetPct = Math.round((waterPct + mealGoalPct) / 2)
  const dailyGoalComplete = waterPct >= 100 && mealGoalPct >= 100
  const restRingRadius = 34
  const restRingCircumference = 2 * Math.PI * restRingRadius
  const restRingProgress = restPreset > 0 ? Math.min(1, Math.max(0, restSeconds / restPreset)) : 0
  const restRingOffset = restRingCircumference - restRingProgress * restRingCircumference

  // Fixed values for rings: 75% on kcal, 65% on streak
  const macroPct = 75
  const streakDisplayPct = 65

  // ================================================================
  // DYNAMIC KPI COMPUTATIONS FROM ACTUAL ARRAYS
  // ================================================================
  const activeMembers = mock.members.filter(m => m.member_status === 'active').length
  const monthlyRevenue = mock.Payment
    .filter(p => p.status === 'paid')
    .reduce((sum, p) => sum + Number(p.amount), 0)
  const todaysCheckIns = mock.Attendance.filter(a => a.visit_date === new Date().toISOString().slice(0,10)).length || mock.Attendance.length
  const equipmentWorking = mock.equipment.filter(e => e.status === 'working').length
  const equipmentHealthPct = mock.equipment.length ? Math.round((equipmentWorking / mock.equipment.length) * 100) : 0

  if (!auth) return (
    <>
      <LandingPage
        roleTab={roleTab}
        onRoleTabChange={(next) => setRoleTab(next)}
        onLogin={login}
        onOpenBmi={() => setBmiOpen(true)}
        theme={theme}
        onToggleTheme={onToggleTheme}
      />
      {bmiOpen && <BmiCalculatorModal open={bmiOpen} onClose={() => setBmiOpen(false)} theme={theme} onToggleTheme={onToggleTheme} />}
      <Toast toasts={toasts} onDismiss={dismissToast} />
    </>
  )

  const isStaff = auth === 'staff'
  const isMember = auth === 'member'
  const isTrainer = auth === 'trainer'
  const isNutritionist = auth === 'nutritionist'
  const activeRole = auth

  const StaffHeader = (
    <header className="header">
      <button className="menu-btn" onClick={() => setDrawer(true)} aria-label="Open menu"><Menu size={20} /></button>
      <div className="header-left">
        <div className="breadcrumb">Apex Athletic <ChevronRight size={14} /> {view}</div>
        <h1 className="page-title">{view === 'dashboard' ? 'Staff Dashboard' : t?.title}</h1>
      </div>
      <div className="header-right">
        <div className="search-box">
          <Search size={16} /><input placeholder="Search this module..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
          {searchQuery && (
            <button type="button" className="search-clear-btn" onClick={clearSearch} aria-label="Clear search">×</button>
          )}
        </div>
        <button className="cmd-pill" onClick={() => setCmdOpen(true)}>⌘K Quick Jump</button>
        <div className={`mode-pill mock-badge ${USE_MOCK_DATA ? 'mock' : 'live'} pulse-dot`}>
          <span className="dot pulse-ring" /> {USE_MOCK_DATA ? 'Mock Mode' : 'API Ready'}
        </div>
        <button
          type="button"
          className="theme-toggle-btn"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to Light mode' : 'Switch to Dark mode'}
        >
          {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
        </button>
        <div className="role-switch">
          <button className="btn-ghost sm" onClick={() => setAuth(isStaff ? 'member' : 'staff')}>Switch Role</button>
          <button className="btn-primary" onClick={() => setAuth(null)}>Logout</button>
        </div>
      </div>
    </header>
  )

  const MemberHeader = (
    <header className="member-header">
      <div className="member-header-left">
        <h1 className="member-page-title">Member Portal</h1>
      </div>
      <div className="member-header-right">
        <div className={`mode-pill ${USE_MOCK_DATA ? 'mock' : 'live'} pulse-dot`}>
          <span className="dot pulse-ring" /> {USE_MOCK_DATA ? 'Mock Mode' : 'API Ready'}
        </div>
        <button
          type="button"
          className="theme-toggle-btn"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to Light mode' : 'Switch to Dark mode'}
        >
          {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
        </button>
        <div className="profile-badge avatar avatar-md">{currentMember.full_name.split(' ').map(w => w[0]).join('')}</div>
        <button className="btn-primary sm" onClick={() => setAuth(null)}>Logout</button>
      </div>
    </header>
  )

  const buildCmdResults = (q) => {
    const low = q.toLowerCase()
    const items = []
    const modules = [
      { id: 'dashboard', label: 'Dashboard' }, { id: 'members', label: 'Members' },
      { id: 'trainers', label: 'Trainers' }, { id: 'equipment', label: 'Equipment' },
      { id: 'attendance', label: 'Attendance' }, { id: 'payments', label: 'Payments' }
    ]
    modules.forEach(m => { if (m.label.toLowerCase().includes(low)) items.push({ label: `Module: ${m.label}`, run: () => setView(m.id) }) })
    mock.members.forEach(m => { if ((m.full_name||'').toLowerCase().includes(low)) items.push({ label: `Member: ${m.full_name}`, run: () => setView('members') }) })
    mock.trainers.forEach(t => { if ((t.trainer_name||'').toLowerCase().includes(low)) items.push({ label: `Trainer: ${t.trainer_name}`, run: () => setView('trainers') }) })
    const acts = [
      { label: `Toggle ${theme === 'dark' ? 'Light' : 'Dark'} Theme`, run: onToggleTheme },
      { label: 'Switch Role: Member', run: () => setAuth('member') },
      { label: 'Switch Role: Staff', run: () => setAuth('staff') },
      { label: 'Switch Role: Head Trainer', run: () => setAuth('trainer') },
      { label: 'Switch Role: Club Nutritionist', run: () => setAuth('nutritionist') },
      { label: 'Sign Out', run: () => setAuth(null) },
    ]
    acts.forEach(a => { if (a.label.toLowerCase().includes(low)) items.push(a) })
    if (!q) return items.slice(0, 20)
    return items
  }

  const staffSidebar = (
    <aside className={`sidebar ${drawer ? 'open' : ''}`}>
      <div className="brand">
        <div className="brand-badge">A</div>
        <div><div className="brand-name">Apex Athletic</div><div className="brand-sub">Staff Control Center</div></div>
      </div>
      <button className="drawer-close" onClick={() => setDrawer(false)} aria-label="Close menu"><X size={18} /></button>
      {NAV.map(g => (
        <div key={g.group} className="nav-group">
          <div className="nav-label">{g.group}</div>
          {g.items.map(it => {
            const Icon = it.icon
            return (
              <button key={it.id} className={`nav-item ${view === it.id ? 'active' : ''}`} onClick={() => go(it.id)}>
                <Icon size={17} /><span>{it.label}</span>
                {view === it.id && <span className="pill-indicator" />}
              </button>
            )
          })}
        </div>
      ))}
    </aside>
  )

  const staffBody = (
    <main className="main">
      {view === 'dashboard' ? (
        <>
          <section
            className="hero-banner"
            style={{
              background: "linear-gradient(90deg, rgba(9,13,22,0.78) 0%, rgba(9,13,22,0.42) 60%, rgba(9,13,22,0.65) 100%), url('https://images.pexels.com/photos/1954524/pexels-photo-1954524.jpeg?auto=compress&cs=tinysrgb&w=1400') center/cover no-repeat",
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <div className="hero-inner">
              <div className="hero-kicker s" style={{ color: '#34D399' }}>STAFF CONTROL CENTER &bull; SEASON 2026</div>
              <h2 className="hero-title s" style={{ color: '#FFFFFF' }}>Club Operations &amp; Member Oversight</h2>
              <div className="hero-actions">
                <button className="btn-primary" onClick={() => setModal({ view: 'members' })}><Plus size={16} /> Add Member</button>
                <button className="btn-ghost" onClick={() => go('payments')}>View Payments</button>
                <button className="btn-ghost" onClick={() => setScanMemberOpen(true)}><QrCode size={16} /> Scan Member QR</button>
              </div>
            </div>
          </section>

          {showLiveSearch && (
            <section className="card glass-card border-glow live-search-panel" aria-label="Live Search Results">
              <div className="live-search-head">
                <div>
                  <h3 className="card-title">Live Search Results</h3>
                  <p className="card-sub">
                    {matchedModules.length} matching module{matchedModules.length === 1 ? '' : 's'} · {matchedRecords.length} matching record{matchedRecords.length === 1 ? '' : 's'} for &ldquo;{trimmedSearch}&rdquo;
                  </p>
                </div>
                <button type="button" className="btn-ghost sm" onClick={clearSearch}>Clear Search</button>
              </div>

              {matchedModules.length > 0 && (
                <>
                  <h4 className="live-search-subhead">Modules</h4>
                  <div className="live-search-modules">
                    {matchedModules.map(m => (
                      <button
                        key={m.id}
                        type="button"
                        className="live-search-module-btn"
                        onClick={() => go(m.id)}
                      >
                        {m.title} <ChevronRight size={14} />
                      </button>
                    ))}
                  </div>
                </>
              )}

              {matchedRecords.length > 0 && (
                <>
                  <h4 className="live-search-subhead">Records</h4>
                  <div className="live-search-records">
                    {matchedRecords.map((record, i) => (
                      <button
                        key={`${record.source.id}-${i}`}
                        type="button"
                        className="live-search-record"
                        onClick={() => goToSearchRecord(record.source.id)}
                      >
                        <span>{record.label}</span>
                        <span className="badge module-badge">{record.source.title}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {matchedModules.length === 0 && matchedRecords.length === 0 && (
                <p className="live-search-empty">No modules or records match &ldquo;{trimmedSearch}&rdquo;. Try a member name, trainer, equipment, event or payment term.</p>
              )}
            </section>
          )}

          <div className="kpi-row">
            <KPICard 
              label="Active Members" 
              value={activeMembers.toString()} 
              trend="+12.5%" 
              icon={Users} 
              color="#6366F1" 
              delay={0}
              onClick={() => go('members')} 
            />
            <KPICard 
              label="Monthly Revenue" 
              value={`₹${monthlyRevenue.toLocaleString('en-IN')}`} 
              trend="+8.2%" 
              icon={CreditCard} 
              color="#10B981" 
              delay={1}
              onClick={() => go('payments')} 
            />
            <KPICard 
              label="Today's Check-Ins" 
              value={todaysCheckIns.toString()} 
              trend="+5.1%" 
              icon={CalendarCheck} 
              color="#06B6D4" 
              delay={2}
              onClick={() => go('attendance')} 
            />
            <KPICard 
              label="Equipment Health" 
              value={`${equipmentHealthPct}%`} 
              trend="-1.2%" 
              icon={Activity} 
              color="#F59E0B" 
              delay={3}
              onClick={() => go('equipment')} 
            />
          </div>

          <div className="mid-row">
            <div className="card glass-card border-glow" style={{ animation: 'fadeUp 0.5s cubic-bezier(0.4, 0, 0.2, 1) 0.2s both' }}>
              <h3 className="card-title">Weekly Check-Ins &amp; Revenue</h3>
              <WeeklyChart />
            </div>
            <PlanDistribution />
          </div>

          <div className="mid-row staff-bottom-grid" style={{ alignItems: 'start' }}>
            <EquipmentZoneHealthDonut />
            <PeakTrafficTrainers />
          </div>

          <div className="mid-row">
            <div className="card glass-card border-glow" style={{ animation: 'fadeUp 0.5s cubic-bezier(0.4, 0, 0.2, 1) 0.5s both' }}>
              <h3 className="card-title">Trainer Schedule &amp; Events</h3>
              <ul className="timeline">
                {mock.trainer_schedule.map(s => {
                  const tr = mock.trainers.find(t => t.trainer_id === s.trainer_id)
                  return (
                    <li key={s.schedule_id} className="staff-schedule-row" style={{ animation: `fadeUp 0.3s cubic-bezier(0.4, 0, 0.2, 1) ${s.schedule_id * 0.05}s both` }}>
                      <Avatar name={tr?.trainer_name} size="sm" />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="tl-title">Coach {tr?.trainer_name} &bull; {s.floor_area}</div>
                        <div className="tl-sub">{s.shift_start.slice(0,5)} – {s.shift_end.slice(0,5)} &bull; {s.work_day}</div>
                      </div>
                      <StatusBadge value={s.status} />
                    </li>
                  )
                })}
                {mock.events.slice(0, 2).map(e => (
                  <li key={'e' + e.event_id} style={{ animation: `fadeUp 0.3s cubic-bezier(0.4, 0, 0.2, 1) ${0.5 + e.event_id * 0.05}s both` }}>
                    <Avatar name={mock.trainers.find(tr => tr.trainer_id === e.trainer_id)?.trainer_name} size="sm" />
                    <div>
                      <div className="tl-title">{e.title}</div>
                      <div className="tl-sub">{e.event_date} &bull; ₹{Number(e.fee).toLocaleString('en-IN')}</div>
                    </div>
                    <StatusBadge value={e.status} />
                  </li>
                ))}
              </ul>
            </div>
            <div className="card glass-card border-glow" style={{ animation: 'fadeUp 0.5s cubic-bezier(0.4, 0, 0.2, 1) 0.6s both' }}>
              <div className="card-header">
                <h3 className="card-title">Recent Check-Ins &amp; Latest Payments</h3>
                <div className="quick-actions">
                  <button className="btn-primary" onClick={() => setModal({ view: 'members' })}><Plus size={16} /> Add Member</button>
                  <button className="btn-primary" onClick={() => setModal({ view: 'payments' })}><Plus size={16} /> Record Payment</button>
                  <button className="btn-ghost" onClick={() => setScanMemberOpen(true)}><QrCode size={16} /> Scan Member QR</button>
                </div>
              </div>
              <div className="checkins-payments-stack" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '18px' }}>
                <div className="table-wrap">
                  <table className="mini-table">
                    <thead><tr><th>Member</th><th>Date</th><th>Status</th></tr></thead>
                    <tbody>
                      {attendance.map(a => {
                        const ms = mock.member_membership.find(m => m.mem_sub_id === a.mem_sub_id)
                        const m = mock.members.find(x => x.member_id === ms?.member_id)
                        return <tr key={a.att_id} style={{ animation: `fadeUp 0.3s cubic-bezier(0.4, 0, 0.2, 1) ${a.att_id * 0.05}s both` }}><td><Avatar name={m?.full_name} size="sm" /> {m?.full_name}</td><td>{a.visit_date}</td><td><StatusBadge value={a.status} /></td></tr>
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="table-wrap">
                  <table className="mini-table">
                    <thead><tr><th>Payment</th><th>Amount</th><th>Status</th></tr></thead>
                    <tbody>
                      {mock.Payment.map(p => (
                        <tr key={p.payment_id} style={{ animation: `fadeUp 0.3s cubic-bezier(0.4, 0, 0.2, 1) ${p.payment_id * 0.05}s both` }}><td>#{p.payment_id}</td><td>₹{Number(p.amount).toLocaleString('en-IN')}</td><td><StatusBadge value={p.status} /></td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="card glass-card border-glow" style={{ animation: 'fadeUp 0.5s cubic-bezier(0.4, 0, 0.2, 1)' }}>
          <div className="card-header">
            <div>
              <h3 className="card-title">{t.title}</h3>
              <p className="card-sub">Showing {filtered.length} of {t.data.length} records</p>
            </div>
            <div className="table-actions">
              <div className="search-box">
                <Search size={16} /><input placeholder="Search..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                {searchQuery && (
                  <button type="button" className="search-clear-btn" onClick={clearSearch} aria-label="Clear search">×</button>
                )}
              </div>
              <button className="btn-ghost sm" onClick={() => {
                const cols = t.cols
                const csv = [cols.join(','), ...filtered.map(r => cols.map(c => JSON.stringify(r[c] ?? '')).join(','))].join('\n')
                const blob = new Blob([csv], { type: 'text/csv' })
                const url = URL.createObjectURL(blob)
                const a = document.createElement('a')
                a.href = url; a.download = `${t.title}.csv`; a.click()
                URL.revokeObjectURL(url)
              }}>Export CSV</button>
              {statusCol && (
                <div className="filter-pills">
                  <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>All</button>
                  {[...new Set(t.data.map(r => r[statusCol]))].map(s => (
                    <button key={s} className={filter === s ? 'active' : ''} onClick={() => setFilter(s)}>{s}</button>
                  ))}
                </div>
              )}
              <button className="btn-primary" onClick={() => {
                setModal({ view })
                addToast('Open', `Add form opened for ${t.title}`, 'success')
              }}><Plus size={16} /> Add</button>
            </div>
          </div>
          {filtered.length === 0 ? (
            <div className="no-results-card">
              <h3>No matching records found</h3>
              <p>
                No records match {trimmedSearch ? <>&ldquo;{trimmedSearch}&rdquo;</> : 'the active filters'} in {t.title}. Try a different search term.
              </p>
              <button type="button" className="btn-primary" onClick={clearSearch}>Clear Search</button>
            </div>
          ) : (
          <div className="table-wrap">
            <table>
              <thead><tr>{t.cols.map(c => <th key={c}>{c}</th>)}<th></th></tr></thead>
              <tbody>
                {filtered.map((r, i) => (
                  <tr key={i} className="table-row" style={{ animation: `fadeUp 0.3s cubic-bezier(0.4, 0, 0.2, 1) ${i * 0.05}s both` }}>
                    {t.cols.map(c => (
                      <td key={c}>
                        {c.toLowerCase().includes('name') ? <><Avatar name={r[c]} size="sm" /> {r[c]}</> :
                         c.toLowerCase().includes('status') ? <StatusBadge value={r[c]} /> :
                         String(r[c] ?? '')}
                      </td>
                    ))}
                    <td>
                      <button className="btn-ghost sm" onClick={() => {
                        setModal({ view, row: r })
                        addToast('Edit', `Editing record in ${t.title}`, 'success')
                      }}>Edit</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}
        </div>
      )}
    </main>
  )

  const memberBody = (
    <main className="member-body">
      <section
        className="member-welcome glass-card border-glow"
        style={{
          background: "linear-gradient(90deg, rgba(9,13,22,0.78) 0%, rgba(9,13,22,0.42) 60%, rgba(9,13,22,0.65) 100%), url('https://images.pexels.com/photos/841130/pexels-photo-841130.jpeg?auto=compress&cs=tinysrgb&w=1400') center/cover no-repeat",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          flexWrap: 'wrap',
        }}
      >
        <Avatar name={currentMember.full_name} size="xl" />
        <div>
          <div className="member-greeting" style={{ color: '#FFFFFF' }}>Welcome back, {currentMember.full_name}</div>
          <div className="member-id" style={{ color: '#E2E8F0' }}>Member ID: <button style={{ background:'none',border:'none',color:'inherit',cursor:'pointer',textDecoration:'underline' }} onClick={() => setQrOpen(true)}>#{currentMember.member_id}</button> &bull; <span style={{ color: '#10B981' }}>{currentMember.member_status}</span></div>
        </div>
        <div className="progress-rings" aria-label="Progress overview" style={{ gap: '24px', alignItems: 'center', flexWrap: 'wrap' }}>
          <DualProgressRing workoutPct={workoutPct} kcalPct={macroPct} kcalTarget={1800} />
          <CircularProgress 
            progress={streakDisplayPct} 
            label="STREAK" 
            value="2 Days" 
            gradientId="streakGradient"
            gradientStops={[{ offset: 0, color: '#06B6D4' }, { offset: 100, color: '#22D3EE' }]}
          />
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button className="btn-primary pulse-dot" onClick={handleQuickCheckIn}>
            <span className="btn-pulse-ring" /><Plus size={16} /> Quick Check-In
          </button>
          <button className="btn-primary pulse-dot" onClick={() => setQrGateOpen(true)}>
            <span className="btn-pulse-ring" /><QrCode size={16} /> View QR Gate Pass
          </button>
        </div>
      </section>

      <div className="flip-card" style={{ animation: 'fadeUp 0.5s cubic-bezier(0.4, 0, 0.2, 1) 0.1s both' }}>
        <h3 className="card-title">My Membership &amp; Zone Access</h3>
        <div className="membership-detail">
          <div className="plan-info">
            <div className="plan-name">{mock.membership_plan.find(p => p.plan_id === mock.member_membership[0].plan_id)?.plan_name}</div>
            <div className="plan-dates">{mock.member_membership[0].start_date} → {mock.member_membership[0].end_date}</div>
            <div className="plan-status"><StatusBadge value={mock.member_membership[0].mem_sub_status} /></div>
          </div>
          <div className="zone-access">
            <ZoneBadge label="Strength &amp; Olympic Lifting" />
            <ZoneBadge label="Cardio &amp; Turf Lab" />
            <ZoneBadge label="25m Indoor Lap Pool" />
            <ZoneBadge label="Mind-Body Yoga Studio" />
          </div>
        </div>
      </div>

      <MemberWorkoutDietSwitcher workoutDone={workoutDone} dietDone={dietDone} onToggleWorkout={toggleWorkout} onToggleDiet={toggleDiet} onStartRestTimer={() => { setRestPreset(60); setRestSeconds(60); setRestRunning(true); setRestOpen(true); }} exerciseChecks={exerciseChecks} onToggleExercise={toggleExerciseCheck} />

      <MemberMealRecipes />

      <div className="card glass-card hydration-bar border-glow" style={{ animation: 'fadeUp 0.5s cubic-bezier(0.4, 0.2, 1) 0.25s both', gridColumn: '1 / -1' }}>
        <h3 className="card-title">Daily Hydration &amp; Macro Target</h3>
        <div className="hydration-grid">
          <div className="hydration-col hydration-gauge-col">
            <div className="hydration-ring-wrap">
              <svg className="hydration-ring-svg" viewBox="0 0 90 90" role="img" aria-label={`Hydration ${waterMl} of 3000 ml, ${waterPct} percent`}>
                <circle className="hydration-ring-bg" cx="45" cy="45" r="38" fill="none" strokeWidth="8" />
                <circle
                  className="hydration-ring-fill"
                  cx="45"
                  cy="45"
                  r="38"
                  fill="none"
                  stroke="#06B6D4"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 38}
                  strokeDashoffset={2 * Math.PI * 38 - (waterPct / 100) * (2 * Math.PI * 38)}
                  style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.34, 1.56, 0.64, 1)' }}
                />
              </svg>
              <div className="hydration-ring-center">
                <span className="hydration-ring-value">{waterPct}%</span>
                <span className="hydration-ring-sub">{waterMl} / 3000 ml</span>
              </div>
            </div>
            <p className="hydration-col-label">Hydration</p>
            <button type="button" className="btn-ghost sm spring-bounce" onClick={() => setWaterMl(w => w + 250)}><Droplets size={14} /> +250 ml Water</button>
          </div>
          <div className="hydration-col macro-col">
            {[
              { label: 'Protein', pct: proteinPct, color: '#10B981' },
              { label: 'Carbs', pct: carbsPct, color: '#6366F1' },
              { label: 'Fats', pct: fatsPct, color: '#F59E0B' },
            ].map((macro) => (
              <div key={macro.label} className="macro-bar-row">
                <div className="macro-bar-head">
                  <span style={{ color: macro.color }}>{macro.label}</span>
                  <span>{macro.pct}%</span>
                </div>
                <div className="macro-bar-track">
                  <div className="macro-bar-fill" style={{ width: `${macro.pct}%`, background: macro.color, transition: 'width 1s cubic-bezier(0.34, 1.56, 0.64, 1)' }} />
                </div>
              </div>
            ))}
            <button type="button" className="btn-ghost sm spring-bounce" onClick={() => setMealsLogged(m => m + 1)}><Utensils size={14} /> +1 Meal Logged</button>
          </div>
          <div className="hydration-col daily-target-col">
            <div className={`hydration-ring-wrap${dailyGoalComplete ? ' daily-target-complete' : ''}`}>
              <svg className="hydration-ring-svg" viewBox="0 0 90 90" role="img" aria-label={`Daily target ${dailyTargetPct} percent${dailyGoalComplete ? ', goal complete' : ''}`}>
                <circle className="hydration-ring-bg" cx="45" cy="45" r="38" fill="none" strokeWidth="8" />
                <circle
                  className="hydration-ring-fill"
                  cx="45"
                  cy="45"
                  r="38"
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 38}
                  strokeDashoffset={2 * Math.PI * 38 - (dailyTargetPct / 100) * (2 * Math.PI * 38)}
                  style={{
                    transition: 'stroke-dashoffset 1s cubic-bezier(0.34, 1.56, 0.64, 1)',
                    filter: dailyGoalComplete ? 'drop-shadow(0 0 10px rgba(16,185,129,0.85))' : undefined,
                  }}
                />
              </svg>
              <div className="hydration-ring-center">
                <span className="hydration-ring-value">{dailyTargetPct}%</span>
                <span className="hydration-ring-sub">Daily Target</span>
              </div>
            </div>
            <p className="hydration-col-label">{dailyGoalComplete ? 'Goal Complete ✓' : 'Hydration + Meals'}</p>
          </div>
        </div>
      </div>

      <div className="card glass-card attendance-card border-glow" style={{ animation: 'fadeUp 0.5s cubic-bezier(0.4, 0, 0.2, 1) 0.3s both', gridColumn: '1 / -1' }}>
        <h3 className="card-title">My Attendance</h3>
        <div className="att-streak">Current Streak: <span className="streak-num">{attendance.length} days</span></div>
        <table className="mini-table">
          <thead><tr><th>Date</th><th>In</th><th>Out</th><th>Status</th></tr></thead>
          <tbody>
            {attendance.map(a => (
              <tr key={a.att_id}><td>{a.visit_date}</td><td>{a.in_time}</td><td>{a.out_time ?? '—'}</td><td><StatusBadge value={a.status} /></td></tr>
            ))}
          </tbody>
        </table>
      </div>

      {restOpen && (
        <div className={`rest-pill glass-card${restSeconds === 0 ? ' rest-pill-done' : ''}`}>
          <button type="button" className="rest-close" aria-label="Close rest timer" onClick={() => { setRestOpen(false); setRestRunning(false); }}>&times;</button>
          <div className="rest-ring-wrap">
            <svg className="rest-ring-svg" viewBox="0 0 80 80" role="img" aria-label={`Rest timer ${Math.floor(restSeconds / 60)}:${String(restSeconds % 60).padStart(2, '0')}`}>
              <circle className="rest-ring-bg" cx="40" cy="40" r={restRingRadius} fill="none" strokeWidth="7" />
              <circle
                className="rest-ring-fill"
                cx="40"
                cy="40"
                r={restRingRadius}
                fill="none"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={restRingCircumference}
                strokeDashoffset={restRingOffset}
                style={{ transition: 'stroke-dashoffset 1s linear' }}
              />
            </svg>
            <div className="rest-time" style={{ fontVariantNumeric: 'tabular-nums' }}>{String(Math.floor(restSeconds / 60)).padStart(2, '0')}:{String(restSeconds % 60).padStart(2, '0')}</div>
          </div>
          {restSeconds === 0 && <div className="rest-done-label">Done!</div>}
          <div className="rest-presets">
            {[60, 90, 120].map(p => (
              <button key={p} type="button" className={`rest-preset-pill${restPreset === p ? ' rest-preset-active' : ''}`} aria-pressed={restPreset === p} onClick={() => { setRestPreset(p); setRestSeconds(p); setRestRunning(false); }}>{p}s</button>
            ))}
          </div>
          <div className="rest-controls">
            <button type="button" className="btn-primary sm" onClick={() => { if (restSeconds === 0) setRestSeconds(restPreset); setRestRunning(r => !r); }}>{restRunning ? 'Pause' : 'Start'}</button>
            <button type="button" className="btn-ghost sm" onClick={() => { setRestSeconds(restPreset); setRestRunning(false); }}>Reset</button>
          </div>
        </div>
      )}
      <div className="card glass-card events-payments-card border-glow" style={{ animation: 'fadeUp 0.5s cubic-bezier(0.4, 0, 0.2, 1) 0.4s both', gridColumn: '1 / -1' }}>
        <h3 className="card-title">Events &amp; Payments</h3>
        <div className="event-pay-list">
          <MemberActivities joinedEvents={eventReg} onToggleEvent={toggleEvent} />
          <div className="ep-section">
            <div className="ep-title">Invoice History</div>
            <div className="table-wrap">
              <table className="invoice-history-table">
                <thead>
                  <tr>
                    <th>Invoice ID</th>
                    <th>Payment Mode</th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {mock.Payment.map((p) => (
                    <tr key={p.payment_id}>
                      <td>#{p.payment_id}</td>
                      <td>{p.pay_mode}</td>
                      <td>{new Date(p.pay_date).toLocaleDateString('en-US')}</td>
                      <td>₹{Number(p.amount).toLocaleString('en-IN')}</td>
                      <td>{String(p.status).toLowerCase() === 'paid' ? <span className="invoice-paid-pill">✓ PAID</span> : <StatusBadge value={p.status} />}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </main>
  )

  return (
    <div className="app">
      {isStaff && (
        <>
          {drawer && <div className="overlay" onClick={() => setDrawer(false)} />}
          {staffSidebar}
          <div className="main-wrap dashboard-container">{StaffHeader}{staffBody}</div>
        </>
      )}
       {isMember && (
         <div className="app-wrap member-dashboard dashboard-container">{MemberHeader}{memberBody}</div>
       )}
       {(isTrainer || isNutritionist) && (
         <div className="app-wrap">
           {drawer && <div className="overlay" onClick={() => setDrawer(false)} />}
           {isTrainer ? (
             <RoleSidebar role="trainer" activeId={trainerView} onSelect={setTrainerView} onLogout={() => setAuth(null)} onCloseDrawer={() => setDrawer(false)} />
           ) : (
             <RoleSidebar role="nutritionist" activeId={nutritionistView} onSelect={setNutritionistView} onLogout={() => setAuth(null)} onCloseDrawer={() => setDrawer(false)} />
           )}
            <div className="main-wrap dashboard-container">
               {isTrainer ? <TrainerHeader onLogout={() => setAuth(null)} /> : <NutritionistHeader onLogout={() => setAuth(null)} />}
             <main className="main">
 {isTrainer ? (
  <TrainerBody
    view={trainerView}
    assignRoutine={assignRoutine}
    setAssignRoutine={setAssignRoutine}
    handleAssignRoutine={handleAssignRoutine}
    memberWorkoutsMap={memberWorkoutsMap}
    workoutPlans={workoutPlans}
    setRoutineModal={setRoutineModal}
    setCreatePlanOpen={setCreatePlanOpen}
    setFloorInspectOpen={setFloorInspectOpen}
  />
) : (
  <NutritionistBody
    view={nutritionistView}
    assignDiet={assignDiet}
    setAssignDiet={setAssignDiet}
    handleAssignDiet={handleAssignDiet}
    memberDietsMap={memberDietsMap}
    setDietPlanModal={setDietPlanModal}
    setCreatePlanOpen={setCreatePlanOpen}
  />
)}
             </main>
           </div>
         </div>
       )}
      {modal && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{modal.row ? 'Edit' : 'Add'} {TABLES[modal.view]?.title}</h2>
              <p className="modal-sub">Columns mirror DB schema · Mock mode: {USE_MOCK_DATA ? 'ON' : 'OFF'}</p>
            </div>
            <div className="modal-fields">
              {(TABLES[modal.view]?.cols || []).map((c, idx) => (
                <label key={c} className={idx >= 6 ? 'full-width' : ''}>
                  {c}<input defaultValue={modal.row?.[c] ?? ''} />
                </label>
              ))}
            </div>
            <div className="modal-actions">
              <button className="btn-ghost" onClick={() => {
                setModal(null)
                addToast('Cancelled', `Cancelled ${modal.row ? 'edit' : 'add'} for ${TABLES[modal.view]?.title}`, 'success')
              }}>Cancel</button>
              <button className="btn-primary" onClick={() => {
                setModal(null)
                addToast('Saved', `Saved record in ${TABLES[modal.view]?.title}`, 'success')
              }}>Save</button>
            </div>
          </div>
        </div>
      )}
       {bmiOpen && <BmiCalculatorModal open={bmiOpen} onClose={() => setBmiOpen(false)} theme={theme} onToggleTheme={onToggleTheme} />}
       {isStaff && cmdOpen && (
         <div className="cmd-backdrop" onClick={() => setCmdOpen(false)}>
           <div className="cmd-palette" onClick={e => e.stopPropagation()}>
             <input className="cmd-input" autoFocus value={cmdQuery} onChange={e => { setCmdQuery(e.target.value); setCmdActive(0) }} placeholder="Quick jump..." onKeyDown={e => {
               const results = buildCmdResults(cmdQuery)
               if (e.key === 'ArrowDown') { e.preventDefault(); setCmdActive(i => Math.min(i+1, results.length-1)) }
               if (e.key === 'ArrowUp') { e.preventDefault(); setCmdActive(i => Math.max(i-1, 0)) }
               if (e.key === 'Enter') { e.preventDefault(); const r = results[cmdActive]; if (r) { r.run(); setCmdOpen(false); setCmdQuery('') } }
             }} />
             <div className="cmd-results">
               {buildCmdResults(cmdQuery).map((r, i) => (
                 <button key={i} className={`cmd-item ${i === cmdActive ? 'active' : ''}`} onClick={() => { r.run(); setCmdOpen(false); setCmdQuery('') }}>{r.label}</button>
               ))}
             </div>
           </div>
         </div>
       )}
        {qrOpen && (
         <div className="modal-backdrop" onClick={() => setQrOpen(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 320, textAlign: 'center' }}>
            <h2>QR Entry Pass</h2>
            <div style={{ margin: '12px auto', width: 160, height: 160, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#000', fontWeight: 700 }}>QR</div>
            <div style={{ marginTop: 8 }}>{currentMember.full_name}</div>
            <div style={{ marginTop: 4, fontSize: 12 }}>{new Date().toLocaleTimeString()}</div>
            <div style={{ marginTop: 8, display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
              <span className="badge">Strength</span><span className="badge">Cardio</span><span className="badge">Pool</span><span className="badge">Yoga</span>
            </div>
            <div className="modal-actions" style={{ marginTop: 16 }}>
              <button className="btn-primary" onClick={() => setQrOpen(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
       {qrGateOpen && (
        <div className="modal-backdrop" onClick={() => setQrGateOpen(false)}>
          <div className="modal qr-gate-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>View QR Gate Pass</h2>
              <button type="button" className="modal-close" onClick={() => setQrGateOpen(false)} aria-label="Close">&times;</button>
            </div>
            <div className="qr-gate-body">
              <div className="qr-gate-info">
                <div className="qr-gate-row"><span>Member Name</span><strong>{currentMember.full_name}</strong></div>
                <div className="qr-gate-row"><span>Member ID</span><strong>#{currentMember.member_id}</strong></div>
                <div className="qr-gate-row"><span>Active Membership Tier</span><strong>{mock.membership_plan.find((p) => p.plan_id === mock.member_membership[0].plan_id)?.plan_name} • Active</strong></div>
                <div className="qr-gate-row"><span>Club Hours</span><strong>05:30 AM – 11:30 PM</strong></div>
                <div className="qr-floor-badge">4 Floors · Capacity 32</div>
              </div>
              <div className="qr-pass-card">
                <QrPassSvg />
                <div className="qr-scanline" />
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn-primary" onClick={() => setQrGateOpen(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
        {routineModal && (
          <div className="modal-backdrop" onClick={() => setRoutineModal(null)}>
            <div className="modal routine-exercises-modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>View Routine Exercises</h2>
                <button type="button" className="modal-close" onClick={() => setRoutineModal(null)} aria-label="Close">&times;</button>
              </div>
              <div className="modal-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                  <div>
                    <div className="modal-sub" style={{ textTransform: 'uppercase', fontSize: '0.65rem', letterSpacing: '0.08em', marginBottom: '4px' }}>Assigned to {routineModal.member.full_name}</div>
                    <h3 style={{ margin: 0, fontSize: '1.25rem' }}>{routineModal.plan.title}</h3>
                    <p style={{ margin: '4px 0 0', fontSize: '0.85rem' }}>{routineModal.plan.goal} &bull; {routineModal.plan.Level}</p>
                  </div>
                  <span className="badge" style={{ background: 'rgba(99,102,241,0.15)', color: '#6366F1', border: '1px solid rgba(99,102,241,0.3)' }}>{routineModal.plan.status}</span>
                </div>
                <div className="routine-exercise-list">
                  {mock.workout_plan_exercises.filter((ex) => ex.wplan_id === routineModal.plan.wplan_id).map((ex) => {
                    const { sets, reps } = parseSetsReps(ex.sets_reps)
                    return (
                      <div key={ex.w_ex_id} className="routine-exercise-row">
                        <div className="routine-exercise-name">{ex.exercise_name}</div>
                        <div className="routine-exercise-muscle">{ROUTINE_MUSCLE_GROUPS[ex.exercise_name] || 'Full Body'}</div>
                        <div className="routine-exercise-meta">{sets} &times; {reps}</div>
                        <div className="routine-exercise-rest">Rest {routineRestLabel(ex.sets_reps)}</div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
        {dietPlanModal && (
          <div className="modal-backdrop" onClick={() => setDietPlanModal(null)}>
            <div className="modal diet-breakdown-modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Diet Plan Breakdown</h2>
                <button type="button" className="modal-close" onClick={() => setDietPlanModal(null)} aria-label="Close">&times;</button>
              </div>
              <div className="modal-body">
                <img
                  src={DIET_PLAN_IMAGES[dietPlanModal.dplan_id] || DIET_PLAN_IMAGES[1]}
                  alt={`${dietPlanModal.plan_name} meal`}
                  className="diet-plan-modal-img"
                  style={{ width: '100%', height: '160px', objectFit: 'cover', borderRadius: 'var(--radius-md)', display: 'block', background: 'var(--bg-elevated)', marginBottom: '1rem' }}
                  onError={(e) => { e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="800" height="160"%3E%3Crect width="100%25" height="100%25" fill="%23131A2A"/%3E%3C/svg%3E' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                  <div>
                    <div className="modal-sub" style={{ textTransform: 'uppercase', fontSize: '0.65rem', letterSpacing: '0.08em', marginBottom: '4px' }}>Indian Diet Plan</div>
                    <h3 style={{ margin: 0, fontSize: '1.25rem' }}>{dietPlanModal.plan_name}</h3>
                    <p style={{ margin: '4px 0 0', fontSize: '0.85rem' }}>{dietPlanModal.calories} kcal daily target &bull; {dietPlanModal.protein}g protein</p>
                  </div>
                  <span className="badge" style={{ background: 'rgba(16,185,129,0.15)', color: '#10B981', border: '1px solid rgba(16,185,129,0.3)' }}>{dietPlanModal.status}</span>
                </div>
                {(() => {
                  const proteinG = Number(dietPlanModal.protein) || 0
                  const proteinKcal = proteinG * 4
                  const remaining = Math.max(0, Number(dietPlanModal.calories) - proteinKcal)
                  const carbsG = Math.round((remaining * 0.5) / 4)
                  const fatsG = Math.round((remaining * 0.5) / 9)
                  return (
                    <div className="diet-breakdown-macros">
                      <div className="diet-breakdown-macro">
                        <div className="value">{proteinG}g</div>
                        <div className="label">Protein</div>
                      </div>
                      <div className="diet-breakdown-macro">
                        <div className="value">{carbsG}g</div>
                        <div className="label">Carbs</div>
                      </div>
                      <div className="diet-breakdown-macro">
                        <div className="value">{fatsG}g</div>
                        <div className="label">Fats</div>
                      </div>
                    </div>
                  )
                })()}
                <div style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--fg-muted)', marginBottom: '8px' }}>Sample Indian Meals</div>
                <div className="diet-breakdown-meals">
                  {mock.dietplan_meals.filter((m) => m.dplan_id === dietPlanModal.dplan_id).map((m) => (
                    <div key={m.meal_id} className="diet-breakdown-meal">
                      <div className="meal-type">{m.meal_type}</div>
                      <div className="food-item">{m.food_item}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
        {createPlanOpen && (
          <div className="modal-backdrop" onClick={() => setCreatePlanOpen(false)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Create Workout Plan</h2>
                <button type="button" className="modal-close" onClick={() => setCreatePlanOpen(false)} aria-label="Close">&times;</button>
              </div>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--fg-muted)' }}>Plan Title</label>
                  <input className="input" defaultValue='Beginner Full Body Strength' />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--fg-muted)' }}>Goal</label>
                    <select className="input" defaultValue='Weight Loss'>
                      <option>Weight Loss</option>
                      <option>Muscle Gain</option>
                      <option>Fat Loss</option>
                      <option>Flexibility</option>
                      <option>Endurance</option>
                      <option>Strength</option>
                      <option>Recovery</option>
                      <option>Core</option>
                    </select>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--fg-muted)' }}>Level</label>
                    <select className="input" defaultValue='Beginner'>
                      <option>Beginner</option>
                      <option>Intermediate</option>
                      <option>Advanced</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-actions">
                <button className="btn-ghost" onClick={() => setCreatePlanOpen(false)}>Cancel</button>
                <button className="btn-primary" onClick={() => {
                  const el = document.querySelector('.modal input')
                  const sel = document.querySelectorAll('.modal select')
                  handleCreateWorkoutPlan(el?.value || 'New Plan', sel[0]?.value || 'Weight Loss', sel[1]?.value || 'Beginner')
                }}>Create Plan</button>
              </div>
            </div>
          </div>
        )}
        {floorInspectOpen && (
          <div className="modal-backdrop" onClick={() => setFloorInspectOpen(false)}>
            <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 700 }}>
              <div className="modal-header">
                <h2>Inspect Floor Capacity</h2>
                <button type="button" className="modal-close" onClick={() => setFloorInspectOpen(false)} aria-label="Close">&times;</button>
              </div>
              <div className="modal-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
                {FLOOR_ZONES.map((zone) => {
                  const pct = Math.round((zone.occupied / zone.capacity) * 100)
                  return (
                    <div key={zone.name} style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '12px', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', background: 'var(--bg-elevated)' }}>
                      <div style={{ fontWeight: 700, color: 'var(--fg-primary)' }}>{zone.name}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--fg-muted)' }}>{zone.occupied} / {zone.capacity} occupied</div>
                      <div style={{ height: '8px', background: 'rgba(148,163,184,0.1)', borderRadius: '999px', overflow: 'hidden', border: '1px solid rgba(148,163,184,0.08)' }}>
                        <div style={{ height: '100%', width: `${pct}%`, background: zone.color, borderRadius: '999px' }} />
                      </div>
                      <div style={{ fontSize: '0.7rem', fontWeight: 700, color: zone.color }}>{pct}%</div>
                    </div>
                  )
                })}
              </div>
              <div className="modal-actions">
                <button className="btn-ghost" onClick={() => setFloorInspectOpen(false)}>Close</button>
              </div>
            </div>
          </div>
        )}
        {scanMemberOpen && (
          <div className="modal-backdrop" onClick={() => setScanMemberOpen(false)}>
            <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 560, maxHeight: '85vh', overflow: 'auto' }}>
              <div className="modal-header">
                <h2>Scan Member QR</h2>
                <button type="button" className="modal-close" onClick={() => setScanMemberOpen(false)} aria-label="Close">&times;</button>
              </div>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--fg-muted)' }}>Select Member</label>
                  <select
                    id="scan-member-select"
                    className="input"
                    value={String(scanMemberPreview.member_id)}
                    onChange={e => setScanMemberPreview(mock.members.find((m) => m.member_id === Number(e.target.value)))}
                  >
                    {mock.members.map((m) => (
                      <option key={m.member_id} value={m.member_id}>#{m.member_id} &bull; {m.full_name}</option>
                    ))}
                  </select>
                </div>
                {(() => {
                  const ms = mock.member_membership.find((m) => m.member_id === scanMemberPreview.member_id)
                  const plan = ms ? mock.membership_plan.find((p) => p.plan_id === ms.plan_id) : null
                  return (
                    <div id="scan-member-info" style={{ padding: '12px', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', background: 'var(--bg-elevated)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div style={{ fontWeight: 700, color: 'var(--fg-primary)' }} id="scan-member-name">{scanMemberPreview.full_name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--fg-secondary)' }} id="scan-member-plan">Active Plan: {plan?.plan_name || 'None'}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--fg-secondary)' }} id="scan-member-status">Membership: {scanMemberPreview.member_status} &bull; QR Pass: Valid</div>
                    </div>
                  )
                })()}
              </div>
              <div className="modal-actions">
                <button className="btn-ghost" onClick={() => setScanMemberOpen(false)}>Cancel</button>
                <button className="btn-primary" onClick={() => handleConfirmScanMember(scanMemberPreview.member_id)}>Confirm Gate Check-In</button>
              </div>
            </div>
          </div>
        )}
       {(isStaff || isMember || isTrainer || isNutritionist) && <Toast toasts={toasts} onDismiss={dismissToast} />}
    </div>
  )
}


