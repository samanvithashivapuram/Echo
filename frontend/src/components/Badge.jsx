const variantClassNames = {
  accent: 'border border-accent/20 bg-accent/5 text-accent',
  muted: 'border border-border bg-[#fafaf8] text-secondary',
}

function Badge({ children, variant = 'accent', className = '' }) {
  return (
    <span
      className={[
        'inline-flex items-center rounded-full px-3 py-1 text-xs',
        variantClassNames[variant] ?? variantClassNames.accent,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </span>
  )
}

export default Badge
