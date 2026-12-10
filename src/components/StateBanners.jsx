export function LoadingBanner({ text = 'Loading...' }) {
  return <div style={{ padding: '1rem', textAlign: 'center', color: '#94A3B8' }}>{text}</div>
}
export function EmptyBanner({ text = 'No records found.' }) {
  return <div style={{ padding: '1rem', textAlign: 'center', color: '#94A3B8' }}>{text}</div>
}
export function ApiErrorBanner({ text = 'Failed to load data.' }) {
  return <div style={{ padding: '1rem', textAlign: 'center', color: '#EF4444' }}>{text}</div>
}
