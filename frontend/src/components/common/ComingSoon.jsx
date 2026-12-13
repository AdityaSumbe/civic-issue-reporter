import { Construction } from 'lucide-react'
import PageHeader from './PageHeader'

export default function ComingSoon({ title }) {
  return (
    <>
      <PageHeader
        title={title}
        description="Civic Issue Reporter"
      />

      <div className="bg-white border border-slate-200
        rounded-xl flex flex-col items-center
        justify-center text-center min-h-80 p-6">

        <div className="bg-blue-50 p-5 rounded-full mb-5">
          <Construction size={38} className="text-blue-600" />
        </div>

        <h2 className="text-xl font-semibold text-slate-900">
          {title}
        </h2>

        <p className="text-slate-500 mt-2">
          This module will be available in the next development phases.
        </p>

      </div>
    </>
  )
}