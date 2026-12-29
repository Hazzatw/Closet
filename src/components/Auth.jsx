import React, { useState } from 'react'
import { registerUser, loginUser, logoutUser } from '../services/firebase'
import './Auth.css'

function Auth({ user }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isRegister, setIsRegister] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (isRegister) {
        await registerUser(email, password)
      } else {
        await loginUser(email, password)
      }
      setEmail('')
      setPassword('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await logoutUser()
    } catch (err) {
      setError(err.message)
    }
  }

  if (user) {
    return (
      <div className="auth-container logged-in">
        <div className="user-info">
          <span className="user-email">{user.email}</span>
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-container">
      <form onSubmit={handleSubmit} className="auth-form">
        <h3>{isRegister ? 'Create Account' : 'Sign In'}</h3>
        
        {error && <div className="auth-error">{error}</div>}
        
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        
        <button type="submit" disabled={loading} className="auth-btn">
          {loading ? 'Loading...' : (isRegister ? 'Register' : 'Sign In')}
        </button>
        
        <button
          type="button"
          onClick={() => {
            setIsRegister(!isRegister)
            setError('')
          }}
          className="toggle-btn"
        >
          {isRegister ? 'Already have an account? Sign In' : "Don't have an account? Register"}
        </button>
      </form>
    </div>
  )
}

export default Auth
