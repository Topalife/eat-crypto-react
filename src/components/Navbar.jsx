import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext'
import AuthModal from './AuthModal'

export default function Navbar({ showHomeLinks = false }) {
  const { t, i18n } = useTranslation()
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [authOpen, setAuthOpen] = useState(false)

  const toggleLang = () => {
    const next = i18n.language === 'ru' ? 'en' : 'ru'
    i18n.changeLanguage(next)
    localStorage.setItem('eat_lang', next)
  }

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  const username = user?.user_metadata?.username || user?.email?.split('@')[0] || 'trader'

  return (
    <>
      <nav className="main-nav">
        {/* Logo */}
        <Link to="/" className="logo">
          <span className="e">EAT</span><span className="c">CRYPTO</span>
        </Link>

        {/* Center links — only on home page */}
        {showHomeLinks && (
          <div className="nav-links">
            <Link to="/leaderboard" className="gold">{t('nav_leaderboard')}</Link>
            <Link to="/roadmap" className="purple">{t('nav_roadmap')}</Link>
            <a href="#stats"      className="nav-link">{t('nav_stats')}</a>
            <a href="#strategies" className="nav-link">{t('nav_strategies')}</a>
            <a href="#rules"      className="nav-link">{t('nav_rules')}</a>
          </div>
        )}

        {/* Right side */}
        <div className="nav-right">
          {/* Lang switcher */}
          <button className="lang-btn" onClick={toggleLang}>
            {i18n.language === 'ru' ? 'EN' : 'RU'}
          </button>

          {user ? (
            <>
              <span className="nav-nick">{username.toUpperCase()}</span>
              <Link to="/dashboard" className="nav-journal-btn">{t('nav_journal')}</Link>
              <button className="nav-signout" onClick={handleSignOut}>{t('nav_logout')}</button>
            </>
          ) : (
            <button className="nav-btn" onClick={() => setAuthOpen(true)}>
              {t('nav_login')}
            </button>
          )}
        </div>
      </nav>

      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
    </>
  )
}
