'use client'

export function PageSkeleton() {
  return (
    <div className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="space-y-2">
          <div className="skeleton h-8 w-1/3 rounded-lg" />
          <div className="skeleton h-4 w-1/2 rounded-lg" />
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass-card rounded-2xl p-6 space-y-4">
              <div className="skeleton h-4 w-3/4 rounded-lg" />
              <div className="skeleton h-3 w-1/2 rounded-lg" />
              <div className="skeleton h-20 rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function ButtonSkeleton() {
  return <div className="skeleton h-10 w-full rounded-xl" />
}

export function InputSkeleton() {
  return <div className="skeleton h-10 w-full rounded-xl" />
}

export function CardSkeleton() {
  return (
    <div className="glass-card rounded-2xl p-6 space-y-4">
      <div className="skeleton h-4 w-3/4 rounded-lg" />
      <div className="skeleton h-3 w-1/2 rounded-lg" />
      <div className="skeleton h-20 rounded-lg" />
    </div>
  )
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      <div className="flex gap-4">
        <div className="skeleton h-4 flex-1 rounded-lg" />
        <div className="skeleton h-4 flex-1 rounded-lg" />
        <div className="skeleton h-4 flex-1 rounded-lg" />
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4">
          <div className="skeleton h-4 flex-1 rounded-lg" />
          <div className="skeleton h-4 flex-1 rounded-lg" />
          <div className="skeleton h-4 flex-1 rounded-lg" />
        </div>
      ))}
    </div>
  )
}
