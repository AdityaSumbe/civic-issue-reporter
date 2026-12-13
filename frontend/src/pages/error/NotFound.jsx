import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-100
      flex items-center justify-center p-6">

      <div className="text-center">

        <h1 className="text-6xl font-bold text-slate-900">
          404
        </h1>

        <h2 className="text-2xl font-semibold mt-4">
          Page not found
        </h2>

        <p className="text-slate-500 mt-3 mb-8">
          The requested page does not exist.
        </p>

        <Link
          to="/"
          className="bg-blue-600 text-white rounded-lg px-6 py-3"
        >
          Return home
        </Link>

      </div>

    </div>
  )
}