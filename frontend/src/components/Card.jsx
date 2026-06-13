import { motion } from 'framer-motion'

function Card({ children, className = '' }) {
  return (
    <motion.div
      whileHover={{ y: -2, boxShadow: '0 8px 24px rgba(91, 92, 230, 0.08)' }}
      className={[
        'rounded-2xl border border-border bg-surface p-6 shadow-premium transition-shadow duration-200',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </motion.div>
  )
}

export default Card
