export const ENABLE_SEED_DATA = import.meta.env.VITE_ENABLE_SEED_DATA === 'true'

export const USE_MOCK_DATA = ENABLE_SEED_DATA

export const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'

const REQUEST_TIMEOUT = 10000

const endpoints = {
  members: `${API_BASE}/members`,
  trainers: `${API_BASE}/trainers`,
  membership_plan: `${API_BASE}/membership-plans`,
  equipment: `${API_BASE}/equipment`,
  member_membership: `${API_BASE}/member-memberships`,
  workout_plans: `${API_BASE}/workout-plans`,
  dietplans: `${API_BASE}/dietplans`,
  trainer_schedule: `${API_BASE}/trainer-schedules`,
  events: `${API_BASE}/events`,
  Payment: `${API_BASE}/payments`,
  Attendance: `${API_BASE}/attendance`,
  activities: `${API_BASE}/activities`,
}

const request = async (url, options = {}) => {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT)
  try {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      ...options,
    })
    if (!res.ok) throw new Error(`Request failed: ${res.status}`)
    return await res.json()
  } catch (err) {
    if (err.name === 'AbortError') throw new Error('Request timed out')
    throw err
  } finally {
    clearTimeout(timer)
  }
}

const empty = () => []

const makeResource = (base) => ({
  list: async () => { try { return await request(base) } catch { return empty() } },
  get: async (id) => { try { return await request(`${base}/${id}`) } catch { return null } },
  create: (d) => request(base, { method: 'POST', body: JSON.stringify(d) }),
  update: (id, d) => request(`${base}/${id}`, { method: 'PUT', body: JSON.stringify(d) }),
  remove: (id) => request(`${base}/${id}`, { method: 'DELETE' }),
})

export const api = {
  members: makeResource(endpoints.members),
  trainers: makeResource(endpoints.trainers),
  membership_plan: makeResource(endpoints.membership_plan),
  equipment: makeResource(endpoints.equipment),
  member_membership: makeResource(endpoints.member_membership),
  workout_plans: makeResource(endpoints.workout_plans),
  dietplans: makeResource(endpoints.dietplans),
  trainer_schedule: makeResource(endpoints.trainer_schedule),
  events: makeResource(endpoints.events),
  Payment: makeResource(endpoints.Payment),
  Attendance: makeResource(endpoints.Attendance),
  activities: makeResource(endpoints.activities),
  dietplan_meals: makeResource(`${API_BASE}/dietplan-meals`),
  member_log: makeResource(`${API_BASE}/member-logs`),
  member_workouts: makeResource(`${API_BASE}/member-workouts`),
  members_diets: makeResource(`${API_BASE}/members-diets`),
  plan_features: makeResource(`${API_BASE}/plan-features`),
  trainer_specializations: makeResource(`${API_BASE}/trainer-specializations`),
  workout_plan_exercises: makeResource(`${API_BASE}/workout-plan-exercises`),
}

export default api
