import { Inbox } from 'lucide-react'

export default function EmptyState({
  title = 'No records found',
  description = 'There is nothing to display yet.',
}) {
  return (
    <div className="flex flex-col items-center
      justify-center text-center py-12 px-4">

      <div className="bg-slate-100 rounded-full p-5 mb-4">
        <Inbox size={32} className="text-slate-400" />
      </div>

      <h3 className="font-semibold text-slate-800">
        {title}
      </h3>

      <p className="text-sm text-slate-500 mt-2">
        {description}
      </p>

    </div>
  )
}