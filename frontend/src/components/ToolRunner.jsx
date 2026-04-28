/**
 * Premium Tool Runner Modal Component
 */
import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Play, Terminal, AlertTriangle, ChevronDown } from 'lucide-react'
import { toolsAPI } from '../utils/api'
import Button from './ui/Button'

const TOOLS = [
  { name: 'nmap_scan', label: 'Nmap Scanner', desc: 'Network port scanning & discovery', params: ['target', 'flags'], icon: '🌐' },
  { name: 'whois_lookup', label: 'WHOIS Lookup', desc: 'Domain registration info', params: ['domain'], icon: '🔍' },
  { name: 'dig_lookup', label: 'DIG DNS', desc: 'DNS record lookup', params: ['domain'], icon: '📡' },
  { name: 'nikto_scan', label: 'Nikto Scanner', desc: 'Web server vulnerability scan', params: ['target', 'port'], icon: '🕷️' },
  { name: 'gobuster_scan', label: 'GoBuster', desc: 'Directory brute force', params: ['target', 'wordlist'], icon: '📂' },
  { name: 'sqlmap_scan', label: 'SQLMap', desc: 'SQL injection testing', params: ['url', 'method'], icon: '💉' },
]

export default function ToolRunner({ onClose, sessionId }) {
  const [selectedTool, setSelectedTool] = useState('nmap_scan')
  const [params, setParams] = useState({})
  const [output, setOutput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const currentTool = TOOLS.find(t => t.name === selectedTool)

  const handleParamChange = (param, value) => {
    setParams({ ...params, [param]: value })
  }

  const handleRunTool = async () => {
    setError('')
    setOutput('')
    setLoading(true)

    try {
      const response = await toolsAPI.runTool(selectedTool, params)
      if (response.data.success) {
        setOutput(response.data.output)
      } else {
        setError(response.data.error || 'Tool execution failed')
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Error running tool')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
          className="glass-card rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-surface-700/30">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent-500/15 flex items-center justify-center">
                <Terminal className="w-5 h-5 text-accent-400" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-surface-100">Security Tools</h2>
                <p className="text-xs text-surface-500">Run Kali Linux security tools</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-surface-400 hover:text-surface-200 hover:bg-surface-700/50 transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5 space-y-5">
            {/* Tool Selection Grid */}
            <div>
              <label className="block text-xs font-semibold text-surface-400 uppercase tracking-wider mb-3">
                Select Tool
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {TOOLS.map((tool) => (
                  <button
                    key={tool.name}
                    onClick={() => {
                      setSelectedTool(tool.name)
                      setParams({})
                      setOutput('')
                      setError('')
                    }}
                    className={`
                      p-3 rounded-xl text-left transition-all duration-200 border
                      ${selectedTool === tool.name
                        ? 'bg-accent-500/10 border-accent-500/25 text-accent-300'
                        : 'bg-surface-800/40 border-surface-700/20 text-surface-400 hover:text-surface-200 hover:bg-surface-700/40'
                      }
                    `}
                  >
                    <span className="text-lg">{tool.icon}</span>
                    <div className="text-sm font-medium mt-1">{tool.label}</div>
                    <div className="text-[10px] text-surface-500 mt-0.5">{tool.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Parameters */}
            {currentTool && (
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-surface-400 uppercase tracking-wider">
                  Parameters
                </label>
                {currentTool.params.map((param) => (
                  <div key={param}>
                    <label className="block text-sm font-medium text-surface-300 mb-1.5 capitalize">
                      {param}
                    </label>
                    <input
                      type="text"
                      value={params[param] || ''}
                      onChange={(e) => handleParamChange(param, e.target.value)}
                      placeholder={`Enter ${param}`}
                      className="w-full px-4 py-2.5 rounded-xl bg-surface-800/60 border border-surface-600/30 text-surface-100 placeholder-surface-500 focus:outline-none focus:border-accent-500/40 focus:ring-2 focus:ring-accent-500/15 transition-all text-sm"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Warning */}
            <div className="flex items-start gap-3 p-3 rounded-xl bg-amber-500/5 border border-amber-500/15">
              <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-amber-300/80 leading-relaxed">
                Only run these tools on systems you own or have explicit permission to test. Unauthorized security testing is illegal.
              </p>
            </div>

            {/* Run Button */}
            <Button
              onClick={handleRunTool}
              loading={loading}
              icon={Play}
              size="lg"
              className="w-full"
            >
              {loading ? 'Running...' : 'Run Tool'}
            </Button>

            {/* Output */}
            {(output || error) && (
              <div>
                <label className="block text-xs font-semibold text-surface-400 uppercase tracking-wider mb-2">
                  Output
                </label>
                <div className="bg-surface-950 border border-surface-700/30 rounded-xl p-4 font-mono text-sm max-h-64 overflow-y-auto">
                  {error && <div className="text-red-400">{error}</div>}
                  {output && <pre className="whitespace-pre-wrap text-cyber-cyan/90">{output}</pre>}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-surface-700/30 p-5">
            <Button onClick={onClose} variant="secondary" className="w-full">
              Close
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
