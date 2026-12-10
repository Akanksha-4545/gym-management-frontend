import { useState, useCallback, useEffect } from 'react'
import BmiCalculatorModal from './components/BmiCalculatorModal.jsx'
import LandingPage from './components/LandingPage.jsx'
import { USE_MOCK_DATA } from './services/api.js'
import * as mock from './data/mockData.js'
import {
  LayoutDashboard, Users, Dumbbell, ClipboardList, Salad, CalendarCheck,
  Wrench, Calendar, CreditCard, Search, Menu, X, ChevronRight, Activity,
  CheckCircle2, Plus, Timer, Target, Droplets, Zap, Leaf, Dumbbell as DumbbellIcon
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
  inactive: '#94A3B8', expired: '#EF4444', checked_in: '#06B6D4', checked_out: '#94A3B8' 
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
   SVG Circular Progress Ring Component - FIXED ALIGNMENT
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
          color: 'var(--fg-primary)',
          lineHeight: 1.1,
          whiteSpace: 'nowrap'
        }}>{value}</div>
        <div className="progress-ring-title" style={{
          fontFamily: "'Space Grotesk', sans-serif",
          fontSize: '0.65rem',
          fontWeight: 600,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          color: 'var(--fg-muted)',
          marginTop: '0.15rem'
        }}>{label}</div>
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
   ========================================================================== */
function WeeklyChart() {
  const data = [
    { day: 'Mon', checkins: 42, revenue: 18500 },
    { day: 'Tue', checkins: 38, revenue: 16200 },
    { day: 'Wed', checkins: 55, revenue: 22100 },
    { day: 'Thu', checkins: 48, revenue: 19800 },
    { day: 'Fri', checkins: 67, revenue: 28400 },
    { day: 'Sat', checkins: 89, revenue: 35600 },
    { day: 'Sun', checkins: 34, revenue: 14200 },
  ]
  
  const maxCheckins = Math.max(...data.map(d => d.checkins))
  const maxRevenue = Math.max(...data.map(d => d.revenue))
  const chartHeight = 220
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
        
        {/* Grid lines - horizontal */}
        <g className="chart-grid">
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
            <line 
              key={i}
              x1={startX} 
              y1={40 + chartHeight * ratio} 
              x2={svgWidth - 20} 
              y2={40 + chartHeight * ratio} 
              stroke="rgba(148, 163, 184, 0.06)"
            />
          ))}
        </g>
        
        {/* Y-axis labels - Check-ins (left) - FIXED: 0 at bottom, max at top */}
        <g className="chart-axis">
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
            <text 
              key={i}
              x={32} 
              y={40 + chartHeight * ratio + 4}
              textAnchor="end"
              fontFamily="'Space Grotesk', sans-serif"
              fontSize="10"
              fill="#64748B"
            >
              {Math.round(maxCheckins * ratio)}
            </text>
          ))}
        </g>
        
        {/* Y-axis labels - Revenue (right) - FIXED: 0 at bottom, max at top with proper padding */}
        <g className="chart-axis">
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
            <text 
              key={`r${i}`}
              x={svgWidth - 10} 
              y={40 + chartHeight * ratio + 4}
              textAnchor="end"
              fontFamily="'Space Grotesk', sans-serif"
              fontSize="10"
              fill="#64748B"
            >
              ₹{(maxRevenue * ratio / 1000).toFixed(0)}k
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
                {/* Check-ins bar - WIDENED SPACING */}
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
                {/* Revenue bar - WIDENED SPACING */}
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
        {hoveredIndex !== null && (
          <g>
            <rect
              x={startX + hoveredIndex * (barWidth + gap) - 8}
              y={20}
              width={barWidth + gap + 16}
              height={80}
              rx={8}
              fill="rgba(19, 26, 42, 0.92)"
              stroke="rgba(99, 102, 241, 0.3)"
              strokeWidth="1"
              filter="url(#barGlow)"
            />
            <text
              x={startX + hoveredIndex * (barWidth + gap) + (barWidth + gap) / 2}
              y={42}
              textAnchor="middle"
              fontFamily="'Space Grotesk', sans-serif"
              fontSize="11"
              fontWeight={700}
              fill="#6366F1"
            >
              {data[hoveredIndex].day}
            </text>
            <text
              x={startX + hoveredIndex * (barWidth + gap) + (barWidth + gap) / 2}
              y={60}
              textAnchor="middle"
              fontFamily="'Plus Jakarta Sans', sans-serif"
              fontSize="10"
              fill="#F8FAFC"
            >
              {data[hoveredIndex].checkins} Check-ins
            </text>
            <text
              x={startX + hoveredIndex * (barWidth + gap) + (barWidth + gap) / 2}
              y={76}
              textAnchor="middle"
              fontFamily="'Plus Jakarta Sans', sans-serif"
              fontSize="10"
              fill="#34D399"
            >
              ₹{data[hoveredIndex].revenue.toLocaleString('en-IN')}
            </text>
          </g>
        )}
        
        {/* Legend */}
        <g>
          <rect x={20} y={8} width={12} height={12} rx={3} fill="url(#chartWorkoutGradient)" />
          <text x={38} y={18} fontFamily="'Space Grotesk', sans-serif" fontSize="11" fill="#94A3B8">Check-ins</text>
          <rect x={150} y={8} width={12} height={12} rx={3} fill="url(#chartRevenueGradient)" />
          <text x={168} y={18} fontFamily="'Space Grotesk', sans-serif" fontSize="11" fill="#94A3B8">Revenue</text>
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
          <Icon size={20} color="#090D16" />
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
                borderColor: activeZone === z.id ? 'transparent' : 'rgba(148, 163, 184, 0.14)',
                color: activeZone === z.id ? '#fff' : '#94A3B8',
                background: activeZone === z.id 
                  ? `linear-gradient(135deg, ${z.color}, ${z.color}CC)` 
                  : '#0F141C'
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
   Staff Dashboard Hero Strip with Gym Photography
   ========================================================================== */
