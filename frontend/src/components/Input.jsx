function Input({ as = 'input', className = '', ...props }) {
  const Component = as

  return (
    <Component
      className={[
        'w-full rounded-lg border border-border bg-transparent px-4 py-3 text-primary placeholder:text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/30 transition-colors duration-200',
        as === 'textarea' ? 'min-h-32 resize-y' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    />
  )
}

export default Input
