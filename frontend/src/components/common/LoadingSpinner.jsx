import { LoaderCircle } from 'lucide-react'

export default function LoadingSpinner({
  message = 'Loading...',
}) {
  return (
    <div role="status"
      className="flex flex-col items-center
        justify-center min-h-64 gap-4">

      <LoaderCircle
        size={36}
        className="animate-spin text-blue-600"
      />

      <p className="text-sm text-slate-500">
        {message}
      </p>

    </div>
  )
}