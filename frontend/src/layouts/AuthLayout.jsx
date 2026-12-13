import {
  MapPin,
  CheckCircle2,
} from 'lucide-react'

export default function AuthLayout({ children }) {
  const features = [
    'AI-powered issue classification',
    'Real-time issue tracking',
    'Transparent resolution process',
  ]

  return (
    <div className="min-h-screen grid lg:grid-cols-2">

      <section className="hidden lg:flex flex-col justify-center
        bg-slate-900 text-white p-16">

        <div className="flex items-center gap-3 mb-12">
          <MapPin size={36} className="text-blue-400" />

          <span className="text-2xl font-bold">
            Civic Issue Reporter
          </span>
        </div>

        <h1 className="text-5xl font-bold leading-tight">
          Better communities start with you.
        </h1>

        <p className="text-slate-300 text-lg mt-6 max-w-lg">
          Report local problems and help build a cleaner,
          safer and more responsive city.
        </p>

        <div className="space-y-5 mt-10">
          {features.map((feature) => (
            <div key={feature} className="flex items-center gap-3">

              <CheckCircle2
                size={22}
                className="text-green-400"
              />

              <span>{feature}</span>
            </div>
          ))}
        </div>

      </section>

      <section className="flex items-center justify-center
        bg-slate-50 p-6 sm:p-12">

        <div className="w-full max-w-md">

          <div className="lg:hidden flex items-center
            gap-2 mb-8 text-blue-600">

            <MapPin size={28} />

            <span className="font-bold text-xl">
              Civic Issue Reporter
            </span>
          </div>

          {children}

        </div>

      </section>

    </div>
  )
}