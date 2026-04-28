/**
 * Premium Message Bubble Component
 * With markdown rendering, copy-to-clipboard, and animations
 */
import React, { useState } from 'react'
import { motion } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { Copy, Check, Bot, User } from 'lucide-react'

export default function MessageBubble({ message, index = 0 }) {
  const [copiedCode, setCopiedCode] = useState(null)
  const [copiedMessage, setCopiedMessage] = useState(false)
  const isUser = message.role === 'user'

  const handleCopyCode = (code, id) => {
    navigator.clipboard.writeText(code)
    setCopiedCode(id)
    setTimeout(() => setCopiedCode(null), 2000)
  }

  const handleCopyMessage = () => {
    navigator.clipboard.writeText(message.content)
    setCopiedMessage(true)
    setTimeout(() => setCopiedMessage(false), 2000)
  }

  const CodeBlock = ({ node, inline, className, children, ...props }) => {
    const match = /language-(\w+)/.exec(className || '')
    const code = String(children).replace(/\n$/, '')
    const blockId = `code-${index}-${code.substring(0, 20)}`

    if (!inline && match) {
      return (
        <div className="relative group my-3 rounded-xl overflow-hidden border border-surface-700/30">
          {/* Language badge + copy button */}
          <div className="flex items-center justify-between px-4 py-2 bg-surface-800/80 border-b border-surface-700/30">
            <span className="text-[11px] font-medium text-accent-400 uppercase tracking-wider">
              {match[1]}
            </span>
            <button
              onClick={() => handleCopyCode(code, blockId)}
              className="flex items-center gap-1.5 text-[11px] text-surface-400 hover:text-surface-200 transition-colors"
            >
              {copiedCode === blockId ? (
                <>
                  <Check className="w-3 h-3 text-cyber-green" />
                  <span className="text-cyber-green">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
          <SyntaxHighlighter
            style={oneDark}
            language={match[1]}
            PreTag="div"
            customStyle={{
              margin: 0,
              padding: '1rem',
              background: 'rgba(6, 10, 20, 0.7)',
              fontSize: '0.8125rem',
              borderRadius: 0,
            }}
            {...props}
          >
            {code}
          </SyntaxHighlighter>
        </div>
      )
    }

    return (
      <code className="bg-accent-500/12 text-accent-300 px-1.5 py-0.5 rounded-md text-[0.85em] font-mono" {...props}>
        {children}
      </code>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1], delay: 0.05 }}
      className={`flex gap-3 group ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      {/* Bot Avatar */}
      {!isUser && (
        <div className="flex-shrink-0 mt-1">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-accent-600/30 to-cyber-purple/20 border border-accent-500/15 flex items-center justify-center">
            <Bot className="w-4 h-4 text-accent-400" />
          </div>
        </div>
      )}

      <div className={`max-w-[75%] min-w-0 ${isUser ? 'order-first' : ''}`}>
        <div
          className={`
            relative px-4 py-3 rounded-2xl
            ${isUser
              ? 'bg-gradient-to-br from-accent-600 to-accent-500 text-white rounded-br-md shadow-glow-sm'
              : 'bg-surface-800/70 text-surface-200 rounded-bl-md border border-surface-700/30 shadow-inner-glow'
            }
          `}
        >
          {/* Message Content */}
          <div className={`prose-chat ${isUser ? 'text-white/95' : ''}`}>
            <ReactMarkdown
              components={{
                code: CodeBlock,
                pre: ({ children }) => <>{children}</>,
                a: ({ children, href }) => (
                  <a href={href} target="_blank" rel="noopener noreferrer" className="text-accent-300 hover:text-accent-200 underline underline-offset-2">
                    {children}
                  </a>
                ),
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>

          {/* Copy message button (visible on hover) */}
          {!isUser && (
            <button
              onClick={handleCopyMessage}
              className="absolute -bottom-6 left-0 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-[11px] text-surface-500 hover:text-surface-300"
            >
              {copiedMessage ? (
                <>
                  <Check className="w-3 h-3 text-cyber-green" />
                  <span className="text-cyber-green">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Timestamp */}
        {message.timestamp && (
          <div className={`text-[10px] text-surface-500 mt-1.5 px-1 ${isUser ? 'text-right' : 'text-left'}`}>
            {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        )}
      </div>

      {/* User Avatar */}
      {isUser && (
        <div className="flex-shrink-0 mt-1">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-accent-500 to-cyber-cyan flex items-center justify-center">
            <User className="w-4 h-4 text-white" />
          </div>
        </div>
      )}
    </motion.div>
  )
}
