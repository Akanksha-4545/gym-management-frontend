import { useState, useMemo } from 'react'

const GOALS = ['Fat Loss', 'Muscle Gain', 'Maintenance']

export default function BmiCalculatorModal({ open, onClose }) {
  const [height, setHeight] = useState('')
  const [weight, setWeight] = useState('')
  const [goal, setGoal] = useState('Maintenance')

  const result = useMemo(() => {
    const h = parseFloat(height)
    const w = parseFloat(weight)
    if (!h || !w || h <= 0 || w <= 0) return null
    const bmi = w / Math.pow(h / 100, 2)
    const age = 30
    const bmr = 10 * w + 6.25 * h - 5 * age + 5
    const tdee = bmr * 1.55
    const delta = goal === 'Fat Loss' ? -500 : goal === 'Muscle Gain' ? 300 : 0
    const calories = Math.round(tdee + delta)
    const protein = Math.round(w * 2)
    const fat = Math.round(w * 0.9)
    const carbs = Math.round((calories - protein * 4 - fat * 9) / 4)
    let tier = 'Basic'
    if (bmi >= 30 || bmi < 18.5) tier = 'Gold'
    else if (goal !== 'Maintenance') tier = 'Premium'
    return { bmi: bmi.toFixed(1), calories, protein, carbs, fat, tier }
  }, [height, weight, goal])

  if (!open) return null

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 460 }}>
        <h2>BMI & Macros Calculator</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
          <label className="field-label">Height (cm)
            <input className="input" type="number" value={height} onChange={e => setHeight(e.target.value)} />
          </label>
          <label className="field-label">Weight (kg)
            <input className="input" type="number" value={weight} onChange={e => setWeight(e.target.value)} />
          </label>
          <label className="field-label">Fitness Goal
            <select className="input" value={goal} onChange={e => setGoal(e.target.value)}>
              {GOALS.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </label>
        </div>
        {result && (
          <div style={{ marginTop: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div>BMI: <strong>{result.bmi}</strong></div>
            <div>Calories: <strong>{result.calories} kcal</strong></div>
            <div>Protein: <strong>{result.protein} g</strong></div>
            <div>Carbs: <strong>{result.carbs} g</strong></div>
            <div>Fat: <strong>{result.fat} g</strong></div>
            <div>Tier: <strong>{result.tier}</strong></div>
          </div>
        )}
        <div className="modal-actions" style={{ marginTop: 16 }}>
          <button className="btn-primary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  )
}
