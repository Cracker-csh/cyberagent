/**
 * API Client Configuration
 * Handles all HTTP requests to the CyberAgent backend
 */
import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Add JWT token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      localStorage.removeItem('access_token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth API calls
export const authAPI = {
  register: (email, username, password) =>
    api.post('/auth/register', { email, username, password }),

  login: (email, password) =>
    api.post('/auth/login', { email, password }),

  getCurrentUser: () =>
    api.get('/auth/me'),

  logout: () =>
    api.post('/auth/logout')
}

// Chat API calls
export const chatAPI = {
  createSession: (title) =>
    api.post('/chat/session', { title }),

  getSessions: () =>
    api.get('/chat/sessions'),

  sendMessage: (sessionId, content) =>
    api.post(`/chat/message/${sessionId}`, { content }),

  sendMessageSync: (sessionId, content) =>
    api.post(`/chat/message/${sessionId}/sync`, { content }),

  getChatHistory: (sessionId) =>
    api.get(`/chat/history/${sessionId}`),

  deleteSession: (sessionId) =>
    api.delete(`/chat/session/${sessionId}`)
}

// Tools API calls
export const toolsAPI = {
  listTools: () =>
    api.get('/tools/list'),

  getToolInfo: (toolName) =>
    api.get(`/tools/info/${toolName}`),

  runTool: (toolName, parameters) =>
    api.post('/tools/run', { tool_name: toolName, parameters })
}

// Reports API calls
export const reportsAPI = {
  generateReport: (title, target, sessionId) =>
    api.post('/reports/generate', { title, target, session_id: sessionId }),

  listReports: () =>
    api.get('/reports/list'),

  downloadReport: (reportId) =>
    api.get(`/reports/download/${reportId}`, { responseType: 'blob' }),

  deleteReport: (reportId) =>
    api.delete(`/reports/delete/${reportId}`)
}

/**
 * Stream chat messages via Server-Sent Events
 * Connects to the streaming endpoint and processes chunks in real-time
 * 
 * @param {number} sessionId - Chat session ID
 * @param {string} content - User message content  
 * @param {function} onChunk - Callback for each text chunk received
 * @param {function} onDone - Optional callback when streaming completes
 * @param {function} onError - Optional callback on error
 * @returns {Promise<void>}
 */
export const streamChatMessage = async (sessionId, content, onChunk, onDone, onError) => {
  const token = localStorage.getItem('access_token')
  
  try {
    const response = await fetch(`${API_BASE_URL}/chat/message/${sessionId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ content })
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
              if (onDone) onDone()
            } else if (parsed.error) {
              // Error from server
              if (onError) onError(parsed.error)
              else onChunk(`Error: ${parsed.error}`)
            } else if (parsed.content) {
              // Normal content chunk
              onChunk(parsed.content)
            }
          } catch (parseError) {
            // Fallback: treat as raw text (backwards compatibility)
            onChunk(rawData)
          }
        }
      }
    }
  } catch (error) {
    console.error('Error streaming message:', error)
    if (onError) onError(error.message)
    throw error
  }
}

export default api
