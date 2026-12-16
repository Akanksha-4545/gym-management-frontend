export const ENABLE_SEED_DATA = import.meta.env.VITE_ENABLE_SEED_DATA === 'true'

export const USE_MOCK_DATA = ENABLE_SEED_DATA

export const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1'

const REQUEST_TIMEOUT = 10000

/* ------------------------------------------------------------------ */
/* Endpoint constants (DRF-style, versioned, kebab-case resources)    */
/* ------------------------------------------------------------------ */

export const ENDPOINTS = {
  // Authentication
  authLogin: `${API_BASE}/auth/login/`,
  authLogout: `${API_BASE}/auth/logout/`,
  authRefresh: `${API_BASE}/auth/token/refresh/`,
  authRegister: `${API_BASE}/auth/register/`,
  authProfile: `${API_BASE}/auth/profile/`,
  authGoogle: `${API_BASE}/auth/google/`,
  authMe: `${API_BASE}/auth/me/`,

  // Core resources
  members: `${API_BASE}/members/`,
  trainers: `${API_BASE}/trainers/`,
  membershipPlans: `${API_BASE}/membership-plans/`,
  equipment: `${API_BASE}/equipment/`,
  memberMemberships: `${API_BASE}/member-memberships/`,
  workoutPlans: `${API_BASE}/workout-plans/`,
  dietPlans: `${API_BASE}/dietplans/`,
  trainerSchedules: `${API_BASE}/trainer-schedules/`,
  events: `${API_BASE}/events/`,
  payments: `${API_BASE}/payments/`,
  attendance: `${API_BASE}/attendance/`,
  activities: `${API_BASE}/activities/`,

  // 1NF child / junction resources
  planFeatures: `${API_BASE}/plan-features/`,
  trainerSpecializations: `${API_BASE}/trainer-specializations/`,
  workoutPlanExercises: `${API_BASE}/workout-plan-exercises/`,
  dietPlanMeals: `${API_BASE}/dietplan-meals/`,
  memberWorkouts: `${API_BASE}/member-workouts/`,
  membersDiets: `${API_BASE}/members-diets/`,
  eventRegistrations: `${API_BASE}/event-registrations/`,

  // Internal audit (read-only)
  memberLogs: `${API_BASE}/member-logs/`,

  // Custom business / dashboard endpoints
  dashboardStats: `${API_BASE}/dashboard/stats/`,
  dashboardWeeklyChart: `${API_BASE}/dashboard/weekly-chart/`,
  dashboardPlanDistribution: `${API_BASE}/dashboard/plan-distribution/`,
  dashboardPeakTraffic: `${API_BASE}/dashboard/peak-traffic/`,
  trainerStats: `${API_BASE}/trainer/dashboard/stats/`,
  trainerAthletes: `${API_BASE}/trainer/athletes/`,
  nutritionistStats: `${API_BASE}/nutritionist/dashboard/stats/`,
  nutritionistCompliance: `${API_BASE}/nutritionist/compliance/`,

  // Custom action helpers (id is the resource primary key)
  memberMembershipStatus: (id) => `${API_BASE}/member-memberships/${id}/status/`,
  equipmentStatus: (id) => `${API_BASE}/equipment/${id}/status/`,
  attendanceCheckIn: `${API_BASE}/attendance/check-in/`,
  attendanceCheckOut: (id) => `${API_BASE}/attendance/${id}/check-out/`,
  attendanceToday: `${API_BASE}/attendance/today/`,
  memberWorkoutsComplete: (id) => `${API_BASE}/member-workouts/${id}/complete/`,
  membersDietsComplete: (id) => `${API_BASE}/members-diets/${id}/complete/`,
  trainerScheduleComplete: (id) => `${API_BASE}/trainer-schedules/${id}/complete/`,
  activitiesComplete: (id) => `${API_BASE}/activities/${id}/complete/`,
  eventsRegister: (id) => `${API_BASE}/events/${id}/register/`,
  eventsFee: (id) => `${API_BASE}/events/${id}/fee/`,
  workoutPlanExercisesByPlan: (id) => `${API_BASE}/workout-plans/${id}/exercises/`,
  dietPlanMealsByPlan: (id) => `${API_BASE}/dietplans/${id}/meals/`,
  membershipPlanFeatures: (id) => `${API_BASE}/membership-plans/${id}/features/`,
  memberQrPass: (id) => `${API_BASE}/members/${id}/qr-pass/`,
  memberMembershipsByMember: (id) => `${API_BASE}/members/${id}/memberships/`,
  memberPaymentsByMember: (id) => `${API_BASE}/members/${id}/payments/`,
  memberAttendanceByMember: (id) => `${API_BASE}/members/${id}/attendance/`,
  memberWorkoutsByMember: (id) => `${API_BASE}/members/${id}/workouts/`,
  memberDietsByMember: (id) => `${API_BASE}/members/${id}/diets/`,
  paymentsByMembership: (id) => `${API_BASE}/member-memberships/${id}/payments/`,
  trainerScheduleByTrainer: (id) => `${API_BASE}/trainers/${id}/schedule/`,
  trainerWorkoutPlansByTrainer: (id) => `${API_BASE}/trainers/${id}/workout-plans/`,
  trainerDietPlansByTrainer: (id) => `${API_BASE}/trainers/${id}/diet-plans/`,
  trainerActivitiesByTrainer: (id) => `${API_BASE}/trainers/${id}/activities/`,
  memberActivitiesByMember: (id) => `${API_BASE}/members/${id}/activities/`,
  eventRegistrationsByEvent: (id) => `${API_BASE}/events/${id}/registrations/`,
}

/* ------------------------------------------------------------------ */
/* HTTP client                                                        */
/* ------------------------------------------------------------------ */

