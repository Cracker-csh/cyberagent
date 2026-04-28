/**
 * Premium Sidebar Component with smooth animations
 */
import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  MessageSquarePlus,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Trash2,
  LayoutDashboard,
  Shield,
  User,
  Moon,
  Sun,
} from 'lucide-react'
import { chatAPI } from '../utils/api'
import { useTheme } from '../contexts/ThemeContext'
import IconButton from './ui/IconButton'

export default function Sidebar({ sessions, user = null, onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [allSessions, setAllSessions] = useState([])
  const [hoveredSession, setHoveredSession] = useState(null)
  const navigate = useNavigate()
  const location = useLocation()
  const { theme, toggleTheme } = useTheme()

  useEffect(() => {
    loadSessions()
  }, [])

  // Sync parent-provided sessions only when they actually exist
  useEffect(() => {
    if (sessions && sessions.length > 0) {
      setAllSessions(sessions)
    }
  }, [sessions])

  const loadSessions = async () => {
    try {
      const response = await chatAPI.getSessions()
      setAllSessions(response.data)
    } catch (error) {
      console.error('Error loading sessions:', error)
    }
  }

  const handleNewChat = async () => {
    try {
      const response = await chatAPI.createSession()
      navigate(`/chat/${response.data.id}`)
    } catch (error) {
      console.error('Error creating session:', error)
    }
  }

  const handleDeleteSession = async (sessionId, e) => {
    e.stopPropagation()
    try {
      await chatAPI.deleteSession(sessionId)
      setAllSessions(allSessions.filter(s => s.id !== sessionId))
      if (location.pathname === `/chat/${sessionId}`) {
        navigate('/')
      }
    } catch (error) {
      console.error('Error deleting session:', error)
    }
  }

  return (
    <motion.aside
      initial={false}
      animate={{ width: sidebarOpen ? 280 : 72 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="relative flex flex-col bg-surface-900/90 border-r border-surface-700/40 backdrop-blur-xl h-full z-30"
    >
      {/* Brand Header */}
      <div className="flex items-center justify-between p-4 border-b border-surface-700/30">
        <AnimatePresence mode="wait">
          {sidebarOpen && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-2.5"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-600 to-cyber-purple flex items-center justify-center shadow-glow-sm">
                <Shield className="w-4 h-4 text-white" />
              </div>
              <span className="text-base font-bold gradient-text tracking-tight">
                CyberAgent
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        <IconButton
          onClick={() => setSidebarOpen(!sidebarOpen)}
          variant="ghost"
          size="sm"
          title={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
        >
          {sidebarOpen ? (
            <ChevronLeft className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </IconButton>
      </div>

      {/* New Chat Button */}
      <div className="p-3">
        <button
          onClick={handleNewChat}
          className={`
            w-full flex items-center gap-2.5 rounded-xl
            bg-gradient-to-r from-accent-600/20 to-cyber-purple/10
            border border-accent-500/20
            text-accent-300 hover:text-accent-200
            hover:from-accent-600/30 hover:to-cyber-purple/20
            hover:border-accent-500/30
            transition-all duration-200 active:scale-[0.97]
            ${sidebarOpen ? 'px-4 py-2.5 justify-start' : 'p-2.5 justify-center'}
          `}
        >
          <MessageSquarePlus className="w-4 h-4 flex-shrink-0" />
          {sidebarOpen && (
            <span className="text-sm font-medium">New Chat</span>
          )}
        </button>
      </div>

      {/* Dashboard Link */}
      <div className="px-3 pb-1">
        <button
          onClick={() => navigate('/')}
          className={`
            w-full flex items-center gap-2.5 rounded-xl transition-all duration-200
            ${location.pathname === '/'
              ? 'bg-surface-700/60 text-surface-100'
              : 'text-surface-400 hover:text-surface-200 hover:bg-surface-700/30'
            }
            ${sidebarOpen ? 'px-4 py-2 justify-start' : 'p-2.5 justify-center'}
          `}
        >
          <LayoutDashboard className="w-4 h-4 flex-shrink-0" />
          {sidebarOpen && <span className="text-sm">Dashboard</span>}
        </button>
      </div>

      {/* Sessions List */}
      <div className="flex-1 overflow-y-auto px-3 pb-2">
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <div className="flex items-center gap-2 px-2 pt-3 pb-2">
                <span className="text-[11px] font-semibold text-surface-500 uppercase tracking-wider">
                  Conversations
                </span>
                <div className="flex-1 h-px bg-surface-700/40" />
              </div>
              <div className="space-y-0.5">
                {allSessions.map((session) => {
                  const isActive = location.pathname === `/chat/${session.id}`
                  return (
                    <div
                      key={session.id}
                      onMouseEnter={() => setHoveredSession(session.id)}
                      onMouseLeave={() => setHoveredSession(null)}
                      className="relative"
                    >
                      <button
                        onClick={() => navigate(`/chat/${session.id}`)}
                        className={`
                          w-full text-left px-3 py-2 rounded-lg text-sm
                          transition-all duration-150 group flex items-center gap-2.5
                          ${isActive
                            ? 'bg-accent-600/15 text-accent-300 border border-accent-500/15'
                            : 'text-surface-400 hover:text-surface-200 hover:bg-surface-700/40 border border-transparent'
                          }
                        `}
                        title={session.title}
                      >
                        <MessageSquare className={`w-3.5 h-3.5 flex-shrink-0 ${isActive ? 'text-accent-400' : 'text-surface-500'}`} />
                        <span className="truncate flex-1">{session.title || 'Untitled Chat'}</span>
                      </button>

                      {/* Delete button on hover */}
                      <AnimatePresence>
                        {hoveredSession === session.id && (
                          <motion.button
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            transition={{ duration: 0.1 }}
                            onClick={(e) => handleDeleteSession(session.id, e)}
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-surface-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                            title="Delete chat"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </motion.button>
                        )}
                      </AnimatePresence>
                    </div>
                  )
                })}

                {allSessions.length === 0 && (
                  <div className="px-3 py-6 text-center">
                    <MessageSquare className="w-8 h-8 mx-auto text-surface-600 mb-2" />
                    <p className="text-xs text-surface-500">No conversations yet</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Section - User Profile & Controls */}
      <div className="border-t border-surface-700/30 p-3 space-y-1">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className={`
            w-full flex items-center gap-2.5 rounded-xl text-surface-400 hover:text-surface-200
            hover:bg-surface-700/30 transition-all duration-200
            ${sidebarOpen ? 'px-4 py-2 justify-start' : 'p-2.5 justify-center'}
          `}
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 flex-shrink-0" />
          ) : (
            <Moon className="w-4 h-4 flex-shrink-0" />
          )}
          {sidebarOpen && (
            <span className="text-sm">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
          )}
        </button>

        {/* User Info */}
        {sidebarOpen && user && (
          <div className="flex items-center gap-2.5 px-3 py-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-accent-600 to-cyber-cyan flex items-center justify-center text-xs font-bold text-white">
              {user.username?.[0]?.toUpperCase() || <User className="w-3.5 h-3.5" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-surface-200 truncate">{user.username}</p>
              <p className="text-[10px] text-surface-500 truncate">{user.email}</p>
            </div>
          </div>
        )}

        {/* Logout */}
        <button
          onClick={onLogout}
          className={`
            w-full flex items-center gap-2.5 rounded-xl
            text-surface-500 hover:text-red-400 hover:bg-red-500/8
            transition-all duration-200
            ${sidebarOpen ? 'px-4 py-2 justify-start' : 'p-2.5 justify-center'}
          `}
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          {sidebarOpen && <span className="text-sm">Logout</span>}
        </button>
      </div>
    </motion.aside>
  )
}
