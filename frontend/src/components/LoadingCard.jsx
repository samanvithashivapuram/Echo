import { motion } from 'framer-motion'

import Card from './Card.jsx'

function LoadingCard({ lines = 3, className = '' }) {
  return (
    <Card className={className}>
      <div className="space-y-3">
        {Array.from({ length: lines }).map((_, index) => (
          <motion.div
            key={index}
            className={`h-4 rounded-full bg-white/10 ${
              index === lines - 1 ? 'w-2/3' : 'w-full'
            }`}
            animate={{ opacity: [0.35, 0.75, 0.35] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}
      </div>
    </Card>
  )
}

export default LoadingCard
