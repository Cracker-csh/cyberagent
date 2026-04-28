/**
 * Reusable Button component
 */
import React from 'react'

export default function Button({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  loading = false,
  icon: Icon,
  ...props
}) {
  const baseClasses = 'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-200 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500/50 disabled:opacity-40 disabled:pointer-events-none'

  const variants = {
    primary: 'bg-gradient-to-r from-accent-600 to-accent-500 text-white hover:from-accent-500 hover:to-accent-400 shadow-glow-sm hover:shadow-glow-md active:scale-[0.97]',
    secondary: 'bg-surface-700/60 text-surface-200 hover:bg-surface-700 hover:text-white border border-surface-600/50 active:scale-[0.97]',
    ghost: 'text-surface-400 hover:text-surface-200 hover:bg-surface-700/50 active:scale-[0.97]',
    danger: 'bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:text-red-300 border border-red-500/20 active:scale-[0.97]',
    accent: 'bg-gradient-to-r from-cyber-cyan/20 to-accent-500/20 text-cyber-cyan hover:from-cyber-cyan/30 hover:to-accent-500/30 border border-cyber-cyan/20 active:scale-[0.97]',
  }

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base',
    xl: 'px-8 py-3.5 text-base',
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading ? (
        <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ) : Icon ? (
        <Icon className="w-4 h-4" />
      ) : null}
      {children}
    </button>
  )
}