function StaffHeroStrip() {
  return (
    <div className="staff-hero-strip">
      <img 
        src="https://images.pexels.com/photos/1552242/pexels-photo-1552242.jpeg?auto=compress&cs=tinysrgb&w=1600" 
        alt="Gym club" 
        className="staff-hero-image"
        loading="eager"
      onError={(e)=>{e.currentTarget.src='data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect width="100%25" height="100%25" fill="%23131A2A"/%3E%3C/svg%3E'}}
      />
      <div className="staff-hero-overlay">
        <div className="staff-hero-gradient"></div>
      </div>
    </div>
  )
}

/* ==========================================================================
   KPI Card with Animated Count-Up
   ========================================================================== */
function KPICard({ label, value, trend, icon: Icon, color, delay = 0, onClick }) {
  const numericValue = parseInt(value.replace(/[^0-9]/g, '')) || 0
  const animatedValue = useCountUp(numericValue, 1200, delay * 100)
  const displayValue = value.includes(',') ? animatedValue.toLocaleString('en-IN') : 
                       value.includes('₹') ? `₹${animatedValue.toLocaleString('en-IN')}` :
                       value.includes('%') ? `${animatedValue}%` : animatedValue
  
  return (
    <div className="kpi-card glass-card border-glow" onClick={onClick} style={{ animationDelay: `${delay * 100}ms` }}>
      <div className="kpi-icon" style={{ background: `${color}20`, color: color }}><Icon size={22} /></div>
      <div className="kpi-body">
        <div className="kpi-label">{label}</div>
        <div className="kpi-value count-up" style={{ 
          animation: `countUpSpring 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) ${delay * 100}ms both`,
          transformOrigin: 'center'
        }}>{displayValue}</div>
        <div className="trend-pill">{trend}</div>
      </div>
    </div>
  )
}

/* ==========================================================================
   Plan Distribution Bars with Animation
   ========================================================================== */
