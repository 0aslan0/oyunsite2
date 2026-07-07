'use client'

import { motion } from 'framer-motion'
import { ReactNode } from 'react'

interface EnhancedButtonProps {
  children: ReactNode
  onClick?: (e?: React.MouseEvent) => void
  variant?: 'primary' | 'secondary' | 'gradient' | 'neon' | 'outline' | 'ghost'
  size?: 'sm' | 'md' | 'lg' | 'xl'
  disabled?: boolean
  className?: string
  icon?: ReactNode
  iconPosition?: 'left' | 'right'
  glow?: boolean
  type?: 'button' | 'submit' | 'reset'
}

export function EnhancedButton({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  disabled = false,
  className = '',
  icon,
  iconPosition = 'right',
  glow = true,
  type = 'button'
}: EnhancedButtonProps) {
  const baseStyles = 'relative overflow-hidden font-semibold rounded-xl transition-all duration-300 cursor-pointer'
  
  const sizeStyles = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
    xl: 'px-10 py-5 text-xl'
  }
  
  const variantStyles = {
    primary: 'bg-purple-600 hover:bg-purple-700 text-white shadow-lg',
    secondary: 'bg-slate-700 hover:bg-slate-600 text-white border border-slate-600',
    gradient: 'bg-gradient-to-r from-purple-600 via-pink-500 to-purple-600 text-white animate-gradient',
    neon: 'bg-transparent border-2 border-purple-500 text-purple-400 hover:bg-purple-500/10 hover:text-white hover:border-purple-400',
    outline: 'bg-transparent border-2 border-purple-500 text-purple-400 hover:bg-purple-500/10 hover:text-white',
    ghost: 'bg-transparent text-purple-400 hover:bg-purple-500/10 hover:text-white'
  }
  
  const glowStyles = glow ? 'shadow-glow-sm hover:shadow-glow' : ''
  
  return (
    <motion.button
      whileHover={disabled ? {} : { scale: 1.05, y: -2 }}
      whileTap={disabled ? {} : { scale: 0.98, y: 0 }}
      disabled={disabled}
      onClick={(e) => onClick?.(e)}
      type={type}
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${glowStyles} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
    >
      <span className="relative z-10 flex items-center gap-2">
        {icon && iconPosition === 'left' && icon}
        {children}
        {icon && iconPosition === 'right' && icon}
      </span>
      {variant === 'gradient' && (
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-500 to-purple-600 opacity-0 hover:opacity-100 transition-opacity duration-300" />
      )}
    </motion.button>
  )
}

interface AnimatedIconButtonProps {
  icon: ReactNode
  onClick?: () => void
  className?: string
  size?: 'sm' | 'md' | 'lg'
  color?: 'purple' | 'pink' | 'blue' | 'green'
}

export function AnimatedIconButton({
  icon,
  onClick,
  className = '',
  size = 'md',
  color = 'purple'
}: AnimatedIconButtonProps) {
  const sizeStyles = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12'
  }
  
  const colorStyles = {
    purple: 'bg-purple-600 hover:bg-purple-700',
    pink: 'bg-pink-600 hover:bg-pink-700',
    blue: 'bg-blue-600 hover:bg-blue-700',
    green: 'bg-green-600 hover:bg-green-700'
  }
  
  return (
    <motion.button
      whileHover={{ scale: 1.1, rotate: 5 }}
      whileTap={{ scale: 0.95, rotate: -5 }}
      onClick={onClick}
      className={`${sizeStyles[size]} ${colorStyles[color]} rounded-full flex items-center justify-center text-white shadow-lg hover:shadow-glow-sm transition-all duration-300 ${className}`}
    >
      {icon}
    </motion.button>
  )
}
