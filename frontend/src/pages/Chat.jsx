/**
 * Premium Chat Page Component
 */
import React, { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Sparkles, Shield, MessageSquare, Bot } from 'lucide-react'
import { chatAPI } from '../utils/api'
import ChatBox from '../components/ChatBox'
import MessageBubble from '../components/MessageBubble'
import Sidebar from '../components/Sidebar'
import ToolRunner from '../components/ToolRunner'
import ReportViewer from '../components/ReportViewer'
import IconButton from '../components/ui/IconButton'

export default function Chat() {
  const { sessionId } = useParams()
  const navigate = useNavigate()
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [sessionTitle, setSessionTitle] = useState('Chat Session')
  const [showToolRunner, setShowToolRunner] = useState(false)
  const [showReportViewer, setShowReportViewer] = useState(false)
  const messagesEndRef = useRef(null)
  const chatContainerRef = useRef(null)

  useEffect(() => {
    loadChatHistory()
  }, [sessionId])

  const loadChatHistory = async () => {
    try {
      const response = await chatAPI.getChatHistory(sessionId)
      setMessages(response.data)
      scrollToBottom()
    } catch (error) {
      console.error('Error loading chat history:', error)
    }
  }

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, 100)
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = async () => {
    if (!input.trim()) return

    const userMessage = {
      role: 'user',
      content: input,
      timestamp: new Date().toISOString()
    }
    setMessages([...messages, userMessage])
    const savedInput = input
    setInput('')
    setLoading(true)

    try {
      let assistantContent = ''
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

      const response = await fetch(`${API_BASE_URL}/chat/message/${sessionId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify({ content: savedInput })
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`)
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value, { stream: true })
        const lines = chunk.split('\n')

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const rawData = line.slice(6).trim()
            if (!rawData) continue

            try {
              const parsed = JSON.parse(rawData)

              if (parsed.done) {
                // Streaming complete
                continue
              } else if (parsed.error) {
                assistantContent += `\n\nError: ${parsed.error}`
              } else if (parsed.content) {
                assistantContent += parsed.content
              }
            } catch {
              // Fallback: treat as raw text
              assistantContent += rawData
            }

            setMessages((prev) => {
              const updated = [...prev]
              if (updated[updated.length - 1]?.role === 'assistant') {
                updated[updated.length - 1] = {
                  ...updated[updated.length - 1],
                  content: assistantContent
                }
              } else {
                updated.push({
                  role: 'assistant',
                  content: assistantContent,
                  timestamp: new Date().toISOString()
                })
              }
              return updated
            })
          }
        }
      }
    } catch (error) {
      console.error('Error sending message:', error)
      setMessages((prev) => [...prev, {
        role: 'assistant',
        content: `Error: ${error.message || 'Failed to get response from the AI agent. Please try again.'}`,
        timestamp: new Date().toISOString()
      }])
    } finally {
      setLoading(false)
    }
  }

  // Empty state suggestions
  const suggestions = [
    { icon: Shield, text: 'Scan a network for vulnerabilities' },
    { icon: Bot, text: 'Explain OWASP Top 10' },
    { icon: Sparkles, text: 'Generate a pentest report template' },
    { icon: MessageSquare, text: 'Help me analyze a suspicious URL' },
  ]

  return (
    <div className="flex h-screen bg-surface-950 overflow-hidden">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="flex items-center justify-between px-4 md:px-6 py-3 border-b border-surface-700/30 bg-surface-900/80 backdrop-blur-xl z-10">
          <div className="flex items-center gap-3">
            <IconButton onClick={() => navigate('/')} variant="ghost" size="sm" title="Back to Dashboard">
              <ArrowLeft className="w-4 h-4" />
            </IconButton>
            <div>
              <h1 className="text-sm font-semibold text-surface-200">{sessionTitle}</h1>
              <p className="text-[10px] text-surface-500">Session #{sessionId}</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyber-green/10 border border-cyber-green/20">
              <div className="w-1.5 h-1.5 rounded-full bg-cyber-green animate-pulse" />
              <span className="text-[10px] font-medium text-cyber-green">Online</span>
            </div>
          </div>
        </header>

        {/* Messages Area */}
        <div ref={chatContainerRef} className="flex-1 overflow-y-auto bg-mesh">
          <div className="max-w-3xl mx-auto px-4 md:px-6 py-6">
            {messages.length === 0 ? (
              /* Empty State */
              <div className="h-full flex flex-col items-center justify-center min-h-[60vh]">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
                  className="text-center"
                >
                  <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-accent-600/20 to-cyber-purple/10 border border-accent-500/15 flex items-center justify-center animate-glow">
                    <Shield className="w-8 h-8 text-accent-400" />
                  </div>
                  <h2 className="text-2xl font-bold gradient-text mb-2">
                    How can I help you today?
                  </h2>
                  <p className="text-sm text-surface-400 max-w-md mx-auto mb-8">
                    I can assist with cybersecurity analysis, penetration testing guidance, and running security tools.
                  </p>

                  {/* Suggestion Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-lg mx-auto">
                    {suggestions.map((suggestion, i) => (
                      <motion.button
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 + i * 0.08, duration: 0.3 }}
                        onClick={() => setInput(suggestion.text)}
                        className="flex items-center gap-2.5 p-3 rounded-xl bg-surface-800/40 border border-surface-700/20 text-left text-sm text-surface-300 hover:text-surface-100 hover:bg-surface-700/40 hover:border-surface-600/40 transition-all duration-200 group"
                      >
                        <suggestion.icon className="w-4 h-4 text-accent-400 group-hover:text-accent-300 flex-shrink-0" />
                        <span>{suggestion.text}</span>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              </div>
            ) : (
              /* Messages */
              <div className="space-y-6">
                {messages.map((message, index) => (
                  <MessageBubble key={index} message={message} index={index} />
                ))}

                {/* Typing Indicator */}
                {loading && !messages[messages.length - 1]?.role !== 'assistant' && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-start gap-3"
                  >
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-accent-600/30 to-cyber-purple/20 border border-accent-500/15 flex items-center justify-center">
                      <Bot className="w-4 h-4 text-accent-400" />
                    </div>
                    <div className="bg-surface-800/70 border border-surface-700/30 px-4 py-3 rounded-2xl rounded-bl-md">
                      <div className="flex gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-accent-400 animate-dot-bounce-1" />
                        <div className="w-2 h-2 rounded-full bg-accent-400 animate-dot-bounce-2" />
                        <div className="w-2 h-2 rounded-full bg-accent-400 animate-dot-bounce-3" />
                      </div>
                    </div>
                  </motion.div>
                )}

                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </div>

        {/* Input Area */}
        <ChatBox
          input={input}
          setInput={setInput}
          onSendMessage={handleSendMessage}
          onShowToolRunner={() => setShowToolRunner(true)}
          onShowReportViewer={() => setShowReportViewer(true)}
          loading={loading}
        />
      </div>

      {/* Modals */}
      {showToolRunner && (
        <ToolRunner onClose={() => setShowToolRunner(false)} sessionId={sessionId} />
      )}
      {showReportViewer && (
        <ReportViewer onClose={() => setShowReportViewer(false)} sessionId={sessionId} />
      )}
    </div>
  )
}