function PlanDistribution() {
  const plans = [
    { name: 'Gold', pct: 45, color: '#F59E0B', delay: 0 },
    { name: 'Platinum', pct: 35, color: '#94A3B8', delay: 1 },
    { name: 'Emerald', pct: 20, color: '#06B6D4', delay: 2 },
  ]
  
  return (
    <div className="card glass-card border-glow">
      <h3 className="card-title">Membership Plan Distribution</h3>
      {plans.map((p) => (
        <div key={p.name} className="plan-row" style={{ '--delay': p.delay }}>
          <div className="plan-meta"><span>{p.name}</span><span>{p.pct}%</span></div>
          <div className="bar-track">
            <div 
              className="bar-fill" 
              style={{ 
                width: '0%', 
                background: p.color,
                animation: `barGrow 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) ${p.delay * 100}ms forwards`,
                animationTimingFunction: 'cubic-bezier(0.34, 1.56, 0.64, 1)'
              }} 
            />
          </div>
        </div>
      ))}
    </div>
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
  const [searchQuery, setSearchQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [modal, setModal] = useState(null)
  const [drawer, setDrawer] = useState(false)
  const [zoneFilter, setZoneFilter] = useState('all')
  const [toasts, setToasts] = useState([])
  const [attendance, setAttendance] = useState(mock.Attendance)
  const [workoutDone, setWorkoutDone] = useState({})
  const [dietDone, setDietDone] = useState({})
  const [eventReg, setEventReg] = useState({})
  const [exploreZone, setExploreZone] = useState('all')

  const [bmiOpen, setBmiOpen] = useState(false)
  const [qrOpen, setQrOpen] = useState(false)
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
  const login = (role) => { setAuth(role); setView('dashboard'); setDrawer(false) }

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
    addToast('Checked In', 'Welcome to All-Access Pro!', 'success')
  }

  const toggleWorkout = (id) => {
    setWorkoutDone(prev => ({ ...prev, [id]: !prev[id] }))
    addToast(workoutDone[id] ? 'Workout Unmarked' : 'Workout Completed', 'Keep up the great work!')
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

  const wTotal = mock.member_workouts.length
  const wDone = Object.values(workoutDone).filter(Boolean).length
  const workoutPct = wTotal ? Math.round((wDone / wTotal) * 100) : 0
  const dTotal = mock.members_diets.length
  const dDone = Object.values(dietDone).filter(Boolean).length
  const dietPct = dTotal ? Math.round((dDone / dTotal) * 100) : 0

  // Fixed values for rings: 75% on kcal, 65% on streak
  const macroPct = 75
  const streakDisplayPct = 65

  if (!auth) return (
    <>
      <LandingPage
        roleTab={roleTab}
        onRoleTabChange={setRoleTab}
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

  const StaffHeader = (
    <header className="header">
      <button className="menu-btn" onClick={() => setDrawer(true)} aria-label="Open menu"><Menu size={20} /></button>
      <div className="header-left">
        <div className="breadcrumb">All-Access Pro <ChevronRight size={14} /> {view}</div>
        <h1 className="page-title">{view === 'dashboard' ? 'Staff Dashboard' : t?.title}</h1>
      </div>
      <div className="header-right">
        <div className="search-box">
          <Search size={16} /><input placeholder="Search this module..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
          {searchQuery && (
            <button type="button" className="search-clear-btn" onClick={clearSearch} aria-label="Clear search">×</button>
          )}
        </div>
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

  const staffSidebar = (
    <aside className={`sidebar ${drawer ? 'open' : ''}`}>
      <div className="brand">
        <div className="brand-badge">A</div>
        <div><div className="brand-name">All-Access Pro</div><div className="brand-sub">Staff Control Center</div></div>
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
          {/* Staff Hero Strip with Gym Photography */}
          <StaffHeroStrip />
          
          <section className="hero-banner">
            <div className="hero-inner">
              <div className="hero-kicker s">STAFF CONTROL CENTER &bull; SEASON 2026</div>
              <h2 className="hero-title s">Club Operations &amp; Member Oversight</h2>
              <div className="hero-actions">
                <button className="btn-primary" onClick={() => setModal({ view: 'members' })}><Plus size={16} /> Add Member</button>
                <button className="btn-ghost" onClick={() => go('payments')}>View Payments</button>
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
              value="1,248" 
              trend="+12.5%" 
              icon={Users} 
              color="#6366F1" 
              delay={0}
              onClick={() => go('members')} 
            />
            <KPICard 
              label="Monthly Revenue" 
              value="₹4,82,000" 
              trend="+8.2%" 
              icon={CreditCard} 
              color="#10B981" 
              delay={1}
              onClick={() => go('payments')} 
            />
            <KPICard 
              label="Today's Check-Ins" 
              value="184" 
              trend="+5.1%" 
              icon={CalendarCheck} 
              color="#06B6D4" 
              delay={2}
              onClick={() => go('attendance')} 
            />
            <KPICard 
              label="Equipment Health" 
              value="96%" 
              trend="-1.2%" 
              icon={Activity} 
              color="#F59E0B" 
              delay={3}
              onClick={() => go('equipment')} 
            />
          </div>

          <div className="mid-row">
            <div className="card glass-card border-glow">
              <h3 className="card-title">Weekly Check-Ins &amp; Revenue</h3>
              <WeeklyChart />
            </div>
            <PlanDistribution />
          </div>

          <div className="mid-row">
            <div className="card glass-card border-glow">
              <h3 className="card-title">Trainer Schedule &amp; Events</h3>
              <ul className="timeline">
                {mock.trainer_schedule.map(s => (
                  <li key={s.schedule_id}>
                    <Avatar name={mock.trainers.find(tr => tr.trainer_id === s.trainer_id)?.trainer_name} size="sm" />
                    <div>
                      <div className="tl-title">{s.floor_area}</div>
                      <div className="tl-sub">{s.shift_start.slice(0,5)} – {s.shift_end.slice(0,5)} &bull; {s.work_day}</div>
                    </div>
                    <StatusBadge value={s.status} />
                  </li>
                ))}
                {mock.events.slice(0, 2).map(e => (
                  <li key={'e' + e.event_id}>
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
            <div className="card glass-card border-glow">
              <div className="card-header">
                <h3 className="card-title">Recent Check-Ins &amp; Latest Payments</h3>
                <div className="quick-actions">
                  <button className="btn-primary" onClick={() => setModal({ view: 'members' })}><Plus size={16} /> Add Member</button>
                  <button className="btn-primary" onClick={() => setModal({ view: 'payments' })}><Plus size={16} /> Record Payment</button>
                </div>
              </div>
              <div className="split-tables">
                <div className="table-wrap">
                  <table className="mini-table">
                    <thead><tr><th>Member</th><th>Date</th><th>Status</th></tr></thead>
                    <tbody>
                      {mock.Attendance.map(a => {
                        const ms = mock.member_membership.find(m => m.mem_sub_id === a.mem_sub_id)
                        const m = mock.members.find(x => x.member_id === ms?.member_id)
                        return <tr key={a.att_id}><td><Avatar name={m?.full_name} size="sm" /> {m?.full_name}</td><td>{a.visit_date}</td><td><StatusBadge value={a.status} /></td></tr>
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="table-wrap">
                  <table className="mini-table">
                    <thead><tr><th>Payment</th><th>Amount</th><th>Status</th></tr></thead>
                    <tbody>
                      {mock.Payment.map(p => (
                        <tr key={p.payment_id}><td>#{p.payment_id}</td><td>₹{Number(p.amount).toLocaleString('en-IN')}</td><td><StatusBadge value={p.status} /></td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="card glass-card border-glow">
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
                  <tr key={i} className="table-row">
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
      <section className="member-welcome glass-card border-glow">
        <Avatar name={currentMember.full_name} size="xl" />
        <div>
          <div className="member-greeting">Welcome back, {currentMember.full_name}</div>
          <div className="member-id">Member ID: <button style={{ background:'none',border:'none',color:'inherit',cursor:'pointer',textDecoration:'underline' }} onClick={() => setQrOpen(true)}>#{currentMember.member_id}</button> &bull; <span style={{ color: '#10B981' }}>{currentMember.member_status}</span></div>
        </div>
        <div className="progress-rings" aria-label="Progress overview" style={{ gap: '24px' }}>
          <CircularProgress 
            progress={workoutPct} 
            label="WORKOUT" 
            value={`${workoutPct}%`} 
            gradientId="workoutGradient"
            gradientStops={[{ offset: 0, color: '#6366F1' }, { offset: 100, color: '#8B5CF6' }]}
          />
          <CircularProgress 
            progress={macroPct} 
            label="KCAL TARGET" 
            value="1800" 
            gradientId="macroGradient"
            gradientStops={[{ offset: 0, color: '#F59E0B' }, { offset: 100, color: '#F97316' }]}
          />
          <CircularProgress 
            progress={streakDisplayPct} 
            label="STREAK" 
            value="2 Days" 
            gradientId="streakGradient"
            gradientStops={[{ offset: 0, color: '#06B6D4' }, { offset: 100, color: '#22D3EE' }]}
          />
        </div>
        <button className="btn-primary pulse-dot" onClick={handleQuickCheckIn}>
          <span className="btn-pulse-ring" /><Plus size={16} /> Quick Check-In
        </button>
      </section>

      <div className="card glass-card membership-card border-glow">
        <h3 className="card-title">My Membership &amp; Zone Access</h3>
        <div className="membership-detail">
          <div className="plan-info">
            <div className="plan-name">{mock.membership_plan.find(p => p.plan_id === mock.member_membership[0].plan_id)?.plan_name}</div>
            <div className="plan-dates">{mock.member_membership[0].start_date} → {mock.member_membership[0].end_date}</div>
            <div className="plan-status"><StatusBadge value={mock.member_membership[0].mem_sub_status} /></div>
          </div>
          <div className="zone-access">
            <ZoneBadge label="Strength & HIIT" />
            <ZoneBadge label="Pool & Recovery" />
            <ZoneBadge label="Cardio Zone" />
            <ZoneBadge label="Yoga Studio" />
          </div>
        </div>
      </div>

      <div className="card glass-card workout-diet-card border-glow">
        <h3 className="card-title">My Workout &amp; Diet Plans</h3>
        <div className="plan-pair">
          <div className="plan-half">
            <div className="plan-half-title">Workout</div>
            <div className="plan-half-body">
              <div className="progress-strip"><div className="progress-fill workout" style={{ width: workoutPct + '%' }} /></div>
              <div className="progress-note">{wDone} of {wTotal} completed</div>
              {mock.member_workouts.map(w => {
                const wp = mock.workout_plans.find(p => p.wplan_id === w.wplan_id)
                return (
                  <div 
                    key={w.mem_work_id} 
                    className={`plan-item glass-card ${workoutDone[w.mem_work_id] ? 'completed' : ''} border-glow`}
                    onClick={() => toggleWorkout(w.mem_work_id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && toggleWorkout(w.mem_work_id)}
                    aria-pressed={workoutDone[w.mem_work_id]}
                    style={{ 
                      position: 'relative',
                      overflow: 'hidden'
                    }}
                  >
                    {/* Workout thumbnail image */}
                    <img 
                      src="https://images.pexels.com/photos/841130/pexels-photo-841130.jpeg?auto=compress&cs=tinysrgb&w=800" 
                      alt="Workout" 
                      className="plan-thumb"
                      onError={(e)=>{e.currentTarget.src='data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect width="100%25" height="100%25" fill="%23131A2A"/%3E%3C/svg%3E'}}
                      style={{
                        position: 'absolute',
                        inset: 0,
                        objectFit: 'cover',
                        opacity: 0.08,
                        pointerEvents: 'none'
                      }}
                    />
                    <div className="plan-check" style={{ 
                      borderColor: workoutDone[w.mem_work_id] ? '#10B981' : 'rgba(148, 163, 184, 0.14)',
                      background: workoutDone[w.mem_work_id] ? 'rgba(16, 185, 129, 0.15)' : 'transparent',
                      color: workoutDone[w.mem_work_id] ? '#10B981' : 'transparent',
                      zIndex: 1
                    }}>
                      {workoutDone[w.mem_work_id] ? <CheckCircle2 size={16} stroke="#10B981" strokeWidth={2.5} fill="none" /> : <Timer size={16} stroke="#52525f" strokeWidth={1.5} fill="none" />}
                    </div>
                    <div style={{ zIndex: 1 }}>
                      <div className="plan-item-title">{wp?.title}</div>
                      <div className="plan-item-meta">{wp?.goal} &bull; {wp?.Level}</div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
          <div className="plan-half">
            <div className="plan-half-title">Diet</div>
            <div className="plan-half-body">
              <div className="progress-strip"><div className="progress-fill diet" style={{ width: dietPct + '%' }} /></div>
              <div className="progress-note">{dDone} of {dTotal} completed</div>
              {mock.members_diets.map(d => {
                const dp = mock.dietplans.find(p => p.dplan_id === d.dplan_id)
                return (
                  <div 
                    key={d.mem_diet_id} 
                    className={`plan-item glass-card ${dietDone[d.mem_diet_id] ? 'completed' : ''} border-glow`}
                    onClick={() => toggleDiet(d.mem_diet_id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && toggleDiet(d.mem_diet_id)}
                    aria-pressed={dietDone[d.mem_diet_id]}
                    style={{ 
                      position: 'relative',
                      overflow: 'hidden'
                    }}
                  >
                    {/* Diet thumbnail image */}
                    <img 
                      src="https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=800" 
                      alt="Healthy meal" 
                      className="plan-thumb"
                      onError={(e)=>{e.currentTarget.src='data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect width="100%25" height="100%25" fill="%23131A2A"/%3E%3C/svg%3E'}}
                      style={{
                        position: 'absolute',
                        inset: 0,
                        objectFit: 'cover',
                        opacity: 0.08,
                        pointerEvents: 'none'
                      }}
                    />
                    <div className="plan-check" style={{ 
                      borderColor: dietDone[d.mem_diet_id] ? '#10B981' : 'rgba(148, 163, 184, 0.14)',
                      background: dietDone[d.mem_diet_id] ? 'rgba(16, 185, 129, 0.15)' : 'transparent',
                      color: dietDone[d.mem_diet_id] ? '#10B981' : 'transparent',
                      zIndex: 1
                    }}>
                      {dietDone[d.mem_diet_id] ? <CheckCircle2 size={16} stroke="#10B981" strokeWidth={2.5} fill="none" /> : <Target size={16} stroke="#52525f" strokeWidth={1.5} fill="none" />}
                    </div>
                    <div style={{ zIndex: 1 }}>
                      <div className="plan-item-title">{dp?.plan_name}</div>
                      <div className="plan-item-meta">{dp?.calories} kcal &bull; {dp?.protein}g protein</div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="card glass-card attendance-card border-glow">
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

      <div className="card glass-card events-payments-card border-glow">
        <h3 className="card-title">Events &amp; Payments</h3>
        <div className="event-pay-list">
          <div className="ep-section">
            <div className="ep-title">Upcoming Events</div>
            {mock.events.map(e => (
              <div key={e.event_id} className="ep-item glass-card border-glow">
                <div>
                  <div className="ep-name">{e.title}</div>
                  <div className="ep-meta">{e.event_date} &bull; ₹{Number(e.fee).toLocaleString('en-IN')}</div>
                </div>
                <button 
                  className={`btn-reg ${eventReg[e.event_id] ? 'registered' : ''}`}
                  onClick={() => toggleEvent(e.event_id)}
                  disabled={eventReg[e.event_id]}
                >
                  {eventReg[e.event_id] ? 'Registered ✓' : 'Register'}
                </button>
              </div>
            ))}
          </div>
          <div className="ep-section">
            <div className="ep-title">Invoice History</div>
            {mock.Payment.map(p => (
              <div key={p.payment_id} className="ep-item glass-card border-glow">
                <div>
                  <div className="ep-name">Invoice #{p.payment_id}</div>
                  <div className="ep-meta">{p.pay_mode} &bull; {new Date(p.pay_date).toLocaleDateString()}</div>
                </div>
                <div className="ep-amt">₹{Number(p.amount).toLocaleString('en-IN')}</div>
                <StatusBadge value={p.status} />
              </div>
            ))}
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
          <div className="main-wrap">{StaffHeader}{staffBody}</div>
        </>
      )}
      {isMember && (
        <div className="app-wrap">{MemberHeader}{memberBody}</div>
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
  {(isStaff || isMember) && <Toast toasts={toasts} onDismiss={dismissToast} />}
    </div>
  )
}





