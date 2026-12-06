import { useState } from 'react'
import { USE_MOCK_DATA } from './services/api.js'
import * as mock from './data/mockData.js'
import {
  LayoutDashboard, Users, Dumbbell, ClipboardList, Salad, CalendarCheck,
  Wrench, Calendar, CreditCard, Search, Menu, X, ChevronRight, TrendingUp,
  Activity, AlertTriangle
} from 'lucide-react'
import './App.css'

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
  { group: 'OPERATIONS & LOGS', items: [
    { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
    { id: 'equipment', label: 'Equipment', icon: Wrench },
    { id: 'events', label: 'Events', icon: Calendar },
    { id: 'member_log', label: 'Member Log', icon: Activity },
    { id: 'workout_plans', label: 'Workout Plans', icon: ClipboardList },
    { id: 'workout_plan_exercises', label: 'Workout Exercises', icon: ClipboardList },
  ]},
  { group: 'FINANCE', items: [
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
}

const STATUS_COLORS = {
  active: '#10b981', paid: '#10b981', working: '#10b981', completed: '#10b981',
  pending: '#f59e0b', maintenance: '#f59e0b', upcoming: '#3b82f6',
  inactive: '#64748b', expired: '#ef4444', checked_in: '#3b82f6', checked_out: '#64748b',
}

function StatusBadge({ value }) {
  const c = STATUS_COLORS[String(value).toLowerCase()] || '#64748b'
  return <span className="badge" style={{ color: c, background: c + '1a', border: `1px solid ${c}33` }}>{value}</span>
}

function Avatar({ name }) {
  const initials = (name || '?').split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase()
  return <span className="avatar">{initials}</span>
}

export default function App() {
  const [view, setView] = useState('dashboard')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [modal, setModal] = useState(null)
  const [drawer, setDrawer] = useState(false)

  const t = TABLES[view]
  const statuses = t ? [...new Set(t.data.map(r => r[t.cols.find(c => c.includes('status') || c === 'status' || c.endsWith('status'))] || r.status))] : []
  const statusCol = t ? t.cols.find(c => c.toLowerCase().includes('status')) : null
  const filtered = t ? t.data.filter(r => {
    const matchQ = Object.values(r).some(v => String(v ?? '').toLowerCase().includes(query.toLowerCase()))
    const matchF = filter === 'all' || !statusCol || String(r[statusCol]).toLowerCase() === filter.toLowerCase()
    return matchQ && matchF
  }) : []

  const go = (id) => { setView(id); setQuery(''); setFilter('all'); setDrawer(false) }

  return (
    <div className="app">
      {drawer && <div className="overlay" onClick={() => setDrawer(false)} />}
      <aside className={`sidebar ${drawer ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-badge">G</div>
          <div><div className="brand-name">GymOS</div><div className="brand-sub">Management SaaS</div></div>
        </div>
        <button className="drawer-close" onClick={() => setDrawer(false)}><X size={18}/></button>
        {NAV.map(g => (
          <div key={g.group} className="nav-group">
            <div className="nav-label">{g.group}</div>
            {g.items.map(it => {
              const Icon = it.icon
              return (
                <button key={it.id} className={`nav-item ${view === it.id ? 'active' : ''}`} onClick={() => go(it.id)}>
                  <Icon size={18} />
                  <span>{it.label}</span>
                  {view === it.id && <span className="pill-indicator" />}
                </button>
              )
            })}
          </div>
        ))}
      </aside>

      <div className="main-wrap">
        <header className="header">
          <button className="menu-btn" onClick={() => setDrawer(true)}><Menu size={20}/></button>
          <div className="header-left">
            <div className="breadcrumb">GymOS <ChevronRight size={14}/> {view}</div>
            <h1 className="page-title">{view === 'dashboard' ? 'Dashboard Overview' : t?.title}</h1>
          </div>
          <div className="header-right">
            <div className="search-box">
              <Search size={16} />
              <input placeholder="Global search..." />
            </div>
            <div className={`mode-pill ${USE_MOCK_DATA ? 'mock' : 'live'}`}>
              <span className="dot" /> {USE_MOCK_DATA ? 'Mock Mode' : 'API Ready'}
            </div>
            <div className="profile-badge">A</div>
          </div>
        </header>

        <main className="main">
          {view === 'dashboard' ? (
            <>
              <div className="kpi-row">
                {[
                  { label: 'Active Members', value: '1,248', trend: '+12.5%', icon: Users, color: '#10b981' },
                  { label: 'Monthly Revenue', value: '₹4,82,000', trend: '+8.2%', icon: CreditCard, color: '#3b82f6' },
                  { label: "Today's Check-Ins", value: '184', trend: '+5.1%', icon: CalendarCheck, color: '#f59e0b' },
                  { label: 'Equipment Health', value: '96%', trend: '-1.2%', icon: Activity, color: '#8b5cf6' },
                ].map((k, i) => {
                  const Icon = k.icon
                  return (
                    <div key={i} className="kpi-card" onClick={() => go(i === 0 ? 'members' : i === 2 ? 'attendance' : i === 3 ? 'equipment' : 'payments')}>
                      <div className="kpi-icon" style={{ background: k.color + '1a', color: k.color }}><Icon size={22}/></div>
                      <div className="kpi-body">
                        <div className="kpi-label">{k.label}</div>
                        <div className="kpi-value">{k.value}</div>
                        <div className="trend-pill">{k.trend}</div>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="mid-row">
                <div className="card">
                  <h3 className="card-title">Membership Plan Distribution</h3>
                  {[
                    { name: 'Gold', pct: 45, color: '#f59e0b' },
                    { name: 'Premium', pct: 35, color: '#3b82f6' },
                    { name: 'Basic', pct: 20, color: '#10b981' },
                  ].map(p => (
                    <div key={p.name} className="plan-row">
                      <div className="plan-meta"><span>{p.name}</span><span>{p.pct}%</span></div>
                      <div className="bar-track"><div className="bar-fill" style={{ width: p.pct + '%', background: p.color }} /></div>
                    </div>
                  ))}
                </div>
                <div className="card">
                  <h3 className="card-title">Today's Trainer Schedule & Events</h3>
                  <ul className="timeline">
                    {mock.trainer_schedule.map(s => (
                      <li key={s.schedule_id}>
                        <Avatar name={mock.trainers.find(t => t.trainer_id === s.trainer_id)?.trainer_name} />
                        <div>
                          <div className="tl-title">{s.floor_area}</div>
                          <div className="tl-sub">{s.shift_start} – {s.shift_end} · {s.work_day}</div>
                        </div>
                        <StatusBadge value={s.status} />
                      </li>
                    ))}
                    {mock.events.slice(0,2).map(e => (
                      <li key={'e'+e.event_id}>
                        <Avatar name={mock.trainers.find(t => t.trainer_id === e.trainer_id)?.trainer_name} />
                        <div>
                          <div className="tl-title">{e.title}</div>
                          <div className="tl-sub">{e.event_date} · ₹{e.fee}</div>
                        </div>
                        <StatusBadge value={e.status} />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <h3 className="card-title">Recent Check-Ins & Latest Payments</h3>
                  <div className="quick-actions">
                    <button className="btn-primary" onClick={() => setModal({ view: 'members' })}>+ Add Member</button>
                    <button className="btn-ghost" onClick={() => setModal({ view: 'payments' })}>+ Record Payment</button>
                  </div>
                </div>
                <div className="split-tables">
                  <table className="mini-table">
                    <thead><tr><th>Member</th><th>Date</th><th>Status</th></tr></thead>
                    <tbody>
                      {mock.Attendance.map(a => {
                        const ms = mock.member_membership.find(m => m.mem_sub_id === a.mem_sub_id)
                        const m = mock.members.find(x => x.member_id === ms?.member_id)
                        return <tr key={a.att_id}><td><Avatar name={m?.full_name} /> {m?.full_name}</td><td>{a.visit_date}</td><td><StatusBadge value={a.status} /></td></tr>
                      })}
                    </tbody>
                  </table>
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
            </>
          ) : (
            <div className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">{t.title}</h3>
                  <p className="card-sub">{filtered.length} records</p>
                </div>
                <div className="table-actions">
                  <div className="search-box">
                    <Search size={16} />
                    <input placeholder="Search..." value={query} onChange={e => setQuery(e.target.value)} />
                  </div>
                  {statusCol && (
                    <div className="filter-pills">
                      <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>All</button>
                      {[...new Set(t.data.map(r => r[statusCol]))].map(s => (
                        <button key={s} className={filter === s ? 'active' : ''} onClick={() => setFilter(s)}>{s}</button>
                      ))}
                    </div>
                  )}
                  <button className="btn-primary" onClick={() => setModal({ view })}>+ Add</button>
                </div>
              </div>
              <div className="table-wrap">
                <table>
                  <thead><tr>{t.cols.map(c => <th key={c}>{c}</th>)}<th></th></tr></thead>
                  <tbody>
                    {filtered.map((r, i) => (
                      <tr key={i}>
                        {t.cols.map(c => (
                          <td key={c}>
                            {c.toLowerCase().includes('name') ? <><Avatar name={r[c]} /> {r[c]}</> :
                             c.toLowerCase().includes('status') ? <StatusBadge value={r[c]} /> :
                             String(r[c] ?? '')}
                          </td>
                        ))}
                        <td><button className="btn-ghost sm" onClick={() => setModal({ view, row: r })}>Edit</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {modal && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>{modal.row ? 'Edit' : 'Add'} {TABLES[modal.view]?.title}</h2>
            <p className="modal-sub">Columns mirror DB schema. Mock mode: {USE_MOCK_DATA ? 'ON' : 'OFF'}</p>
            <div className="modal-fields">
              {(TABLES[modal.view]?.cols || []).map(c => (
                <label key={c}>{c}<input defaultValue={modal.row?.[c] ?? ''} /></label>
              ))}
            </div>
            <div className="modal-actions">
              <button className="btn-ghost" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn-primary" onClick={() => setModal(null)}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
