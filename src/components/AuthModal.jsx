import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function AuthModal({ onClose }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [mode, setMode]       = useState('login') // login | register | reset | new_password
  const [email, setEmail]     = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [username, setUsername] = useState('')
  const [error, setError]     = useState('')
  const [errColor, setErrColor] = useState('var(--red)')
  const [loading, setLoading] = useState(false)

  // Check if opened from password recovery link
  useEffect(() => {
    const hash = window.location.hash
    if (hash.includes('type=recovery')) setMode('new_password')
  }, [])

  const titles = {
    login:        { title: t('auth_login_title'),  sub: t('auth_login_sub')  },
    register:     { title: t('auth_reg_title'),    sub: t('auth_reg_sub')    },
    reset:        { title: t('auth_reset_title'),  sub: t('auth_reset_sub')  },
    new_password: { title: t('auth_newpw_title'),  sub: t('auth_newpw_sub')  },
  }

  const btnLabels = {
    login:        t('auth_btn_login'),
    register:     t('auth_btn_register'),
    reset:        t('auth_btn_reset'),
    new_password: t('auth_btn_savepw'),
  }

  const setErr = (msg, color = 'var(--red)') => {
    setError(msg)
    setErrColor(color)
  }

  const handleSubmit = async () => {
    setErr('')
    setLoading(true)

    try {
      if (mode === 'new_password') {
        if (!password)          return setErr(t('auth_err_password'))
        if (password.length < 6) return setErr(t('auth_err_minpw'))
        if (password !== confirm) return setErr(t('auth_err_pwmatch'))
        const { error } = await supabase.auth.updateUser({ password })
        if (error) throw error
        setErr(t('auth_ok_changed'), 'var(--green)')
        setTimeout(() => { onClose(); navigate('/dashboard') }, 1500)
        return
      }

      if (mode === 'reset') {
        if (!email) return setErr(t('auth_err_email'))
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin
        })
        if (error) throw error
        setErr(t('auth_ok_sent'), 'var(--green)')
        return
      }

      if (!email || !password) return setErr(t('auth_err_fill'))

      if (mode === 'register') {
        if (!username) return setErr(t('auth_err_nick'))
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { data: { username } }
        })
        if (error) throw error
        setErr(t('auth_ok_confirm'), 'var(--green)')
        return
      }

      // login
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      onClose()
      navigate('/dashboard')

    } catch (e) {
      setErr('// ' + (e.message || 'ошибка'))
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSubmit()
  }

  return (
    <div className="auth-modal" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="auth-box">
        <button className="auth-close" onClick={onClose}>✕</button>

        <div className="auth-title">{titles[mode].title}</div>
        <div className="auth-sub">{titles[mode].sub}</div>

        <input
          className="auth-field"
          type="email"
          placeholder={t('auth_email')}
          value={email}
          onChange={e => setEmail(e.target.value)}
          onKeyDown={handleKeyDown}
          style={{ display: mode === 'new_password' ? 'none' : 'block' }}
        />

        {mode === 'register' && (
          <input
            className="auth-field"
            type="text"
            placeholder={t('auth_username')}
            value={username}
            onChange={e => setUsername(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        )}

        {mode !== 'reset' && (
          <input
            className="auth-field"
            type="password"
            placeholder={t('auth_password')}
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        )}

        {mode === 'new_password' && (
          <input
            className="auth-field"
            type="password"
            placeholder={t('auth_confirm_pw')}
            value={confirm}
            onChange={e => setConfirm(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        )}

        <div className="auth-err" style={{ color: errColor }}>{error}</div>

        <button className="auth-submit" onClick={handleSubmit} disabled={loading}>
          <span>{loading ? '...' : btnLabels[mode]}</span>
        </button>

        {/* Switch links */}
        <div className="auth-switch">
          {mode === 'login' && (
            <>{t('auth_no_account')} <a onClick={() => setMode('register')}>{t('auth_register_link')}</a></>
          )}
          {mode === 'register' && (
            <>{t('auth_has_account')} <a onClick={() => setMode('login')}>{t('auth_login_link')}</a></>
          )}
          {mode === 'reset' && (
            <a onClick={() => setMode('login')}>{t('auth_back_login')}</a>
          )}
          {mode === 'new_password' && null}
        </div>

        {/* Forgot password button */}
        {(mode === 'login' || mode === 'register') && (
          <button className="auth-forgot-btn" onClick={() => setMode('reset')}>
            {t('auth_forgot')}
          </button>
        )}
      </div>
    </div>
  )
}
