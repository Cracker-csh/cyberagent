/**
 * Premium Report Viewer & Generator Modal
 */
import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, FileText, Download, Trash2, AlertCircle, Loader2 } from 'lucide-react'
import { reportsAPI } from '../utils/api'
import Button from './ui/Button'

export default function ReportViewer({ onClose, sessionId }) {
  const [reports, setReports] = useState([])
  const [generating, setGenerating] = useState(false)
  const [title, setTitle] = useState('Security Assessment Report')
  const [target, setTarget] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadReports()
  }, [])

  const loadReports = async () => {
    try {
      const response = await reportsAPI.listReports()
      setReports(response.data)
    } catch (err) {
      setError('Failed to load reports')
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateReport = async () => {
    if (!target.trim()) {
      setError('Please enter a target')
      return
    }
    setGenerating(true)
    setError('')
    try {
      const response = await reportsAPI.generateReport(title, target, sessionId)
      setReports([response.data, ...reports])
      setTitle('Security Assessment Report')
      setTarget('')
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to generate report')
    } finally {
      setGenerating(false)
    }
  }

  const handleDownloadReport = async (reportId) => {
    try {
      const response = await reportsAPI.downloadReport(reportId)
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `report_${reportId}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.parentNode.removeChild(link)
    } catch (err) {
      setError('Failed to download report')
    }
  }

  const handleDeleteReport = async (reportId) => {
    try {
      await reportsAPI.deleteReport(reportId)
      setReports(reports.filter(r => r.id !== reportId))
    } catch (err) {
      setError('Failed to delete report')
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
              <div className="w-10 h-10 rounded-xl bg-cyber-cyan/10 flex items-center justify-center">
                <FileText className="w-5 h-5 text-cyber-cyan" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-surface-100">Security Reports</h2>
                <p className="text-xs text-surface-500">Generate & manage PDF reports</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-surface-400 hover:text-surface-200 hover:bg-surface-700/50 transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5 space-y-6">
            {/* Generate New Report */}
            <div className="space-y-4">
              <h3 className="text-xs font-semibold text-surface-400 uppercase tracking-wider">
                Generate New Report
              </h3>

              {error && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/8 border border-red-500/15">
                  <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                  <p className="text-sm text-red-400">{error}</p>
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-surface-300 mb-1.5">Report Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-surface-800/60 border border-surface-600/30 text-surface-100 focus:outline-none focus:border-accent-500/40 focus:ring-2 focus:ring-accent-500/15 transition-all text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-surface-300 mb-1.5">Target (IP/Domain)</label>
                  <input
                    type="text"
                    value={target}
                    onChange={(e) => setTarget(e.target.value)}
                    placeholder="example.com or 192.168.1.1"
                    className="w-full px-4 py-2.5 rounded-xl bg-surface-800/60 border border-surface-600/30 text-surface-100 placeholder-surface-500 focus:outline-none focus:border-accent-500/40 focus:ring-2 focus:ring-accent-500/15 transition-all text-sm"
                  />
                </div>
              </div>

              <Button
                onClick={handleGenerateReport}
                loading={generating}
                icon={FileText}
                variant="accent"
                size="lg"
                className="w-full"
              >
                {generating ? 'Generating...' : 'Generate PDF Report'}
              </Button>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-surface-700/30" />
              <span className="text-[10px] text-surface-500 uppercase tracking-wider">Your Reports</span>
              <div className="flex-1 h-px bg-surface-700/30" />
            </div>

            {/* Existing Reports */}
            <div>
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-5 h-5 text-accent-400 animate-spin" />
                </div>
              ) : reports.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="w-10 h-10 text-surface-600 mx-auto mb-3" />
                  <p className="text-sm text-surface-500">No reports yet</p>
                  <p className="text-xs text-surface-600 mt-1">Generate your first report above</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {reports.map((report) => (
                    <motion.div
                      key={report.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center justify-between p-3 rounded-xl bg-surface-800/40 border border-surface-700/20 hover:bg-surface-700/40 transition-all group"
                    >
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium text-surface-200 truncate">{report.title}</h4>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-surface-500">Target: {report.target}</span>
                          <span className="text-surface-600">·</span>
                          <span className="text-xs text-surface-500">
                            {new Date(report.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 ml-3">
                        <button
                          onClick={() => handleDownloadReport(report.id)}
                          className="p-2 rounded-lg text-surface-400 hover:text-cyber-cyan hover:bg-cyber-cyan/10 transition-all"
                          title="Download"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteReport(report.id)}
                          className="p-2 rounded-lg text-surface-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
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
