/**
 * Premium Chat Input Box Component
 * Sticky bottom with glow effects and tool buttons
 */
import React, { useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Send, Wrench, FileText, Paperclip } from 'lucide-react'
import IconButton from './ui/IconButton'

export default function ChatBox({
  input,
  setInput,
  onSendMessage,
  onShowToolRunner,
  onShowReportViewer,
  loading
}) {
  const textareaRef = useRef(null)

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      onSendMessage()
    }
  }

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = 'auto'
      textarea.style.height = Math.min(textarea.scrollHeight, 160) + 'px'
    }
  }, [input])

  return (
    <div className="sticky bottom-0 w-full bg-gradient-to-t from-surface-900 via-surface-900/98 to-surface-900/80 backdrop-blur-xl pt-2 pb-4 px-4 md:px-6">
      <div className="max-w-3xl mx-auto">
        {/* Tool Action Buttons */}
        <div className="flex items-center gap-2 mb-2">
          <button
            onClick={onShowToolRunner}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium
              text-surface-400 hover:text-accent-300 bg-surface-800/50 hover:bg-accent-500/10
              border border-surface-700/30 hover:border-accent-500/20
              transition-all duration-200"
          >
            <Wrench className="w-3.5 h-3.5" />
            Run Tool
          </button>
          <button
            onClick={onShowReportViewer}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium
              text-surface-400 hover:text-cyber-cyan bg-surface-800/50 hover:bg-cyber-cyan/10
              border border-surface-700/30 hover:border-cyber-cyan/20
              transition-all duration-200"
          >
            <FileText className="w-3.5 h-3.5" />
            Report
          </button>
        </div>

        {/* Input Area */}
        <div className={`
          relative flex items-end gap-2 p-2 rounded-2xl
          bg-surface-800/60 border transition-all duration-300
          ${input.trim()
            ? 'border-accent-500/30 shadow-glow-sm'
            : 'border-surface-700/30 hover:border-surface-600/50'
          }
        `}>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about cybersecurity, penetration testing, or security tools..."
            disabled={loading}
            rows="1"
            className="flex-1 px-3 py-2 bg-transparent border-none text-surface-100 placeholder-surface-500 
              focus:outline-none resize-none text-sm leading-relaxed
              disabled:opacity-40 disabled:cursor-not-allowed
              min-h-[40px] max-h-[160px]"
          />

          {/* Send Button */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={onSendMessage}
            disabled={loading || !input.trim()}
            className={`
              flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center
              transition-all duration-200
              ${input.trim() && !loading
                ? 'bg-gradient-to-r from-accent-600 to-accent-500 text-white shadow-glow-sm hover:shadow-glow-md'
                : 'bg-surface-700/40 text-surface-500 cursor-not-allowed'
              }
              disabled:opacity-40
            `}
          >
            {loading ? (
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-current animate-dot-bounce-1" />
                <div className="w-1.5 h-1.5 rounded-full bg-current animate-dot-bounce-2" />
                <div className="w-1.5 h-1.5 rounded-full bg-current animate-dot-bounce-3" />
              </div>
            ) : (
              <Send className="w-4 h-4" />
            )}
          </motion.button>
        </div>

        {/* Disclaimer */}
        <p className="text-[10px] text-surface-600 text-center mt-2 select-none">
          CyberAgent may produce inaccurate information. Verify before acting on security recommendations.
        </p>
      </div>
    </div>
  )
}
