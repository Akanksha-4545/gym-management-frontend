import { useState, useMemo, useEffect } from 'react'

const GOALS = ['Fat Loss', 'Muscle Gain', 'Maintenance']

const inputStyle = {
  width: '100%',
  padding: '12px 14px',
  borderRadius: 10,
  border: '1px solid rgba(255,255,255,0.12)',
  background: '#090D16',
  color: '#F8FAFC',
  font: 'inherit',
  fontSize: '0.95rem',
  fontVariantNumeric: 'tabular-nums',
  outline: 'none',
  marginTop: 8,
}

const resultCellStyle = {
  background: '#090D16',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: 12,
  padding: '14px 16px',
  minWidth: 0,
}

const resultLabelStyle = {
  display: 'block',
  color: '#94A3B8',
  fontSize: '0.72rem',
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  marginBottom: 6,
}

const resultValueStyle = {
  color: '#F8FAFC',
  fontSize: '1.05rem',
  fontWeight: 700,
  fontVariantNumeric: 'tabular-nums',
  lineHeight: 1.4,
  display: 'inline-block',
}

const BMI_CSS = `
@keyframes modalSpringIn {
  from { opacity: 0; transform: scale(0.94) translateY(12px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}
.bmi-modal-spring {
  animation: modalSpringIn 0.55s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}
.bmi-modal-spring button,
.bmi-modal-spring input,
.bmi-modal-spring select {
  transition: all 0.25s cubic-bezier(0.22, 1, 0.36, 1);
}
.bmi-modal-spring select option {
  background: #111827;
  color: #F8FAFC;
}
[data-theme="light"] .bmi-modal-spring select option {
  background: #FFFFFF;
  color: #0F172A;
}
.bmi-modal-spring { scrollbar-width: thin; scrollbar-color: #2D3A54 #0B0F1A; }
.bmi-modal-spring::-webkit-scrollbar-track { background: #0B0F1A; }
.bmi-modal-spring::-webkit-scrollbar-thumb { background: #2D3A54; border-radius: 999px; }
[data-theme="light"] .bmi-modal-spring { scrollbar-color: #CBD5E1 #F1F5F9; }
[data-theme="light"] .bmi-modal-spring::-webkit-scrollbar-track { background: #F1F5F9; }
[data-theme="light"] .bmi-modal-spring::-webkit-scrollbar-thumb { background: #CBD5E1; }
.bmi-result-cell {
  transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s cubic-bezier(0.22, 1, 0.36, 1), background 0.25s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.25s cubic-bezier(0.22, 1, 0.36, 1);
}
.bmi-result-value {
  transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), color 0.25s cubic-bezier(0.22, 1, 0.36, 1), text-shadow 0.25s cubic-bezier(0.22, 1, 0.36, 1);
}
.bmi-result-value.changed {
  animation: bmiValuePop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
}
@keyframes bmiValuePop {
  0% { transform: scale(1); text-shadow: none; }
  50% { transform: scale(1.1); text-shadow: 0 0 14px rgba(16,185,129,0.6); }
  100% { transform: scale(1); text-shadow: none; }
}
`;

