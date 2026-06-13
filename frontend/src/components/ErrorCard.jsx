import Button from './Button.jsx'
import Card from './Card.jsx'

function ErrorCard({ onRetry, className = '' }) {
  return (
    <Card className={className}>
      <div className="flex flex-col items-start gap-4">
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-accent/30 bg-accent/10 text-accent">
          !
        </div>
        <div>
          <div className="text-sm font-medium uppercase tracking-wide text-secondary">
            Error
          </div>
          <p className="mt-2 text-base leading-relaxed text-primary">
            ECHO couldn&apos;t connect to AI right now. Please try again.
          </p>
        </div>
        {onRetry ? <Button onClick={onRetry}>Retry</Button> : null}
      </div>
    </Card>
  )
}

export default ErrorCard
