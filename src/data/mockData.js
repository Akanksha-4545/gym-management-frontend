export const members = [
  { full_name: 'Rahul Sharma', phone_no: '9876543210', email_id: 'rahul@example.com', member_id: 1, join_date: '2025-01-15', member_status: 'active', gender: 'male' },
  { full_name: 'Priya Verma', phone_no: '9123456780', email_id: 'priya@example.com', member_id: 2, join_date: '2025-02-01', member_status: 'active', gender: 'female' },
  { full_name: 'Amit Kumar', phone_no: '9988776655', email_id: 'amit@example.com', member_id: 3, join_date: '2025-03-10', member_status: 'inactive', gender: 'male' },
]
export const trainers = [
  { trainer_name: 'Vikram Singh', trainer_id: 1, phone_no: '9811112222', email_id: 'vikram@gym.com', trainer_status: 'active', hire_date: '2024-06-01' },
  { trainer_name: 'Neha Gupta', trainer_id: 2, phone_no: '9822223333', email_id: 'neha@gym.com', trainer_status: 'active', hire_date: '2024-08-15' },
]
export const membership_plan = [
  { plan_id: 1, plan_name: 'Basic', months: 1, price: 1000.00, discount: 0.00, plan_status: 'Active' },
  { plan_id: 2, plan_name: 'Premium', months: 6, price: 5000.00, discount: 10.00, plan_status: 'Active' },
  { plan_id: 3, plan_name: 'Gold', months: 12, price: 9000.00, discount: 15.00, plan_status: 'Active' },
]
export const equipment = [
  { equip_id: 1, equip_name: 'Treadmill', type: 'Cardio', buy_date: '2024-01-10', service_date: '2025-01-10', condition_note: 'Good', status: 'working' },
  { equip_id: 2, equip_name: 'Dumbbell Set', type: 'Strength', buy_date: '2024-03-05', service_date: null, condition_note: 'Needs repair', status: 'maintenance' },
]
export const member_membership = [
  { mem_sub_id: 1, member_id: 1, plan_id: 2, start_date: '2025-01-15', end_date: '2025-07-15', paid_flag: 1, mem_sub_status: 'active' },
  { mem_sub_id: 2, member_id: 2, plan_id: 1, start_date: '2025-02-01', end_date: '2025-03-01', paid_flag: 0, mem_sub_status: 'pending' },
]
export const workout_plans = [
  { wplan_id: 1, trainer_id: 1, title: 'Beginner Full Body', goal: 'Weight Loss', Level: 'Beginner', status: 'active' },
  { wplan_id: 2, trainer_id: 2, title: 'Advanced Strength', goal: 'Muscle Gain', Level: 'Advanced', status: 'active' },
]
export const dietplans = [
  { dplan_id: 1, trainer_id: 1, plan_name: 'Low Carb Plan', calories: 1800, protein: 120, status: 'active' },
  { dplan_id: 2, trainer_id: 2, plan_name: 'High Protein', calories: 2200, protein: 160, status: 'active' },
]
export const trainer_schedule = [
  { schedule_id: 1, trainer_id: 1, work_day: 'Monday', shift_start: '06:00:00', shift_end: '12:00:00', floor_area: 'Cardio Floor', status: 'active' },
  { schedule_id: 2, trainer_id: 2, work_day: 'Tuesday', shift_start: '14:00:00', shift_end: '20:00:00', floor_area: 'Weights Floor', status: 'active' },
]
export const events = [
  { event_id: 1, trainer_id: 1, title: 'Yoga Day', event_date: '2025-06-21', max_people: 30, fee: 200.00, status: 'upcoming' },
  { event_id: 2, trainer_id: 2, title: 'Strength Bootcamp', event_date: '2025-07-10', max_people: 20, fee: 500.00, status: 'upcoming' },
]
export const Payment = [
  { payment_id: 1, mem_sub_id: 1, amount: 4500.00, pay_mode: 'UPI', pay_date: '2025-01-15T10:00:00', status: 'paid' },
  { payment_id: 2, mem_sub_id: 2, amount: 1000.00, pay_mode: 'Cash', pay_date: '2025-02-01T11:30:00', status: 'pending' },
]
export const Attendance = [
  { att_id: 1, mem_sub_id: 1, visit_date: '2025-05-01', in_time: '06:15:00', out_time: '07:30:00', status: 'checked_out' },
  { att_id: 2, mem_sub_id: 2, visit_date: '2025-05-02', in_time: '17:00:00', out_time: null, status: 'checked_in' },
]
export const activities = [
  { activity_id: 1, member_id: 1, trainer_id: 1, activity_type: 'Workout', activity_date: '2025-05-01', remarks: 'Great session', status: 'completed' },
  { activity_id: 2, member_id: 2, trainer_id: 2, activity_type: 'Consultation', activity_date: '2025-05-02', remarks: 'Diet advice', status: 'completed' },
]

export const dietplan_meals = [{ meal_id: 1, dplan_id: 1, meal_type: 'Breakfast', food_item: 'Oats & Eggs' }, { meal_id: 2, dplan_id: 2, meal_type: 'Lunch', food_item: 'Chicken Rice' }];
export const member_log = [{ log_id: 1, member_id: 1, action: 'login', action_time: '2025-05-01T06:00:00' }];
export const member_workouts = [{ mem_work_id: 1, member_id: 1, wplan_id: 1, start_date: '2025-05-01', end_date: '2025-06-01', status: 'active' }];
export const members_diets = [{ mem_diet_id: 1, member_id: 1, dplan_id: 1, start_date: '2025-05-01', end_date: '2025-06-01', status: 'active' }];
export const plan_features = [{ feature_id: 1, plan_id: 1, feature_description: 'Locker access' }, { feature_id: 2, plan_id: 2, feature_description: 'Personal trainer' }];
export const trainer_specializations = [{ spec_id: 1, trainer_id: 1, specialization: 'Yoga' }, { spec_id: 2, trainer_id: 2, specialization: 'Strength' }];
export const workout_plan_exercises = [{ w_ex_id: 1, wplan_id: 1, exercise_name: 'Squats', sets_reps: '3x12' }, { w_ex_id: 2, wplan_id: 2, exercise_name: 'Bench Press', sets_reps: '4x8' }];