export default function BmiCalculatorModal({ open, onClose, theme, onToggleTheme }) {
  const [internalTheme, setInternalTheme] = useState(
    () => (typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme')) || 'dark'
  )
  const currentTheme = theme ?? internalTheme
  const isLight = currentTheme === 'light'

  const handleToggleTheme = () => {
    if (onToggleTheme) {
      onToggleTheme()
    } else {
      const next = isLight ? 'dark' : 'light'
      setInternalTheme(next)
      document.documentElement.setAttribute('data-theme', next)
      localStorage.setItem('clubos-theme', next)
    }
  }

  const themedInputStyle = isLight
    ? { ...inputStyle, background: '#FFFFFF', border: '1px solid #CBD5E1', color: '#0F172A', colorScheme: 'light', transition: 'all 0.25s cubic-bezier(0.22, 1, 0.36, 1)' }
    : { ...inputStyle, background: '#111827', colorScheme: 'dark', transition: 'all 0.25s cubic-bezier(0.22, 1, 0.36, 1)' }
  const themedResultCellStyle = isLight
    ? { ...resultCellStyle, background: '#F8FAFC', border: '1px solid #E2E8F0', boxShadow: '0 4px 16px rgba(15, 23, 42, 0.06)' }
    : resultCellStyle
  const themedResultLabelStyle = isLight
    ? { ...resultLabelStyle, color: '#64748B' }
    : resultLabelStyle
  const themedResultValueStyle = isLight
    ? { ...resultValueStyle, color: '#0F172A' }
    : resultValueStyle

  const [height, setHeight] = useState(175)
  const [weight, setWeight] = useState(72)
  const [goal, setGoal] = useState('Maintenance')
  const [flashValue, setFlashValue] = useState(false)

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
    const carbs = Math.max(0, Math.round((calories - protein * 4 - fat * 9) / 4))
    let category = 'Healthy'
    if (bmi < 18.5) category = 'Underweight'
    else if (bmi >= 30) category = 'Obese'
    else if (bmi >= 25) category = 'Overweight'
    let tier = 'Basic'
    if (bmi >= 30 || bmi < 18.5) tier = 'Gold'
    else if (goal !== 'Maintenance') tier = 'Premium'
    return { bmi: bmi.toFixed(1), category, calories, protein, carbs, fat, tier }
  }, [height, weight, goal])

  useEffect(() => {
    if (!result) return
    setFlashValue(true)
    const timer = setTimeout(() => setFlashValue(false), 450)
    return () => clearTimeout(timer)
  }, [result?.bmi, result?.category, result?.calories, result?.protein, result?.carbs, result?.fat, result?.tier])

  if (!open) return null

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: isLight ? 'rgba(15, 23, 42, 0.45)' : 'rgba(5, 8, 15, 0.86)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        zIndex: 9999,
        padding: '20px',
      }}
    >
      <style>{BMI_CSS}</style>
      <div
        className="modal bmi-modal-spring"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bmi-modal-title"
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '480px',
          maxHeight: 'calc(100vh - 40px)',
          overflowY: 'auto',
          padding: '28px',
          borderRadius: '16px',
          background: isLight ? '#FFFFFF' : '#111827',
          border: isLight ? '1px solid #E2E8F0' : '1px solid rgba(255,255,255,0.12)',
          boxShadow: isLight ? '0 12px 32px rgba(15, 23, 42, 0.10)' : '0 24px 64px rgba(0,0,0,0.65)',
          color: isLight ? '#0F172A' : '#F8FAFC',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px',
          }}
        >
          <h2
            id="bmi-modal-title"
            style={{
              margin: 0,
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: '1.35rem',
              lineHeight: 1.2,
              color: isLight ? '#0F172A' : '#F8FAFC',
            }}
          >
            BMI & Macros Calculator
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 16, flex: 'none' }}>
            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={isLight ? 'Switch to Dark mode' : 'Switch to Light mode'}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                cursor: 'pointer',
                padding: '7px 12px',
                borderRadius: 999,
                border: isLight ? '1px solid #CBD5E1' : '1px solid rgba(255,255,255,0.12)',
                background: isLight ? '#F1F5F9' : '#090D16',
                color: isLight ? '#0F172A' : '#F8FAFC',
                fontSize: '0.8rem',
                fontWeight: 700,
              }}
            >
              {isLight ? '🌙 Dark' : '☀️ Light'}
            </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 36,
              height: 36,
              flex: 'none',
              borderRadius: 10,
              border: isLight ? '1px solid #CBD5E1' : '1px solid rgba(255,255,255,0.12)',
              background: isLight ? '#F1F5F9' : '#090D16',
              color: isLight ? '#0F172A' : '#F8FAFC',
              fontSize: '1.25rem',
              lineHeight: 1,
              cursor: 'pointer',
            }}
          >
            ×
          </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <label className="field-label" style={{ display: 'block', color: isLight ? '#0F172A' : '#CBD5E1', fontWeight: 700, fontSize: '0.9rem' }}>
            Height (cm)
            <input
              className="input"
              style={themedInputStyle}
              type="number"
              min="0"
              step="any"
              value={height}
              onChange={e => setHeight(e.target.value)}
            />
          </label>
          <label className="field-label" style={{ display: 'block', color: isLight ? '#0F172A' : '#CBD5E1', fontWeight: 700, fontSize: '0.9rem' }}>
            Weight (kg)
            <input
              className="input"
              style={themedInputStyle}
              type="number"
              min="0"
              step="any"
              value={weight}
              onChange={e => setWeight(e.target.value)}
            />
          </label>
          <label className="field-label" style={{ display: 'block', color: isLight ? '#0F172A' : '#CBD5E1', fontWeight: 700, fontSize: '0.9rem' }}>
            Fitness Goal
            <select
              className="input"
              style={themedInputStyle}
              value={goal}
              onChange={e => setGoal(e.target.value)}
            >
              {GOALS.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </label>
        </div>

        <div
          style={{
            marginTop: '20px',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '12px',
          }}
          aria-live="polite"
        >
          <div className="bmi-result-cell" style={themedResultCellStyle}>
            <span style={themedResultLabelStyle}>BMI Score &amp; Category</span>
            <span className={`bmi-result-value ${flashValue ? 'changed' : ''}`} style={themedResultValueStyle}>
              {result ? `${result.bmi} · ${result.category}` : '—'}
            </span>
          </div>
          <div className="bmi-result-cell" style={themedResultCellStyle}>
            <span style={themedResultLabelStyle}>Daily Calories</span>
            <span className={`bmi-result-value ${flashValue ? 'changed' : ''}`} style={themedResultValueStyle}>
              {result ? `${result.calories.toLocaleString('en-IN')} kcal` : '—'}
            </span>
          </div>
          <div className="bmi-result-cell" style={themedResultCellStyle}>
            <span style={themedResultLabelStyle}>Protein / Carbs / Fat</span>
            <span className={`bmi-result-value ${flashValue ? 'changed' : ''}`} style={themedResultValueStyle}>
              {result ? `${result.protein}g / ${result.carbs}g / ${result.fat}g` : '—'}
            </span>
          </div>
          <div className="bmi-result-cell" style={themedResultCellStyle}>
            <span style={themedResultLabelStyle}>Recommended Tier</span>
              <span className={`bmi-result-value ${flashValue ? 'changed' : ''}`} style={{ ...themedResultValueStyle, color: isLight ? '#047857' : '#10B981' }}>
              {result ? result.tier : '—'}
            </span>
          </div>
        </div>

        <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="btn-primary"
            onClick={onClose}
            style={{ padding: '10px 20px', borderRadius: 10, cursor: 'pointer' }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
