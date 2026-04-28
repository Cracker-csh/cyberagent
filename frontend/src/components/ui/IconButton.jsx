/**
 * Reusable Icon Button component
 */
import React from 'react'

export default function IconButton({
  children,
  onClick,
  variant = 'ghost',
  size = 'md',
  className = '',
  disabled = false,
  title,
  ...props
}) {
  const baseClasses = 'inline-flex items-center justify-center rounded-xl transition-all duration-200 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500/50 disabled:opacity-40 disabled:pointer-events-none'

  const variants = {
    ghost: 'text-surface-400 hover:text-surface-200 hover:bg-surface-700/50 active:scale-95',
    subtle: 'text-surface-300 bg-surface-700/30 hover:bg-surface-700/60 hover:text-surface-100 active:scale-95',
    primary: 'text-white bg-accent-600 hover:bg-accent-500 shadow-glow-sm hover:shadow-glow-md active:scale-95',
    danger: 'text-red-400 hover:text-red-300 hover:bg-red-500/10 active:scale-95',
  }

  const sizes = {
    sm: 'w-8 h-8 text-sm',
    md: 'w-10 h-10 text-base',
    lg: 'w-12 h-12 text-lg',
  }

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
