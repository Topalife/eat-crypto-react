import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Home        from './pages/Home'
import Dashboard   from './pages/Dashboard'
import Leaderboard from './pages/Leaderboard'
import Roadmap     from './pages/Roadmap'

// Protected route wrapper
function PrivateRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div style={{color:'var(--cyan)',fontFamily:'Share Tech Mono',padding:'40px',textAlign:'center'}}>// загрузка...</div>
  return user ? children : <Navigate to="/" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/"            element={<Home />} />
      <Route path="/leaderboard" element={<Leaderboard />} />
      <Route path="/roadmap"     element={<Roadmap />} />
      <Route path="/dashboard"   element={
        <PrivateRoute><Dashboard /></PrivateRoute>
      } />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
