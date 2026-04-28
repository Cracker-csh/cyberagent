/**
 * Premium Dashboard Page Component
 */
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  MessageSquarePlus,
  Shield,
  Terminal,
  FileText,
  MessageSquare,
  ArrowRight,
  Zap,
  Clock,
  Loader2,
} from 'lucide-react'
import { chatAPI, authAPI } from '../utils/api'
import Sidebar from '../components/Sidebar'
import Button from '../components/ui/Button'

export default function Dashboard() {
  const [sessions, setSessions] = useState([])
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [userRes, sessionsRes] = await Promise.all([
        authAPI.getCurrentUser(),
        chatAPI.getSessions()
      ])
      setUser(userRes.data)
      setSessions(sessionsRes.data)
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleNewSession = async () => {
    setCreating(true)
    try {
      const response = await chatAPI.createSession(`Chat ${new Date().toLocaleString()}`)
      navigate(`/chat/${response.data.id}`)
    } catch (error) {
      console.error('Error creating session:', error)
    } finally {
      setCreating(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  const features = [
    {
      icon: MessageSquare,
      title: 'AI Chat Assistant',
      desc: 'Get expert cybersecurity guidance powered by Claude AI',
      gradient: 'from-accent-600/15 to-accent-500/5',
      iconColor: 'text-accent-400',
      borderColor: 'border-accent-500/10',
    },
    {
      icon: Terminal,
      title: 'Tool Integration',
      desc: 'Run nmap, sqlmap, nikto, and other Kali Linux tools directly',
      gradient: 'from-cyber-purple/15 to-cyber-purple/5',
      iconColor: 'text-cyber-purple',
      borderColor: 'border-cyber-purple/10',
    },
    {
      icon: FileText,
      title: 'Report Generation',
      desc: 'Generate professional PDF penetration testing reports',
      gradient: 'from-cyber-cyan/15 to-cyber-cyan/5',
      iconColor: 'text-cyber-cyan',
      borderColor: 'border-cyber-cyan/10',
    },
  ]

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08 }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.4, 0, 0.2, 1] } }
  }

  return (
    <div className="flex h-screen bg-surface-950 overflow-hidden">
      {/* Sidebar */}
      <Sidebar sessions={sessions} user={user} onLogout={handleLogout} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto bg-mesh">
        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="w-6 h-6 text-accent-400 animate-spin" />
              <span className="text-sm text-surface-400">Loading dashboard...</span>
            </div>
          </div>
        ) : (
          <div className="flex-1 px-6 md:px-10 py-8 max-w-5xl mx-auto w-full">
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {/* Welcome Header */}
              <motion.div variants={itemVariants} className="mb-10">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-4 h-4 text-accent-400" />
                  <span className="text-xs font-semibold text-accent-400 uppercase tracking-wider">Dashboard</span>
                </div>
                <h1 className="text-3xl md:text-4xl font-bold text-surface-100 mb-2">
                  Welcome back, <span className="gradient-text">{user?.username}</span>
                </h1>
                <p className="text-surface-400 text-sm md:text-base max-w-lg">
                  Your AI-powered cybersecurity assistant is ready. Start a new conversation or continue where you left off.
                </p>
              </motion.div>

              {/* New Chat CTA */}
              <motion.div variants={itemVariants} className="mb-10">
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-accent-600/10 via-surface-800/60 to-cyber-purple/5 border border-accent-500/15 p-6 md:p-8">
                  {/* Decorative glow */}
                  <div className="absolute top-0 right-0 w-64 h-64 bg-accent-600/8 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

                  <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent-600 to-accent-500 flex items-center justify-center shadow-glow-md">
                        <Shield className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-surface-100">Start a Security Session</h3>
                        <p className="text-sm text-surface-400">Analyze vulnerabilities, run tools, or generate reports</p>
                      </div>
                    </div>
                    <Button
                      onClick={handleNewSession}
                      loading={creating}
                      icon={MessageSquarePlus}
                      size="lg"
                    >
                      {creating ? 'Creating...' : 'New Chat'}
                    </Button>
                  </div>
                </div>
              </motion.div>

              {/* Features Grid */}
              <motion.div variants={itemVariants} className="mb-10">
                <h2 className="text-xs font-semibold text-surface-500 uppercase tracking-wider mb-4">Capabilities</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {features.map((feature, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 + i * 0.1, duration: 0.4 }}
                      className={`p-5 rounded-xl bg-gradient-to-br ${feature.gradient} border ${feature.borderColor} hover:border-surface-600/40 transition-all duration-300 group`}
                    >
                      <div className={`w-10 h-10 rounded-xl bg-surface-800/60 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300`}>
                        <feature.icon className={`w-5 h-5 ${feature.iconColor}`} />
                      </div>
                      <h3 className="text-sm font-semibold text-surface-200 mb-1">{feature.title}</h3>
                      <p className="text-xs text-surface-400 leading-relaxed">{feature.desc}</p>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* Recent Sessions */}
              {sessions.length > 0 && (
                <motion.div variants={itemVariants}>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xs font-semibold text-surface-500 uppercase tracking-wider flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5" />
                      Recent Conversations
                    </h2>
                    <span className="text-[10px] text-surface-600">{sessions.length} total</span>
                  </div>
                  <div className="space-y-1.5">
                    {sessions.slice(0, 5).map((session, i) => (
                      <motion.button
                        key={session.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 + i * 0.05 }}
                        onClick={() => navigate(`/chat/${session.id}`)}
                        className="w-full flex items-center justify-between p-3 rounded-xl bg-surface-800/30 border border-surface-700/15 hover:bg-surface-700/40 hover:border-surface-600/30 text-left transition-all duration-200 group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <MessageSquare className="w-4 h-4 text-surface-500 flex-shrink-0 group-hover:text-accent-400 transition-colors" />
                          <span className="text-sm text-surface-300 group-hover:text-surface-100 truncate transition-colors">
                            {session.title || 'Untitled Chat'}
                          </span>
                        </div>
                        <ArrowRight className="w-4 h-4 text-surface-600 group-hover:text-accent-400 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}
            </motion.div>
          </div>
        )}
      </div>
    </div>
  )
}
