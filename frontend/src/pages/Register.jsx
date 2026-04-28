/**
 * Premium Register Page Component
 */
import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, User, ArrowRight, Shield, Eye, EyeOff, CheckCircle2 } from 'lucide-react'
import { authAPI } from '../utils/api'
import Button from '../components/ui/Button'

export default function Register() {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }

    setLoading(true)

    try {
      await authAPI.register(email, username, password)
      navigate('/login?registered=true')
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Password strength
  const passwordChecks = [
    { label: '8+ characters', met: password.length >= 8 },
    { label: 'Matches confirm', met: password && confirmPassword && password === confirmPassword },
  ]

  return (
    <div className="min-h-screen bg-surface-950 flex items-center justify-center px-4 relative overflow-hidden">
      {/* Animated Background */}
      <div className="animated-bg" />

      {/* Decorative Orbs */}
      <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-cyber-purple/5 rounded-full blur-[120px] animate-pulse-soft" />
      <div className="absolute bottom-1/3 left-1/4 w-80 h-80 bg-accent-600/5 rounded-full blur-[100px] animate-pulse-soft" style={{ animationDelay: '1.5s' }} />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
        className="w-full max-w-md relative z-10"
      >
        {/* Logo & Brand */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-accent-600 to-cyber-purple flex items-center justify-center shadow-glow-md">
            <Shield className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-3xl font-bold gradient-text mb-1">Create Account</h1>
          <p className="text-sm text-surface-400">Join CyberAgent today</p>
        </div>

        {/* Register Card */}
        <div className="glass-card rounded-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Error Alert */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2.5 p-3 rounded-xl bg-red-500/8 border border-red-500/15 text-red-400 text-sm"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0" />
                {error}
              </motion.div>
            )}

            {/* Username Input */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-surface-300">Username</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Choose a username"
                  required
                  minLength="3"
                  maxLength="50"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-800/60 border border-surface-600/40 text-surface-100 placeholder-surface-500 focus:outline-none focus:border-accent-500/50 focus:ring-2 focus:ring-accent-500/20 transition-all text-sm"
                />
              </div>
            </div>

            {/* Email Input */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-surface-300">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-800/60 border border-surface-600/40 text-surface-100 placeholder-surface-500 focus:outline-none focus:border-accent-500/50 focus:ring-2 focus:ring-accent-500/20 transition-all text-sm"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-surface-300">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 characters"
                  required
                  minLength="8"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-surface-800/60 border border-surface-600/40 text-surface-100 placeholder-surface-500 focus:outline-none focus:border-accent-500/50 focus:ring-2 focus:ring-accent-500/20 transition-all text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-500 hover:text-surface-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Confirm Password Input */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-surface-300">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat your password"
                  required
                  minLength="8"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-800/60 border border-surface-600/40 text-surface-100 placeholder-surface-500 focus:outline-none focus:border-accent-500/50 focus:ring-2 focus:ring-accent-500/20 transition-all text-sm"
                />
              </div>
            </div>

            {/* Password strength indicators */}
            {password && (
              <div className="flex gap-3">
                {passwordChecks.map((check, i) => (
                  <div key={i} className="flex items-center gap-1.5">
                    <CheckCircle2 className={`w-3 h-3 ${check.met ? 'text-cyber-green' : 'text-surface-600'}`} />
                    <span className={`text-[11px] ${check.met ? 'text-cyber-green' : 'text-surface-500'}`}>
                      {check.label}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Register Button */}
            <Button
              type="submit"
              loading={loading}
              size="lg"
              className="w-full mt-2"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
              {!loading && <ArrowRight className="w-4 h-4 ml-1" />}
            </Button>
          </form>

          {/* Login Link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-surface-400">
              Already have an account?{' '}
              <Link
                to="/login"
                className="text-accent-400 hover:text-accent-300 font-medium transition-colors"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-[11px] text-surface-600">
          Only test systems you own or have explicit permission to test.
        </p>
      </motion.div>
    </div>
  )
}
