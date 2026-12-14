import { Component } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)

    this.state = {
      hasError: false,
    }
  }

  static getDerivedStateFromError() {
    return {
      hasError: true,
    }
  }

  componentDidCatch(error, errorInfo) {
    if (import.meta.env.DEV) {
      console.error(error, errorInfo)
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-80 flex items-center
          justify-center p-6">

          <div className="max-w-md w-full bg-white
            border border-slate-200 rounded-xl
            p-8 text-center shadow-sm">

            <AlertTriangle
              size={48}
              className="mx-auto text-amber-500 mb-4"
            />

            <h2 className="text-xl font-bold text-slate-900">
              Something went wrong
            </h2>

            <p className="text-sm text-slate-500 mt-3">
              An unexpected error occurred.
              Please reload the application.
            </p>

            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2
                mt-6 bg-blue-600 hover:bg-blue-700
                text-white px-5 py-3 rounded-lg
                font-medium cursor-pointer"
            >
              <RefreshCw size={18} />
              Reload application
            </button>

          </div>
        </div>
      )
    }

    return this.props.children
  }
}