import { motion } from 'framer-motion'

const baseClassName =
  'inline-flex items-center justify-center rounded-lg px-4 py-3 text-sm font-medium transition-colors duration-200 focus:outline-none focus:ring-1 focus:ring-accent/30 disabled:cursor-not-allowed disabled:opacity-60'

const variantClassNames = {
  primary: 'bg-accent text-white hover:bg-accent-hover',
  ghost: 'border border-border bg-transparent text-primary hover:border-accent',
}

function Button({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  fullWidth = false,
  disabled = false,
  className = '',
}) {
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      whileHover={disabled ? undefined : { scale: 1.02 }}
      whileTap={disabled ? undefined : { scale: 0.98 }}
      className={[
        baseClassName,
        variantClassNames[variant] ?? variantClassNames.primary,
        fullWidth ? 'w-full' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </motion.button>
  )
}

export default Button
