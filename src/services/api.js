export const USE_MOCK_DATA = true

export const API_BASE = import.meta.env.VITE_API_BASE || '/api'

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
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) throw new Error(`Request failed: ${res.status}`)
  return res.json()
}

export const api = {
  members: { list: () => request(endpoints.members), get: (id) => request(`${endpoints.members}/${id}`), create: (d) => request(endpoints.members, { method: 'POST', body: JSON.stringify(d) }), update: (id, d) => request(`${endpoints.members}/${id}`, { method: 'PUT', body: JSON.stringify(d) }), remove: (id) => request(`${endpoints.members}/${id}`, { method: 'DELETE' }) },
  trainers: { list: () => request(endpoints.trainers), get: (id) => request(`${endpoints.trainers}/${id}`), create: (d) => request(endpoints.trainers, { method: 'POST', body: JSON.stringify(d) }), update: (id, d) => request(`${endpoints.trainers}/${id}`, { method: 'PUT', body: JSON.stringify(d) }), remove: (id) => request(`${endpoints.trainers}/${id}`, { method: 'DELETE' }) },
  membership_plan: { list: () => request(endpoints.membership_plan), get: (id) => request(`${endpoints.membership_plan}/${id}`), create: (d) => request(endpoints.membership_plan, { method: 'POST', body: JSON.stringify(d) }), update: (id, d) => request(`${endpoints.membership_plan}/${id}`, { method: 'PUT', body: JSON.stringify(d) }), remove: (id) => request(`${endpoints.membership_plan}/${id}`, { method: 'DELETE' }) },
  equipment: { list: () => request(endpoints.equipment), get: (id) => request(`${endpoints.equipment}/${id}`), create: (d) => request(endpoints.equipment, { method: 'POST', body: JSON.stringify(d) }), update: (id, d) => request(`${endpoints.equipment}/${id}`, { method: 'PUT', body: JSON.stringify(d) }), remove: (id) => request(`${endpoints.equipment}/${id}`, { method: 'DELETE' }) },
  member_membership: { list: () => request(endpoints.member_membership), get: (id) => request(`${endpoints.member_membership}/${id}`), create: (d) => request(endpoints.member_membership, { method: 'POST', body: JSON.stringify(d) }), update: (id, d) => request(`${endpoints.member_membership}/${id}`, { method: 'PUT', body: JSON.stringify(d) }), remove: (id) => request(`${endpoints.member_membership}/${id}`, { method: 'DELETE' }) },
  workout_plans: { list: () => request(endpoints.workout_plans), get: (id) => request(`${endpoints.workout_plans}/${id}`), create: (d) => request(endpoints.workout_plans, { method: 'POST', body: JSON.stringify(d) }), update: (id, d) => request(`${endpoints.workout_plans}/${id}`, { method: 'PUT', body: JSON.stringify(d) }), remove: (id) => request(`${endpoints.workout_plans}/${id}`, { method: 'DELETE' }) },
  dietplans: { list: () => request(endpoints.dietplans), get: (id) => request(`${endpoints.dietplans}/${id}`), create: (d) => request(endpoints.dietplans, { method: 'POST', body: JSON.stringify(d) }), update: (id, d) => request(`${endpoints.dietplans}/${id}`, { method: 'PUT', body: JSON.stringify(d) }), remove: (id) => request(`${endpoints.dietplans}/${id}`, { method: 'DELETE' }) },
  trainer_schedule: { list: () => request(endpoints.trainer_schedule), get: (id) => request(`${endpoints.trainer_schedule}/${id}`), create: (d) => request(endpoints.trainer_schedule, { method: 'POST', body: JSON.stringify(d) }), update: (id, d) => request(`${endpoints.trainer_schedule}/${id}`, { method: 'PUT', body: JSON.stringify(d) }), remove: (id) => request(`${endpoints.trainer_schedule}/${id}`, { method: 'DELETE' }) },
  events: { list: () => request(endpoints.events), get: (id) => request(`${endpoints.events}/${id}`), create: (d) => request(endpoints.events, { method: 'POST', body: JSON.stringify(d) }), update: (id, d) => request(`${endpoints.events}/${id}`, { method: 'PUT', body: JSON.stringify(d) }), remove: (id) => request(`${endpoints.events}/${id}`, { method: 'DELETE' }) },
  Payment: { list: () => request(endpoints.Payment), get: (id) => request(`${endpoints.Payment}/${id}`), create: (d) => request(endpoints.Payment, { method: 'POST', body: JSON.stringify(d) }), update: (id, d) => request(`${endpoints.Payment}/${id}`, { method: 'PUT', body: JSON.stringify(d) }), remove: (id) => request(`${endpoints.Payment}/${id}`, { method: 'DELETE' }) },
  Attendance: { list: () => request(endpoints.Attendance), get: (id) => request(`${endpoints.Attendance}/${id}`), create: (d) => request(endpoints.Attendance, { method: 'POST', body: JSON.stringify(d) }), update: (id, d) => request(`${endpoints.Attendance}/${id}`, { method: 'PUT', body: JSON.stringify(d) }), remove: (id) => request(`${endpoints.Attendance}/${id}`, { method: 'DELETE' }) },
  activities: { list: () => request(endpoints.activities), get: (id) => request(`${endpoints.activities}/${id}`), create: (d) => request(endpoints.activities, { method: 'POST', body: JSON.stringify(d) }), update: (id, d) => request(`${endpoints.activities}/${id}`, { method: 'PUT', body: JSON.stringify(d) }), remove: (id) => request(`${endpoints.activities}/${id}`, { method: 'DELETE' }) },
  dietplan_meals: { list: () => request('/api/dietplan-meals'), get: (id) => request(`/api/dietplan-meals/${id}`), create: (d) => request('/api/dietplan-meals', { method: 'POST', body: JSON.stringify(d) }), update: (id, d) => request(`/api/dietplan-meals/${id}`, { method: 'PUT', body: JSON.stringify(d) }), remove: (id) => request(`/api/dietplan-meals/${id}`, { method: 'DELETE' }) },
  member_log: { list: () => request('/api/member-logs'), get: (id) => request(`/api/member-logs/${id}`), create: (d) => request('/api/member-logs', { method: 'POST', body: JSON.stringify(d) }), update: (id, d) => request(`/api/member-logs/${id}`, { method: 'PUT', body: JSON.stringify(d) }), remove: (id) => request(`/api/member-logs/${id}`, { method: 'DELETE' }) },
  member_workouts: { list: () => request('/api/member-workouts'), get: (id) => request(`/api/member-workouts/${id}`), create: (d) => request('/api/member-workouts', { method: 'POST', body: JSON.stringify(d) }), update: (id, d) => request(`/api/member-workouts/${id}`, { method: 'PUT', body: JSON.stringify(d) }), remove: (id) => request(`/api/member-workouts/${id}`, { method: 'DELETE' }) },
  members_diets: { list: () => request('/api/members-diets'), get: (id) => request(`/api/members-diets/${id}`), create: (d) => request('/api/members-diets', { method: 'POST', body: JSON.stringify(d) }), update: (id, d) => request(`/api/members-diets/${id}`, { method: 'PUT', body: JSON.stringify(d) }), remove: (id) => request(`/api/members-diets/${id}`, { method: 'DELETE' }) },
  plan_features: { list: () => request('/api/plan-features'), get: (id) => request(`/api/plan-features/${id}`), create: (d) => request('/api/plan-features', { method: 'POST', body: JSON.stringify(d) }), update: (id, d) => request(`/api/plan-features/${id}`, { method: 'PUT', body: JSON.stringify(d) }), remove: (id) => request(`/api/plan-features/${id}`, { method: 'DELETE' }) },
  trainer_specializations: { list: () => request('/api/trainer-specializations'), get: (id) => request(`/api/trainer-specializations/${id}`), create: (d) => request('/api/trainer-specializations', { method: 'POST', body: JSON.stringify(d) }), update: (id, d) => request(`/api/trainer-specializations/${id}`, { method: 'PUT', body: JSON.stringify(d) }), remove: (id) => request(`/api/trainer-specializations/${id}`, { method: 'DELETE' }) },
  workout_plan_exercises: { list: () => request('/api/workout-plan-exercises'), get: (id) => request(`/api/workout-plan-exercises/${id}`), create: (d) => request('/api/workout-plan-exercises', { method: 'POST', body: JSON.stringify(d) }), update: (id, d) => request(`/api/workout-plan-exercises/${id}`, { method: 'PUT', body: JSON.stringify(d) }), remove: (id) => request(`/api/workout-plan-exercises/${id}`, { method: 'DELETE' }) },
}

export default api