let accessToken = null
let refreshToken = null
let isRefreshing = false

export const setAccessToken = (token) => { accessToken = token }
export const getAccessToken = () => accessToken
export const setRefreshToken = (token) => { refreshToken = token }
export const getRefreshToken = () => refreshToken
export const clearTokens = () => { accessToken = null; refreshToken = null }

const authHeaders = () => {
  const headers = { 'Content-Type': 'application/json' }
  if (accessToken) headers['Authorization'] = `Bearer ${accessToken}`
  return headers
}

const request = async (url, options = {}, _retry = false) => {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT)
  try {
    const res = await fetch(url, {
      headers: authHeaders(),
      signal: controller.signal,
      ...options,
    })
    if (res.status === 204) return null
    if (res.status === 401 && !_retry && refreshToken) {
      try {
        await refreshAccessToken()
        return request(url, options, true)
      } catch {
        clearTokens()
        throw errOr(res, 401)
      }
    }
    if (!res.ok) {
      const err = new Error(`Request failed: ${res.status}`)
      err.status = res.status
      throw err
    }
    return await res.json()
  } catch (err) {
    if (err.name === 'AbortError') throw new Error('Request timed out')
    throw err
  } finally {
    clearTimeout(timer)
  }
}

const refreshAccessToken = async () => {
  if (isRefreshing) return
  isRefreshing = true
  try {
    const res = await fetch(ENDPOINTS.authRefresh, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh: refreshToken }),
    })
    if (!res.ok) throw new Error('Refresh failed')
    const data = await res.json()
    if (data.access) setAccessToken(data.access)
    if (data.refresh) setRefreshToken(data.refresh)
  } finally {
    isRefreshing = false
  }
}

const errOr = (res, status) => { const e = new Error(`Request failed: ${status}`); e.status = status; return e }

const empty = () => []

/* ------------------------------------------------------------------ */
/* Resource factory: list / get / create / update (PATCH) / put / remove */
/* ------------------------------------------------------------------ */

const makeResource = (base) => ({
  list: async (params = {}) => {
    try {
      const qs = new URLSearchParams(params).toString()
      const url = qs ? `${base}?${qs}` : base
      return await request(url)
    } catch { return empty() }
  },
  get: async (id) => {
    try { return await request(`${base}${id}/`) } catch { return null }
  },
  create: (data) => request(base, { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`${base}${id}/`, { method: 'PUT', body: JSON.stringify(data) }),
  patch: (id, data) => request(`${base}${id}/`, { method: 'PATCH', body: JSON.stringify(data) }),
  remove: (id) => request(`${base}${id}/`, { method: 'DELETE' }),
})

/* ------------------------------------------------------------------ */
/* Auth service                                                       */
/* ------------------------------------------------------------------ */

export const auth = {
  login: (credentials) => request(ENDPOINTS.authLogin, {
    method: 'POST', body: JSON.stringify(credentials),
  }),
  google: (idToken) => request(ENDPOINTS.authGoogle, {
    method: 'POST', body: JSON.stringify({ id_token: idToken }),
  }),
  logout: (refreshToken) => request(ENDPOINTS.authLogout, {
    method: 'POST', body: JSON.stringify({ refresh: refreshToken }),
  }),
  refresh: (refreshToken) => request(ENDPOINTS.authRefresh, {
    method: 'POST', body: JSON.stringify({ refresh: refreshToken }),
  }),
  register: (data) => request(ENDPOINTS.authRegister, {
    method: 'POST', body: JSON.stringify(data),
  }),
  profile: () => request(ENDPOINTS.authProfile),
  me: () => request(ENDPOINTS.authMe),
  updateProfile: (data) => request(ENDPOINTS.authProfile, {
    method: 'PATCH', body: JSON.stringify(data),
  }),
}

/* ------------------------------------------------------------------ */
/* API resource map                                                   */
/* ------------------------------------------------------------------ */

export const api = {
  auth,
  members: makeResource(ENDPOINTS.members),
  trainers: makeResource(ENDPOINTS.trainers),
  membership_plan: makeResource(ENDPOINTS.membershipPlans),
  equipment: makeResource(ENDPOINTS.equipment),
  member_membership: makeResource(ENDPOINTS.memberMemberships),
  workout_plans: makeResource(ENDPOINTS.workoutPlans),
  dietplans: makeResource(ENDPOINTS.dietPlans),
  trainer_schedule: makeResource(ENDPOINTS.trainerSchedules),
  events: makeResource(ENDPOINTS.events),
  Payment: makeResource(ENDPOINTS.payments),
  Attendance: makeResource(ENDPOINTS.attendance),
  activities: makeResource(ENDPOINTS.activities),
  dietplan_meals: makeResource(ENDPOINTS.dietPlanMeals),
  member_log: {
    list: async (params = {}) => {
      try {
        const qs = new URLSearchParams(params).toString()
        const url = qs ? `${ENDPOINTS.memberLogs}?${qs}` : ENDPOINTS.memberLogs
        return await request(url)
      } catch { return empty() }
    },
    get: async (id) => {
      try { return await request(`${ENDPOINTS.memberLogs}${id}/`) } catch { return null }
    },
  },
  member_workouts: makeResource(ENDPOINTS.memberWorkouts),
  members_diets: makeResource(ENDPOINTS.membersDiets),
  plan_features: makeResource(ENDPOINTS.planFeatures),
  trainer_specializations: makeResource(ENDPOINTS.trainerSpecializations),
  workout_plan_exercises: makeResource(ENDPOINTS.workoutPlanExercises),
  event_registrations: makeResource(ENDPOINTS.eventRegistrations),
}

export default api
