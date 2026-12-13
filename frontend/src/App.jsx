import { MapPin, ShieldCheck } from 'lucide-react'

function App() {
  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl shadow-lg p-10 max-w-lg w-full text-center">

        <div className="flex justify-center mb-6">
          <div className="bg-blue-100 p-5 rounded-full">
            <MapPin size={48} className="text-blue-600" />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-slate-900">
          Civic Issue Reporter
        </h1>

        <p className="text-slate-500 mt-3">
          Report civic issues. Track progress.
          Build better communities.
        </p>

        <div className="mt-8 flex items-center justify-center gap-2 text-green-600">
          <ShieldCheck size={22} />
          <span className="font-medium">
            Frontend setup successful
          </span>
        </div>

      </div>
    </div>
  )
}

export default App