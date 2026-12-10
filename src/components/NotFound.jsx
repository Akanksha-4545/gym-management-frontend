import { useNavigate } from 'react-router-dom'

export default function NotFound() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#090D16', color: '#F8FAFC', padding: '2rem', textAlign: 'center' }}>
      <div>
        <h1 style={{ fontSize: '4rem', margin: 0, color: '#6366F1' }}>404</h1>
        <h2 style={{ margin: '0.5rem 0 1rem' }}>Page Not Found</h2>
        <p style={{ color: '#94A3B8', marginBottom: '1.5rem' }}>The page you are looking for does not exist.</p>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
          <button onClick={() => window.location.href = '/'} style={{ background: '#6366F1', color: '#fff', border: 'none', padding: '0.6rem 1.2rem', borderRadius: '8px', cursor: 'pointer' }}>Return to Homepage</button>
          <button onClick={() => window.history.back()} style={{ background: '#131A2A', color: '#F8FAFC', border: '1px solid #1f2937', padding: '0.6rem 1.2rem', borderRadius: '8px', cursor: 'pointer' }}>Go Back</button>
        </div>
      </div>
    </div>
  )
}
